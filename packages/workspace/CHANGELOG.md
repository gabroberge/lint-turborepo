# @gabroberge/typescript-workspace

## 0.1.0

### Minor Changes

- [#80](https://github.com/gabroberge/lint-turborepo/pull/80) [`97f4e29`](https://github.com/gabroberge/lint-turborepo/commit/97f4e29ccb4183997c62e1ad500b2483da120d53) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `packageEntrySources`, which gives the source files of a program that are the entry points of the package holding a file, read from the nearest `package.json` and the `outDir` and `rootDir` of the program.

- [#69](https://github.com/gabroberge/lint-turborepo/pull/69) [`ab4da99`](https://github.com/gabroberge/lint-turborepo/commit/ab4da9919e28c881652a14dff9171d53e99afb70) Thanks [@gabroberge](https://github.com/gabroberge)! - A workspace can now let go of what it holds. A project whose tsconfig file no longer exists is released on the next lint. Three operations are new on what `typescriptWorkspace` and `projectWorkspace` return, for a caller such as a test harness:

    - `releaseProject(tsconfig)` drops one project, with its program and the files of its own. Unsaved buffers and the declaration files of dependencies stay.
    - `reset()` releases every project and drops every unsaved buffer, so the next lint compiles from the files on disk. The declaration files of dependencies stay.
    - `forgetUnusedDependencies()` drops the declaration files of dependencies that no remaining project read.

    `ProjectHost` has a new `release` member, `DependencySourceFiles` a new `forgetUnused` member, and `WorkspaceFiles` new `exists` and `reset` members.

- [`c2e13a9`](https://github.com/gabroberge/lint-turborepo/commit/c2e13a930baefb5909780cbb8c2672cefa678ed1) Thanks [@gabroberge](https://github.com/gabroberge)! - New package: the TypeScript projects of a lint run, for rules that need types under both ESLint and Oxlint. `typescriptWorkspace` finds the project of a linted file from the nearest `tsconfig.json` and the projects it references, builds its program once, and keeps it up to date with unsaved buffers, files changed or created on disk, and changes to a tsconfig file. `projectWorkspace` does the same over a compiler the caller supplies. `typescript` is a peer dependency that the package never loads itself.

### Patch Changes

- [#71](https://github.com/gabroberge/lint-turborepo/pull/71) [`dad8128`](https://github.com/gabroberge/lint-turborepo/commit/dad8128e8e9b910d8c16f479b42a6879fb149b6f) Thanks [@gabroberge](https://github.com/gabroberge)! - A file that a referenced project lists in its tsconfig file, through `files` or `include`, now builds the program of that project alone. The programs of the candidates tried before it were built and kept too. A file no candidate lists is still looked for in the program of each candidate in turn.

    When an earlier candidate reaches a file only through an import and a later one lists it, the file now goes to the project that lists it.

- [#67](https://github.com/gabroberge/lint-turborepo/pull/67) [`188c2ba`](https://github.com/gabroberge/lint-turborepo/commit/188c2ba1dffca0625d20b6d48122fdc10d7b1629) Thanks [@gabroberge](https://github.com/gabroberge)! - The projects of a workspace now share the declaration files of their dependencies, the default libraries included, so each is parsed and kept once instead of once per project. Two projects share a file only when their compiler options parse and bind it the same way. `projectHost` takes the shared files as a fourth argument, made with the new `dependencySourceFiles`.
