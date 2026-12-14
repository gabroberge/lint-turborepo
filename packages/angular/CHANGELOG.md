# @gabroberge/eslint-plugin-angular

## 0.2.0

### Minor Changes

- [#39](https://github.com/gabroberge/lint-turborepo/pull/39) [`6d846a1`](https://github.com/gabroberge/lint-turborepo/commit/6d846a14dc537cb06fc5ef8976c8e2af8df8dca4) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `angular/sort-metadata-arrays`: sort the metadata arrays of `@NgModule`, `@Component` and `@Directive`, including the names in `inputs` and `outputs`. Arrays whose order can change behavior, such as `providers`, are sorted only with the `sortOrderSensitive` option.

### Patch Changes

- Updated dependencies [[`1a6bbf1`](https://github.com/gabroberge/lint-turborepo/commit/1a6bbf16cbaa7dc05c6137d2b2a98fb39d9c12e3), [`9f99447`](https://github.com/gabroberge/lint-turborepo/commit/9f9944725b4f5f98b99bf79e9c5bd6bcd83dc05b), [`069e60b`](https://github.com/gabroberge/lint-turborepo/commit/069e60b02f43098ce25276990b016d050eba58ea), [`1a6bbf1`](https://github.com/gabroberge/lint-turborepo/commit/1a6bbf16cbaa7dc05c6137d2b2a98fb39d9c12e3), [`5d912a9`](https://github.com/gabroberge/lint-turborepo/commit/5d912a9cf192ef3c042fd99f1b05dee1c34ced8f), [`21d5421`](https://github.com/gabroberge/lint-turborepo/commit/21d5421dc8d83a8ef173b5269801936679f89904), [`1a6bbf1`](https://github.com/gabroberge/lint-turborepo/commit/1a6bbf16cbaa7dc05c6137d2b2a98fb39d9c12e3), [`1a6bbf1`](https://github.com/gabroberge/lint-turborepo/commit/1a6bbf16cbaa7dc05c6137d2b2a98fb39d9c12e3), [`8e08db6`](https://github.com/gabroberge/lint-turborepo/commit/8e08db61167e2e77a85d12b05c4022bd61a3c6d9), [`21d5421`](https://github.com/gabroberge/lint-turborepo/commit/21d5421dc8d83a8ef173b5269801936679f89904), [`f1a98e8`](https://github.com/gabroberge/lint-turborepo/commit/f1a98e8c08364a6e1bdbe79fbd9457e5d73cc13a), [`4a1126f`](https://github.com/gabroberge/lint-turborepo/commit/4a1126f2611c50d0ca4f4f2ef05bf26165478a6c), [`1a6bbf1`](https://github.com/gabroberge/lint-turborepo/commit/1a6bbf16cbaa7dc05c6137d2b2a98fb39d9c12e3)]:
    - @gabroberge/oxlint-estree@0.2.0

## 0.1.1

### Patch Changes

- [`4d0d56f`](https://github.com/gabroberge/lint-turborepo/commit/4d0d56f7678b30d2b8003e556e23752b6397cc3b) Thanks [@gabroberge](https://github.com/gabroberge)! - Add npm keywords for the Angular plugin.
- Updated dependencies [[`4d0d56f`](https://github.com/gabroberge/lint-turborepo/commit/4d0d56f7678b30d2b8003e556e23752b6397cc3b), [`4d0d56f`](https://github.com/gabroberge/lint-turborepo/commit/4d0d56f7678b30d2b8003e556e23752b6397cc3b)]:
    - @gabroberge/oxlint-estree@0.1.2
    - @gabroberge/oxlint-plugin@0.1.2

## 0.1.0

### Minor Changes

- [`8aab4cd`](https://github.com/gabroberge/lint-turborepo/commit/8aab4cddec59f1e3c71825dcdc8e6d05648d11e6) Thanks [@gabroberge](https://github.com/gabroberge)! - Add the initial Angular lint rules.

    - `prefer-immutable-resource` — require `readonly` on `resource` / `rxResource` fields and `ResourceRef` annotations
    - `prefer-protected-outputs` — require `protected` on `output()` fields and `OutputEmitterRef` annotations
