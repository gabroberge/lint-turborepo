# lint-turborepo

Oxlint/ESLint plugins and the shared AST helpers they use. The repo is a Bun + Turborepo workspace. Each public package lives under `packages/` and is published to npm under `@gabroberge`.

## Packages

### Plugins

| Package                                                                 | Registers as     | Role                                                 |
| ----------------------------------------------------------------------- | ---------------- | ---------------------------------------------------- |
| [`@gabroberge/eslint-plugin-angular`](packages/angular/README.md)       | `angular`        | Angular `readonly` resources and `protected` outputs |
| [`@gabroberge/eslint-plugin-nestjs`](packages/nestjs/README.md)         | `nestjs`         | NestJS controller route order                        |
| [`@gabroberge/eslint-plugin-typescript`](packages/typescript/README.md) | `typescript`     | Array species and sorted `export … from`             |
| [`@gabroberge/eslint-plugin-vitest`](packages/vitest/README.md)         | `vitestExtended` | Nest/Vitest spec structure and assertions            |

Each plugin exposes `configs.recommended` and `configs.all`.

### Helpers

| Package                                                            | Role                                                        |
| ------------------------------------------------------------------ | ----------------------------------------------------------- |
| [`@gabroberge/oxlint-plugin`](packages/plugin/README.md)           | `defineConfiguredPlugin` plus `all` / `recommended` configs |
| [`@gabroberge/oxlint-estree`](packages/estree/README.md)           | ESTree names, ranges, shapes, and traversal                 |
| [`@gabroberge/typescript-ast`](packages/ast/README.md)             | TypeScript class, modifier, and source helpers              |
| [`@gabroberge/typescript-workspace`](packages/workspace/README.md) | TypeScript projects and programs for typed rules            |

## Use a plugin

```js
import angular from "@gabroberge/eslint-plugin-angular";
import nestjs from "@gabroberge/eslint-plugin-nestjs";
import typescript from "@gabroberge/eslint-plugin-typescript";
import vitestExtended from "@gabroberge/eslint-plugin-vitest";

export default [
	angular.configs.recommended,
	nestjs.configs.recommended,
	typescript.configs.recommended,
	vitestExtended.configs.recommended
];
```

Oxlint loads the same default export through `jsPlugins`. See each package README for rules, options, and an Oxlint snippet.

The Nest/Vitest test grammar those rules assume is in [docs/test-grammar.md](docs/test-grammar.md).

## Develop

Requires [Bun](https://bun.sh) 1.4 and Node 26+.

```bash
bun install
bun run build
bun run test
bun run lint
bun run typecheck
```

Each package's tests run on at most 4 Vitest workers, which keeps a run of the whole repository under about 9 GB. Set `VITEST_MAX_WORKERS` to change it, for example `VITEST_MAX_WORKERS=8 bun run test`.

Codebase analysis (dead code, dependencies, duplication, complexity) runs with Fallow, locally and in CI. See [docs/fallow.md](docs/fallow.md).

Releases are versioned with Changesets. A `patch` / `minor` / `major` file under `.changeset/` becomes a version PR on `master`, then `publish.yml` packs and publishes to npm.

To release by hand, run `bun run release:packages` on a clean working tree, on any branch but `master`. It performs the whole release without asking for confirmation:

1. runs `changeset version`, updates `bun.lock` and commits the result as `chore: version packages`;
2. runs `bun run release:pack`;
3. pushes the branch;
4. publishes the tarballs to npm, dependencies first;
5. creates a GitHub tag and release, with the changelog section as notes, for each package version that has none.

Each step skips what is already done, so a release that failed midway is resumed by running the command again. npm can take a few minutes to list a new version: a resume started before that tries to publish it again, and npm refuses it.

`release:pack` rebuilds from the commit checked out every package whose version is not on npm yet, packs each one into `.release/<commit>/`, checks the tarballs and prints the `bun publish <tarball>` commands. It publishes nothing, and can be run alone to prepare or inspect the tarballs. Only those tarballs are published: `bun publish` run in a package directory ships whatever `dist` is on disk.

## License

MIT
