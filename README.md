# Shush Feed 0.1.1 — Chromium desktop edition

<img width="2816" height="1408" alt="shushfeed" src="https://github.com/user-attachments/assets/08911731-4461-4b7f-8469-d3549cf8dde7" />

Keep your real signed-in YouTube recommendations, hide Shorts and community posts, and optionally hide comments. This is a local Manifest V3 extension for modern Opera, Chrome, Brave and Edge desktop browsers. The original Firefox and Android deliverables are unchanged.

## Install on Opera (Windows)

1. Extract the ZIP. Put the extracted folder somewhere permanent.
2. In Opera, enter `opera:extensions` in the address bar.
3. Turn on **Developer Mode**.
4. Choose **Load unpacked** (sometimes **Load Unpacked Extension**).
5. Select the extracted `extension` folder, the folder that contains `manifest.json`. Do not select the ZIP or the manifest file itself.
6. Open https://www.youtube.com/ and sign in through Opera as usual. Refresh if YouTube was already open.
7. Pin Quiet Feed from your browser's extensions menu if desired. Open the popup to enable or pause the filter and independently toggle comments.

No signup with Quiet Feed, API key, token transfer, Node.js, Visual Studio Code, or APK is required just to install this desktop extension.

Other Chromium browser extension pages: `chrome://extensions`, `brave://extensions`, `edge://extensions`. The same extracted extension folder can be loaded in developer mode. Not intended for Opera on Android.

## VS Code development

Open the extracted root folder in VS Code and edit the files in `extension/`. After saving, click Reload on the browser's Extensions page, then refresh YouTube. The Firefox version remains a separate package.

Optional automated tests from the extracted root (Node.js required):

```powershell
npm install
npm test
```

## Verification and limitations

- Uses Manifest V3, valid PNG icons, `chrome.storage.local`, and a Chromium action popup.
- Only runs on the three listed HTTPS YouTube hosts; settings stay in the browser. There is no account credential handling, external feed transfer, private API access, or remote code.
- The extension filters the page's rendered Shorts and community surfaces, not the recommendation algorithm itself. It preserves the site's existing recommendations and ordinary video links. Filtering is best-effort if YouTube changes its web layout.
- No duration cutoff: regular short-length videos may remain.
- Manifest schema/path/PNG checks, 23 URL classification cases, simulated desktop and mobile DOM mutations, regular video preservation, filter toggling, click handling, comments toggle, and Chromium popup persistence tests passed.
- Live Opera/Chrome/Brave/Edge installation and a real signed-in YouTube account were not tested in this environment. This is an unpacked development build, not a store-signed extension.

References:
- https://help.opera.com/en/extensions/testing/
- https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world
