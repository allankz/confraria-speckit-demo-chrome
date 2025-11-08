# Data Model — Chrome Duplicate Tab Manager

## TabSummary
- **tabId** (number): Unique Chrome tab identifier. Required.
- **windowId** (number): Identifier of the window containing the tab. Required.
- **title** (string): Current tab title truncated to 100 characters for UI readability. Required.
- **originalUrl** (string): Full URL shown to the user for context. Required; must be a valid HTTP(S) URL.
- **normalizedUrl** (string): Canonicalized URL used for duplicate grouping. Required; generated via normalization rules (lowercase host, default port removal, fragment removal, ignored tracking params).
- **pinned** (boolean): Indicates whether the tab is pinned. Required.
- **groupId** (string | null): Duplicate group identifier; null when the tab is unique.
- **lastUpdatedUtc** (ISO datetime string): Timestamp when the tab metadata was last refreshed.

**Rules & Notes**
- `normalizedUrl` is immutable per fetch cycle; regenerating it triggers regrouping.
- `tabs` are sorted first by windowId then by title for stable display.
- Tab metadata is read-only; closing tabs triggers removal rather than flag mutation.

## DuplicateGroup
- **groupId** (string): Deterministic hash derived from `normalizedUrl`. Required.
- **normalizedUrl** (string): Shared canonical URL. Required.
- **tabs** (TabSummary[]): Collection of tab summaries sharing the same normalized URL. Minimum length 2.
- **isPinnedGroup** (boolean): True if all contained tabs are pinned.
- **displayUrl** (string): Human-friendly URL representation for UI (protocol stripped, host/path kept).
- **firstSeenUtc** (ISO datetime string): When the duplicate group was first detected in this session.

**Rules & Notes**
- Duplicate groups must always contain at least two members; otherwise the group dissolves and tabs become unique.
- When closing duplicates, at least one tab from the group must remain open; UI enforces this before sending the close command.

## UserPreferences
- **autoRefreshIntervalSeconds** (number): Interval for automatic refresh, default 10, minimum 5, maximum 60.
- **includeIncognito** (boolean): Opt-in flag to include incognito windows. Defaults to false.
- **confirmBeforeClose** (boolean): Whether to show confirmation before closing multiple tabs. Defaults to true.

**Rules & Notes**
- Preferences persist via `chrome.storage.local` under a single key (`tabManagerPrefs`).
- Preferences are validated in both popup UI and background script before applying.
- When `includeIncognito` is true, extension must ensure “Allow in incognito” is enabled in Chrome; UI presents instructions if permission is missing.
