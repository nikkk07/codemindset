// The cookie-free page-view counter: this site's Worker checks it and counts it in the CodeMindset CRM.
// No cookie, no personal data.
export const CRM_COLLECT = '/api/collect';

/** AI and search bots, checked in the proxy. Kept in step with the CRM's list. */
export const BOT_UA =
  /OAI-SearchBot|ChatGPT-User|GPTBot|Claude-SearchBot|Claude-User|ClaudeBot|PerplexityBot|Perplexity-User|Google-Extended|GoogleOther|Googlebot|bingbot|Applebot|meta-external|meta-webindexer|Amazonbot|Amzn-SearchBot|DuckAssistBot|MistralAI|YouBot|CCBot|Bytespider|YandexBot|DuckDuckBot/i;
