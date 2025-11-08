import { MESSAGE_TYPES } from '../shared/messages.js';

const refreshButton = document.getElementById('refreshButton');
const preferencesButton = document.getElementById('preferencesButton');
const loadingState = document.getElementById('loadingState');
const errorState = document.getElementById('errorState');
const tabsContainer = document.getElementById('tabsContainer');
const preferencesPanel = document.getElementById('preferencesPanel');

const STATE = {
  windows: [],
  duplicateGroups: [],
  preferences: null,
  incognitoAllowed: false,
  autoRefreshTimer: null,
  preferencesVisible: false
};

init().catch((error) => {
  console.error('[popup] initialization failed', error);
  showError(error.message ?? 'Failed to initialize popup');
});

async function init() {
  attachEventHandlers();
  STATE.incognitoAllowed = await isAllowedIncognitoAccess();
  await loadPreferences();
  await refreshTabs();
  scheduleAutoRefresh();
}

function attachEventHandlers() {
  refreshButton.addEventListener('click', () => refreshTabs(true));
  preferencesButton.addEventListener('click', togglePreferences);
}

async function refreshTabs(manual = false) {
  showLoading(true);
  clearError();
  try {
    const includeIncognito = Boolean(STATE.preferences?.includeIncognito && STATE.incognitoAllowed);
    const data = await sendMessage(MESSAGE_TYPES.FETCH_TABS, {
      includeIncognito
    });
    if (typeof data.incognitoAccessAllowed === 'boolean' && data.incognitoAccessAllowed !== STATE.incognitoAllowed) {
      STATE.incognitoAllowed = data.incognitoAccessAllowed;
      renderPreferencesPanel();
    }
    STATE.windows = data.windows ?? [];
    STATE.duplicateGroups = data.duplicateGroups ?? [];
    renderTabs();
    if (manual) {
      refreshButton.classList.add('btn-success');
      setTimeout(() => refreshButton.classList.remove('btn-success'), 800);
    }
  } catch (error) {
    console.error('[popup] refresh failed', error);
    showError(error.message ?? 'Unable to load tabs');
  } finally {
    showLoading(false);
  }
}

async function loadPreferences() {
  try {
    const data = await sendMessage(MESSAGE_TYPES.LOAD_PREFERENCES);
    STATE.preferences = data;
    renderPreferencesPanel();
  } catch (error) {
    console.error('[popup] failed to load preferences', error);
    STATE.preferences = null;
  }
}

async function savePreferences(preferences) {
  const data = await sendMessage(MESSAGE_TYPES.SAVE_PREFERENCES, { preferences });
  if (data?.saved) {
    STATE.preferences = preferences;
    renderPreferencesPanel();
    scheduleAutoRefresh();
  }
}

function renderTabs() {
  tabsContainer.innerHTML = '';
  const duplicateGroupMap = new Map();
  STATE.duplicateGroups.forEach((group) => {
    duplicateGroupMap.set(group.groupId, group);
  });

  if (!STATE.windows.length) {
    tabsContainer.classList.add('d-none');
    const empty = document.createElement('div');
    empty.className = 'alert alert-secondary';
    empty.textContent = 'No tabs found. Open tabs to see them listed here.';
    tabsContainer.appendChild(empty);
    tabsContainer.classList.remove('d-none');
    return;
  }

  STATE.windows.forEach((win, index) => {
    const item = createAccordionItem(win, index, duplicateGroupMap);
    tabsContainer.appendChild(item);
  });

  tabsContainer.classList.remove('d-none');
}

function createAccordionItem(win, index, duplicateGroupMap) {
  const item = document.createElement('div');
  item.className = 'accordion-item';

  const headerId = `window-heading-${win.windowId}`;
  const collapseId = `window-collapse-${win.windowId}`;
  const header = document.createElement('h2');
  header.className = 'accordion-header';
  header.id = headerId;

  const button = document.createElement('button');
  button.className = `accordion-button ${index === 0 ? '' : 'collapsed'}`;
  button.type = 'button';
  button.dataset.bsToggle = 'collapse';
  button.dataset.bsTarget = `#${collapseId}`;
  button.setAttribute('aria-expanded', index === 0 ? 'true' : 'false');
  button.setAttribute('aria-controls', collapseId);
  button.textContent = win.isIncognito ? `Window ${win.windowId} (Incognito)` : `Window ${win.windowId}`;
  header.appendChild(button);

  const collapse = document.createElement('div');
  collapse.id = collapseId;
  collapse.className = `accordion-collapse collapse ${index === 0 ? 'show' : ''}`;
  collapse.setAttribute('aria-labelledby', headerId);
  collapse.dataset.bsParent = '#tabsContainer';

  const body = document.createElement('div');
  body.className = 'accordion-body';

  if (!win.tabs.length) {
    const empty = document.createElement('p');
    empty.className = 'text-muted mb-0';
    empty.textContent = 'No tabs in this window.';
    body.appendChild(empty);
  } else {
    win.tabs.forEach((tab) => {
      body.appendChild(createTabRow(tab, duplicateGroupMap.get(tab.groupId)));
    });
  }

  collapse.appendChild(body);
  item.appendChild(header);
  item.appendChild(collapse);
  return item;
}

function createTabRow(tab, duplicateGroup) {
  const row = document.createElement('div');
  row.className = 'tab-row';
  row.dataset.tabId = tab.tabId;
  row.dataset.windowId = tab.windowId;
  if (duplicateGroup) {
    row.dataset.groupId = duplicateGroup.groupId;
  }

  const meta = document.createElement('div');
  meta.className = 'tab-meta flex-grow-1';

  const title = document.createElement('p');
  title.className = 'tab-title mb-1';
  title.textContent = tab.title || '(untitled)';
  meta.appendChild(title);

  const url = document.createElement('p');
  url.className = 'tab-url mb-0';
  url.textContent = tab.originalUrl || 'about:blank';
  meta.appendChild(url);

  if (tab.pinned) {
    const pinned = document.createElement('span');
    pinned.className = 'pinned-indicator';
    pinned.textContent = '📌 pinned';
    meta.appendChild(pinned);
  }

  row.appendChild(meta);

  if (duplicateGroup) {
    const badge = document.createElement('span');
    badge.className = 'badge bg-warning text-dark duplicate-badge';
    badge.textContent = `Duplicate (${duplicateGroup.tabIds.length})`;
    row.appendChild(badge);

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'btn btn-outline-danger btn-sm';
    closeButton.textContent = 'Close duplicates';
    closeButton.addEventListener('click', async () => {
      await handleCloseDuplicates(duplicateGroup, tab.tabId);
    });
    row.appendChild(closeButton);
  }

  return row;
}

function renderPreferencesPanel() {
  const prefs = STATE.preferences ?? {
    autoRefreshIntervalSeconds: 10,
    includeIncognito: false,
    confirmBeforeClose: true
  };

  preferencesPanel.innerHTML = `
    <form id="preferencesForm" class="card card-body">
      <div class="mb-3">
        <label for="autoRefreshInterval" class="form-label">Auto-refresh interval (seconds)</label>
        <input
          type="number"
          id="autoRefreshInterval"
          name="autoRefreshInterval"
          class="form-control"
          min="5"
          max="60"
          value="${prefs.autoRefreshIntervalSeconds}"
        />
        <div class="form-text">Applies when the popup stays open. Manual refresh is always available.</div>
      </div>
      <div class="form-check mb-2">
        <input class="form-check-input" type="checkbox" id="includeIncognito" ${prefs.includeIncognito ? 'checked' : ''}/>
        <label class="form-check-label" for="includeIncognito">
          Include incognito windows (requires Chrome “Allow in incognito”)
        </label>
      </div>
      <div class="form-check mb-3">
        <input class="form-check-input" type="checkbox" id="confirmBeforeClose" ${prefs.confirmBeforeClose ? 'checked' : ''}/>
        <label class="form-check-label" for="confirmBeforeClose">
          Show confirmation before closing multiple tabs
        </label>
      </div>
      ${STATE.incognitoAllowed ? '' : buildIncognitoCallout()}
      <button type="submit" class="btn btn-primary btn-sm w-100">Save preferences</button>
    </form>
  `;

  const form = document.getElementById('preferencesForm');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const nextPreferences = {
      autoRefreshIntervalSeconds: clampInterval(Number(document.getElementById('autoRefreshInterval').value)),
      includeIncognito: document.getElementById('includeIncognito').checked,
      confirmBeforeClose: document.getElementById('confirmBeforeClose').checked
    };
    await savePreferences(nextPreferences);
  });
}

function buildIncognitoCallout() {
  return `
    <div class="alert alert-warning small" role="alert">
      Enable “Allow in incognito” for Duplicate Tab Manager on the Chrome extensions page to include incognito windows.
    </div>
  `;
}

function scheduleAutoRefresh() {
  if (STATE.autoRefreshTimer) {
    clearInterval(STATE.autoRefreshTimer);
    STATE.autoRefreshTimer = null;
  }
  const interval = Number(STATE.preferences?.autoRefreshIntervalSeconds ?? 0);
  if (!interval || Number.isNaN(interval)) {
    return;
  }
  STATE.autoRefreshTimer = setInterval(() => refreshTabs(), interval * 1000);
}

function showLoading(isLoading) {
  loadingState.classList.toggle('d-none', !isLoading);
  tabsContainer.classList.toggle('d-none', isLoading);
}

function showError(message) {
  errorState.textContent = message;
  errorState.classList.remove('d-none');
}

function clearError() {
  errorState.textContent = '';
  errorState.classList.add('d-none');
}

function clampInterval(value) {
  if (!Number.isFinite(value)) {
    return 10;
  }
  return Math.min(60, Math.max(5, Math.round(value)));
}

function sendMessage(type, payload = {}) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(
      {
        type,
        ...payload
      },
      (response) => {
        const error = chrome.runtime.lastError;
        if (error) {
          reject(new Error(error.message));
          return;
        }
        if (!response || response.success !== true) {
          reject(new Error(response?.error ?? 'Unexpected response'));
          return;
        }
        resolve(response.data);
      }
    );
  });
}

function isAllowedIncognitoAccess() {
  return new Promise((resolve) => {
    if (!chrome.extension?.isAllowedIncognitoAccess) {
      resolve(false);
      return;
    }
    chrome.extension.isAllowedIncognitoAccess((isAllowed) => resolve(Boolean(isAllowed)));
  });
}

function togglePreferences() {
  STATE.preferencesVisible = !STATE.preferencesVisible;
  if (STATE.preferencesVisible) {
    preferencesPanel.classList.add('show');
    preferencesPanel.classList.remove('collapse');
  } else {
    preferencesPanel.classList.remove('show');
    preferencesPanel.classList.add('collapse');
  }
}

async function handleCloseDuplicates(group, keepTabId) {
  const tabIdsToClose = group.tabIds.filter((id) => id !== keepTabId);
  if (!tabIdsToClose.length) {
    return;
  }

  if (STATE.preferences?.confirmBeforeClose !== false) {
    const message = `Close ${tabIdsToClose.length} duplicate tab(s) for ${group.displayUrl}?`;
    if (!window.confirm(message)) {
      return;
    }
  }

  showLoading(true);
  try {
    await sendMessage(MESSAGE_TYPES.CLOSE_DUPLICATE_TABS, {
      groupId: group.groupId,
      tabIdsToClose,
      keepTabId
    });
    await refreshTabs(true);
  } catch (error) {
    console.error('[popup] Failed to close duplicates', error);
    showError(error.message ?? 'Unable to close duplicate tabs');
  } finally {
    showLoading(false);
  }
}
