export function decodeEscapedHtml(value = '') {
    const str = String(value || '');
    if (!/&lt;[a-z/]/i.test(str) && !/&amp;(lt|gt|quot|#39|amp);/i.test(str)) {
        return str;
    }
    return str
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");
}

export function isHtmlContent(value = '') {
    const decoded = decodeEscapedHtml(value);
    return /<\/?[a-z][\s\S]*>/i.test(decoded);
}

export function sanitizeHtml(value = '') {
    const decoded = decodeEscapedHtml(value);
    return decoded
        .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
        .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
        .replace(/\son\w+\s*=\s*(['"]).*?\1/gi, '')
        .replace(/\s(href|src)\s*=\s*(['"])\s*javascript:[\s\S]*?\2/gi, ' $1="#"');
}

export function stripHtmlToText(value = '') {
    const decoded = decodeEscapedHtml(value);
    return decoded
        .replace(/<\/(h[1-6]|p|li|blockquote|pre|div|tr)>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}