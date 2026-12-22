---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/no-redundant-inject`, which reports `@Inject(X)` on a constructor parameter typed `X`, where Nest already reads the token from the type. A suggestion removes the decorator, and the `Inject` import when that was its last use. It is a warning, outside `recommended`, since removing the decorator requires `emitDecoratorMetadata`.
