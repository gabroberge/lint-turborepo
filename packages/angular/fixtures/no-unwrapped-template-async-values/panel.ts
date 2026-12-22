import { Component } from "@angular/core";
import type { Observable } from "rxjs";
import { of } from "rxjs";

@Component({ selector: "app-panel", templateUrl: "./panel.html" })
export class Panel {
	protected readonly busy$: Observable<boolean> = of(false);

	protected readonly title = "Panel";

	protected readonly title$: Observable<string> = of("Panel");
}
