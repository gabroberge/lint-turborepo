---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/prefer-no-content-response`, which reports an HTTP handler whose return type, declared or inferred, is `void`, `undefined`, a promise of them or an alias of these, when it declares no status with `@HttpCode()`: it answers `201` under `@Post()` and `200` otherwise, with an empty body. A handler that injects `@Res()`, `@Response()` or `@Next()`, or stands under `@Redirect()`, `@Render()` or `@Sse()`, is not reported, nor is a return type that can hold a value, `never`, or a type that cannot be resolved. The `statusDecorators` option lists composite decorators that declare a status. The return type is read from the `tsconfig.json` project of the file, and `typescript` is loaded once a handler is left that the file alone does not decide. It is a warning outside `recommended`, without fix.
