import { Component, type WritableSignal, signal } from "@angular/core";

@Component({ selector: "app-panel", templateUrl: "./panel.html" })
export class Panel {
	protected readonly reads: WritableSignal<number> = signal(0);

	protected readonly title: WritableSignal<string> = signal("Panel");

	protected get stale(): boolean {
		this.reads.set(1);

		return true;
	}
}
