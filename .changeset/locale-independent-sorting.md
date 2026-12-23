---
"@gabroberge/eslint-plugin-angular": patch
"@gabroberge/eslint-plugin-vitest": patch
---

`vitest/ordered-dto-test-groups` sorts property describes in English collation, so its reports and its fix no longer depend on the locale of the machine.

`angular/no-missing-directive-imports` lists directive names in English collation, whatever the locale of the machine.
