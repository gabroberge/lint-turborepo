import { Injectable } from "@nestjs/common";

export interface UsersReader {
	find(id: string): string;
}

@Injectable()
export class UsersFacade {
	constructor(
		public readonly reader: UsersReader,
		public readonly retries: number
	) {}
}
