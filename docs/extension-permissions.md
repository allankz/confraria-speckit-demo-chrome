# Extension Permissions — Chrome Duplicate Tab Manager

## Required Permissions

- **tabs**: Enables the extension to enumerate open tabs across browser windows, retrieve titles/URLs, and close duplicates selected by the user.
- **storage**: Persists user preferences such as auto-refresh cadence, incognito inclusion, and confirmation prompts.
- **host permissions (`<all_urls>`)**: Required so the extension can read metadata for any tab, regardless of origin, when building duplicate groups.

## Optional/Conditional Permissions

- **Incognito access**: Users must enable “Allow in incognito” from the Chrome extensions management page for the extension to read incognito tabs. Without this opt-in, incognito windows remain excluded.

## Rationale & Safeguards

- Duplicate detection operates on metadata only (title, URL, pinned flag). No page content is read or transmitted outside the browser.
- The extension keeps all processing local; no network requests or external services are contacted.
- Storage keys are namespaced under `tabManagerPrefs` and do not include sensitive information.
- Structured logging occurs only in browser developer tools and contains correlation IDs (timestamp + tab/window IDs) to aid debugging without exposing user data.

## Operational Guidance

1. During review, verify manifest permissions match the documented list.
2. Confirm the popup UI clearly communicates incognito opt-in requirements before attempting to access incognito tabs.
3. Ensure manual QA validates that duplicate closing maintains at least one surviving tab per group.
4. Structured log example (service worker):

   ```json
   {
     "level": "INFO",
     "message": "Fetched tab summaries",
     "windowCount": 3,
     "tabCount": 42,
     "duplicateGroupCount": 4,
     "incognitoRequested": false,
     "incognitoAllowed": false,
     "correlationId": "lmn123-w123-t-",
     "timestamp": "2025-11-08T18:45:12.123Z"
   }
   ```

   Use these logs when troubleshooting tab fetches, duplicate closures, or storage operations.
