---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/no-mismatched-factory-inject`, which reports a factory provider whose parameters and `inject` tokens do not match by position: a parameter without a token receives `undefined`, and a token without a parameter is resolved for nothing. Provider objects are checked in the `providers` of a module and in variables annotated `Provider` or `FactoryProvider`. It is an error in `recommended`.
