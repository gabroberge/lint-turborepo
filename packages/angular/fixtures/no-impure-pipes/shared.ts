import { AsyncPipe } from "@angular/common";
import { Component } from "@angular/core";
import { type Observable, of } from "rxjs";

import { LabelPipe, LiveLabelPipe, LocalAsyncPipe, PollPipe } from "./pipes";

@Component({ imports: [AsyncPipe, LabelPipe, PollPipe], selector: "app-first", templateUrl: "./shared.html" })
export class First {
	protected readonly title: string = "First";

	protected readonly total$: Observable<number> = of(1);
}

@Component({ imports: [LiveLabelPipe, LocalAsyncPipe, PollPipe], selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	protected readonly title: string = "Second";

	protected readonly total$: Observable<number> = of(2);
}
