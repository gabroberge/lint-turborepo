import { Injectable } from "@nestjs/common";

@Injectable()
export class Clock {
	public now(): string {
		return "noon";
	}
}
