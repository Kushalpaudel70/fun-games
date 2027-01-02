# Security Policy

## Supported Versions

| Version | Supported |
| --- | --- |
| `1.1.x` | Yes |

## Firebase Client Config Note
`public/firebase-bundle.js` contains a standard public Firebase Web App configuration (`apiKey`, `projectId`) used only to identify the Firebase project from the browser. Access control is enforced strictly server-side by `firestore.rules` (validated via `npm run lint:rules`), not by hiding the public web config. No private service-account keys or admin secrets exist in this repository.

## Reporting a Vulnerability
Please report any security issue (such as Firestore rules bypasses or XSS in leaderboard display names) privately to **Kushal Paudel** at `prof.kushal@gmail.com` or via GitHub Private Vulnerability Reporting on `https://github.com/Kushalpaudel70/fun-games`.
