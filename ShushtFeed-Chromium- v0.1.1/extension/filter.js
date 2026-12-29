(() => {
  "use strict";
  const HOSTS = new Set(["m.youtube.com", "www.youtube.com", "youtube.com"]);
  if (!HOSTS.has(location.hostname) || location.protocol !== "https:") return;

  const CARD = [
    "ytd-rich-item-renderer", "ytm-rich-item-renderer", "ytd-video-renderer",
    "ytm-video-with-context-renderer", "ytm-compact-video-renderer",
    "ytm-video-renderer", "ytd-grid-video-renderer", "ytd-compact-video-renderer",
    "yt-lockup-view-model", "ytm-lockup-view-model"
  ].join(",");
  const NAV = [
    "ytm-pivot-bar-item-renderer", "ytd-guide-entry-renderer",
    "ytd-mini-guide-entry-renderer", "tp-yt-paper-tab", "yt-tab-shape",
    "ytm-channel-tab-renderer", "ytm-tab-bar-item-renderer"
  ].join(",");
  const POST = [
    "ytd-post-renderer","ytm-post-renderer","ytd-backstage-post-renderer",
    "ytm-backstage-post-renderer","ytd-backstage-post-thread-renderer",
    "ytm-backstage-post-thread-renderer","ytd-shared-post-renderer",
    "ytm-shared-post-renderer","ytd-community-post-renderer","ytm-community-post-renderer",
    "post-renderer","ytm-post-shelf-renderer","ytd-post-shelf-renderer"
  ].join(",");
  const SHORT = [
    "ytd-reel-shelf-renderer","ytm-reel-shelf-renderer","ytd-reel-item-renderer",
    "ytm-reel-item-renderer","ytm-shorts-lockup-view-model","ytd-shorts-lockup-view-model",
    "yt-shorts-lockup-view-model","ytm-shorts-shelf-renderer","ytd-shorts-shelf-renderer",
    "ytd-rich-shelf-renderer[is-shorts]"
  ].join(",");
  const LINK = 'a[href*="shorts"],a[href*="/post"],a[href*="community"]';
  let active = false; // Wait for stored settings before hiding or redirecting.
  let hideComments = true;
  let timer = null;
  let observer;
  let marked = new Set();
  let lastRoute = location.href;

  const routeKind = raw => QuietFeedRules.routeKind(raw, location.href);
  // Exact renderer or URL evidence only: no duration cutoff, keyword guessing,
  // account scraping, cookie access, or requests to YouTube's private APIs.
  function hideCandidates() {
    const next = new Set();
    for (const node of document.querySelectorAll(POST + "," + SHORT)) {
      // Hide single-content rich wrappers to avoid blank tiles, never an entire mixed feed.
      const wrapper = node.closest("ytd-rich-item-renderer,ytm-rich-item-renderer");
      const containsRegular = wrapper && Array.from(wrapper.querySelectorAll("a[href]"))
        .some(a => routeKind(a.getAttribute("href")) === "regular" && !a.closest(POST + "," + SHORT));
      next.add(wrapper && !containsRegular ? wrapper : node);
    }
    for (const a of document.querySelectorAll(LINK)) {
      const kind = routeKind(a.getAttribute("href"));
      if (kind !== "shorts" && kind !== "post") continue;
      const nav = a.closest(NAV);
      if (nav) { next.add(nav); continue; }
      const card = a.closest(CARD);
      if (card) {
        // Mixed cards are intentionally not hidden wholesale.
        const regular = Array.from(card.querySelectorAll("a[href]"))
          .some(link => routeKind(link.getAttribute("href")) === "regular");
        next.add(regular ? a : card);
      } else {
        next.add(a);
      }
    }
    for (const el of marked) {
      if (!next.has(el)) el.removeAttribute("data-qf-hidden");
    }
    for (const el of next) {
      if (el.getAttribute("data-qf-hidden") !== "true") el.setAttribute("data-qf-hidden", "true");
    }
    marked = next;
  }

  function refresh() {
    timer = null;
    if (!active || !document.documentElement) return;
    const now = location.href;
    if (now !== lastRoute) lastRoute = now;
    const route = routeKind(now);
    if (route === "shorts" || route === "post") {
      // Return directly to the real, personalized home feed.
      location.replace(location.origin + "/");
      return;
    }
    hideCandidates();
  }
  function schedule() {
    if (active && timer === null) timer = setTimeout(refresh, 100);
  }

  function handleClick(event) {
    if (!active || event.defaultPrevented) return;
    const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!anchor) return;
    const kind = routeKind(anchor.getAttribute("href"));
    if (kind === "shorts" || kind === "post") {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }

  function updateSettings(values) {
    if (typeof values.enabled === "boolean") active = values.enabled;
    if (typeof values.hideComments === "boolean") hideComments = values.hideComments;
    const root = document.documentElement;
    if (!root) return;
    root.setAttribute("data-qf-active", String(active));
    root.setAttribute("data-qf-comments", String(hideComments));
    if (!active) {
      if (timer !== null) clearTimeout(timer);
      timer = null;
      for (const el of marked) el.removeAttribute("data-qf-hidden");
      marked.clear();
      if (observer) observer.disconnect();
    } else {
      if (!observer) {
        observer = new MutationObserver(records => {
          if (records.some(r => r.type === "attributes" || r.addedNodes.length || r.removedNodes.length)) schedule();
        });
      }
      observer.observe(root, {childList: true, subtree: true, attributes: true, attributeFilter: ["href"]});
      schedule();
    }
  }

  const ext = globalThis.chrome;
  const init = () => {
    updateSettings({});
    if (ext && ext.storage) {
      ext.storage.local.get({enabled: true, hideComments: true}).then(updateSettings).catch(() => { /* Fail open when settings cannot be read. */ });
      ext.storage.onChanged.addListener((changes, area) => {
        if (area === "local") updateSettings(Object.fromEntries(
          Object.entries(changes).map(([key, v]) => [key, v.newValue])
        ));
      });
    }
  };
  if (document.documentElement) init();
  else document.addEventListener("DOMContentLoaded", init, {once: true});
  document.addEventListener("click", handleClick, true);
  document.addEventListener("yt-navigate-finish", schedule);
  window.addEventListener("popstate", schedule);
  window.addEventListener("pageshow", schedule);
  // Mobile single-page navigations do not consistently dispatch the desktop event.
  setInterval(() => { if (active && location.href !== lastRoute) schedule(); }, 1000);
})();
