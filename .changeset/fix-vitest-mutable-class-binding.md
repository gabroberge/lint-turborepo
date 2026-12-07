---
"@gabroberge/eslint-plugin-vitest": patch
---

Stop resolving a class through an exported `let` or `var` binding in `no-inherited-property-test-matrix`, and stop at an exported binding that is not a class instead of looking further.
