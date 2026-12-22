---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/no-duplicate-routes`, which reports a handler whose HTTP method, path and version an earlier handler of the same controller already has: the first one answers every request. Paths are compared without their leading and trailing slashes and without the names of their parameters. It is an error in `recommended`.
