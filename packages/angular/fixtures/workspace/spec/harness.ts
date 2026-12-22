import { Component } from "@angular/core";

@Component({ selector: "app-harness", template: `<p>{{ count }}</p>` })
export class Harness {
	protected readonly count: number = 0;
}
