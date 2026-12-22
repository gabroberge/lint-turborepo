---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/require-testing-module-close`, which reports a testing module compiled with `Test.createTestingModule(…).compile()` that the file never closes, and one created in `beforeEach` but closed only in `afterAll`. It is a warning, outside `recommended`, without a fix, with the options `createAliases` and `closeAliases`.
