# Manual Validation Checklist — Chrome Duplicate Tab Manager

## Packaging & Manifest

- [ ] Manifest declares `tabs`, `storage`, and `<all_urls>` host permissions only.
- [ ] Background service worker loads without console errors (check `chrome://extensions` > service worker logs).
- [ ] Popup loads Bootstrap assets from local files (no external network requests).
- [ ] Icons (16/48/128) render correctly in the Chrome extensions page.

## Tab Listing (US1)

- [ ] With multiple windows/tabs, popup lists all tabs grouped by window with titles and URLs.
- [ ] Pinned tabs show the 📌 indicator.
- [ ] Manual refresh updates the list within 2 seconds.

## Duplicate Detection & Closure (US2)

- [ ] Tabs sharing URLs (ignoring `utm_*`, `gclid`, `fbclid`) are grouped and labeled as duplicates.
- [ ] “Close duplicates” removes selected duplicates while leaving one tab open.
- [ ] Closing duplicates emits structured logs in the service worker console.

## Auto Refresh & Preferences (US3)

- [ ] Auto refresh updates the view at the selected interval (5–60 seconds).
- [ ] Preferences persist between popup sessions.
- [ ] When incognito access is disabled, the preferences panel shows the warning callout.
- [ ] Enabling “Allow in incognito” and checking the toggle includes incognito windows in the list.

## Regression

- [ ] quickstart.md instructions succeed from a clean clone.
- [ ] No unexpected errors appear in console logs during duplicate closure or preference updates.
