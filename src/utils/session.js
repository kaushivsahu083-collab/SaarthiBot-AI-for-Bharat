const SESSION_KEY = "saarthibot-session-id";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function createSessionId() {
  if (!globalThis.crypto?.randomUUID) {
    throw new Error("This browser cannot securely start a conversation.");
  }

  return globalThis.crypto.randomUUID();
}

export function getSessionId() {
  const storedId = globalThis.sessionStorage.getItem(SESSION_KEY);
  if (storedId && UUID_PATTERN.test(storedId)) {
    return storedId;
  }

  return resetSessionId();
}

export function resetSessionId() {
  const sessionId = createSessionId();
  globalThis.sessionStorage.setItem(SESSION_KEY, sessionId);
  return sessionId;
}
