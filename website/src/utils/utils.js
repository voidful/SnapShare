/**
 * Generate a unique token for room identification
 * @returns {string} Random alphanumeric token
 */
export function generateToken() {
    const bytes = window.crypto.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Ensure URL has a valid protocol prefix
 * @param {string} url - The URL to validate
 * @returns {string} URL with http/https prefix
 */
export function normalizeUrl(url) {
    if (!url.match(/^https?:\/\//i)) {
        return 'http://' + url;
    }
    return url;
}

/**
 * Get token from URL query parameters
 * @returns {string|null} Token from URL or null
 */
export function getTokenFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('token');
}

/**
 * Build connection URL with token
 * @param {string} token - Room token
 * @returns {string} Full URL with token parameter
 */
export function buildConnectionUrl(token, demo = false) {
    const target = new URL(window.location.pathname, window.location.origin);
    if (demo) target.searchParams.set('demo', '1');
    target.searchParams.set('token', token);
    return target.href;
}
