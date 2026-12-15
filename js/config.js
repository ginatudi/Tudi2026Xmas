/*
 * Shared play (Firebase). Leave DATABASE_URL empty to run with no network:
 * everything then works on this one device, exactly as before.
 *
 * To turn on shared leaderboard, shared candy jar and Race a Friend:
 *   1. Create a Firebase project and a Realtime Database (see README).
 *   2. Paste the database URL below, for example:
 *      'https://tudi-holiday-games-default-rtdb.firebaseio.com'
 */
window.TudiConfig = {
  DATABASE_URL: 'https://tudi-xmas-2026-default-rtdb.firebaseio.com',
  // Everything for one party lives under this name, so you can start fresh next year.
  EVENT: 'party-2026'
};
