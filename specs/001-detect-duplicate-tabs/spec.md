# Feature Specification: Chrome Duplicate Tab Manager

**Feature Branch**: `001-detect-duplicate-tabs`  
**Created**: 2025-11-08  
**Status**: Draft  
**Input**: User description: "Preciso criar uma extensao de chrome que detecta abas duplicadas e lista todas as abas."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Review all open tabs (Priority: P1)

As a Chrome user overwhelmed by many windows, I want to open the extension and view every open tab organized by window so I can understand my current browsing session.

**Why this priority**: Listing all tabs is the foundation for duplicate detection and gives immediate visibility into session sprawl.

**Independent Test**: With multiple browser windows and tabs open, trigger the extension; verify the popup or side panel lists all tabs grouped by window and allows scrolling through the full set.

**Acceptance Scenarios**:

1. **Given** the user has tabs open across multiple Chrome windows, **When** they open the extension interface, **Then** they see all tabs grouped by window with title, URL preview, and pinned state indicators.
2. **Given** a window contains more tabs than fit in the view, **When** the user scrolls within the extension list, **Then** every tab remains accessible without truncation.

---

### User Story 2 - Resolve duplicate tabs (Priority: P2)

As a user who routinely opens the same page multiple times, I want the extension to highlight duplicates and let me close extras quickly so I reduce clutter.

**Why this priority**: Closing duplicates directly addresses the central pain point and reduces memory usage.

**Independent Test**: Open two or more tabs with the same normalized URL, refresh the extension view, and verify duplicates are flagged and can be closed from within the extension without losing the last remaining tab.

**Acceptance Scenarios**:

1. **Given** at least two tabs share the same normalized URL (ignoring query parameters used solely for session tracking and URL fragments), **When** the user opens the extension, **Then** those tabs are grouped and clearly marked as duplicates.
2. **Given** a duplicate group is displayed, **When** the user selects all but one tab in the group and confirms closing, **Then** the selected duplicates close while one instance remains open.

---

### User Story 3 - Keep the list current (Priority: P3)

As a user who continues browsing after opening the extension, I want the view to refresh on demand or automatically so duplicate detection reflects current tabs without reopening the tool.

**Why this priority**: Timely updates prevent stale information and maintain trust in the extension’s recommendations.

**Independent Test**: With the extension open, open a new tab matching an existing URL and trigger the refresh option; verify the new duplicate group appears without reloading the entire popup.

**Acceptance Scenarios**:

1. **Given** the extension view is open, **When** the user clicks a refresh control, **Then** the tab list updates within two seconds to match the browser’s current state.
2. **Given** the user opens a duplicate tab while the extension is pinned, **When** the extension auto-refresh interval elapses, **Then** the new duplicate appears without manual action.

---

### Edge Cases

- Browser sessions with more than 500 open tabs must still display without freezing the extension UI.
- Pinned tabs that appear more than once should retain their pinned status while still being flagged as duplicates.
- Incognito windows must be excluded by default to respect privacy expectations unless the user explicitly opts in.
- URLs that differ only by trailing slashes, fragments, or session-tracking parameters should be treated as duplicates after normalization.
- Attempts to close duplicates must fail gracefully if Chrome blocks the action (for example, restricted system tabs), surfacing a clear message.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The extension MUST present a consolidated list of all open tabs across Chrome windows, showing title, URL preview, window identifier, and pinned status.
- **FR-002**: The extension MUST normalize URLs (case-insensitive host, stripped fragments, and ignored common tracking parameters) to detect duplicate tabs and visually group them.
- **FR-003**: Users MUST be able to close one or more duplicate tabs directly from the extension while leaving at least one instance of each group open.
- **FR-004**: The extension MUST provide a refresh control and an auto-refresh cadence (default every 10 seconds) to keep the tab list current.
- **FR-005**: Before closing more than one tab at once, the extension MUST display a confirmation step summarizing how many tabs will be closed.
- **FR-006**: The extension MUST allow users to opt in to include incognito windows, clearly communicating the privacy implications.
- **FR-007**: The extension MUST implement its UI with bundled Bootstrap components while relying solely on vanilla JavaScript (no additional frameworks or libraries).

### Key Entities *(include if feature involves data)*

- **TabSummary**: Represents a single browser tab with attributes for window identifier, tab title, normalized URL, original URL, pinned state, and duplicate group identifier.
- **DuplicateGroup**: Represents a set of `TabSummary` entries sharing the same normalized URL and tracks group size, last refresh time, and whether actions (close, keep all) have been taken.

### Assumptions

- Duplicate detection treats URLs as identical when the protocol, host, and path match, ignoring fragments and marketing parameters (e.g., `utm_*`, `gclid`).
- Standard Chrome extension permissions can supply the required tab metadata without additional backend services.
- Users will install the extension for personal tab management and do not require enterprise policy integration in this release.
- Bootstrap CSS and JavaScript assets are shipped with the extension package so the UI functions offline without CDN dependencies.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At least 95% of usability test participants can identify all open tabs (including duplicates) within 30 seconds of launching the extension.
- **SC-002**: Closing duplicate tabs through the extension results in the removal of the selected tabs within 2 seconds in 95% of trials with up to 50 simultaneous closures.
- **SC-003**: Auto-refresh or manual refresh reflects new tabs or closed tabs within 2 seconds of the action in 95% of measured cases.
- **SC-004**: After two weeks of beta usage, 80% of surveyed users report reduced time spent managing duplicate tabs compared to their previous workflow.
