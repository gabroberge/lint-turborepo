---
"@gabroberge/eslint-plugin-nestjs": patch
---

Add the internals of a module index over the TypeScript program of a project, for rules to come. No rule uses it yet, so nothing changes in what the plugin reports. `typescript` becomes a peer dependency (`>=5.0`), loaded only once a rule asks for the index, and `@gabroberge/typescript-ast` and `@gabroberge/typescript-workspace` become dependencies.
