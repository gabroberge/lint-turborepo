---
"@gabroberge/eslint-plugin-nestjs": patch
---

`nestjs/ordered-routes` now resolves `@Controller` and the HTTP method decorators in their scope, as `nestjs/no-manual-field-instantiation` does: a local declaration that shadows the `@nestjs/common` import no longer counts as the NestJS decorator.
