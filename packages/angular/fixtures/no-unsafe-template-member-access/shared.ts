import { Component } from "@angular/core";

@Component({ selector: "app-first", templateUrl: "./shared.html" })
export class First {
	protected readonly title: string = "First";

	protected readonly value: any = {};
}

@Component({ selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	protected readonly title: string = "Second";

	protected readonly value: { name: string } = { name: "" };
}
