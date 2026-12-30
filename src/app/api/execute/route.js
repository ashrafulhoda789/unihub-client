import { NextResponse } from "next/server";

export async function POST(req) {
    try {
        const body = await req.json();
        const { language, fileName, content, stdin = "" } = body;

        const langMap = {
            "c++": "cpp",
            c: "c",
            java: "java",
            python: "python",
            javascript: "javascript",
            typescript: "typescript",
        };

        const targetLang = langMap[language] || "javascript";

        const apiKey = process.env.RAPIDAPI_KEY;
        if (!apiKey) {
            return NextResponse.json(
                { error: "Missing RAPIDAPI_KEY environment variable." },
                { status: 500 }
            );
        }

        const response = await fetch(
            "https://onecompiler-apis.p.rapidapi.com/api/v1/run",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-rapidapi-host": "onecompiler-apis.p.rapidapi.com",
                    "x-rapidapi-key": apiKey,
                },
                body: JSON.stringify({
                    language: targetLang,
                    stdin: typeof stdin === "string" ? stdin : "",
                    files: [
                        {
                            name: fileName || "index.py",
                            content,
                        },
                    ],
                }),
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return NextResponse.json(
                {
                    error:
                        data?.message ||
                        data?.error ||
                        `OneCompiler request failed (${response.status})`,
                },
                { status: response.status }
            );
        }

        return NextResponse.json({
            run: {
                stdout: data.stdout || "",
                stderr: data.stderr || data.exception || "",
            },
        });
    } catch (error) {
        return NextResponse.json(
            { error: "Execution failed: " + error.message },
            { status: 500 }
        );
    }
}