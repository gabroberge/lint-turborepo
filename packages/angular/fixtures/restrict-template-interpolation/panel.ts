import { Component } from "@angular/core";

class Address {
	protected readonly city = "";
}

@Component({ selector: "app-panel", templateUrl: "./panel.html" })
export class Panel {
	protected readonly address: Address = new Address();

	protected readonly title: string = "Panel";
}
