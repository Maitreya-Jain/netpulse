# NetPulse

NetPulse is a client-side internet performance and network diagnostics utility built with React, TypeScript, Vite, Tailwind CSS, Recharts, and Lucide.

## Run locally

Requirements: Node.js 20+ and pnpm 11. From the project directory:

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Vite serves the application on `http://localhost:3000`. For a production build, run `pnpm build`; the static site is emitted to `dist/`.

## Measurements and limitations

Speed tests make timed cross-origin HTTP transfers to the Cloudflare Speed Test endpoint (`speed.cloudflare.com`). Download rate is based on response-body bytes and elapsed browser time; upload rate is based on the selected request payload and elapsed time to the upload response. Quick, Standard, and Detailed profiles transfer different real amounts of data. A completed test also measures five small HTTP request timings. These readings are browser-based estimates, not certified results from a native speed-test client; endpoint conditions, CORS, caches, browser scheduling, local device load, and request overhead affect them. The response timing is not ICMP ping. Stability request failures are not packet loss.

The app can only use browser-compatible connectivity checks and browser-reported connection properties. It cannot directly query the operating system resolver, inspect router settings, scan local devices, read reliable Wi-Fi signal strength, or perform unrestricted ICMP. A hostname test measures a browser request to that host; CORS and the destination's response policy may make an accessible host appear unavailable.

If the external endpoint is inaccessible, a test reports failure and is not saved. No sample or random measurement values are inserted. Dashboard and analytics data come only from actual completed tests stored by this browser.

## Local storage and privacy

Completed measurements are kept in IndexedDB in the current browser profile. Preferences use local storage. There are no accounts or remote database. Clearing browser site data may remove this information. History can be exported to CSV or deleted from the History & Analytics view.

## Deployment

The project is a static Vite site and can be deployed to Vercel or another static host using `pnpm install --frozen-lockfile` as the install command, `pnpm build` as the build command, and `dist` as the output directory. No secrets or application backend are required. Public endpoint use remains subject to browser CORS behavior and the endpoint provider's availability and terms.
