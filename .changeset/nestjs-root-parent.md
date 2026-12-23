---
"@gabroberge/eslint-plugin-nestjs": patch
---

`require-shutdown-hooks` and `require-testing-module-close` no longer throw under a linter that leaves the `parent` of `Program` unset.
