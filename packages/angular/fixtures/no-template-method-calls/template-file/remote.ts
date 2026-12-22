import { Component } from "@angular/core";

@Component({ selector: "app-remote", templateUrl: "./views/remote.html" })
export class Remote {
	protected format(value: string): string {
		return value;
	}
}
