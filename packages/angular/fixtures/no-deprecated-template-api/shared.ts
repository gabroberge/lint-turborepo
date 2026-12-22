import { Component } from "@angular/core";

@Component({ selector: "app-first", templateUrl: "./shared.html" })
export class First {
	/** @deprecated Use `title` instead. */
	protected readonly heading: string = "First";

	/** @deprecated Use `title` instead. */
	protected readonly label: string = "First";

	/** @deprecated */
	protected readonly legacy: string = "First";

	protected readonly old: string = "First";

	protected readonly title: string = "First";
}

@Component({ selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	/** @deprecated Use `title` instead. */
	protected readonly heading: string = "Second";

	protected readonly label: string = "Second";

	/** @deprecated */
	protected readonly legacy: string = "Second";

	/** @deprecated */
	protected readonly old: string = "Second";

	protected readonly title: string = "Second";
}
