# untilnokidinneed.org

A private page behind a password.

- `index.html` is a built file. The page content inside it is encrypted (AES-256-GCM, key derived with PBKDF2). Only the "Private page" screen can be read without the password. The password is not in this repo.
- `scene.js` is the page's 3D scene. It bundles three.js (MIT License, copyright three.js authors). The build gives three.js the browser's own random source for its object ids, so code scanners do not flag them.
- There is no build step here. The source is kept in a private repo, so do not edit these files by hand.
- The page asks search engines not to index it.
