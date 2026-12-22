import { Component, type WritableSignal, signal } from "@angular/core";

export class Plain {}

@Component({
	host: { "(click)": "toggle()", "[class.active]": "active()" },
	selector: "app-inline",
	template: `<p>{{ label }}</p>`
})
export class Inline {
	protected readonly active: WritableSignal<boolean> = signal(false);

	protected readonly label: string = "inline";

	protected toggle(): void {
		this.active.update((active) => !active);
	}
}
