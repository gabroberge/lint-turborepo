---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/no-type-only-injection`, which reports a constructor parameter or an `@Inject()` property of a NestJS-managed class whose type is imported type-only while nothing else names the injection token. It is an error in `recommended`, and suggests importing the name as a value.
