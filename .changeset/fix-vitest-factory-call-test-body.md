---
"@gabroberge/eslint-plugin-vitest": patch
---

Stop treating a function written on a factory call, such as `it.skipIf(() => …)`, as a test body in `no-arrange-in-test`.
