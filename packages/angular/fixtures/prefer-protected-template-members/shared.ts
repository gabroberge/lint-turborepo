import { Component } from "@angular/core";

@Component({ selector: "app-first", templateUrl: "./shared.html" })
export class First {
	public title: string = "First";
}

@Component({ selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	protected title: string = "Second";
}
