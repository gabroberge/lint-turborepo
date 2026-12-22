import { Component } from "@angular/core";

import { Card } from "./card";

@Component({ imports: [Card], selector: "app-first", templateUrl: "./shared.html" })
export class First {
	protected readonly value: any = "";
}

@Component({ imports: [Card], selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	protected readonly value: string = "";
}
