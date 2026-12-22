---
"@gabroberge/typescript-ast": minor
---

Add `stringificationOf`, which gives the kinds of values of a type whose conversion to a string is not useful text: an object without a `toString` of its own, a function, `null` and `undefined`. Add the `Stringification` and `PoorStringKind` types.
