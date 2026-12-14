# @gabroberge/eslint-plugin-vitest

## 0.2.0

### Minor Changes

- [#30](https://github.com/gabroberge/lint-turborepo/pull/30) [`4a1126f`](https://github.com/gabroberge/lint-turborepo/commit/4a1126f2611c50d0ca4f4f2ef05bf26165478a6c) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `vitest/no-duplicate-test-case`: report an entry that repeats an earlier entry in a static `.each` / `.for` table.

- [#31](https://github.com/gabroberge/lint-turborepo/pull/31) [`21d5421`](https://github.com/gabroberge/lint-turborepo/commit/21d5421dc8d83a8ef173b5269801936679f89904) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `vitest/no-implementation-mocking`: report an assertion on the result of a method the test itself mocked.

### Patch Changes

- [#36](https://github.com/gabroberge/lint-turborepo/pull/36) [`1a6bbf1`](https://github.com/gabroberge/lint-turborepo/commit/1a6bbf16cbaa7dc05c6137d2b2a98fb39d9c12e3) Thanks [@gabroberge](https://github.com/gabroberge)! - Stop treating an awaited function argument, such as `it("title", await (async () => {}))`, as the test callback.

- [#36](https://github.com/gabroberge/lint-turborepo/pull/36) [`1a6bbf1`](https://github.com/gabroberge/lint-turborepo/commit/1a6bbf16cbaa7dc05c6137d2b2a98fb39d9c12e3) Thanks [@gabroberge](https://github.com/gabroberge)! - Stop treating a function written on a factory call, such as `it.skipIf(() => …)`, as a test body in `no-arrange-in-test`.

- [#36](https://github.com/gabroberge/lint-turborepo/pull/36) [`1a6bbf1`](https://github.com/gabroberge/lint-turborepo/commit/1a6bbf16cbaa7dc05c6137d2b2a98fb39d9c12e3) Thanks [@gabroberge](https://github.com/gabroberge)! - Stop resolving a class through an exported `let` or `var` binding in `no-inherited-property-test-matrix`, and stop at an exported binding that is not a class instead of looking further.
- Updated dependencies [[`1a6bbf1`](https://github.com/gabroberge/lint-turborepo/commit/1a6bbf16cbaa7dc05c6137d2b2a98fb39d9c12e3), [`9f99447`](https://github.com/gabroberge/lint-turborepo/commit/9f9944725b4f5f98b99bf79e9c5bd6bcd83dc05b), [`069e60b`](https://github.com/gabroberge/lint-turborepo/commit/069e60b02f43098ce25276990b016d050eba58ea), [`1a6bbf1`](https://github.com/gabroberge/lint-turborepo/commit/1a6bbf16cbaa7dc05c6137d2b2a98fb39d9c12e3), [`5d912a9`](https://github.com/gabroberge/lint-turborepo/commit/5d912a9cf192ef3c042fd99f1b05dee1c34ced8f), [`21d5421`](https://github.com/gabroberge/lint-turborepo/commit/21d5421dc8d83a8ef173b5269801936679f89904), [`1a6bbf1`](https://github.com/gabroberge/lint-turborepo/commit/1a6bbf16cbaa7dc05c6137d2b2a98fb39d9c12e3), [`1a6bbf1`](https://github.com/gabroberge/lint-turborepo/commit/1a6bbf16cbaa7dc05c6137d2b2a98fb39d9c12e3), [`8e08db6`](https://github.com/gabroberge/lint-turborepo/commit/8e08db61167e2e77a85d12b05c4022bd61a3c6d9), [`21d5421`](https://github.com/gabroberge/lint-turborepo/commit/21d5421dc8d83a8ef173b5269801936679f89904), [`f1a98e8`](https://github.com/gabroberge/lint-turborepo/commit/f1a98e8c08364a6e1bdbe79fbd9457e5d73cc13a), [`4a1126f`](https://github.com/gabroberge/lint-turborepo/commit/4a1126f2611c50d0ca4f4f2ef05bf26165478a6c), [`1a6bbf1`](https://github.com/gabroberge/lint-turborepo/commit/1a6bbf16cbaa7dc05c6137d2b2a98fb39d9c12e3)]:
    - @gabroberge/oxlint-estree@0.2.0

## 0.1.2

### Patch Changes

- [`4d0d56f`](https://github.com/gabroberge/lint-turborepo/commit/4d0d56f7678b30d2b8003e556e23752b6397cc3b) Thanks [@gabroberge](https://github.com/gabroberge)! - Add npm keywords for the Vitest plugin.
- Updated dependencies [[`4d0d56f`](https://github.com/gabroberge/lint-turborepo/commit/4d0d56f7678b30d2b8003e556e23752b6397cc3b), [`4d0d56f`](https://github.com/gabroberge/lint-turborepo/commit/4d0d56f7678b30d2b8003e556e23752b6397cc3b), [`4d0d56f`](https://github.com/gabroberge/lint-turborepo/commit/4d0d56f7678b30d2b8003e556e23752b6397cc3b)]:
    - @gabroberge/oxlint-estree@0.1.2
    - @gabroberge/oxlint-plugin@0.1.2
    - @gabroberge/typescript-ast@0.1.2

## 0.1.1

### Patch Changes

- [`fa0d155`](https://github.com/gabroberge/lint-turborepo/commit/fa0d155f9bd058da5d228c0dab1915fd61a16ed1) Thanks [@gabroberge](https://github.com/gabroberge)! - Document the Nest/Vitest test rules and how to enable the recommended config.
- Updated dependencies [[`fa0d155`](https://github.com/gabroberge/lint-turborepo/commit/fa0d155f9bd058da5d228c0dab1915fd61a16ed1), [`fa0d155`](https://github.com/gabroberge/lint-turborepo/commit/fa0d155f9bd058da5d228c0dab1915fd61a16ed1), [`fa0d155`](https://github.com/gabroberge/lint-turborepo/commit/fa0d155f9bd058da5d228c0dab1915fd61a16ed1)]:
    - @gabroberge/oxlint-estree@0.1.1
    - @gabroberge/oxlint-plugin@0.1.1
    - @gabroberge/typescript-ast@0.1.1

## 0.1.0

### Minor Changes

- [`0aecbae`](https://github.com/gabroberge/lint-turborepo/commit/0aecbaefc8aa8004eae906749846fcc0ab33f234) Thanks [@gabroberge](https://github.com/gabroberge)! - Add the initial Nest/Vitest test lint rules.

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

- Updated dependencies [[`0aecbae`](https://github.com/gabroberge/lint-turborepo/commit/0aecbaefc8aa8004eae906749846fcc0ab33f234), [`0aecbae`](https://github.com/gabroberge/lint-turborepo/commit/0aecbaefc8aa8004eae906749846fcc0ab33f234), [`0aecbae`](https://github.com/gabroberge/lint-turborepo/commit/0aecbaefc8aa8004eae906749846fcc0ab33f234)]:
    - @gabroberge/oxlint-estree@0.1.0
    - @gabroberge/oxlint-plugin@0.1.0
    - @gabroberge/typescript-ast@0.1.0
