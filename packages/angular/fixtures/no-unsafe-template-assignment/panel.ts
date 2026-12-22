import { Component } from "@angular/core";

import { Card } from "./card";

@Component({ imports: [Card], selector: "app-panel", templateUrl: "./panel.html" })
export class Panel {
	protected readonly payload: any = {};

	protected readonly title: string = "Panel";
}
