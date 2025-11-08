function createCorrelationId(windowId, tabId) {
  const base = Date.now().toString(36);
  const win = typeof windowId === 'number' ? `w${windowId}` : 'w-';
  const tab = typeof tabId === 'number' ? `t${tabId}` : 't-';
  return `${base}-${win}-${tab}`;
}

export function logInfo(message, context = {}) {
  console.info(formatMessage('INFO', message, context));
}

export function logWarn(message, context = {}) {
  console.warn(formatMessage('WARN', message, context));
}

export function logError(message, context = {}) {
  console.error(formatMessage('ERROR', message, context));
}

function formatMessage(level, message, context) {
  const { windowId = null, tabId = null, correlationId = createCorrelationId(windowId, tabId), ...rest } = context;
  return JSON.stringify({
    level,
    message,
    windowId,
    tabId,
    correlationId,
    timestamp: new Date().toISOString(),
    ...rest
  });
}
