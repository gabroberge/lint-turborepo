---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/no-multiple-provider-registrations`, which reports a class named in the `providers` of a module when another module of the project names the same class in its own: each module then has its own instance. When exactly one of these modules exports the class, the others are reported and told to import it; otherwise each is reported and names the others. Transient providers, provider objects, testing modules and the class names listed in `allowedProviders` are not reported. The modules are read from the `tsconfig.json` project of the file, so nothing is reported without one. It is a warning outside `recommended`, without fix.
