# @gabroberge/eslint-plugin-vitest

## 0.1.3

### Patch Changes

- [`cdb34a4`](https://github.com/gabroberge/lint-turborepo/commit/cdb34a432ac8bc37789e411e5eb3581a49e79cbf) Thanks [@gabroberge](https://github.com/gabroberge)! - Republish so workspace dependencies (`@gabroberge/oxlint-estree`, `@gabroberge/oxlint-plugin`, `@gabroberge/typescript-ast`) are semver ranges on npm instead of `workspace:*`.

## 0.1.2

### Patch Changes

- [`7182299`](https://github.com/gabroberge/lint-turborepo/commit/718229972b3a2d100e46c7bf28400c2dedb7a0ae) Thanks [@gabroberge](https://github.com/gabroberge)! - Add npm keywords for the Vitest plugin.
- Updated dependencies [[`7182299`](https://github.com/gabroberge/lint-turborepo/commit/718229972b3a2d100e46c7bf28400c2dedb7a0ae), [`7182299`](https://github.com/gabroberge/lint-turborepo/commit/718229972b3a2d100e46c7bf28400c2dedb7a0ae), [`7182299`](https://github.com/gabroberge/lint-turborepo/commit/718229972b3a2d100e46c7bf28400c2dedb7a0ae)]:
    - @gabroberge/oxlint-estree@0.1.2
    - @gabroberge/oxlint-plugin@0.1.2
    - @gabroberge/typescript-ast@0.1.2

## 0.1.1

### Patch Changes

- [`b5fe2e2`](https://github.com/gabroberge/lint-turborepo/commit/b5fe2e2d716288f48d6ebccbf6491e11429e8699) Thanks [@gabroberge](https://github.com/gabroberge)! - Document the Nest/Vitest test rules and how to enable the recommended config.
- Updated dependencies [[`b5fe2e2`](https://github.com/gabroberge/lint-turborepo/commit/b5fe2e2d716288f48d6ebccbf6491e11429e8699), [`b5fe2e2`](https://github.com/gabroberge/lint-turborepo/commit/b5fe2e2d716288f48d6ebccbf6491e11429e8699), [`b5fe2e2`](https://github.com/gabroberge/lint-turborepo/commit/b5fe2e2d716288f48d6ebccbf6491e11429e8699)]:
    - @gabroberge/oxlint-estree@0.1.1
    - @gabroberge/oxlint-plugin@0.1.1
    - @gabroberge/typescript-ast@0.1.1

## 0.1.0

### Minor Changes

- [`77ee120`](https://github.com/gabroberge/lint-turborepo/commit/77ee1206081e6bfe22b8e3b5f89c18d0ec8e15bc) Thanks [@gabroberge](https://github.com/gabroberge)! - Add the initial Nest/Vitest test lint rules.

    - `no-arrange-in-test` — disallow mock and spy setup inside `it` / `test`
    - `no-generic-http-exception-assertion` — disallow assertions that only name a Nest HTTP exception type
    - `no-identical-test-body` — disallow an `it` / `test` body that repeats an earlier test in the same suite
    - `no-if-in-test-title` — require inspection when an `it` / `test` title contains `if`
    - `no-inherited-property-test-matrix` — disallow a subclass test that covers one inherited property on its own
    - `no-redundant-wiring-test` — disallow a minimal wiring test when its suite contains another executable test
    - `no-single-case-each` — disallow `.each` with exactly one case
    - `no-spy-on-outside-before-each` — require `vi.spyOn` to be created inside `beforeEach`
    - `no-tautological-equality` — disallow equality assertions that compare a value with itself
    - `no-test-outside-describe` — require each `it` / `test` to be nested inside a `describe` below the suite
    - `no-when-in-suite-title` — disallow a suite `describe` title that starts with `when`
    - `no-when-in-test-title` — require a `when` condition to be a `describe` title, not an `it` / `test` title
    - `ordered-dto-test-groups` — require a DTO spec suite to list setup, then `when` describes, then property describes
    - `require-expect` — require each `it` / `test` to call `expect` in its own body

### Patch Changes

- Updated dependencies [[`77ee120`](https://github.com/gabroberge/lint-turborepo/commit/77ee1206081e6bfe22b8e3b5f89c18d0ec8e15bc), [`77ee120`](https://github.com/gabroberge/lint-turborepo/commit/77ee1206081e6bfe22b8e3b5f89c18d0ec8e15bc), [`77ee120`](https://github.com/gabroberge/lint-turborepo/commit/77ee1206081e6bfe22b8e3b5f89c18d0ec8e15bc)]:
    - @gabroberge/oxlint-estree@0.1.0
    - @gabroberge/oxlint-plugin@0.1.0
    - @gabroberge/typescript-ast@0.1.0
