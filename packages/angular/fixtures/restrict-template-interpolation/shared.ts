import { Component } from "@angular/core";

class Address {
	protected readonly city = "";
}

@Component({ selector: "app-first", templateUrl: "./shared.html" })
export class First {
	protected readonly value: Address = new Address();
}

@Component({ selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	protected readonly value: string = "";
}
