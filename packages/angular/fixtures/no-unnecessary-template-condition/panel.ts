import { Component } from "@angular/core";

@Component({ selector: "app-panel", templateUrl: "./panel.html" })
export class Panel {
	protected readonly draft: { text: string } | null = null;

	protected readonly settings: { title: string } = { title: "Panel" };

	protected readonly title: string = "Panel";
}
