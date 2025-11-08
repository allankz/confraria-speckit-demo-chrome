---

description: "Task list for Chrome Duplicate Tab Manager"
---

# Tasks: Chrome Duplicate Tab Manager

**Input**: Design documents from `/specs/001-detect-duplicate-tabs/`  
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/messages.md, quickstart.md

**Tests**: No automated tests requested. Manual QA checklist updates included in Polish phase.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Constitutional Coverage Checklist

- [x] Map layer responsibilities (Presentation/Application/Domain/Infra) and list interfaces or adapters touched.
- [x] Define idempotency and data integrity mechanics (repositories, dedupe tokens, transactions).
- [x] Plan structured logging, metrics, correlation IDs, and alert updates.
- [x] Outline partner-facing documentation, rollout notes, and tenant-safety verifications.
- [x] Capture secrets/environment variables, rotation requirements, and startup validation tasks.

## Path Conventions

- **Extension project**: `extension/` root directory
- **Background logic**: `extension/background/`
- **Popup UI**: `extension/popup/`
- **Shared utilities**: `extension/shared/`
- **Manual QA artifacts**: `tests/manual/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize extension workspace, assets, and tooling baseline.

- [x] T001 Create Chrome extension directory structure in `extension/` (background/, popup/, shared/, icons/)
- [x] T002 Place Bootstrap assets (`bootstrap.min.css`, `bootstrap.bundle.min.js`) under `extension/popup/` for offline use
- [x] T003 Add placeholder icons (16/48/128px) to `extension/icons/` per Chrome requirements
- [x] T004 Create baseline lint configuration (`.eslintrc.json`, `.eslintignore`) at repository root aligned with vanilla JavaScript style

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish manifest, messaging contracts, and shared utilities required by all user stories.

**⚠️ CRITICAL**: Complete this phase before any user story work.

- [x] T005 Author `extension/manifest.json` (Manifest V3) with permissions (`tabs`, `storage`), host match patterns, action popup, and service worker registration
- [x] T006 Implement message envelope types in `extension/shared/messages.js` matching contracts/messages.md
- [x] T007 Scaffold background service worker router in `extension/background/service-worker.js` handling `FETCH_TABS`, `CLOSE_DUPLICATE_TABS`, `LOAD_PREFERENCES`, `SAVE_PREFERENCES`
- [x] T008 Implement URL normalization and duplicate hashing helpers in `extension/shared/tab-utils.js`
- [x] T009 Create popup shell (`extension/popup/popup.html`, `extension/popup/popup.css`) with Bootstrap layout placeholders and loading state container
- [x] T010 Add structured logging helper in `extension/shared/logging.js` to stamp correlation metadata (timestamp, windowId, tabId)
- [x] T011 Document configuration expectations and permissions rationale in `docs/extension-permissions.md`

---

## Phase 3: User Story 1 - Review all open tabs (Priority: P1) 🎯 MVP

**Goal**: Display every open tab grouped by window within the popup UI.

**Independent Test**: With multiple Chrome windows open, load the popup and verify all tabs appear grouped by window with scroll support and metadata (title, URL preview, pinned badge).

### Implementation

- [x] T012 [P] [US1] Implement tab/window fetch logic in `extension/background/service-worker.js` using `chrome.windows.getAll`
- [x] T013 [US1] Return normalized `TabSummary` payload via `FETCH_TABS` handler in `extension/background/service-worker.js`
- [x] T014 [P] [US1] Build tab rendering components in `extension/popup/popup.js` mapping windows to Bootstrap accordions
- [x] T015 [US1] Populate Bootstrap templates in `extension/popup/popup.html` to surface title, URL preview, pinned state, and window headers
- [x] T016 [US1] Wire manual refresh button and initial data load in `extension/popup/popup.js` ensuring responses render within 2 seconds

---

## Phase 4: User Story 2 - Resolve duplicate tabs (Priority: P2)

**Goal**: Highlight duplicate URLs and allow users to close redundant tabs safely.

**Independent Test**: Open duplicate tabs, view the popup, confirm duplicates are grouped/highlighted, then close duplicates while one tab remains open.

### Implementation

- [x] T017 [P] [US2] Extend `extension/shared/tab-utils.js` with tracking parameter stripping and duplicate grouping logic
- [x] T018 [US2] Enhance `FETCH_TABS` handler in `extension/background/service-worker.js` to attach `duplicateGroups` metadata
- [x] T019 [P] [US2] Update `extension/popup/popup.js` UI to visually distinguish duplicates and show counts
- [x] T020 [US2] Implement duplicate close action wiring (confirmation dialog + message) in `extension/popup/popup.js`
- [x] T021 [US2] Process `CLOSE_DUPLICATE_TABS` in `extension/background/service-worker.js` ensuring `keepTabId` remains open and logging outcomes

---

## Phase 5: User Story 3 - Keep the list current (Priority: P3)

**Goal**: Keep tab listings up to date via manual/auto refresh and manage incognito inclusion preferences.

**Independent Test**: With the popup pinned, open new tabs or duplicates and confirm automatic or manual refresh updates the list within 2 seconds; toggle incognito inclusion and verify instructions appear when permission missing.

### Implementation

- [x] T022 [US3] Add manual preference panel in `extension/popup/popup.html` for auto-refresh interval and incognito inclusion
- [x] T023 [P] [US3] Persist preferences via `LOAD_PREFERENCES`/`SAVE_PREFERENCES` round trips in `extension/popup/popup.js`
- [x] T024 [US3] Implement auto-refresh timer loop (default 10s, configurable 5–60s) in `extension/popup/popup.js`
- [x] T025 [US3] Update background `FETCH_TABS` to conditionally include incognito windows when permission granted, otherwise respond with instruction flag
- [x] T026 [US3] Surface incognito permission guidance and status messaging in `extension/popup/popup.js`

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Finalize documentation, logging, and validation for release readiness.

- [x] T027 Update `quickstart.md` with final setup, permission, and usage guidance
- [x] T028 Capture structured log samples and troubleshooting notes in `docs/extension-permissions.md`
- [x] T029 Verify manifest and assets via Chrome extension validation checklist in `tests/manual/checklist.md`
- [x] T030 Review console logs for correlation IDs and ensure error paths emit actionable messages
- [ ] T031 Perform manual regression per success criteria and record results in `tests/manual/checklist.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** → prerequisite for all other phases.
- **Foundational (Phase 2)** → blocks User Story phases; complete before Phase 3.
- **User Story Phases (3–5)** → execute sequentially by priority (US1 → US2 → US3) to maintain MVP-first delivery.
- **Polish (Phase N)** → after chosen user stories complete and validated.

### User Story Dependencies

- **US1** provides baseline tab listing required before duplicate handling or auto-refresh.
- **US2** depends on US1 data structures being available.
- **US3** builds on US1 rendering and US2 normalization results.

### Within Each User Story

- Implement background logic before popup integrations.
- Ensure confirmation flows and messaging are in place before wiring UI actions.
- Maintain at least one tab per duplicate group before closing others.

### Parallel Opportunities

- [P] tasks in Foundational and story phases may run concurrently when touching distinct files (e.g., popup layout vs. background fetch logic).
- Bootstrap asset placement, icon creation, and lint setup (Phase 1) can be performed in parallel once directory structure exists.
- Within US2, UI highlighting (T019) and backend grouping logic (T017–T018) can progress concurrently after utilities stubbed.

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Finish Setup and Foundational phases to establish manifest, messaging, and UI shell.
2. Implement US1 tasks (T012–T016) to list tabs grouped by window.
3. Validate manual test to confirm MVP readiness before continuing.

### Incremental Delivery

1. Deliver US1 (tab listing) for immediate visibility benefits.
2. Layer US2 (duplicate detection/closing) to reduce clutter.
3. Add US3 (auto-refresh/preferences) for ongoing accuracy and user control.
4. Complete Polish phase to finalize documentation, logging, and validation artifacts.

### Parallel Team Strategy

- Developer A: Background service worker tasks (T005–T007, T012, T018, T021, T025).
- Developer B: Popup UI and Bootstrap integration (T009, T014–T016, T019–T020, T022–T026).
- Developer C: Utilities, logging, docs, and validation (T008, T010–T011, T027–T031).

- [x] MVP Ready? Confirm T001–T016 complete with manual validation before progressing.
