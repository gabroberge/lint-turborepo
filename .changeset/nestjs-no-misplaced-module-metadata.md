---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/no-misplaced-module-metadata`, which reports a class named in `imports`, `controllers` or `providers` of a module when its decorators make it another kind of class: a module in `providers` or `controllers`, a provider or a controller in `imports`, a provider in `controllers`, a controller in `providers`. It is an error, in `recommended`, without option, and suggests moving the entry to the array that takes it. It reads the classes of the `tsconfig.json` project that holds the file, and only the classes of the file without one.
