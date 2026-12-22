import { Component } from "@angular/core";

@Component({ selector: "app-panel", templateUrl: "./panel.html" })
export class Panel {
	protected readonly count: number | undefined = undefined;

	protected readonly title: string = "Panel";
}
