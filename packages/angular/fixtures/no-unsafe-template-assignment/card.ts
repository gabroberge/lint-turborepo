import type { InputSignal, InputSignalWithTransform, ModelSignal } from "@angular/core";
import { booleanAttribute, Component, Directive, input, Input, model } from "@angular/core";

@Component({ selector: "app-card", template: "" })
export class Card {
	public readonly anyAny: InputSignal<any> = input<any>();

	public readonly anything: InputSignal<unknown> = input<unknown>();

	public readonly count: InputSignalWithTransform<number, number | string> = input(0, {
		transform: (value: number | string) => Number(value)
	});

	@Input({ transform: booleanAttribute }) public flag = false;

	public readonly list: InputSignal<string[]> = input<string[]>([]);

	public readonly open: ModelSignal<boolean> = model(false);

	@Input() public oldTitle = "";

	public readonly required: InputSignal<number> = input.required<number>();

	public readonly title: InputSignal<string> = input<string>("");
}

@Directive({ selector: "[appWhen]" })
export class When {
	public readonly appWhen: InputSignal<boolean> = input.required<boolean>();

	public readonly appWhenElse: InputSignal<string | undefined> = input<string>();
}
