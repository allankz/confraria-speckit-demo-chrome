const TRACKING_PARAMS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
  'gclid',
  'fbclid',
  'mc_eid',
  'mc_cid'
]);

export function normalizeUrl(rawUrl) {
  if (!rawUrl) {
    return '';
  }

  let url;
  try {
    url = new URL(rawUrl);
  } catch (error) {
    console.warn('[tab-utils] Failed to parse URL', rawUrl, error);
    return rawUrl;
  }

  url.hash = '';

  const params = url.searchParams;
  for (const key of [...params.keys()]) {
    if (TRACKING_PARAMS.has(key.toLowerCase())) {
      params.delete(key);
    }
  }
  url.search = params.toString();

  url.hostname = url.hostname.toLowerCase();
  if ((url.protocol === 'http:' && url.port === '80') || (url.protocol === 'https:' && url.port === '443')) {
    url.port = '';
  }

  return url.toString();
}

export function createDuplicateGroupId(normalizedUrl) {
  const seed = normalizedUrl ?? '';
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return `grp_${Math.abs(hash).toString(36)}`;
}

export function buildTabSummary(tab) {
  const normalizedUrl = normalizeUrl(tab.url ?? tab.pendingUrl ?? '');
  return {
    tabId: tab.id,
    windowId: tab.windowId,
    title: truncate(tab.title ?? '', 100),
    originalUrl: tab.url ?? '',
    normalizedUrl,
    pinned: Boolean(tab.pinned),
    groupId: null,
    lastUpdatedUtc: new Date().toISOString()
  };
}

export function groupByNormalizedUrl(tabSummaries) {
  const groups = new Map();
  tabSummaries.forEach((summary) => {
    const key = summary.normalizedUrl;
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key).push(summary);
  });
  return groups;
}

export function buildDuplicateGroups(tabSummaries) {
  const grouped = groupByNormalizedUrl(tabSummaries);
  const duplicateGroups = [];

  for (const [normalizedUrl, summaries] of grouped.entries()) {
    if (summaries.length < 2) {
      continue;
    }

    const groupId = createDuplicateGroupId(normalizedUrl);
    summaries.forEach((summary) => {
      summary.groupId = groupId;
    });

    const isPinnedGroup = summaries.every((summary) => summary.pinned);
    duplicateGroups.push({
      groupId,
      normalizedUrl,
      displayUrl: normalizedUrl.replace(/^https?:\\/\\//, ''),
      isPinnedGroup,
      tabIds: summaries.map((summary) => summary.tabId),
      firstSeenUtc: new Date().toISOString()
    });
  }

  return duplicateGroups;
}

export function truncate(value, maxLength) {
  if (!value || value.length <= maxLength) {
    return value;
  }
  return `${value.slice(0, maxLength - 1)}…`;
}
