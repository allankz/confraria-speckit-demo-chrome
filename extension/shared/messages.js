export const MESSAGE_TYPES = Object.freeze({
  FETCH_TABS: 'FETCH_TABS',
  CLOSE_DUPLICATE_TABS: 'CLOSE_DUPLICATE_TABS',
  LOAD_PREFERENCES: 'LOAD_PREFERENCES',
  SAVE_PREFERENCES: 'SAVE_PREFERENCES'
});

export function createSuccessEnvelope(data = null) {
  return {
    success: true,
    data,
    error: null
  };
}

export function createErrorEnvelope(errorMessage) {
  return {
    success: false,
    data: null,
    error: errorMessage
  };
}

export function validateMessageType(type) {
  return Object.values(MESSAGE_TYPES).includes(type);
}
