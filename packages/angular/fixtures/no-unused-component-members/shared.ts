import { Component } from "@angular/core";

@Component({ selector: "app-first", templateUrl: "./shared.html" })
export class First {
	protected title: string = "First";
}

@Component({ selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	protected subtitle: string = "Second";

	protected title: string = "Second";
}
