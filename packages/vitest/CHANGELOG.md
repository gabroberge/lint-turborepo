# @gabroberge/eslint-plugin-vitest

## 0.3.1

### Patch Changes

- Publish the locale-independent ordering of `vitest/ordered-dto-test-groups`, which 0.3.0 announced but did not contain.
- Updated dependencies []:
    - @gabroberge/oxlint-estree@0.4.1

## 0.3.0

### Minor Changes

- [#87](https://github.com/gabroberge/lint-turborepo/pull/87) [`143a69a`](https://github.com/gabroberge/lint-turborepo/commit/143a69a4a670ea11372f9eb4a9402de8352c9af9) Thanks [@gabroberge](https://github.com/gabroberge)! - `typescript` is now a peer dependency (`>=5.0`) instead of a dependency pinned to `6.0.3`: the plugin uses the compiler of the linted project, and no second copy is installed beside it. A project that uses `no-inherited-property-test-matrix` must have `typescript` installed.

    The compiler is loaded on first use, when `no-inherited-property-test-matrix` finds a test that covers one property on its own. Importing the plugin and linting with the other rules no longer load it.

### Patch Changes

- [#89](https://github.com/gabroberge/lint-turborepo/pull/89) [`882e46e`](https://github.com/gabroberge/lint-turborepo/commit/882e46e9a3371fa3eb4117139167d02ce2c930ac) Thanks [@gabroberge](https://github.com/gabroberge)! - `vitest/ordered-dto-test-groups` sorts property describes in English collation, so its reports and its fix no longer depend on the locale of the machine.

    `angular/no-missing-directive-imports` lists directive names in English collation, whatever the locale of the machine.

- [`950f015`](https://github.com/gabroberge/lint-turborepo/commit/950f0159d6bb687fc3ddc5be0e9acd4b83eeb00f) Thanks [@gabroberge](https://github.com/gabroberge)! - `no-inherited-property-test-matrix` passes the plugin's own TypeScript to the helpers of `@gabroberge/typescript-ast`, which no longer loads one itself.
- Updated dependencies [[`fb6d060`](https://github.com/gabroberge/lint-turborepo/commit/fb6d0603d4e14e122d01afa90122a6d83de337c9), [`d498646`](https://github.com/gabroberge/lint-turborepo/commit/d498646fa741153eb84076b8a8cbf7b6a441c368), [`428ab12`](https://github.com/gabroberge/lint-turborepo/commit/428ab120ff0a3bc61ba109d6e32f16b68200d0a1), [`882e46e`](https://github.com/gabroberge/lint-turborepo/commit/882e46e9a3371fa3eb4117139167d02ce2c930ac), [`a9172b6`](https://github.com/gabroberge/lint-turborepo/commit/a9172b60b983d8883f9c39e56a9b4ac27ba7b10c), [`b2c3e44`](https://github.com/gabroberge/lint-turborepo/commit/b2c3e44bb478813a9550088522d887ac2bfd113c), [`a26a8d7`](https://github.com/gabroberge/lint-turborepo/commit/a26a8d7bd31dbf713839a168270770fce8a12b02), [`c2daa17`](https://github.com/gabroberge/lint-turborepo/commit/c2daa1794411e4bd531eef32bbdeeb26c7e069e7), [`809aee2`](https://github.com/gabroberge/lint-turborepo/commit/809aee24b8cf6cce6188cadebc1f584f628b3cd2), [`e097c15`](https://github.com/gabroberge/lint-turborepo/commit/e097c150156ba7bc3cc24afca85cd935dafa2ac2), [`798318a`](https://github.com/gabroberge/lint-turborepo/commit/798318a464f757f5bf27539fcb5fcbcfafffa68e), [`c9f0b47`](https://github.com/gabroberge/lint-turborepo/commit/c9f0b47f2ce1f1f3bb774901a325f04cde076e9b), [`7f3ccf4`](https://github.com/gabroberge/lint-turborepo/commit/7f3ccf4350a2c8b0a02e2f3433ed6d91230136d7), [`5d4d08b`](https://github.com/gabroberge/lint-turborepo/commit/5d4d08b3bcc335b2dd7d4639e52dd5ca435d7239), [`bb38bd6`](https://github.com/gabroberge/lint-turborepo/commit/bb38bd6299137c441b237822d581832790fa8448), [`5a3362e`](https://github.com/gabroberge/lint-turborepo/commit/5a3362e53f3aad92f78eeb258586b54edbb93356), [`b13bd36`](https://github.com/gabroberge/lint-turborepo/commit/b13bd368db7899b270bbe21983ef8c10472a5579), [`ab0a5b5`](https://github.com/gabroberge/lint-turborepo/commit/ab0a5b56bb3a21e40a03e5d879ad4f862eaa649a), [`28b6377`](https://github.com/gabroberge/lint-turborepo/commit/28b63778aa668a7dcc33aab41c19b88d0017c12c), [`97f4e29`](https://github.com/gabroberge/lint-turborepo/commit/97f4e29ccb4183997c62e1ad500b2483da120d53), [`c2daa17`](https://github.com/gabroberge/lint-turborepo/commit/c2daa1794411e4bd531eef32bbdeeb26c7e069e7), [`dbb84a1`](https://github.com/gabroberge/lint-turborepo/commit/dbb84a1d2968fc640f17f2c252f25ed72504da69), [`dca3f4d`](https://github.com/gabroberge/lint-turborepo/commit/dca3f4d93a05098413b3bb0cac352447e14e57d7), [`950f015`](https://github.com/gabroberge/lint-turborepo/commit/950f0159d6bb687fc3ddc5be0e9acd4b83eeb00f), [`58aef86`](https://github.com/gabroberge/lint-turborepo/commit/58aef86c7f75fda1717df21d8222dfd3d3021d7d), [`d52eaac`](https://github.com/gabroberge/lint-turborepo/commit/d52eaac3c4346b82f4e74a5e4b77b2c3a2f7ffe2), [`4f31265`](https://github.com/gabroberge/lint-turborepo/commit/4f312653d15c93011e6bee0ea74b1c96d4819709), [`11c436c`](https://github.com/gabroberge/lint-turborepo/commit/11c436c63c9341cec7002953a769789b3c8726aa), [`12e0707`](https://github.com/gabroberge/lint-turborepo/commit/12e0707d16bbc2ee1b9dffffb85d233224f14423), [`1f0c7b7`](https://github.com/gabroberge/lint-turborepo/commit/1f0c7b729f089dd4c0384dc8a33e9db20346f75a), [`2ef5f11`](https://github.com/gabroberge/lint-turborepo/commit/2ef5f11ca0d168228b946c3710fea8930a732090), [`0f4c891`](https://github.com/gabroberge/lint-turborepo/commit/0f4c8914f5a2deacf4a0879216a442a3fb2c96a0), [`aa57120`](https://github.com/gabroberge/lint-turborepo/commit/aa5712044fdf7b2320b081c6c83fdd35eef055e5), [`1d0b8aa`](https://github.com/gabroberge/lint-turborepo/commit/1d0b8aa4a84962ee8b728e34cde3058f9769f2a6)]:
    - @gabroberge/oxlint-estree@0.4.0
    - @gabroberge/typescript-ast@1.0.0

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
