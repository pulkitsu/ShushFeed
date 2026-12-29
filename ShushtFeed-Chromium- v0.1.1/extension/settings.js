"use strict";
const enabled = document.querySelector("#enabled");
const hideComments = document.querySelector("#hideComments");
const status = document.querySelector("#status");
(async () => {
  try {
    const values = await chrome.storage.local.get({enabled: true, hideComments: true});
    enabled.checked = values.enabled;
    hideComments.checked = values.hideComments;
    for (const control of [enabled, hideComments]) control.addEventListener("change", async () => {
      try {
        await chrome.storage.local.set({[control.id]: control.checked});
        status.textContent = "Saved";
      } catch (_) { status.textContent = "Could not save. Try again."; }
    });
  } catch (_) { enabled.disabled = hideComments.disabled = true; status.textContent = "Could not load settings."; }
})();
