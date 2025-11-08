# Research Notes — Chrome Duplicate Tab Manager

## Decision: Use Chrome Extensions Manifest V3 with service worker background script
- **Rationale**: Manifest V3 is the current Chrome requirement for new store submissions and is supported by all modern Chromium browsers. Service workers can query tabs/windows via the same APIs needed for duplicate detection. Staying on MV3 maximizes compatibility without extra polyfills.
- **Alternatives considered**:
  - **Manifest V2 background page**: Provides persistent background context but is deprecated and no longer accepted for new extensions.
  - **Standalone web app**: Would not have permission to inspect or close browser tabs, so it fails the core requirement.

## Decision: Normalize URLs using WHATWG URL parsing and omit common tracking parameters
- **Rationale**: Built-in URL parsing available in modern browsers handles edge cases (encoding, protocol differences) while keeping code lightweight. Removing parameters like `utm_*`, `gclid`, and fragments focuses duplicate detection on meaningful content. This approach works in vanilla JavaScript without external libraries.
- **Alternatives considered**:
  - **Custom string comparison**: Simpler initially but brittle for case sensitivity, default ports, and encoded characters.
  - **Full-featured URL normalization libraries**: Increase bundle size and complexity, conflicting with the “simplest JavaScript” constraint.

## Decision: Display tab list in popup.html using Bootstrap cards and accordions
- **Rationale**: Bootstrap’s grid/accordion components provide responsive grouping per window with minimal custom CSS. Including precompiled Bootstrap CSS/JS keeps implementation lightweight and satisfies the requirement to “utilize Bootstrap for layout.”
- **Alternatives considered**:
  - **Custom CSS flex layout**: Possible but contradicts the direct requirement to leverage Bootstrap.
  - **Other UI frameworks (Materialize, Tailwind)**: Introduce additional utility classes or JavaScript beyond what’s requested.

## Decision: Refresh data via manual button plus 10-second auto-refresh timer
- **Rationale**: Manual refresh gives users deterministic control, while auto-refresh keeps the list current for ongoing browsing. A 10-second interval balances responsiveness with resource usage and aligns with success criteria (<2s refresh completion).
- **Alternatives considered**:
  - **No auto-refresh**: Would require reopening the popup to see updates, reducing usability.
  - **Continuous real-time listener**: Requires long-lived background listeners and increases complexity, conflicting with the “simplest possible” JavaScript intent.

## Decision: Store user preferences (include incognito, auto-refresh interval) in `chrome.storage.local`
- **Rationale**: `chrome.storage.local` is asynchronous, quota-friendly, and does not sync sensitive information. It’s available across Chromium browsers and accessible from both popup and service worker.
- **Alternatives considered**:
  - **`chrome.storage.sync`**: Unnecessary for per-device preferences and has tighter quotas.
  - **In-memory state only**: Fails to persist toggles between sessions, diminishing usefulness.
