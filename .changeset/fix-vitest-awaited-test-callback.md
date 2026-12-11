---
"@gabroberge/eslint-plugin-vitest": patch
---

Stop treating an awaited function argument, such as `it("title", await (async () => {}))`, as the test callback.
