---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/require-injectable-decorator`, which reports a class without a decorator whose constructor has parameters when the project shows that Nest instantiates it: a module names it in `providers` or `controllers`, a provider object names it with `useClass`, or `@UseGuards()`, `@UseInterceptors()`, `@UsePipes()` or `@UseFilters()` names it. TypeScript emits no `design:paramtypes` for such a class, so Nest calls its constructor without arguments. The report goes on the class and names one place that instantiates it; a suggestion adds `@Injectable()`, or `@Controller()` for a controller, and its import. A constructor with a decorated parameter, a class that extends another and a class used only with `useFactory`, `useValue` or `useExisting` are not reported. `typescript` is loaded once a file has a class to check. It is an error in `recommended`.
