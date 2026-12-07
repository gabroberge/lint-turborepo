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

The commands exit with code 1 when they report errors. The cache in `.fallow/` ignores itself.

## Configuration

`.fallowrc.jsonc` is short because Fallow's plugins already detect most of this repo:

- Each package's `src/index.ts`, mapped from the `main` field of its `package.json`.
- Specs, and the `tsdown`, `vitest`, `eslint`, `lint-staged`, `commitlint` and turbo configs.
- Rule modules wired through `defineConfiguredPlugin` and the `testing/` helpers, which are reachable from the entry points or the specs.

`fallow list --entry-points` and `fallow list --plugins` show what was detected.

Non-obvious settings:

- `supportEntry: ["sheriff.config.ts"]`. Sheriff loads its config by convention, so nothing imports it.
- `duplicates.tests.patterns` marks `packages/testing/**` and `packages/*/src/**/testing/**` as test code. Clone groups there are labelled `test`, so they read apart from production clones. Specs are excluded from duplication by Fallow's defaults. Their describe/it/expect repetition is expected and not worth reporting.

Duplication keeps the defaults: `mild` mode, 50 tokens, 5 lines. On `dev` that reports 11 production groups and no noise.

Settings deliberately left at their defaults:

- `production` mode. Its built-in `**/test/**` pattern also matches production folders such as `packages/vitest/src/test-call/test/` and `src/rules/*/test/`. It then reports those imports as unused.
- `test-only-exports`. It has the same problem: its 3 findings on `dev` are all exports used by those `test/` folders.
- `includeEntryExports`. The plugins and helper packages are published, so their entry exports are public API.

## Finding test-helper duplication

Small AST builders (`call`, `member`, `describeCall`, …) are about 20 to 45 tokens. The default thresholds never see them. Near-miss detection at a lower threshold does:

```bash
bun run fallow:dupes -- --near --min-tokens 30 --min-lines 3
```

On `dev` this reports 10 helper groups across 20 rule-local `testing/` files. 8 of them are the local `describeCall`/`itCall`, `member`, `arrow`/`arrowFunction` and `template` builders that the shared-builder refactor moves into `@gabroberge/oxlint-testing` and `packages/vitest/src/testing/`. After that refactor, 2 helper groups remain, both expected (see below). The production groups grow from 11 to 44 at this setting, so use it for occasional review, not as a gate.

## Current findings

Actionable:

- `packages/nestjs/src/order-routes/index.ts` re-exports `patternsCanMatch`, but nothing imports it through the barrel.
- `packages/vitest/package.json` lists `oxlint` as a dev dependency it never uses. The nestjs `ordered-routes` integration helper runs the `oxlint` binary without declaring it, and it resolves through the root install.
- `commitlint.config.mjs` types its config with `@commitlint/types`, which no `package.json` lists.
- 9 import cycles: `packages/estree/src/shape/` (`is-side-effect-free*`, `same-member-*`, `same-safe-shape`), `packages/estree/src/static-value/` (`array-key`, `object-key`, `property-key`, `static-value-key`), and `packages/vitest/src/rules/no-inherited-property-test-matrix/` (`locate/`, `ownership/`).
- The root `workspaces` lists `apps/*`, which does not exist. Fallow warns about it on every run.
- Production duplication in `packages/vitest`:
    - `no-spy-on-outside-before-each/before-each/written-callback-from-call.ts` copies `test-call/describe/last-function-argument.ts`, which is also close to `test-call/test/test-callback-from-call.ts`.
    - `test-call/test/is-todo-test-call.ts` repeats the loop of `test-call/callee/unwrap-callee.ts`.
    - The function-stack `enterFunction`/`exitFunction` tracker is repeated in `no-arrange-in-test/test-body/create-direct-test-body.ts`, `no-spy-on-outside-before-each/before-each/create-ownership.ts`, `no-identical-test-body/scope/comparison-scope.ts`, `no-when-in-suite-title/suite/outermost-describe.ts`, `no-redundant-wiring-test/suite/outermost-suite.ts` and `no-when-in-test-title/describe/scope.ts`. In `semantic` mode, `no-test-outside-describe/nesting/describe-nesting.ts` and `outermost-describe.ts` share 46 lines.
    - Test-call recognition preambles: `no-if-in-test-title/title/from-call.ts` and `no-when-in-test-title/title/when-in-test-title.ts`, and `no-identical-test-body/test/comparable-body.ts` and `no-inherited-property-test-matrix/recognize/test.ts`.
    - Statement-end scanning in `no-redundant-wiring-test/removal/removal-range.ts` and `ordered-dto-test-groups/rewrite/statement-end.ts`. It is a generic range operation.
- Production duplication elsewhere:
    - `packages/nestjs/src/rules/ordered-routes/decorator/static-path-strings.ts` and `path-array/static-path-elements.ts`.
    - `no-inherited-property-test-matrix/ownership/ancestor-properties.ts` and `leaf-properties.ts`, both in `packages/vitest`.
- Duplicated test builders in rule-local `testing/` folders, listed in the previous section.
- `fallow health` reports 16 complex functions, all in `packages/vitest`. The worst is `visit` in `no-inherited-property-test-matrix/locate/binding-count.ts` (cyclomatic 29).

Expected similarity:

- The per-rule `testing/lint.ts` wrappers bind `lintAndFix` to one rule. They show up in `semantic` and low-threshold runs.
- `packages/vitest/src/testing/describe-call.ts` and `it-call.ts` differ only in the callee name.
- In `semantic` mode, rule definition objects (`create`, `meta`, `defaultSeverity`) and visitor maps match across rules.
- In `fallow health`, every large function (58) is a rule spec's outer `describe()` block.

## CI recommendation

Once the findings above are fixed, these can be enforced:

- `fallow dead-code`: unused files, exports and dependencies, unlisted dependencies, unresolved imports. It is precise here, with no false positives after the `sheriff.config.ts` entry.
- Circular dependencies, from the same command, once the 9 cycles are broken or explicitly allowed.

These should stay advisory:

- `fallow dupes`. Clone groups need judgment. Run it on changed code (`fallow audit --base dev`) or on demand.
- `fallow health`. The thresholds are not calibrated for this repo, and spec `describe()` blocks dominate the size findings.
- The low-threshold helper search, `semantic` mode, and the opt-in rules (`test-only-exports`, `private-type-leaks`).
