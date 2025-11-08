# Quickstart — Chrome Duplicate Tab Manager

## Prerequisites
- Google Chrome (v120+) or any Chromium-based browser that supports Manifest V3 extensions.
- Node.js optional; all assets are static. Use npm only if you add tooling (e.g., ESLint).

## 1. Clone and Install Dependencies
```bash
git clone <repo-url>
cd <repo-root>
```
Bootstrap CSS/JS files are vendored under `extension/popup/bootstrap.min.css` and `bootstrap.bundle.min.js`; no package installation is required.

If you choose to lint the code:
```bash
npm install
npm run lint
```

## 2. Review Project Structure
```text
extension/
├── manifest.json
├── background/service-worker.js
├── popup/popup.html
├── popup/popup.js
├── popup/popup.css
├── shared/tab-utils.js
└── icons/*
```

- `service-worker.js`: Handles tab queries, duplicate detection, and messaging.
- `popup.*`: Renders the Bootstrap UI and triggers actions.
- `tab-utils.js`: Contains normalization and grouping helpers shared by both contexts.

## 3. Load the Extension in Chrome
1. Open `chrome://extensions/`.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the `extension/` directory.
4. Ensure the extension appears in the toolbar and pin it if desired.

## 4. Configure Permissions
- The first tab fetch prompts for "Read your browsing history" (tabs) permissions; accept to allow duplicate detection.
- To include incognito windows: toggle “Allow in incognito” on the extensions page, then enable the option inside the popup preferences panel.

## 5. Use the Extension
1. Click the toolbar icon to open the popup.
2. Observe tabs grouped by window; duplicate groups display an indicator and bulk-close controls.
3. Use the refresh button or wait for the auto-refresh timer (default 10 seconds) to update the list.
4. When duplicates are detected, choose “Close duplicates” on the tab you want to keep; the extension closes the rest automatically.
5. Update preferences via the gear icon (auto-refresh interval, incognito inclusion, close confirmation). If incognito windows are disabled, the preferences panel shows instructions to enable them.

## 6. Validate Behavior
- Run through the manual QA checklist under `tests/manual/checklist.md`.
- Confirm duplicate closing leaves one tab open and shows confirmation before closing multiple tabs.
- Verify console logs (popup and service worker) show structured messages with tab/window IDs for troubleshooting.

## 7. Package for Distribution (optional)
```bash
cd extension
zip -r ../chrome-duplicate-tab-manager.zip .
```
Upload the ZIP when submitting to the Chrome Web Store or other Chromium-based stores.
