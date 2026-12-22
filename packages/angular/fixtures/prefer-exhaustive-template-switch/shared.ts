import { Component } from "@angular/core";

@Component({ selector: "app-first", templateUrl: "./shared.html" })
export class First {
	protected readonly status: "idle" | "done" = "idle";
}

@Component({ selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	protected readonly status: "idle" | "loading" | "done" = "idle";
}
