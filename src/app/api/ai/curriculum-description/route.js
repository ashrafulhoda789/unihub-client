import { NextResponse } from 'next/server';

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';

function cleanHtmlOutput(raw = '') {
    return String(raw)
        .replace(/^```html\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
}

function stripJsonFences(raw = '') {
    return String(raw)
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
}

function normalizeHighlights(rawHighlights, descriptionHtml = '') {
    if (Array.isArray(rawHighlights)) {
        const cleaned = rawHighlights
            .map((item) =>
                String(item || '')
                    .replace(/<[^>]+>/g, ' ')
                    .replace(/^[-*•\d.)\s]+/, '')
                    .replace(/\s+/g, ' ')
                    .trim()
            )
            .filter(Boolean);
        if (cleaned.length > 0) {
            return [...new Set(cleaned)].slice(0, 6);
        }
    }

    // Fallback: extract short phrases from <li> tags if JSON array was missing
    const liMatches = [...String(descriptionHtml).matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
        .map((m) =>
            m[1]
                .replace(/<[^>]+>/g, ' ')
                .replace(/\s+/g, ' ')
                .trim()
        )
        .filter((text) => text.length > 0 && text.length <= 90);

    return [...new Set(liMatches)].slice(0, 5);
}

function parseStructuredPayload(rawContent = '') {
    const cleaned = stripJsonFences(rawContent);

    try {
        const parsed = JSON.parse(cleaned);
        if (parsed && typeof parsed === 'object') {
            const description = cleanHtmlOutput(parsed.description || '');
            const highlights = normalizeHighlights(parsed.highlights, description);
            return { description, highlights };
        }
    } catch {
        // Fallback if model returned raw HTML instead of JSON
    }

    const description = cleanHtmlOutput(cleaned);
    const highlights = normalizeHighlights([], description);
    return { description, highlights };
}

function isMetadataEchoOnly(html = '') {
    const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const hasParagraph = /<p[\s>]/i.test(html);
    const looksLikeEcho =
        /course name\s*:/i.test(plain) &&
        /course id\s*:/i.test(plain) &&
        plain.length < 450;
    return plain.length < 220 || !hasParagraph || looksLikeEcho;
}

async function callGroq({ apiKey, model, systemPrompt, userPrompt, maxTokens = 1800 }) {
    const payload = {
        model,
        temperature: 0.6,
        max_tokens: maxTokens,
        messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
        ],
    };

    if (
        model.includes('gpt-oss') ||
        model.includes('deepseek') ||
        model.includes('qwen')
    ) {
        payload.reasoning_effort = 'low';
    }

    const groqRes = await fetch(GROQ_ENDPOINT, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(30000),
        body: JSON.stringify(payload),
    });

    const rawText = await groqRes.text();
    let data = {};
    try {
        data = rawText ? JSON.parse(rawText) : {};
    } catch {
        data = {};
    }

    return { groqRes, data };
}

export async function POST(request) {
    try {
        const apiKey = process.env.GROQ_API_KEY?.trim();
        if (!apiKey) {
            return NextResponse.json(
                { error: 'GROQ_API_KEY is missing in environment variables.' },
                { status: 503 }
            );
        }

        let body = {};
        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { error: 'Invalid JSON request body.' },
                { status: 400 }
            );
        }

        const title = String(body?.title || '').trim();
        if (!title) {
            return NextResponse.json(
                { error: 'Resource title is required to generate a description.' },
                { status: 400 }
            );
        }

        const candidateModels = [
            ...new Set(
                [
                    process.env.GROQ_MODEL,
                    'openai/gpt-oss-120b',
                    process.env.GROQ_FALLBACK_MODEL,
                ]
                    .filter(Boolean)
                    .map((modelName) => String(modelName).trim())
            ),
        ];

        const systemPrompt = [
            'You are a senior CSE/engineering professor writing curriculum metadata.',
            'Return ONLY valid JSON with exact keys: "description" (string) and "highlights" (array of 4 to 6 concise strings).',
            'Do NOT wrap the JSON in markdown fences.',
            'For "description": write a substantive HTML fragment centered on the topic TITLE.',
            'Allowed HTML tags in description: <p>, <h2>, <h3>, <ul>, <ol>, <li>, <strong>, <em>, <blockquote>.',
            'Include <h2>Overview</h2>, <h3>Core Topics & Architecture</h3>, <h3>Practical & Lab Scope</h3>, and <h3>Learning Outcomes</h3>.',
            'Never output raw metadata lists like "Course Name:", "Course ID:", "Semester:", or "Document Type:".',
            'For "highlights": each item must be a short 3-8 word key takeaway/topic tag (no numbering or bullets).',
        ].join(' ');

        const metadataContext = [
            body?.courseName ? `Subject context: ${String(body.courseName).trim()}` : null,
            body?.department ? `Discipline: ${String(body.department).trim()}` : null,
            body?.semester ? `Level: ${String(body.semester).trim()} semester` : null,
        ]
            .filter(Boolean)
            .join(', ');

        const userPrompt = [
            `Topic / Resource Title: ${title}`,
            metadataContext ? `Context: ${metadataContext}` : null,
            'Generate both the HTML curriculum description and concise key highlights.',
        ]
            .filter(Boolean)
            .join('\n');

        let groqRes = null;
        let data = {};
        let usedModel = candidateModels[0];

        for (const candidate of candidateModels) {
            usedModel = candidate;
            const res = await callGroq({
                apiKey,
                model: candidate,
                systemPrompt,
                userPrompt,
            });
            groqRes = res.groqRes;
            data = res.data;

            const msg = String(data?.error?.message || '').toLowerCase();
            const isModelAccessError =
                groqRes.status === 404 ||
                (msg.includes('model') &&
                    (msg.includes('does not exist') || msg.includes('access')));

            if (groqRes.ok || !isModelAccessError) {
                break;
            }
        }

        if (!groqRes?.ok) {
            const upstreamStatus =
                groqRes?.status >= 400 && groqRes?.status < 600
                    ? groqRes.status
                    : 502;
            return NextResponse.json(
                {
                    error:
                        data?.error?.message ||
                        `Groq API error (${groqRes?.status || 502}).`,
                },
                { status: upstreamStatus }
            );
        }

        let { description, highlights } = parseStructuredPayload(
            data?.choices?.[0]?.message?.content || ''
        );

        if (isMetadataEchoOnly(description)) {
            const retryRes = await callGroq({
                apiKey,
                model: usedModel,
                systemPrompt: `${systemPrompt} Write at least 250 words of real technical explanation.`,
                userPrompt: `Write JSON with "description" and "highlights" strictly about "${title}" (architecture, memory/buses, interrupts, peripherals, programming, real-world applications).`,
                maxTokens: 2000,
            });
            if (retryRes.groqRes?.ok) {
                const retried = parseStructuredPayload(
                    retryRes.data?.choices?.[0]?.message?.content || ''
                );
                if (retried.description) {
                    description = retried.description;
                }
                if (retried.highlights.length > 0) {
                    highlights = retried.highlights;
                }
            }
        }

        if (!description) {
            return NextResponse.json(
                { error: 'Groq returned an empty description.' },
                { status: 502 }
            );
        }

        return NextResponse.json({
            success: true,
            model: usedModel,
            description,
            highlights,
        });
    } catch (error) {
        console.error('Groq description generation error:', error);
        const isTimeout =
            error?.name === 'TimeoutError' || error?.name === 'AbortError';
        return NextResponse.json(
            {
                error: isTimeout
                    ? 'Groq request timed out. Please try again.'
                    : error?.message ||
                      'Internal server error while generating description.',
            },
            { status: isTimeout ? 504 : 500 }
        );
    }
}