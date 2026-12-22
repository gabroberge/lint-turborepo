import { Component, type WritableSignal, signal } from "@angular/core";

@Component({ selector: "app-panel", templateUrl: "./panel.html" })
export class Panel {
	protected count: number = 0;

	protected readonly state: { loading: boolean } = { loading: false };

	protected readonly title: WritableSignal<string> = signal("Panel");
}
