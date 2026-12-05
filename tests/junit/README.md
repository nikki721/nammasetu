# NammaSetu JUnit tests

JUnit Jupiter owns test discovery, parameterized cases, the preview server, pass/fail reporting and XML output. Playwright exercises the production React app in Chromium. A small TypeScript assertion runner imports the original business logic directly through tsx. The tests use fresh browser profiles and scripted demo data.

## Run

Use Node.js 22.12+ (or the project's supported Node.js 20.19+), Java 17+, npm, Bash, curl and sha256sum. A JDK is preferred. The runner can compile with a pinned Eclipse compiler when only a JRE is available.

```sh
npm ci
npx playwright install chromium
npm run test:junit
```

For an existing Chromium executable, skip the browser download and use `CHROMIUM_PATH=/path/to/chromium npm run test:junit`. The build and first test run need access to the npm and Maven repositories. The runner verifies downloaded JARs against pinned SHA-256 checksums.

## Coverage

| JUnit cases | What they exercise |
| --- | --- |
| 5 application layout cases | Public and protected routes, role selection, legacy redirects, and overflow in English and Kannada |
| 4 demo layout cases | Each chapter and its media, responsive fit, and fallback when narration is unavailable |
| 4 TypeScript rule cases | Report validation and IDs, image input rules, assessment and duplicate filtering, and timeline state |
| 3 browser workflows | Report submission, photo persistence, notifications and admin review; role isolation, community and worker tasks; all nine demo chapters, playback and language controls |

Reports are in `tests/junit/build/reports/`. Browser failure logs and preview logs are under `tests/junit/build/`. The suite covers the implemented browser prototype. It uses mocked narration voices and file uploads, and exercises neither actual smartphone cameras nor external services.
