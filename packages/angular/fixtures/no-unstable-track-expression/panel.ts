import { Component } from "@angular/core";

@Component({ selector: "app-panel", templateUrl: "./panel.html" })
export class Panel {
	protected readonly items: { id: number }[] = [];

	protected readonly title: string = "Panel";
}
