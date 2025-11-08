# Runtime Messaging Contracts — Chrome Duplicate Tab Manager

All interactions between the popup UI and the background service worker use `chrome.runtime.sendMessage` with the following payloads. All messages return a standard response envelope.

## Response Envelope

```json
{
  "success": true,
  "data": {},
  "error": null
}
```

- `success` (boolean): Indicates whether the request succeeded.
- `data` (object | null): Payload specific to each command.
- `error` (string | null): Human-readable error message when `success` is false.

## Message: `FETCH_TABS`

- **Purpose**: Retrieve the current list of tabs grouped by window, including duplicate group metadata.
- **Request Payload**:

  ```json
  {
    "type": "FETCH_TABS",
    "includeIncognito": false
  }
  ```

- **Response `data` Shape**:

  ```json
  {
    "windows": [
      {
        "windowId": 1,
        "isIncognito": false,
        "tabs": [
          {
            "tabId": 10,
            "title": "Sample",
            "originalUrl": "https://example.com",
            "normalizedUrl": "https://example.com/",
            "pinned": false,
            "groupId": "hash_abc",
            "lastUpdatedUtc": "2025-11-08T18:30:00Z"
          }
        ]
      }
    ],
    "duplicateGroups": [
      {
        "groupId": "hash_abc",
        "normalizedUrl": "https://example.com/",
        "displayUrl": "example.com/",
        "isPinnedGroup": false,
        "tabIds": [10, 12],
        "firstSeenUtc": "2025-11-08T18:25:00Z"
      }
    ]
  }
  ```

## Message: `CLOSE_DUPLICATE_TABS`

- **Purpose**: Close selected duplicate tabs while keeping one tab open per group.
- **Request Payload**:

  ```json
  {
    "type": "CLOSE_DUPLICATE_TABS",
    "groupId": "hash_abc",
    "tabIdsToClose": [12, 14],
    "keepTabId": 10
  }
  ```

- **Validation Rules**:
  - `tabIdsToClose` must not contain `keepTabId`.
  - At least one tab per group must remain open.

- **Response `data` Shape**:

  ```json
  {
    "closedTabIds": [12, 14]
  }
  ```

## Message: `LOAD_PREFERENCES`

- **Purpose**: Retrieve persisted user preferences for auto-refresh interval and incognito inclusion.
- **Request Payload**:

  ```json
  {
    "type": "LOAD_PREFERENCES"
  }
  ```

- **Response `data` Shape**:

  ```json
  {
    "autoRefreshIntervalSeconds": 10,
    "includeIncognito": false,
    "confirmBeforeClose": true
  }
  ```

## Message: `SAVE_PREFERENCES`

- **Purpose**: Persist user preference changes.
- **Request Payload**:

  ```json
  {
    "type": "SAVE_PREFERENCES",
    "preferences": {
      "autoRefreshIntervalSeconds": 15,
      "includeIncognito": true,
      "confirmBeforeClose": true
    }
  }
  ```

- **Validation Rules**:
  - `autoRefreshIntervalSeconds` must be an integer between 5 and 60.
  - `includeIncognito` defaults to false when omitted.
  - `confirmBeforeClose` defaults to true when omitted.

- **Response `data` Shape**:

  ```json
  {
    "saved": true
  }
  ```
