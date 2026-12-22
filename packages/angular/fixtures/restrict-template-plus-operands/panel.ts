import { Component } from "@angular/core";

class Order {
	protected readonly id = 1;
}

@Component({ selector: "app-panel", templateUrl: "./panel.html" })
export class Panel {
	protected readonly order: Order = new Order();

	protected readonly title: string = "Panel";
}
