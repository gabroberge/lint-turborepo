import {
	Component,
	ContentChild,
	ElementRef,
	EventEmitter,
	Input,
	type InputSignal,
	type ModelSignal,
	Output,
	type OutputEmitterRef,
	type Signal,
	type WritableSignal,
	computed,
	contentChild,
	input,
	model,
	output,
	signal,
	viewChild,
	viewChildren
} from "@angular/core";

@Component({
	host: { "(click)": "toggle()", "[class.active]": "active()" },
	inputs: ["listed"],
	outputs: ["listedChange"],
	selector: "app-uses",
	templateUrl: "./uses.html"
})
export class Uses {
	@Input() public decorated: string = "";

	@Output() public readonly decoratedChange: EventEmitter<string> = new EventEmitter();

	@ContentChild("slot") public slot: ElementRef | undefined;

	public readonly active: WritableSignal<boolean> = signal(false);

	public readonly count: WritableSignal<number> = signal(0);

	public readonly field: Signal<ElementRef | undefined> = viewChild("field");

	public readonly fields: Signal<readonly ElementRef[]> = viewChildren("field");

	public readonly required: Signal<ElementRef> = viewChild.required("field");

	public readonly projected: Signal<ElementRef | undefined> = contentChild("slot");

	public readonly unrelated: Signal<number> = computed(() => 1);

	public flag: boolean = false;

	public readonly items: string[] = [];

	public label: string = "";

	public listed: string = "";

	public readonly listedChange: EventEmitter<string> = new EventEmitter();

	public readonly name: InputSignal<string> = input("");

	public readonly opened: ModelSignal<boolean> = model(false);

	public readonly saved: OutputEmitterRef<void> = output();

	public unused: string = "";

	public get total(): number {
		return this.count();
	}

	public set total(value: number) {
		this.count.set(value);
	}

	public key(item: string): string {
		return item;
	}

	public toggle(): void {
		this.active.update((active) => !active);
	}
}

@Component({ selector: "app-inline-uses", template: `{{ shown }}` })
export class InlineUses {
	public hidden: string = "";

	public shown: string = "";
}
