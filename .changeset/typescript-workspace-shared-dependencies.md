---
"@gabroberge/typescript-workspace": patch
---

The projects of a workspace now share the declaration files of their dependencies, the default libraries included, so each is parsed and kept once instead of once per project. Two projects share a file only when their compiler options parse and bind it the same way. `projectHost` takes the shared files as a fourth argument, made with the new `dependencySourceFiles`.
