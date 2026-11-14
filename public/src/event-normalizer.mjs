const MAX_NAME = 22;
const MAX_CHAT = 120;
const MAX_ID = 96;
const MONEY_FIELDS = new Set(['coins', 'diamonds', 'price', 'revenue', 'currency', 'thb']);
const UNSPEAKABLE = /(?:\b(?:fuck|nigger|kill yourself)\b|ตายห่า|ฆ่าตัวตาย|ที่อยู่|เบอร์โทร)/i;

/** Remove links, markup, and text that must never reach speech. */
export function sanitizeChatText(value) {
  const cleaned = String(value ?? '')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .replace(/[\u200b-\u200d\ufeff]/g, '')
    .replace(/https?:\/\/\S+/gi, '[link]')
    .replace(/[<>]/g, '')
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .slice(0, MAX_CHAT);
  if (!cleaned || UNSPEAKABLE.test(cleaned)) return { text: '', speakable: false, filtered: Boolean(cleaned) };
  return { text: cleaned, speakable: true, filtered: false };
}

function boundedString(value, field, max, { allowEmpty = false } = {}) {
  if (typeof value !== 'string') throw new TypeError(`${field} must be text`);
  const cleaned = value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);
  if (!allowEmpty && !cleaned) throw new TypeError(`${field} is required`);
  return cleaned;
}

function viewerOf(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError('viewer must be an object');
  }
  const providerUserId = value.providerUserId == null
    ? null
    : boundedString(value.providerUserId, 'viewer.providerUserId', 128);
  const displayName = boundedString(value.displayName, 'viewer.displayName', MAX_NAME)
    .replace(/[<>]/g, '') || 'Viewer';
  const viewer = { providerUserId, displayName };
  if (value.avatarRef != null) {
    const ref = boundedString(value.avatarRef, 'viewer.avatarRef', 256);
    // Local assets only: no remote fetches, absolute paths, or directory traversal.
    if (!/^assets\/[A-Za-z0-9_./-]+\.(?:png|jpe?g|webp)$/i.test(ref) || ref.split('/').includes('..')) throw new TypeError('viewer.avatarRef must be a local asset reference');
    viewer.avatarRef = ref;
  }
  return viewer;
}

function commonFields(input) {
  const eventId = boundedString(input.eventId, 'eventId', MAX_ID);
  if (!/^[A-Za-z0-9:_-]+$/.test(eventId)) throw new TypeError('eventId has unsupported characters');
  if (!Number.isSafeInteger(input.timestampMs) || input.timestampMs < 0) {
    throw new TypeError('timestampMs must be a nonnegative integer');
  }
  return { eventId, timestampMs: input.timestampMs, viewer: viewerOf(input.viewer) };
}

/** Validate and copy the local provider-neutral event contract. Money fields are rejected. */
export function normalizeLiveEvent(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new TypeError('event must be an object');
  }
  for (const key of Object.keys(input)) {
    if (MONEY_FIELDS.has(key.toLowerCase())) throw new TypeError('Gift price and revenue fields are not part of this contract');
  }
  const common = commonFields(input);
  switch (input.type) {
    case 'gift': {
      if (!Number.isSafeInteger(input.count) || input.count < 1 || input.count > 10000) {
        throw new TypeError('gift count must be an integer from 1 to 10000');
      }
      if (typeof input.streakFinal !== 'boolean') throw new TypeError('gift streakFinal is required');
      return {
        ...common,
        type: 'gift',
        giftId: boundedString(input.giftId, 'giftId', 128),
        giftName: boundedString(input.giftName, 'giftName', 80),
        count: input.count,
        streakFinal: input.streakFinal,
      };
    }
    case 'chat':
      return { ...common, type: 'chat', text: boundedString(input.text, 'text', MAX_CHAT) };
    case 'follow':
      return { ...common, type: 'follow' };
    case 'mock': {
      const actions = new Set(['intro', 'solo', 'party', 'chaos']);
      if (!actions.has(input.action)) throw new TypeError('unsupported mock action');
      return { ...common, type: 'mock', action: input.action };
    }
    default:
      throw new TypeError('unsupported event type');
  }
}

export const EVENT_LIMITS = Object.freeze({ maxName: MAX_NAME, maxChat: MAX_CHAT, maxId: MAX_ID });
