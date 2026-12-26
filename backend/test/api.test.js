import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

let mongo;
let server;
let base;

// 1x1 transparent PNG
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

async function call(method, path, { token, json, form } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(json && { 'Content-Type': 'application/json' }),
    },
    body: json ? JSON.stringify(json) : form,
  });
  const isJson = res.headers.get('content-type')?.includes('json');
  return { status: res.status, headers: res.headers, body: isJson ? await res.json() : null };
}

const signup = async (username) => {
  const json = { username, email: `${username}@example.com`, password: 'password123' };
  return (await call('POST', '/auth/signup', { json })).body.token;
};

const post = (token, { text, image } = {}) => {
  const form = new FormData();
  if (text) form.set('text', text);
  if (image) form.set('width', '640');
  if (image) form.set('image', new Blob([image], { type: 'image/png' }), 'a.png');
  return call('POST', '/posts', { token, form });
};

before(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri('test');
  process.env.JWT_SECRET = 'test-secret';
  const { connectDb } = await import('../src/config/db.js');
  const { app } = await import('../src/app.js');
  await connectDb(process.env.MONGODB_URI);
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  server?.closeAllConnections();
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

test('signup, login and duplicate accounts', async () => {
  const token = await signup('asha');
  assert.ok(token);
  const login = (json) => call('POST', '/auth/login', { json });
  assert.equal((await login({ email: 'ASHA@example.com', password: 'password123' })).status, 200);
  assert.equal((await login({ email: 'asha@example.com', password: 'wrong' })).status, 401);
  assert.equal((await login({ email: { $ne: null }, password: 'password123' })).status, 401);

  const again = (json) => call('POST', '/auth/signup', { json });
  const name = await again({ username: 'ASHA', email: 'new@example.com', password: 'password123' });
  assert.equal(name.status, 409);
  assert.match(name.body.message, /username/);
  const mail = await again({ username: 'other', email: 'asha@example.com', password: 'password123' });
  assert.equal(mail.status, 409);

  const me = await call('GET', '/auth/me', { token });
  assert.equal(me.body.user.username, 'asha');
  assert.equal(me.body.user.passwordHash, undefined);
});

test('a post needs text or an image, and accepts either or both', async () => {
  const token = await signup('poster');
  assert.equal((await post(token)).status, 400);
  assert.equal((await post(null, { text: 'hi' })).status, 401);
  assert.equal((await post(token, { text: 'only text' })).body.post.imageUrl, null);
  assert.equal((await post(token, { image: Buffer.from('<script>not an image</script>') })).status, 400);
  assert.equal((await post(token, { image: Buffer.alloc(2 * 1024 * 1024 + 1) })).status, 413);
  assert.equal((await post(token, { text: 'both', image: PNG })).status, 201);

  const created = (await post(token, { image: PNG })).body.post;
  assert.deepEqual([created.imageWidth, created.imageHeight], [640, null]);
  const image = await call('GET', created.imageUrl.replace('/api', ''));
  assert.equal(image.status, 200);
  assert.equal(image.headers.get('content-type'), 'image/png');
});

test('likes count once per user, even with simultaneous requests', async () => {
  const [a, b] = [await signup('liker_a'), await signup('liker_b')];
  const { _id } = (await post(a, { text: 'like me' })).body.post;
  await Promise.all(Array.from({ length: 5 }, () => call('PUT', `/posts/${_id}/like`, { token: a })));
  assert.equal((await call('PUT', `/posts/${_id}/like`, { token: b })).body.likesCount, 2);

  const { body } = await call('GET', `/posts/${_id}/likes`);
  assert.deepEqual(body.likes.map((like) => like.username), ['liker_b', 'liker_a']);

  await call('DELETE', `/posts/${_id}/like`, { token: a });
  assert.equal((await call('DELETE', `/posts/${_id}/like`, { token: a })).body.likesCount, 1);
  const mine = (await call('GET', '/posts', { token: b })).body.posts.find((p) => p._id === _id);
  assert.equal(mine.likedByMe, true);
});

test('comments store the username and page backwards from the newest', async () => {
  const token = await signup('talker');
  const { _id } = (await post(token, { text: 'discuss' })).body.post;
  const path = `/posts/${_id}/comments`;
  assert.equal((await call('POST', path, { token, json: { text: '  ' } })).status, 400);
  for (let i = 1; i <= 12; i += 1) await call('POST', path, { token, json: { text: `c${i}` } });

  const first = (await call('GET', path)).body;
  assert.deepEqual([first.comments[0].text, first.comments.at(-1).text], ['c3', 'c12']);
  assert.equal(first.comments[0].username, 'talker');
  assert.equal(first.hasMore, true);
  const older = (await call('GET', `${path}?offset=10`)).body;
  assert.deepEqual(older.comments.map((c) => c.text), ['c1', 'c2']);
  assert.equal(older.hasMore, false);
});

test('every feed ordering pages through each post exactly once', async () => {
  const total = await mongoose.connection.collection('posts').countDocuments();
  for (const sort of ['latest', 'likes', 'comments']) {
    const seen = [];
    let cursor = '';
    do {
      const { body } = await call('GET', `/posts?sort=${sort}&limit=2&cursor=${cursor}`);
      seen.push(...body.posts);
      cursor = body.nextCursor;
    } while (cursor);
    assert.equal(seen.length, total, sort);
    assert.equal(new Set(seen.map((p) => p._id)).size, total, sort);
    if (sort !== 'latest') {
      const counts = seen.map((p) => p[`${sort}Count`]);
      assert.deepEqual(counts, counts.toSorted((x, y) => y - x));
    }
  }
  assert.equal((await call('GET', '/posts?cursor=nonsense')).status, 400);
});

test('only the author can delete a post', async () => {
  const [owner, other] = [await signup('owner'), await signup('intruder')];
  const { _id } = (await post(owner, { text: 'mine' })).body.post;
  assert.equal((await call('DELETE', `/posts/${_id}`, { token: other })).status, 404);
  assert.equal((await call('DELETE', `/posts/${_id}`, { token: owner })).status, 204);
  assert.equal((await call('GET', `/posts/${_id}/likes`)).status, 404);
});

test('only users and posts collections exist', async () => {
  const names = (await mongoose.connection.db.listCollections().toArray()).map((c) => c.name);
  assert.deepEqual(names.sort(), ['posts', 'users']);
});
