/* Shared, side-effect-free URL classifier. */
((root) => {
  "use strict";
  const HOSTS = new Set(["m.youtube.com", "www.youtube.com", "youtube.com"]);
  function routeKind(raw, base) {
    try {
      const u = new URL(raw, base);
      if (u.protocol !== "https:" || !HOSTS.has(u.hostname)) return null;
      const path = u.pathname.replace(/\/+$/, "") || "/";
      if (path === "/shorts" || path.startsWith("/shorts/") ||
          /^\/(?:@[^/]+|channel\/[^/]+|c\/[^/]+|user\/[^/]+)\/shorts$/.test(path)) return "shorts";
      if (path === "/post" || path.startsWith("/post/") ||
          /^\/(?:@[^/]+|channel\/[^/]+|c\/[^/]+|user\/[^/]+)\/(?:community|posts)$/.test(path)) return "post";
      if (path === "/watch" || path === "/live" || path.startsWith("/live/")) return "regular";
    } catch (_) {}
    return null;
  }

  const isBlocked = kind => kind === "shorts" || kind === "post";
  const rules = Object.freeze({routeKind, isBlocked});
  if (typeof module !== "undefined" && module.exports) module.exports = rules;
  else root.QuietFeedRules = rules;
})(globalThis);
