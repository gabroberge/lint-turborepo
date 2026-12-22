---
"@gabroberge/typescript-workspace": minor
---

New package: the TypeScript projects of a lint run, for rules that need types under both ESLint and Oxlint. `typescriptWorkspace` finds the project of a linted file from the nearest `tsconfig.json` and the projects it references, builds its program once, and keeps it up to date with unsaved buffers, files changed or created on disk, and changes to a tsconfig file. `projectWorkspace` does the same over a compiler the caller supplies. `typescript` is a peer dependency that the package never loads itself.
