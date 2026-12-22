import { Component } from "@angular/core";

@Component({ selector: "app-first", templateUrl: "./shared.html" })
export class First {
	protected readonly run: any = () => {};

	protected readonly title: string = "First";
}

@Component({ selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	protected readonly run: () => void = () => {};

	protected readonly title: string = "Second";
}
