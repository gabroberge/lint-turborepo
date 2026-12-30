# Fallow

[Fallow](https://fallow.tools/docs/) analyzes the whole monorepo graph for dead code, dependency hygiene, import cycles, duplication and complexity. It runs from the root scripts and in CI, outside the turbo pipelines. See [CI](#ci).

## Run it

```bash
bun run fallow             # dead code, duplication and health together
bun run fallow:dead-code   # unused files, exports and dependencies, unlisted dependencies, cycles
bun run fallow:duplication # clone groups
bun run fallow:health      # complexity and maintainability
```

Extra flags go after `--`, for example `bun run fallow:duplication -- --mode semantic` or `bun run fallow:dead-code -- --trace-dependency oxlint`. `fallow explain <issue-type>` describes a finding.

The commands exit with code 1 when they report a finding whose rule is set to `error`. Findings set to `warn` are printed without changing the exit code. `fallow duplication` exits 0 even when it reports clone groups, unless it gets `--fail-on-findings`. The cache in `.fallow/` ignores itself.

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
- `health.thresholdOverrides` lifts the function size limit for `packages/**/*.spec.ts`. A spec's outer `describe()` callback holds the whole suite, so its length is not a unit size. Complexity thresholds still apply to specs. Fallow has no unlimited value: `maxUnitSize: 0` would report every function.
- `health.thresholdOverrides` also caps six functions at their current cognitive complexity, each with its reason. They are single walks over a chain, a list or a string, and splitting them would only scatter the walk. A change that makes one of them more complex fails the check. Lower a ceiling when a function gets simpler, and remove the entry when it falls under the default threshold.

Duplication keeps the defaults: `mild` mode, 50 tokens, 5 lines.

Settings deliberately left at their defaults:

- `production` mode. Its built-in `**/test/**` pattern also matches production folders such as `packages/vitest/src/test-call/test/` and `src/rules/*/test/`. It then reports those imports as unused.
- `test-only-exports`. It has the same problem: it reports exports used by those `test/` folders.
- `includeEntryExports`. The plugins and helper packages are published, so their entry exports are public API.

## Coverage

`fallow health` scores each function's change risk (CRAP) from its complexity and test coverage. Without a coverage file, it estimates coverage from which tests import which modules. To measure it:

```bash
bun run test:coverage
bun run coverage:merge
bun run fallow:health -- --coverage coverage/coverage-final.json
```

`test:coverage` is a Turbo task of each package: it runs the package's tests with coverage and writes `packages/<name>/coverage/coverage-final.json`. Turbo caches that folder, so a cache hit restores the report and replays the test log without running the tests. Fallow reads a single report and counts what is missing from it as uncovered, so `coverage:merge` joins the package reports into `coverage/coverage-final.json` with `jq`. Each report holds only the files of its own package, so the union loses nothing. Vitest writes absolute paths, so the task then runs `scripts/coverage-relative.sh`, which rewrites them relative to the repository root: a report restored from a cache written under another checkout path, such as a CI runner's, still matches the sources. Fallow resolves those relative paths from the project root. The package `test` scripts are unchanged. Package tests import other packages through their built output. Cross-package execution through built artifacts is not currently attributed to the corresponding source files. Coverage of shared helpers therefore depends on tests that exercise their source implementations within their own package.

## Accepted import cycles

Some helpers are mutually recursive by design, and the repo keeps one function per file, so the recursion becomes an import cycle:

- `oxlint-estree` `shape/`: `isSideEffectFree` and `isSideEffectFreeProperty`, and `sameSafeShape`, `sameMemberShape` and `sameMemberProperty`, recurse into nested expressions.
- `oxlint-estree` `static-value/`: `staticValueKey` recurses into array elements and object property values.
- `no-inherited-property-test-matrix`: `locate/` follows default exports, re-exports and imports from module to module, and `ownership/` walks up the heritage chain.

An ESM import cycle can fail when module evaluation accesses an imported binding that has not yet been initialized. The accepted cycles contain function declarations whose mutual calls occur during linting, after module initialization. Do not restructure these implementations solely to eliminate import cycles.

`circular-dependencies` stays at `error`, and each accepted cycle is listed with its exact files in `circularDependencies.allow` of `config/fallow/circular-dependencies.jsonc`. Its paths are relative to the project root, like every path in `allow`, not to that file. Any other cycle fails `fallow dead-code`, including one that shares files with an accepted cycle. When a recursive group gains or loses a file, update its entries, and only after checking that the new modules still evaluate nothing from the cycle. An entry that no longer matches a cycle only prints a note, without failing, so remove stale entries by hand.

## Deeper duplication audits

The default thresholds only see larger clones. Two runs look further, for occasional review rather than as a gate:

```bash
bun run fallow:duplication -- --near --min-tokens 30 --min-lines 3
bun run fallow:duplication -- --mode semantic
```

- The near-miss run reaches shorter production helpers and some of the small AST builders that fall below the default thresholds. A helper group in rule-local `testing/` folders usually means a builder belongs in `@gabroberge/oxlint-testing` or `packages/vitest/src/testing/`.
- `semantic` mode ignores identifiers and literals, so it matches code with the same shape under different names.

Both runs report the expected similarity below alongside real findings, so read each group before acting on it. Lower thresholds, such as `--min-tokens 20`, mostly add three- to five-line idioms: type guards, builders and package configs.

## Expected similarity

These findings are not debt:

- The per-rule `testing/lint.ts` wrappers bind `lintAndFix` to one rule.
- `packages/vitest/src/testing/describe-call.ts` and `it-call.ts` differ only in the callee name.
- Rule definition objects (`create`, `meta`, `defaultSeverity`) and visitor maps match across rules, in `semantic` mode and in near-miss runs.
- Rule visitors that recognize a call, filter it and report it share their shape.
- Each package's `tsdown.config.ts` and `vitest.config.ts` match below the default thresholds.

## CI

The CI workflow runs each analysis as its own job, alongside `packages`, once `oxfmt` succeeds. The three jobs do not depend on each other, so each one reports its findings even when another fails. All three block the workflow.

| Job                  | Command                                                            |
| -------------------- | ------------------------------------------------------------------ |
| `fallow-dead-code`   | `bun run fallow:dead-code`                                         |
| `fallow-duplication` | `bun run fallow:duplication -- --fail-on-findings`                 |
| `fallow-health`      | `bun run fallow:health -- --coverage coverage/coverage-final.json` |

- `fallow dead-code` fails on any finding whose rule is `error`. Unused dev dependencies stay `warn` by default. It reads the sources directly and needs no build.
- `fallow duplication` exits 0 when it finds clone groups, so the job passes `--fail-on-findings`. The default thresholds apply, and any clone group fails the job.
- `fallow health` fails on any function above the cyclomatic, cognitive or CRAP thresholds, after the overrides in `.fallowrc.jsonc`. Functions longer than `maxUnitSize` are listed as large functions without failing the job, and the file length check is off by default. CRAP scores use measured coverage: the `test` job runs the tests once, through `test:coverage`, merges the package reports and uploads the result as an artifact that this job downloads. It therefore runs after `test`, and not when that job fails. See [Coverage](#coverage). It fetches the full Git history for hotspots and refactoring targets.

The deeper duplication audits and the opt-in rules (`test-only-exports`, `private-type-leaks`) stay out of CI.
