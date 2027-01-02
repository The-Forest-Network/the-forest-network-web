// Turns a chat link from one of our emails into links that open The Forest Network.
//
// Synapse writes the links as /village/open/#/room/<room>[/<event>]. The part after
// the # never leaves the browser, so our web host doesn't see which room it is.

const WEB_CLIENT = 'https://village.theforestnetwork.earth';
// Registered by our iOS and Android apps.
const APP_SCHEME = 'theforestnetwork';

// Strict on purpose: anyone can write a link to this page, and these end up in a
// link that launches an app.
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
    app: `${APP_SCHEME}://room/${target}`,
    // For computers only: the web client doesn't support phones or tablets.
    web: `${WEB_CLIENT}/#/room/${target}`,
  };
}

/** What kind of device this is: 'android', 'ios' or 'web'. */
export function platform({ userAgent, maxTouchPoints = 0 }) {
  if (/Android/i.test(userAgent)) return 'android';
  // iPads call themselves Macs, but no Mac has a touch screen.
  if (/iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)) return 'ios';
  return 'web';
}
