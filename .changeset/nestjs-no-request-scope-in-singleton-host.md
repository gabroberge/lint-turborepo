---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/no-request-scope-in-singleton-host`, which reports a Passport strategy (a class extending `PassportStrategy()` of `@nestjs/passport`) or a class with `@Cron()`, `@Interval()` or `@Timeout()` methods of `@nestjs/schedule` that is request-scoped: Nest never instantiates it, so the strategy is absent and the methods never run. The scope declared on the class is read from the file. A host in the default scope is also reported on each constructor parameter that makes it request-scoped for certain: a class of the project that declares the request scope, a class that injects one at any depth, or the `REQUEST` token. That part reads the `tsconfig.json` project of the file, and abstains for custom tokens, for a class a provider object is registered under, and when a module of the project cannot be read in full. It is an error in `recommended`, without fix.
