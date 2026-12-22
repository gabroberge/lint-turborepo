import { Component } from "@angular/core";

@Component({ selector: "app-panel", templateUrl: "./panel.html" })
export class Panel {
	public open: boolean = false;

	public title: string = "Panel";

	public toggle(): void {
		this.open = !this.open;
	}
}
