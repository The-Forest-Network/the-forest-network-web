import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chatLinks, platform } from '../src/lib/chatLinks.js';

const ROOM = '!abcDEF123:theforestnetwork.earth';
const EVENT = '$a-b_c123';

test('a message link opens the message in the app, or the web client', () => {
  assert.deepEqual(chatLinks(`#/room/${ROOM}/${EVENT}`), {
    app: `theforestnetwork://room/${ROOM}/${EVENT}`,
    web: `https://village.theforestnetwork.earth/#/room/${ROOM}/${EVENT}`,
  });
});

test('a room link has no message part', () => {
  assert.deepEqual(chatLinks(`#/room/${ROOM}`), {
    app: `theforestnetwork://room/${ROOM}`,
    web: `https://village.theforestnetwork.earth/#/room/${ROOM}`,
  });
});

test('newer room IDs, which have no server name, work', () => {
  assert.equal(chatLinks(`#/room/!abc-_9/${EVENT}`).web, `https://village.theforestnetwork.earth/#/room/!abc-_9/${EVENT}`);
});

test('links that an email app has percent-encoded work', () => {
  assert.deepEqual(chatLinks(`#/room/${encodeURIComponent(ROOM)}/${encodeURIComponent(EVENT)}`), chatLinks(`#/room/${ROOM}/${EVENT}`));
});

test('anything else is refused', () => {
  for (const hash of ['', '#', '#/room/', '#/user/@a:b.c', '#/room/abc', '#/room/%', `#/room/${ROOM};package=com.evil;end`,
    `#/room/${ROOM}%3Bpackage%3Dcom.evil`, `#/room/${ROOM}#Intent`, `#/room/${ROOM}"onclick=x`, `#/room/${ROOM}?a=b`]) {
    assert.equal(chatLinks(hash), null, hash);
  }
});

test('devices get the right link', () => {
  const is = (userAgent, maxTouchPoints) => platform({ userAgent, maxTouchPoints });
  assert.equal(is('Mozilla/5.0 (Linux; Android 16; Pixel 9)'), 'android');
  assert.equal(is('Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X)', 5), 'ios');
  assert.equal(is('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5), 'ios');
  assert.equal(is('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0), 'web');
  assert.equal(is('Mozilla/5.0 (X11; Linux x86_64)'), 'web');
});
