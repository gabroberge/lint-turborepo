import { AsyncPipe } from "@angular/common";
import { Component } from "@angular/core";
import { type Observable, of } from "rxjs";

import { LocalAsyncPipe } from "./pipes";

@Component({ imports: [AsyncPipe], selector: "app-first", templateUrl: "./shared.html" })
export class First {
	protected readonly total$: Observable<number> = of(1);
}

@Component({ imports: [AsyncPipe], selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	protected readonly total$: Observable<number> = of(2);
}

@Component({ imports: [LocalAsyncPipe], selector: "app-third", templateUrl: "./shared.html" })
export class Third {
	protected readonly total$: Observable<number> = of(3);
}
