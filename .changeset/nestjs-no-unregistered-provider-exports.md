---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/no-unregistered-provider-exports`, which reports an entry of `exports` that the module neither provides nor imports, for which Nest throws `UnknownExportException` at startup. The metadata of `@Module` and of the objects the static methods of the class return are read together. When a `tsconfig.json` project holds the file, imported names are read with the program of that project: a class, a provider object or an array another file declares is what the module lists, so `providers: [UsersService], exports: [UsersService, UsersRepository]` is reported with both classes imported. Without a project, only what the file establishes is used, and a name imported from another file makes the module unchecked. `typescript` is loaded only once the rule meets a `@Module` class that writes an export. It is an error in `recommended`.
