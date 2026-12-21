# @gabroberge/eslint-plugin-vitest

## 0.2.2

### Patch Changes

- Updated dependencies [[`f8926a0`](https://github.com/gabroberge/lint-turborepo/commit/f8926a07a0edb8818156b27fa186bbdebfbc7596)]:
    - @gabroberge/oxlint-plugin@0.2.0

## 0.2.1

### Patch Changes

- Updated dependencies [[`93a1483`](https://github.com/gabroberge/lint-turborepo/commit/93a1483133f23a33311ed858be5413fa9237c84e), [`99b338d`](https://github.com/gabroberge/lint-turborepo/commit/99b338dd59923b22d8ee31d989ad124e8e478826), [`99b338d`](https://github.com/gabroberge/lint-turborepo/commit/99b338dd59923b22d8ee31d989ad124e8e478826)]:
    - @gabroberge/oxlint-estree@0.3.0

## 0.2.0

### Minor Changes

- [`4d22fb3`](https://github.com/gabroberge/lint-turborepo/commit/4d22fb3d38349c8c36267632a022f44949bb169b) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `vitest/no-duplicate-test-case`: report an entry that repeats an earlier entry in a static `.each` / `.for` table.

- [`bdf6951`](https://github.com/gabroberge/lint-turborepo/commit/bdf69517359769dd42acbdabb69c5b904514b45f) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `vitest/no-implementation-mocking`: report an assertion on the result of a method the test itself mocked.

### Patch Changes

- [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530) Thanks [@gabroberge](https://github.com/gabroberge)! - Stop treating an awaited function argument, such as `it("title", await (async () => {}))`, as the test callback.

- [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530) Thanks [@gabroberge](https://github.com/gabroberge)! - Stop treating a function written on a factory call, such as `it.skipIf(() => …)`, as a test body in `no-arrange-in-test`.

- [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530) Thanks [@gabroberge](https://github.com/gabroberge)! - Stop resolving a class through an exported `let` or `var` binding in `no-inherited-property-test-matrix`, and stop at an exported binding that is not a class instead of looking further.
- Updated dependencies [[`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530), [`080e760`](https://github.com/gabroberge/lint-turborepo/commit/080e7600a2cd3af57a240530d8cabd425e9413e4), [`e02e614`](https://github.com/gabroberge/lint-turborepo/commit/e02e6146e5df345141bd28e677b200f753c1d093), [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530), [`ddc518e`](https://github.com/gabroberge/lint-turborepo/commit/ddc518ec269d9285c04c73d9a8c03571796ae09c), [`bdf6951`](https://github.com/gabroberge/lint-turborepo/commit/bdf69517359769dd42acbdabb69c5b904514b45f), [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530), [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530), [`b39c344`](https://github.com/gabroberge/lint-turborepo/commit/b39c344b2a02754eb2642ee0b5cff509ab3d4000), [`bdf6951`](https://github.com/gabroberge/lint-turborepo/commit/bdf69517359769dd42acbdabb69c5b904514b45f), [`dc764b4`](https://github.com/gabroberge/lint-turborepo/commit/dc764b479703d9e900576f07f3695660fb163f0c), [`4d22fb3`](https://github.com/gabroberge/lint-turborepo/commit/4d22fb3d38349c8c36267632a022f44949bb169b), [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530)]:
    - @gabroberge/oxlint-estree@0.2.0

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
