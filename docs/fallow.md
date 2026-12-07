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
- `rules["circular-dependencies"]: "warn"`. Some helpers are mutually recursive by design and live one function per file, for example the `oxlint-estree` shape and static-value helpers and the class resolution of `no-inherited-property-test-matrix`. Their import cycles are reported but do not fail the run. Do not restructure them only to break a cycle.
- `duplicates.tests.patterns` marks `packages/testing/**` and `packages/*/src/**/testing/**` as test code. Clone groups there are labelled `test`, so they read apart from production clones. Specs are excluded from duplication by Fallow's defaults. Their describe/it/expect repetition is expected and not worth reporting.

Duplication keeps the defaults: `mild` mode, 50 tokens, 5 lines.

Settings deliberately left at their defaults:

- `production` mode. Its built-in `**/test/**` pattern also matches production folders such as `packages/vitest/src/test-call/test/` and `src/rules/*/test/`. It then reports those imports as unused.
- `test-only-exports`. It has the same problem: it reports exports used by those `test/` folders.
- `includeEntryExports`. The plugins and helper packages are published, so their entry exports are public API.

## Finding test-helper duplication

Small AST builders (`call`, `member`, `describeCall`, …) are about 20 to 45 tokens. The default thresholds never see them. Near-miss detection at a lower threshold does:

```bash
bun run fallow:dupes -- --near --min-tokens 30 --min-lines 3
```

A helper group in rule-local `testing/` folders usually means a builder belongs in `@gabroberge/oxlint-testing` or `packages/vitest/src/testing/`. This setting also reports many more production groups, so use it for occasional review, not as a gate.

## Expected similarity

These findings are not debt:

- The per-rule `testing/lint.ts` wrappers bind `lintAndFix` to one rule. They show up in `semantic` and low-threshold runs.
- `packages/vitest/src/testing/describe-call.ts` and `it-call.ts` differ only in the callee name.
- In `semantic` mode, rule definition objects (`create`, `meta`, `defaultSeverity`) and visitor maps match across rules.
- In `fallow health`, rule specs' outer `describe()` blocks dominate the large-function findings.

## CI recommendation

`fallow dead-code` can become a blocking check once it reports no errors. It is precise here and covers unused files, exports and dependencies, unlisted dependencies and unresolved imports. Its exit code already ignores import cycles, because `circular-dependencies` is set to `warn`. Unused dev dependencies are also `warn` by default. Set `unused-dev-dependencies` to `error` in `rules` if the check should enforce them too.

These should stay advisory:

- Import cycles, through the `warn` severity above or `fallow architecture --cycles`.
- `fallow dupes`. Clone groups need judgment. Run it on changed code (`fallow audit --base dev`) or on demand.
- `fallow health`. The thresholds are not calibrated for this repo, and spec `describe()` blocks dominate the size findings.
- The low-threshold helper search, `semantic` mode, and the opt-in rules (`test-only-exports`, `private-type-leaks`).
