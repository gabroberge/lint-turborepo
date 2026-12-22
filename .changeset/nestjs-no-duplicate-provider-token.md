---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/no-duplicate-provider-token`, which reports a provider whose token an earlier entry of the same `providers` array already registers: Nest keeps the last one and drops the others. Tokens are compared by what they are bound to, and several providers under `APP_GUARD`, `APP_PIPE`, `APP_FILTER` or `APP_INTERCEPTOR` of `@nestjs/core` are accepted. It is an error in `recommended`.
