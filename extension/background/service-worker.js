import {
  MESSAGE_TYPES,
  createSuccessEnvelope,
  createErrorEnvelope,
  validateMessageType
} from '../shared/messages.js';
import {
  buildTabSummary,
  buildDuplicateGroups
} from '../shared/tab-utils.js';
import {
  logInfo,
  logWarn,
  logError
} from '../shared/logging.js';

const DEFAULT_PREFERENCES = Object.freeze({
  autoRefreshIntervalSeconds: 10,
  includeIncognito: false,
  confirmBeforeClose: true
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  handleMessage(request)
    .then(sendResponse)
    .catch((error) => {
      logError('Unhandled message failure', {
        error: error?.message,
        stack: error?.stack
      });
      sendResponse(createErrorEnvelope(error?.message ?? 'Unexpected error'));
    });
  return true;
});

async function handleMessage(request) {
  const { type } = request ?? {};
  if (!validateMessageType(type)) {
    return createErrorEnvelope('Unknown message type');
  }

  switch (type) {
    case MESSAGE_TYPES.FETCH_TABS:
      return handleFetchTabs(request);
    case MESSAGE_TYPES.CLOSE_DUPLICATE_TABS:
      return handleCloseDuplicateTabs(request);
    case MESSAGE_TYPES.LOAD_PREFERENCES:
      return handleLoadPreferences();
    case MESSAGE_TYPES.SAVE_PREFERENCES:
      return handleSavePreferences(request);
    default:
      return createErrorEnvelope('Unhandled message type');
  }
}

async function handleFetchTabs(request) {
  const includeIncognito = Boolean(request?.includeIncognito);
  const incognitoAllowed = await isIncognitoAccessAllowed();
  const effectiveIncludeIncognito = includeIncognito && incognitoAllowed;

  const windows = await chrome.windows.getAll({
    populate: true,
    windowTypes: ['normal', 'popup']
  });

  const filteredWindows = windows.filter((win) => effectiveIncludeIncognito || !win.incognito);
  const tabSummaries = [];

  const windowPayloads = filteredWindows.map((win) => {
    const summaries = (win.tabs ?? []).map(buildTabSummary);
    summaries.sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }));
    summaries.forEach((summary) => tabSummaries.push(summary));

    return {
      windowId: win.id,
      isIncognito: win.incognito,
      tabs: summaries
    };
  });

  const duplicateGroups = buildDuplicateGroups(tabSummaries);
  logInfo('Fetched tab summaries', {
    windowCount: windowPayloads.length,
    tabCount: tabSummaries.length,
    duplicateGroupCount: duplicateGroups.length,
    incognitoRequested: includeIncognito,
    incognitoAllowed
  });

  return createSuccessEnvelope({
    windows: windowPayloads,
    duplicateGroups,
    incognitoAccessAllowed: incognitoAllowed
  });
}

async function handleCloseDuplicateTabs(request) {
  const groupId = request?.groupId;
  const tabIdsToClose = Array.isArray(request?.tabIdsToClose) ? request.tabIdsToClose : [];
  const keepTabId = request?.keepTabId;

  if (!groupId) {
    return createErrorEnvelope('Missing duplicate group identifier');
  }
  if (typeof keepTabId !== 'number') {
    return createErrorEnvelope('Missing keepTabId value');
  }
  if (!tabIdsToClose.length) {
    return createErrorEnvelope('No duplicate tabs provided to close');
  }
  if (tabIdsToClose.includes(keepTabId)) {
    return createErrorEnvelope('Cannot close the tab reserved to remain open');
  }

  try {
    await chrome.tabs.remove(tabIdsToClose);
    logInfo('Closed duplicate tabs', {
      groupId,
      keepTabId,
      closedTabIds: tabIdsToClose
    });
    return createSuccessEnvelope({ closedTabIds: tabIdsToClose });
  } catch (error) {
    logError('Failed to close duplicate tabs', {
      error: error?.message,
      groupId,
      keepTabId,
      tabIdsToClose
    });
    return createErrorEnvelope(error?.message ?? 'Failed to close duplicate tabs');
  }
}

async function handleLoadPreferences() {
  const stored = await chrome.storage.local.get('tabManagerPrefs');
  return createSuccessEnvelope({
    ...DEFAULT_PREFERENCES,
    ...(stored.tabManagerPrefs ?? {})
  });
}

async function handleSavePreferences(request) {
  const { preferences } = request ?? {};
  if (!preferences) {
    return createErrorEnvelope('Missing preferences payload');
  }

  const merged = {
    ...DEFAULT_PREFERENCES,
    ...preferences
  };
  await chrome.storage.local.set({ tabManagerPrefs: merged });
  logInfo('Preferences saved', merged);
  return createSuccessEnvelope({ saved: true });
}

function isIncognitoAccessAllowed() {
  return new Promise((resolve) => {
    if (!chrome.extension?.isAllowedIncognitoAccess) {
      resolve(false);
      return;
    }
    chrome.extension.isAllowedIncognitoAccess((allowed) => resolve(Boolean(allowed)));
  });
}
