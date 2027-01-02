// Turns a chat link from one of our emails into links that open The Forest Network.
//
// Synapse writes the links as /village/open/#/room/<room>[/<event>]. The part after
// the # never leaves the browser, so our web host doesn't see which room it is.

const WEB_CLIENT = 'https://village.theforestnetwork.earth';
const THIS_PAGE = 'https://theforestnetwork.earth/village/open/';
const ANDROID_PACKAGE = 'earth.theforestnetwork.village.android';

// Strict on purpose: anyone can write a link to this page, and these end up in a
// link that launches an app. Nothing here can close or extend the Android one.
const CHAT = /^#\/room\/(![\w.~+/=:-]+?)(?:\/(\$[\w.~+/=:-]+))?$/;

/** The links for a chat, or null if the address doesn't name one. */
export function chatLinks(hash) {
  let decoded;
  try {
    decoded = decodeURIComponent(hash);
  } catch {
    return null;
  }
  const match = CHAT.exec(decoded);
  if (!match) return null;
  const [, room, event] = match;
  const target = event ? `${room}/${event}` : room;

  return {
    // For computers only: the web client doesn't support phones or tablets.
    web: `${WEB_CLIENT}/#/room/${target}`,
    // Names our package, so Element X can't take the link. Without
    // the app it comes back here, where the page says how to get it.
    android:
      `intent://room/${target}#Intent;scheme=element;package=${ANDROID_PACKAGE};` +
      `S.browser_fallback_url=${encodeURIComponent(`${THIS_PAGE}#/room/${target}`)};end`,
    // Shared with other Matrix apps. Released versions of ours can't open anything
    // more specific; once the version that reads /village/open links is out, use
    // earth.theforestnetwork.village://open#/room/<target> instead.
    ios:
      `matrix:roomid/${encodeURIComponent(room.slice(1))}` +
      (event ? `/e/${encodeURIComponent(event.slice(1))}` : ''),
  };
}

/** Which of the links suits this device: 'android', 'ios' or 'web'. */
export function platform({ userAgent, maxTouchPoints = 0 }) {
  if (/Android/i.test(userAgent)) return 'android';
  // iPads call themselves Macs, but no Mac has a touch screen.
  if (/iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)) return 'ios';
  return 'web';
}
