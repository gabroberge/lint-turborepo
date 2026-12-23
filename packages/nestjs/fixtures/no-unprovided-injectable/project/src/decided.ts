import { Injectable } from "@nestjs/common";

@Injectable()
export abstract class Repository {
	public abstract count(): number;
}

export class Clock {
	public now(): number {
		return Date.now();
	}
}
