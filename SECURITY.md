# Security

## Report a problem

Please don't open a public issue. Use [**Report a vulnerability**](https://github.com/veniplex/marvel-cinematic-universe-guide/security/advisories/new), only the maintainer can read it. Tell us what happens and how to repeat it.

We fix it, publish the fix, and then say what it was, with your name if you like. There is no bounty, only gratitude.

Only the version on [mcu.guide](https://www.mcu.guide) gets fixes.

## How the site protects you

- Without an account, your progress stays in your browser.
- Sign-in runs through Firebase Authentication. The site never sees a password.
- The database rules ([firestore.rules](firestore.rules)) let every account read and change only its own data.
- The browser talks to Google only after you press a sign-in button, or if you are signed in already.
- The Firebase values in the pages are meant to be public. They say which project is asking and open nothing.

Not a vulnerability: the public Firebase values, or things that need an attacker who already controls your browser.
