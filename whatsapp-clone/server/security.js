const MAX_FIREBASE_ID_TOKEN_LENGTH = 8192;
const VERIFICATION_TIMEOUT_MS = 5000;

async function verifyFirebaseIdToken(
  idToken,
  {
    apiKey = process.env.FIREBASE_API_KEY,
    fetchImpl = globalThis.fetch,
    timeoutMs = VERIFICATION_TIMEOUT_MS,
  } = {},
) {
  if (!apiKey) throw new Error('Firebase authentication is not configured.');
  if (
    typeof idToken !== 'string' ||
    idToken.length === 0 ||
    idToken.length > MAX_FIREBASE_ID_TOKEN_LENGTH
  ) {
    throw new Error('Invalid Firebase ID token.');
  }
  if (typeof fetchImpl !== 'function') {
    throw new Error('Firebase token verification is unavailable.');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
        signal: controller.signal,
      },
    );

    if (!response.ok) throw new Error('Firebase rejected the token.');
    const payload = await response.json();
    const user = Array.isArray(payload?.users) ? payload.users[0] : null;
    if (!user || typeof user.localId !== 'string' || user.localId.length === 0) {
      throw new Error('Firebase returned no verified user.');
    }

    return {
      uid: user.localId,
      email: typeof user.email === 'string' ? user.email : null,
      displayName: typeof user.displayName === 'string' ? user.displayName : null,
    };
  } catch {
    throw new Error('Firebase token verification failed.');
  } finally {
    clearTimeout(timeout);
  }
}

function createSocketAuthMiddleware(verify = verifyFirebaseIdToken) {
  return async (socket, next) => {
    try {
      const token = socket.handshake?.auth?.token;
      const user = await verify(token);
      if (!user || typeof user.uid !== 'string' || user.uid.length === 0) {
        throw new Error('Authentication required.');
      }

      socket.data.user = user;
      next();
    } catch {
      next(new Error('Authentication required.'));
    }
  };
}

module.exports = { createSocketAuthMiddleware, verifyFirebaseIdToken };