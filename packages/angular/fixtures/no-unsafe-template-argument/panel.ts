import { Component } from "@angular/core";

@Component({ selector: "app-panel", templateUrl: "./panel.html" })
export class Panel {
	protected readonly payload: any = {};

	protected readonly title: string = "Panel";

	protected select(id: number): void {
		void id;
	}
}
