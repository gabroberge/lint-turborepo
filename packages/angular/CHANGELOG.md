# @gabroberge/eslint-plugin-angular

## 0.4.1

### Patch Changes

- [`2e6e852`](https://github.com/gabroberge/lint-turborepo/commit/2e6e852c37c19b8b0a495c781269066d81f4cbb1) Thanks [@gabroberge](https://github.com/gabroberge)! - `no-template-method-calls` no longer leaves a component file without its type information when ESLint lints its template file first in a single run, such as `CI=true` or `npx eslint`. Other typed rules could crash on that component file or see unresolved imports.

## 0.4.0

### Minor Changes

- [`f8926a0`](https://github.com/gabroberge/lint-turborepo/commit/f8926a07a0edb8818156b27fa186bbdebfbc7596) Thanks [@gabroberge](https://github.com/gabroberge)! - `no-template-method-calls` now lints `.html` template files and reports each method call where the HTML writes it, with the same typing as before. A `templateUrl` file next to its component is no longer checked from the component: lint `**/*.html` with a template parser and the new `configs.templates`. A template file in another directory is still reported on `templateUrl`. `@typescript-eslint/parser` is a new optional peer dependency, used to type the components of a template file.

### Patch Changes

- [`f8926a0`](https://github.com/gabroberge/lint-turborepo/commit/f8926a07a0edb8818156b27fa186bbdebfbc7596) Thanks [@gabroberge](https://github.com/gabroberge)! - `no-template-method-calls` now gives the right callee and position for a call in an interpolation that follows a line break or indentation in the template.
- Updated dependencies [[`f8926a0`](https://github.com/gabroberge/lint-turborepo/commit/f8926a07a0edb8818156b27fa186bbdebfbc7596)]:
    - @gabroberge/oxlint-plugin@0.2.0

## 0.3.0

### Minor Changes

- [`99b338d`](https://github.com/gabroberge/lint-turborepo/commit/99b338dd59923b22d8ee31d989ad124e8e478826) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `no-template-method-calls`, which reports method calls in component templates and allows signal reads. It needs typed linting with ESLint and typescript-eslint.

- [`a8c8275`](https://github.com/gabroberge/lint-turborepo/commit/a8c8275d06896b41ba985aab6ba58c76e8f60708) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `angular/ordered-computeds`: sort the fields initialized with `computed()` by name, within groups of consecutive fields with the same modifiers.

- [`43794c3`](https://github.com/gabroberge/lint-turborepo/commit/43794c3d00479d6393bf3df7a1d16ae10310fbf4) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `angular/ordered-injections`: sort the properties initialized with `inject()` by name, within groups of consecutive fields with the same modifiers. The `functionNames` option sets the injection functions.

- [`5554c5b`](https://github.com/gabroberge/lint-turborepo/commit/5554c5ba9d35d4559cde0768b124b337c0f7c376) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `angular/ordered-inputs`: sort the fields initialized with `input()`, `model()`, `input.required()` or `model.required()` by name, within groups of consecutive fields with the same modifiers.

- [`3cea631`](https://github.com/gabroberge/lint-turborepo/commit/3cea631434e8888521cfe3f2b1108afbf28e951e) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `angular/ordered-linked-signals`: sort the fields initialized with `linkedSignal()` by name, within groups of consecutive fields with the same modifiers.

- [`c91552f`](https://github.com/gabroberge/lint-turborepo/commit/c91552fec46d25d1fcc23c26be0360bbaef2ee76) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `angular/ordered-outputs`: sort the fields initialized with `output()` or `outputFromObservable()` by name, within groups of consecutive fields with the same modifiers.

- [`02bd956`](https://github.com/gabroberge/lint-turborepo/commit/02bd95633ff269c7a9c116fbacfea8cae93494c2) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `angular/ordered-queries`: sort the fields initialized with `viewChild()`, `viewChildren()`, `contentChild()`, `contentChildren()` or their `required` forms by name, within groups of consecutive fields with the same modifiers.

- [`7dbf8a9`](https://github.com/gabroberge/lint-turborepo/commit/7dbf8a90f1ae1419966da915b1682e366eda992b) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `angular/ordered-signals`: sort the fields initialized with `signal()` by name, within groups of consecutive fields with the same modifiers, splitting a group with blank lines where an initial value needs another signal of the group first.

### Patch Changes

- Updated dependencies [[`93a1483`](https://github.com/gabroberge/lint-turborepo/commit/93a1483133f23a33311ed858be5413fa9237c84e), [`99b338d`](https://github.com/gabroberge/lint-turborepo/commit/99b338dd59923b22d8ee31d989ad124e8e478826), [`99b338d`](https://github.com/gabroberge/lint-turborepo/commit/99b338dd59923b22d8ee31d989ad124e8e478826)]:
    - @gabroberge/oxlint-estree@0.3.0

## 0.2.0

### Minor Changes

- [`74c86d8`](https://github.com/gabroberge/lint-turborepo/commit/74c86d807ee68ecd48b1c91b3c78432d205c7ea8) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `angular/sort-metadata-arrays`: sort the metadata arrays of `@NgModule`, `@Component` and `@Directive`, including the names in `inputs` and `outputs`. Arrays whose order can change behavior, such as `providers`, are sorted only with the `sortOrderSensitive` option.

### Patch Changes

- Updated dependencies [[`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530), [`080e760`](https://github.com/gabroberge/lint-turborepo/commit/080e7600a2cd3af57a240530d8cabd425e9413e4), [`e02e614`](https://github.com/gabroberge/lint-turborepo/commit/e02e6146e5df345141bd28e677b200f753c1d093), [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530), [`ddc518e`](https://github.com/gabroberge/lint-turborepo/commit/ddc518ec269d9285c04c73d9a8c03571796ae09c), [`bdf6951`](https://github.com/gabroberge/lint-turborepo/commit/bdf69517359769dd42acbdabb69c5b904514b45f), [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530), [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530), [`b39c344`](https://github.com/gabroberge/lint-turborepo/commit/b39c344b2a02754eb2642ee0b5cff509ab3d4000), [`bdf6951`](https://github.com/gabroberge/lint-turborepo/commit/bdf69517359769dd42acbdabb69c5b904514b45f), [`dc764b4`](https://github.com/gabroberge/lint-turborepo/commit/dc764b479703d9e900576f07f3695660fb163f0c), [`4d22fb3`](https://github.com/gabroberge/lint-turborepo/commit/4d22fb3d38349c8c36267632a022f44949bb169b), [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530)]:
    - @gabroberge/oxlint-estree@0.2.0

## 0.1.1

### Patch Changes

- [`7182299`](https://github.com/gabroberge/lint-turborepo/commit/718229972b3a2d100e46c7bf28400c2dedb7a0ae) Thanks [@gabroberge](https://github.com/gabroberge)! - Add npm keywords for the Angular plugin.
- Updated dependencies [[`7182299`](https://github.com/gabroberge/lint-turborepo/commit/718229972b3a2d100e46c7bf28400c2dedb7a0ae), [`7182299`](https://github.com/gabroberge/lint-turborepo/commit/718229972b3a2d100e46c7bf28400c2dedb7a0ae)]:
    - @gabroberge/oxlint-estree@0.1.2
    - @gabroberge/oxlint-plugin@0.1.2

## 0.1.0

### Minor Changes

- [`3268dc1`](https://github.com/gabroberge/lint-turborepo/commit/3268dc136a371f56d94951356353d7c6b09df2ab) Thanks [@gabroberge](https://github.com/gabroberge)! - Add the initial Angular lint rules.

    - `prefer-immutable-resource` — require `readonly` on `resource` / `rxResource` fields and `ResourceRef` annotations
    - `prefer-protected-outputs` — require `protected` on `output()` fields and `OutputEmitterRef` annotations
