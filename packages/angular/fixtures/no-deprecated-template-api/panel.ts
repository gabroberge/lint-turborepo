import { Component } from "@angular/core";

import { Account, OldPipe } from "./library";

@Component({ imports: [OldPipe], selector: "app-panel", templateUrl: "./panel.html" })
export class Panel {
	protected readonly account: Account = new Account();

	/** @deprecated Use `title` instead. */
	protected readonly heading: string = "Panel";

	protected readonly title: string = "Panel";
}
