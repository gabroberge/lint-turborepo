import {
	Component,
	Directive,
	EventEmitter,
	Input,
	type InputSignal,
	Output,
	type OutputEmitterRef,
	Pipe,
	type PipeTransform,
	input,
	output
} from "@angular/core";

/** @deprecated Use the `label` pipe instead. */
@Pipe({ name: "old" })
export class OldPipe implements PipeTransform {
	public transform(value: unknown): string {
		return String(value);
	}
}

@Pipe({ name: "label" })
export class LabelPipe implements PipeTransform {
	public transform(value: unknown): string {
		return String(value);
	}
}

@Pipe({ name: "format" })
export class FormatPipe implements PipeTransform {
	/** @deprecated Pass a number. */
	public transform(value: string): string;
	public transform(value: number): string;
	public transform(value: unknown): string {
		return String(value);
	}
}

@Pipe({ name: "legacyFormat" })
export class LegacyFormatPipe implements PipeTransform {
	/** @deprecated */
	public transform(value: unknown): string {
		return String(value);
	}
}

/** @deprecated Use `app-card` instead. */
@Component({ selector: "app-old-card", template: "" })
export class OldCard {
	public readonly size: InputSignal<number> = input(0);
}

@Component({ selector: "app-card", template: "" })
export class Card {
	/** @deprecated Use `size` instead. */
	public readonly width: InputSignal<number> = input(0);

	public readonly size: InputSignal<number> = input(0);

	/** @deprecated Use `width` instead. */
	@Input() public legacyWidth: number = 0;

	/** @deprecated Use `closed` instead. */
	public readonly dismissed: OutputEmitterRef<void> = output<void>();

	public readonly closed: OutputEmitterRef<void> = output<void>();

	/** @deprecated */
	@Output() public readonly legacyClosed: EventEmitter<void> = new EventEmitter<void>();
}

/** @deprecated Use `appTip` instead. */
@Directive({ selector: "[appOldTip]" })
export class OldTip {
	public readonly appOldTip: InputSignal<string> = input("");
}

@Directive({ selector: "[appTip]" })
export class Tip {
	public readonly appTip: InputSignal<string> = input("");

	/** @deprecated Use `appTip` instead. */
	public readonly tipText: InputSignal<string> = input("");
}

/** @deprecated Use `@if` instead. */
@Directive({ selector: "[appShow]" })
export class Show {
	public readonly appShow: InputSignal<boolean> = input(false);
}

@Component({ hostDirectives: [OldTip], selector: "app-hosting", template: "" })
export class Hosting {}

export class Account {
	/** @deprecated Use `name` instead. */
	public readonly login: string = "";

	public readonly name: string = "";
}
