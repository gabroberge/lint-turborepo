import { Component } from "@angular/core";

@Component({ selector: "app-first", templateUrl: "./shared.html" })
export class First {
	protected readonly title: string = "First";

	protected readonly status: string = "";
}

@Component({ selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	protected readonly title: string = "Second";
}
