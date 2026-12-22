import { Component, type WritableSignal, signal } from "@angular/core";

@Component({ selector: "app-panel", templateUrl: "./panel.html" })
export class Panel {
	protected readonly title: WritableSignal<string> = signal("Panel");

	protected readonly status: string = "";
}
