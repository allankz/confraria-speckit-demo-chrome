# Implementation Plan: Chrome Duplicate Tab Manager

**Branch**: `001-detect-duplicate-tabs` | **Date**: 2025-11-08 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-detect-duplicate-tabs/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. Consult the `/speckit` command documentation for the execution workflow.

## Summary

Deliver a Chrome-compatible browser extension UI that lists every open tab, highlights duplicate URLs, and lets users close redundant tabs while staying synced with ongoing browsing. The implementation must rely on lightweight vanilla JavaScript for maximum compatibility and use Bootstrap for layout/visual structure.

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: Vanilla JavaScript (ES6), HTML5, CSS3  
**Primary Dependencies**: Bootstrap 5 (bundled static assets), Chrome Extensions API (`chrome.tabs`, `chrome.windows`, `chrome.storage`)  
**Storage**: Chrome storage (local) for user preferences (auto-refresh cadence, incognito inclusion toggle)  
**Testing**: Manual exploratory QA guided by checklist; linting via simple static analysis (e.g., ESLint basic rules)  
**Target Platform**: Chromium-based desktop browsers supporting Chrome extensions (Manifest V3 baseline, fallback compatible with Manifest V2 if store requires)  
**Project Type**: Browser extension (popup UI + background/service worker)  
**Performance Goals**: Refresh tab list within 2 seconds for up to 500 tabs; duplicate-closing actions acknowledged in under 2 seconds  
**Constraints**: Use only simple vanilla JavaScript (no frameworks), structure UI with Bootstrap components, avoid APIs unavailable to Chromium derivatives, respect incognito privacy defaults  
**Scale/Scope**: Single-user browsing sessions spanning up to ~1,000 tabs across multiple windows

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Hexagonal boundaries**: Feature lives entirely in the Presentation layer as a standalone extension; no backend or shared domain abstractions are modified. Background scripts expose well-defined messaging to popup UI, keeping responsibilities separated.
- [x] **Data integrity & idempotency**: Duplicate detection operates on normalized URLs and retains at least one tab in each group; preference storage commits via atomic `chrome.storage.local.set` calls with defensive validation.
- [x] **Observability & traceability**: Add structured console logging with correlation IDs (timestamp + window/tab IDs) and ensure error paths surface clearly for debugging during QA.
- [x] **Partner-centric delivery**: UI copy, warnings, and confirmations use plain language so merchants quickly understand duplicate cleanup impact; documentation emphasizes safe defaults (no incognito by default).
- [x] **Credential & environment security**: Extension stores only non-sensitive settings locally, relies on Chrome permission prompts, and documents manifest permissions for governance review.

_Post-design verification (2025-11-08): Research, data model, and contracts uphold all constitutional gates._

## Project Structure

### Documentation (this feature)

```text
specs/001-detect-duplicate-tabs/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
└── tasks.md            # generated during /speckit.tasks
```

### Source Code (repository root)

```text
extension/
├── manifest.json
├── background/
│   └── service-worker.js
├── popup/
│   ├── popup.html
│   ├── popup.js
│   ├── popup.css
│   └── bootstrap.min.css
├── shared/
│   └── tab-utils.js
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

tests/
└── manual/
    └── checklist.md

**Structure Decision**: Organize the browser extension under `extension/` with separate folders for background logic, popup UI, shared utilities, and static assets to keep responsibilities isolated while supporting Bootstrap layout requirements.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
