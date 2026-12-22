---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/no-duplicate-decorators`, which reports a decorator that stores one value when it is applied more than once on the same class, member or parameter: `Catch`, `Controller`, `Global`, `HttpCode`, `Injectable`, `Module`, `Redirect`, `Render`, `Sse`, `Version` and the HTTP method decorators, taken as one group. The `additionalDecorators` option adds names to that list. It is an error in `recommended`.
