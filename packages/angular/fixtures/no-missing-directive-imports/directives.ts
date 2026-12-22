import { Component, Directive, type InputSignal, NgModule, input } from "@angular/core";

@Directive({ selector: "[appTip]" })
export class Tip {}

@Directive({ selector: "[appHighlight]" })
export class Highlight {
	public readonly appHighlight: InputSignal<string> = input("");
}

@Directive({ selector: "[appTooltip]" })
export class Tooltip {}

@Directive({ selector: "[appTooltip]" })
export class TooltipAnchor {}

@Directive({ selector: "[appHint]", standalone: false })
export class Hint {}

@NgModule({ declarations: [Hint], exports: [Hint] })
export class HintModule {}

@Directive({ hostDirectives: [Tip], selector: "[appHost]" })
export class Host {}

@Component({ selector: "app-card", template: "" })
export class Card {
	public readonly appTip: InputSignal<string> = input("");
}

@Component({ selector: "[appBadge]", template: "" })
export class Badge {}
