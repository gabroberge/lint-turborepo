---
"@gabroberge/eslint-plugin-angular": patch
---

`no-template-method-calls` no longer leaves a component file without its type information when ESLint lints its template file first in a single run, such as `CI=true` or `npx eslint`. Other typed rules could crash on that component file or see unresolved imports.
