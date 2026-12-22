import { Component } from "@angular/core";
import type { Observable } from "rxjs";
import { of } from "rxjs";

@Component({ selector: "app-first", templateUrl: "./shared.html" })
export class First {
	protected readonly result: Observable<string> = of("first");

	protected readonly title = "First";
}

@Component({ selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	protected readonly result = "second";

	protected readonly title = "Second";
}
