import { Component } from "@angular/core";

class Order {
	protected readonly id = 1;
}

@Component({ selector: "app-first", templateUrl: "./shared.html" })
export class First {
	protected readonly value: Order = new Order();
}

@Component({ selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	protected readonly value: string = "";
}
