import { Injectable } from "@nestjs/common";

import { Clock } from "./clock.js";

@Injectable()
export class GreeterService {
	constructor(private readonly clock: Clock) {}

	public greet(): string {
		return `hello at ${this.clock.now()}`;
	}
}
