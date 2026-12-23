---
"@gabroberge/typescript-workspace": minor
---

A workspace can now let go of what it holds. A project whose tsconfig file no longer exists is released on the next lint. Three operations are new on what `typescriptWorkspace` and `projectWorkspace` return, for a caller such as a test harness:

- `releaseProject(tsconfig)` drops one project, with its program and the files of its own. Unsaved buffers and the declaration files of dependencies stay.
- `reset()` releases every project and drops every unsaved buffer, so the next lint compiles from the files on disk. The declaration files of dependencies stay.
- `forgetUnusedDependencies()` drops the declaration files of dependencies that no remaining project read.

`ProjectHost` has a new `release` member, `DependencySourceFiles` a new `forgetUnused` member, and `WorkspaceFiles` new `exists` and `reset` members.
