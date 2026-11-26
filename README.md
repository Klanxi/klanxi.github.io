# Klanxi Games
Official games website. Business products on klanxi.com are separate.

## Publishing
Settings → Pages → Deploy from a branch → main → / (root). Enable HTTPS. No build dependencies.
- Catalog: https://klanxi.github.io/
- Nine: https://klanxi.github.io/game9/
- Privacy (existing Google Play URL): https://klanxi.github.io/game9/game9.html
- Support: https://klanxi.github.io/game9/support.html
- AdMob: https://klanxi.github.io/app-ads.txt

Keep app-ads.txt and Google verification at root. Verify every URL is public and returns HTTP 200; app-ads.txt must be plain text. Set the developer website in the Google Play listing to https://klanxi.github.io/ and request AdMob recrawl.

## Release privacy checklist
Verify production SDKs and Firebase/AdMob settings including retention, sharing, consent and audience. Update Play Data safety, in-app privacy link, Android UMP and analytics consent where required, and iOS privacy declarations. Review policy against actual settings before each release.

The repository contains a `.nojekyll` marker and a permissive `robots.txt`. The publisher record and existing Google verification file are intentionally preserved.
