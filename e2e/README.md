# Browser journeys

These test the booking worker over HTTP from Chromium. The local adapter grants rate limits and provides no calendar or mail credentials. Run from this directory.

```sh
bun install --frozen-lockfile
./node_modules/.bin/playwright-core install chromium-headless-shell
bun run test:e2e
```

Use `bun run ui` for individual tests and recordings. The runner starts local services and refuses to reuse an occupied port.
