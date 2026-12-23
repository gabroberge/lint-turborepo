---
"@gabroberge/eslint-plugin-angular": patch
---

`no-shadowed-template-members` no longer reports a `#ref` named like the `viewChild()` or `viewChild.required()` field that queries it by name, as `<dialog #dialog>` with `dialog = viewChild("dialog")`. The reference must be the only one of its name in the template and outside a `@for`, and the query must have no options. Plural, content and decorated queries are still reported.
