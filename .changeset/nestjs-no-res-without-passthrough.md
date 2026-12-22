---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/no-res-without-passthrough`, which reports a value returned by a controller handler that injects `@Res()`, `@Response()` or `@Next()` without `{ passthrough: true }`: Nest does not send it. It is an error in `recommended`. A suggestion adds `passthrough: true` to `@Res()` or `@Response()`.
