const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { createSocketAuthMiddleware, verifyFirebaseIdToken } = require('./security');

test('Firebase verification rejects missing and oversized tokens before network access', async () => {
  let fetchCalls = 0;
  const fetchImpl = async () => {
    fetchCalls += 1;
    throw new Error('Unexpected request');
  };

  await assert.rejects(verifyFirebaseIdToken('', { apiKey: 'public-key', fetchImpl }));
  await assert.rejects(verifyFirebaseIdToken('x'.repeat(8193), { apiKey: 'public-key', fetchImpl }));
  assert.equal(fetchCalls, 0);
});

test('Firebase ID tokens are verified remotely and resolve to the verified account', async () => {
  let requestUrl;
  let requestOptions;
  const identity = await verifyFirebaseIdToken('firebase-id-token', {
    apiKey: 'public-key',
    fetchImpl: async (url, options) => {
      requestUrl = url;
      requestOptions = options;
      return {
        ok: true,
        json: async () => ({ users: [{ localId: 'verified-uid', email: 'person@example.com' }] }),
      };
    },
  });

  assert.match(requestUrl, /^https:\/\/identitytoolkit\.googleapis\.com\/v1\/accounts:lookup\?/);
  assert.equal(requestOptions.method, 'POST');
  assert.equal(JSON.parse(requestOptions.body).idToken, 'firebase-id-token');
  assert.equal(identity.uid, 'verified-uid');
  assert.equal(identity.email, 'person@example.com');
});

test('Firebase verification rejects invalid or incomplete provider responses', async () => {
  await assert.rejects(
    verifyFirebaseIdToken('bad-token', {
      apiKey: 'public-key',
      fetchImpl: async () => ({ ok: false }),
    }),
    /verification failed/i,
  );
  await assert.rejects(
    verifyFirebaseIdToken('bad-response', {
      apiKey: 'public-key',
      fetchImpl: async () => ({ ok: true, json: async () => ({ users: [] }) }),
    }),
    /verification failed/i,
  );
});

test('socket middleware rejects unauthenticated connections and stores verified identity', async () => {
  const verify = async (token) => {
    if (token !== 'valid-token') throw new Error('Invalid');
    return { uid: 'verified-uid' };
  };
  const middleware = createSocketAuthMiddleware(verify);
  const unauthenticated = { handshake: { auth: {} }, data: {} };
  const acceptedSocket = { handshake: { auth: { token: 'valid-token' } }, data: {} };

  await new Promise((resolve) => {
    middleware(unauthenticated, (error) => {
      assert.match(error.message, /authentication required/i);
      resolve();
    });
  });
  await new Promise((resolve, reject) => {
    middleware(acceptedSocket, (error) => {
      if (error) return reject(error);
      assert.equal(acceptedSocket.data.user.uid, 'verified-uid');
      resolve();
    });
  });
});

test('Socket.IO installs identity verification before accepting connections', () => {
  const serverSource = fs.readFileSync(path.join(__dirname, 'index.js'), 'utf8');
  const authMiddlewarePosition = serverSource.indexOf(
    'io.use(createSocketAuthMiddleware(verifyFirebaseIdToken))',
  );
  const connectionHandlerPosition = serverSource.indexOf("io.on('connection'");

  assert.notEqual(authMiddlewarePosition, -1);
  assert.ok(authMiddlewarePosition < connectionHandlerPosition);
});