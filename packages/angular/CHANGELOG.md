# @gabroberge/eslint-plugin-angular

## 0.1.2

### Patch Changes

- [`cdb34a4`](https://github.com/gabroberge/lint-turborepo/commit/cdb34a432ac8bc37789e411e5eb3581a49e79cbf) Thanks [@gabroberge](https://github.com/gabroberge)! - Republish so dependencies on `@gabroberge/oxlint-estree` and `@gabroberge/oxlint-plugin` are semver ranges on npm instead of `workspace:*`.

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
