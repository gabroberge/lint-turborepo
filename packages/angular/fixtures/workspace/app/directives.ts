import { NgClass } from "@angular/common";
import { CUSTOM_ELEMENTS_SCHEMA, Component, Directive, type InputSignal, NgModule, input } from "@angular/core";

@Directive({ selector: "[appTip]" })
export class Tip {
	public readonly tipText: InputSignal<string> = input("");
}

@Directive({ hostDirectives: [Tip], selector: "[appHost]" })
export class Host {}

@Directive({ selector: "[appHint]", standalone: false })
export class Hint {}

@Directive({ selector: "[appNote]", standalone: false })
export class Note {}

@NgModule({ declarations: [Hint, Note], exports: [Hint] })
export class HintModule {}

@NgModule({ exports: [HintModule] })
export class HintsModule {}

@Component({
	imports: [Host, HintModule, NgClass],
	selector: "app-tips",
	template: `<p appHost appHint [ngClass]="'a'"></p>
		<p appTip></p>`
})
export class Tips {}

@Component({ schemas: [CUSTOM_ELEMENTS_SCHEMA], selector: "app-custom", template: `<app-unknown></app-unknown>` })
export class Custom {}

@Component({ selector: "app-declared", standalone: false, template: `<p appNote></p>` })
export class Declared {}

@NgModule({ declarations: [Declared], schemas: [CUSTOM_ELEMENTS_SCHEMA] })
export class DeclaredModule {}

declare function dynamicImports(): unknown[];

@Component({ imports: [dynamicImports()], selector: "app-poisoned", template: `<p appTip></p>` })
export class Poisoned {}
