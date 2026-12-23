import { Catch, Injectable } from "@nestjs/common";

@Injectable()
export class UsersService {}

@Catch()
export class UsersFilter {
	public catch(): void {}
}

export class Clock {
	public now(): number {
		return Date.now();
	}
}
