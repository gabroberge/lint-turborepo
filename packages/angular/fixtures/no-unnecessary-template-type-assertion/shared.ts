import { Component } from "@angular/core";

@Component({ selector: "app-first", templateUrl: "./shared.html" })
export class First {
	protected readonly count: number | undefined = undefined;

	protected readonly open: boolean = false;

	protected readonly total: number | undefined = undefined;
}

@Component({ selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	protected readonly count: number | undefined = undefined;

	protected readonly open: boolean = false;

	protected readonly total: number = 0;
}
