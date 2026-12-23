---
"@gabroberge/eslint-plugin-vitest": minor
---

`typescript` is now a peer dependency (`>=5.0`) instead of a dependency pinned to `6.0.3`: the plugin uses the compiler of the linted project, and no second copy is installed beside it. A project that uses `no-inherited-property-test-matrix` must have `typescript` installed.

The compiler is loaded on first use, when `no-inherited-property-test-matrix` finds a test that covers one property on its own. Importing the plugin and linting with the other rules no longer load it.
