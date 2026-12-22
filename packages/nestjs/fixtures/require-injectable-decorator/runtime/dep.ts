import { Injectable } from "@nestjs/common";

@Injectable()
export class Dep {
	public readonly name: string = "dep";
}

@Injectable()
export class Clock {
	public readonly name: string = "clock";
}

export function received(dependency: Clock | Dep | undefined): string {
	if (dependency === undefined) {
		return "undefined";
	}

	return dependency.name;
}
