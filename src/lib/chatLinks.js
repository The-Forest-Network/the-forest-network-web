// Turns a chat link from one of our emails into links that open The Forest Network.
//
// Synapse writes the links as /village/open/#/room/<room>[/<event>]. The part after
// the # never leaves the browser, so our web host doesn't see which room it is.

const WEB_CLIENT = 'https://village.theforestnetwork.earth';
const ANDROID_PACKAGE = 'earth.theforestnetwork.village.android';
const IOS_SCHEME = 'earth.theforestnetwork.village';

// Strict on purpose: anyone can write a link to this page, and these end up in a
// link that launches an app. Nothing here can close or extend the Android one.
const CHAT = /^#\/room\/(![\w.~+/=:-]+?)(?:\/(\$[\w.~+/=:-]+))?$/;

// Names our package, so Element X can't take the link. Without that app the browser
// goes back to the page, marked so that it can say the app is missing.
const androidLink = (androidPackage, target, page) =>
  `intent://room/${target}#Intent;scheme=element;package=${androidPackage};` +
  `S.browser_fallback_url=${encodeURIComponent(`${page}?app=missing#/room/${target}`)};end`;

/**
 * The links for a chat, or null if the address doesn't name one.
 * @param {string} hash the part of the address from the # on
 * @param {string} page the address of the page itself, without that part
 */
export function chatLinks(hash, page) {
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
    android: androidLink(ANDROID_PACKAGE, target, page),
    // The builds testers install from our builds page are a separate app.
    androidDebug: androidLink(`${ANDROID_PACKAGE}.debug`, target, page),
    // Our app's own scheme, as iOS gives matrix: links to Element X if it's installed.
    // App versions that can't read the room treat the rest as a sign-in link, which
    // they ignore, so the app just opens. Without that part they may reopen a link
    // they don't know over and over. Keep it until nobody uses 1.0.2 or earlier.
    ios: `${IOS_SCHEME}://mobile.element.io/?account_provider=matrix.theforestnetwork.earth#/room/${target}`,
  };
}

/** Which of the links suits this device: 'android', 'ios' or 'web'. */
export function platform({ userAgent, maxTouchPoints = 0 }) {
  if (/Android/i.test(userAgent)) return 'android';
  // iPads call themselves Macs, but no Mac has a touch screen.
  if (/iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)) return 'ios';
  return 'web';
}
