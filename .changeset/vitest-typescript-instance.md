---
"@gabroberge/eslint-plugin-vitest": patch
---

`no-inherited-property-test-matrix` passes the plugin's own TypeScript to the helpers of `@gabroberge/typescript-ast`, which no longer loads one itself.
