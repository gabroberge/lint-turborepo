# Fallow

[Fallow](https://fallow.tools/docs/) analyzes the whole monorepo graph for dead code, dependency hygiene, import cycles, duplication and complexity. It runs locally only. It is not part of the turbo pipelines or CI.

## Run it

```bash
bun run fallow             # dead code, duplication and health together
bun run fallow:dead-code   # unused files, exports and dependencies, unlisted dependencies, cycles
bun run fallow:dupes       # clone groups
bun run fallow:health      # complexity and maintainability
```

Extra flags go after `--`, for example `bun run fallow:dupes -- --mode semantic` or `bun run fallow:dead-code -- --trace-dependency oxlint`. `fallow explain <issue-type>` describes a finding.

The commands exit with code 1 when they report a finding whose rule is set to `error`. Findings set to `warn` are printed without changing the exit code. The cache in `.fallow/` ignores itself.

## Configuration

`.fallowrc.jsonc` is short because Fallow's plugins already detect most of this repo:

- Each package's `src/index.ts`, mapped from the `main` field of its `package.json`.
- Specs, and the `tsdown`, `vitest`, `eslint`, `lint-staged`, `commitlint` and turbo configs.
- Rule modules wired through `defineConfiguredPlugin` and the `testing/` helpers, which are reachable from the entry points or the specs.

`fallow list --entry-points` and `fallow list --plugins` show what was detected.

Non-obvious settings:

- `supportEntry: ["sheriff.config.ts"]`. Sheriff loads its config by convention, so nothing imports it.
- `extends: "./config/fallow/circular-dependencies.jsonc"` adds the accepted import cycles, kept apart from the analysis settings. See [Accepted import cycles](#accepted-import-cycles).
- `duplicates.tests.patterns` marks `packages/testing/**` and `packages/*/src/**/testing/**` as test code. Clone groups there are labelled `test`, so they read apart from production clones. Specs are excluded from duplication by Fallow's defaults. Their describe/it/expect repetition is expected and not worth reporting.

Duplication keeps the defaults: `mild` mode, 50 tokens, 5 lines.

Settings deliberately left at their defaults:

- `production` mode. Its built-in `**/test/**` pattern also matches production folders such as `packages/vitest/src/test-call/test/` and `src/rules/*/test/`. It then reports those imports as unused.
- `test-only-exports`. It has the same problem: it reports exports used by those `test/` folders.
- `includeEntryExports`. The plugins and helper packages are published, so their entry exports are public API.

## Accepted import cycles

Some helpers are mutually recursive by design, and the repo keeps one function per file, so the recursion becomes an import cycle:

- `oxlint-estree` `shape/`: `isSideEffectFree` and `isSideEffectFreeProperty`, and `sameSafeShape`, `sameMemberShape` and `sameMemberProperty`, recurse into nested expressions.
- `oxlint-estree` `static-value/`: `staticValueKey` recurses into array elements and object property values.
- `no-inherited-property-test-matrix`: `locate/` follows default exports, re-exports and imports from module to module, and `ownership/` walks up the heritage chain.

A cycle is unsafe in ESM when a module reads an imported binding while it is evaluating, before the module that exports it has finished evaluating. That happens with a top-level value computed from a function in the cycle, or a class that extends a class from the cycle. These modules only declare functions: the mutual calls happen while linting, after every module has evaluated. Do not restructure them only to satisfy Fallow.

`circular-dependencies` stays at `error`, and each accepted cycle is listed with its exact files in `circularDependencies.allow` of `config/fallow/circular-dependencies.jsonc`. Its paths are relative to the project root, like every path in `allow`, not to that file. Any other cycle fails `fallow dead-code`, including one that shares files with an accepted cycle. When a recursive group gains or loses a file, update its entries, and only after checking that the new modules still evaluate nothing from the cycle. An entry that no longer matches a cycle only prints a note, without failing, so remove stale entries by hand.

## Deeper duplication audits

The default thresholds only see larger clones. Two runs look further, for occasional review rather than as a gate:

```bash
bun run fallow:dupes -- --near --min-tokens 30 --min-lines 3
bun run fallow:dupes -- --mode semantic
```

- The near-miss run reaches short production helpers and the small AST builders (`call`, `member`, `describeCall`, …), which are about 20 to 45 tokens. A helper group in rule-local `testing/` folders usually means a builder belongs in `@gabroberge/oxlint-testing` or `packages/vitest/src/testing/`.
- `semantic` mode ignores identifiers and literals, so it matches code with the same shape under different names.

Both runs report the expected similarity below alongside real findings, so read each group before acting on it. Lower thresholds, such as `--min-tokens 20`, mostly add three- to five-line idioms: type guards, builders and package configs.

## Expected similarity

These findings are not debt:

- The per-rule `testing/lint.ts` wrappers bind `lintAndFix` to one rule.
- `packages/vitest/src/testing/describe-call.ts` and `it-call.ts` differ only in the callee name.
- Rule definition objects (`create`, `meta`, `defaultSeverity`) and visitor maps match across rules, in `semantic` mode and in near-miss runs.
- Rule visitors that recognize a call, filter it and report it share their shape.
- Each package's `tsdown.config.ts` and `vitest.config.ts` match below the default thresholds.
- In `fallow health`, rule specs' outer `describe()` blocks dominate the large-function findings.

## CI recommendation

`fallow dead-code` can become a blocking check once it reports no errors. It is precise here and covers unused files, exports and dependencies, unlisted dependencies, unresolved imports and import cycles outside the accepted list. Unused dev dependencies are also `warn` by default. Set `unused-dev-dependencies` to `error` in `rules` if the check should enforce them too.

These should stay advisory:

- `fallow dupes`. Clone groups need judgment. Run it on changed code (`fallow audit --base dev`) or on demand.
- `fallow health`. The thresholds are not calibrated for this repo, and spec `describe()` blocks dominate the size findings.
- The deeper duplication audits and the opt-in rules (`test-only-exports`, `private-type-leaks`).
