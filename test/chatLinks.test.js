import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chatLinks as linksFor, platform } from '../src/lib/chatLinks.js';

const ROOM = '!abcDEF123:theforestnetwork.earth';
const EVENT = '$a-b_c123';
const PAGE = 'https://theforestnetwork.earth/village/open/';
const chatLinks = (hash) => linksFor(hash, PAGE);

test('a message link opens our Android app by name, and comes back to the page without it', () => {
  const { android } = chatLinks(`#/room/${ROOM}/${EVENT}`);
  assert.equal(
    android,
    `intent://room/${ROOM}/${EVENT}#Intent;scheme=element;package=earth.theforestnetwork.village.android;` +
      `S.browser_fallback_url=${encodeURIComponent(`https://theforestnetwork.earth/village/open/?app=missing#/room/${ROOM}/${EVENT}`)};end`,
  );
});

test('testers can open the debug build, which is a separate app', () => {
  const { android, androidDebug } = chatLinks(`#/room/${ROOM}/${EVENT}`);
  assert.equal(androidDebug, android.replace('village.android;', 'village.android.debug;'));
  assert.notEqual(androidDebug, android);
});

test('a message link uses our own scheme on iOS, so Element X can\'t take it', () => {
  assert.equal(
    chatLinks(`#/room/${ROOM}/${EVENT}`).ios,
    `earth.theforestnetwork.village://mobile.element.io/?account_provider=matrix.theforestnetwork.earth#/room/${ROOM}/${EVENT}`,
  );
});

test('a room link has no message part', () => {
  const links = chatLinks(`#/room/${ROOM}`);
  assert.equal(links.web, `https://village.theforestnetwork.earth/#/room/${ROOM}`);
  assert.ok(links.ios.endsWith(`#/room/${ROOM}`));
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
