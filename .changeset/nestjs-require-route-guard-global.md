---
"@gabroberge/eslint-plugin-nestjs": minor
---

`require-route-guard` now reads the TypeScript project of the linted file and judges each handler without a guard by the applications that serve it. A provider under `APP_GUARD` in any module reached from the root module of an application, `useGlobalGuards()` called with a guard in its bootstrap code or in a setup function, and `@UseGuards()` on a class the controller extends, in any file, all cover the handler.

A handler is reported when an application created with `NestFactory.create()` serves it without any guard, with a message that names the root module of that application. Each application is judged on its own, so a controller shared by two applications is reported for the one without a global guard. Nothing is reported when a module, the application instance or a base class cannot be read.

A controller that no application of the project serves, and any file outside a TypeScript project, is checked as before. A controller that extends a class is no longer skipped when its application and its base classes can be read.
