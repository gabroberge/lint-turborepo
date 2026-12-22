---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/no-app-token-lookup`, which reports `APP_GUARD`, `APP_PIPE`, `APP_FILTER` and `APP_INTERCEPTOR` of `@nestjs/core` used as the argument of `@Inject()`, in the `inject` of a factory provider, or as the token of `get()` or `resolve()` on a receiver the file shows to be a Nest container. A provider registered under one of them is a global enhancer and cannot be retrieved. It is an error in `recommended`.
