import { Component, type WritableSignal, signal } from "@angular/core";

@Component({ selector: "app-first", templateUrl: "./shared.html" })
export class First {
	protected readonly reads: WritableSignal<number> = signal(0);

	protected get label(): string {
		this.reads.update((reads) => reads + 1);

		return "First";
	}
}

@Component({ selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	protected readonly reads: WritableSignal<number> = signal(0);

	protected get label(): string {
		return "Second";
	}
}
