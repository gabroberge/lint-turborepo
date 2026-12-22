import { Component } from "@angular/core";

@Component({ selector: "app-first", templateUrl: "./shared.html" })
export class First {
	protected readonly draft: { text: string } | null = null;

	protected readonly settings: { title: string } = { title: "First" };
}

@Component({ selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	protected readonly draft: { text: string } | null = null;

	protected readonly settings: { title: string } | null = null;
}
