# @gabroberge/typescript-workspace

TypeScript projects for lint rules that need types where the linter gives none, as under Oxlint. It finds the tsconfig file of a linted file, builds the program of that project once, and keeps it up to date with unsaved editor buffers and with changes on disk.

## Install

```bash
npm install @gabroberge/typescript-workspace typescript
```

`typescript` is a peer dependency. The package never loads it: the caller gives a function that returns the TypeScript instance, and that function is called when a program is first asked for. A plugin that loads TypeScript there keeps a lint run with syntactic rules only free of it.

## Usage

```ts
import { typescriptWorkspace } from "@gabroberge/typescript-workspace";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const workspace = typescriptWorkspace(() => require("typescript"), 1000);

// In a rule, with the file and the text the linter gives.
const program = workspace.program(context.filename, context.sourceCode.text);

if (program !== null) {
	const checker = program.getTypeChecker();
}
```

Keep one workspace for the process, so that every rule shares its programs.

## How a file finds its project

The candidates are the `tsconfig.json` of the nearest directory above the file that has one, then the projects it references, then theirs, in the order they are listed. No glob is configured, so a monorepo needs nothing more than its tsconfig files.

The project of a file is, in this order of precedence:

1. The first candidate whose tsconfig file lists the file, through `files` or `include`. Only its program is built: the candidates before it are read but not compiled, and those after it are not read. A project that lists a file comes before one that only reaches it through an import, wherever the two are in the order.
2. For a file that no candidate lists, such as one that only an import brings into a project, the first candidate whose program holds it, each built in turn.

A file that no candidate holds has no program: `program` gives `null`.

A tsconfig file that cannot be read or parsed throws when its project is tried, with its path and TypeScript's messages. One that comes after the project of the file is not tried. One that comes before any candidate that lists the file may be the first to list it, so the file is then looked for in the program of each candidate in turn, as in 2. A tsconfig file without files of its own, such as one that only references projects, is skipped.

## How a program stays up to date

- The text the linter gives for a file replaces the file while it differs from the disk: an unsaved buffer. It is dropped once the file changes on disk or is linted as saved.
- A change on disk is seen by the modification time of the files the program read, checked at most once per `diskCheckInterval` milliseconds for each file. The linted file is checked on every lint.
- A changed file makes the next program, built from the previous one. Files under `node_modules` are read once.
- The projects of a workspace share the declaration files of their dependencies (`.d.ts`, `.d.mts`, `.d.cts`), the default libraries included: each is parsed and kept once, however many projects read it. Two projects share a file only when their compiler options parse and bind it the same way, which TypeScript's own document registry decides (`target`, `module`, `moduleResolution`, `moduleDetection`, `jsx` and a few more). Each project still resolves imports and checks types on its own, and keeps its own copy of any other file under `node_modules`.
- A file created after its project was read is found when no candidate holds the linted file: the lists of files are then read again.
- A change to a tsconfig file, or to a file it extends, starts its project over.

## What a workspace keeps, and how it is let go

A workspace holds three things, each with its own owner and its own way out. Nothing is dropped on a timer or for lack of use, and the package calls none of the three operations below itself: they are for a caller that knows a project or the whole workspace is done with, such as a test harness.

| What                                     | Owner         | Dropped by                                                                  |
| ---------------------------------------- | ------------- | --------------------------------------------------------------------------- |
| A project: its program and its own files | The project   | Its tsconfig file no longer existing, `releaseProject(tsconfig)`, `reset()` |
| Unsaved buffers                          | The workspace | The file changing on disk or being linted as saved, `reset()`               |
| Declaration files of dependencies        | The workspace | `forgetUnusedDependencies()` only                                           |

**A project** stays, with its program, until its tsconfig file no longer exists or it is released. The first is checked on every lint for the projects that are not candidates for the linted file, with the existence of the file read at most once per `diskCheckInterval`. `releaseProject(tsconfig)` drops the project of that tsconfig file and nothing else: its program, its host and the files of its own that it read. It is compiled from the start the next time a file needs it.

**Unsaved buffers** are not part of any project, since several projects can read the same file. Releasing a project leaves them: the other projects, and the released one once compiled again, still see the unsaved text.

**`reset()`** takes the workspace back to its starting state for the files of the projects: it releases every project, drops every unsaved buffer, and forgets the modification times it had read, so the next lint compiles its project from what is on disk at that moment, without waiting for `diskCheckInterval`. It keeps the declaration files of dependencies.

**The declaration files of dependencies** outlive the projects: a project compiled again, or another one with the same parsing options, gets the same source files without parsing them. `forgetUnusedDependencies()` drops those that no project now in the workspace ever read. A project still in the workspace keeps every source file its program holds, so its program is never rebuilt because of that call. A declaration file that a project read and no longer imports stays until the project is released.

## Another compiler

`projectWorkspace` takes a `ProjectCompiler`, which says how a tsconfig file is read and how a program is made from it. `typescriptWorkspace` is `projectWorkspace` over `typescriptCompiler`. A compiler built on TypeScript's, such as Angular's, supplies its own:

```ts
import { projectWorkspace } from "@gabroberge/typescript-workspace";

const workspace = projectWorkspace(
	{
		createProgram: (configuration, host, previous) => compile(configuration, host, previous),
		readConfiguration: (tsconfig) => read(tsconfig),
		typescript: () => ts
	},
	1000
);

const result = workspace.inProject(file, text, (program) => lookUp(program, file));
```

`inProject` calls its last argument with the program of each candidate until it gives something other than `null`, so the caller decides what it means for a program to hold a file. The candidate whose tsconfig file lists the file comes first there too.

A host made with `projectHost` outside a workspace takes the dependencies it reads from a `dependencySourceFiles()`: hosts given the same one share them. `release` on a host says it is no longer in use, and `forgetUnused()` on the dependencies then drops the shared files that no host still in use read.

The host a program reads through also serves resources, the files a compiler reads beside the source files: `readResource` gives the workspace's text for one, and `getModifiedResourceFiles` the resources that changed between the last two programs.

## The entry points of a package

`packageEntrySources(program, file)` gives the source files of the program that the package of `file` is entered through. It reads the nearest `package.json` above the file: `main`, `module`, `types`, `typings` and every target of `exports`, or `index.js` when it declares none. An entry point that is a TypeScript file is taken as it is. A compiled one is read as the source at the same place under `rootDir` for a file of `outDir`, and as the source beside it otherwise.

The result is empty without a `package.json`, and when no entry point is a source of the program. It is `null` when the entry points cannot be told: a manifest that cannot be read, an `exports` pattern, or a file of `outDir` whose source is not found, which is always so when the project declares no `rootDir`.

## Exports

| Export                  | Role                                                                        |
| ----------------------- | --------------------------------------------------------------------------- |
| `typescriptWorkspace`   | A workspace of plain TypeScript projects: `program(file, text)`             |
| `projectWorkspace`      | A workspace over any `ProjectCompiler`: `inProject(file, text, read)`       |
| `typescriptCompiler`    | The `ProjectCompiler` of plain TypeScript, over `ts.createProgram`          |
| `configurationErrors`   | The messages of the diagnostics that make a tsconfig file unusable          |
| `projectHost`           | The compiler host of a project over the files of a workspace                |
| `dependencySourceFiles` | The source files of dependencies, shared by the hosts given the same one    |
| `workspaceFiles`        | The files of a workspace: unsaved buffers, disk modification times, stamps  |
| `readText`              | The text of a file, or `undefined` when it cannot be read                   |
| `packageEntrySources`   | The source files of a program that are the entry points of a file's package |
| `ProjectCompiler`       | How a tsconfig file is read and a program made                              |
| `ProjectConfiguration`  | The compiler options and root files of a project                            |
| `ProjectCompilerHost`   | A TypeScript compiler host that also serves resources                       |
| `ProjectHost`           | A compiler host, and what forgets the files that changed                    |
| `DependencySourceFiles` | The type of the shared source files of dependencies                         |
| `ProjectWorkspace`      | The type of a workspace over a compiler                                     |
| `TypescriptWorkspace`   | The type of a workspace of plain TypeScript projects                        |
| `WorkspaceFiles`        | The type of the files of a workspace                                        |
| `TypeScript`            | The type of a TypeScript instance, `typeof import("typescript")`            |
