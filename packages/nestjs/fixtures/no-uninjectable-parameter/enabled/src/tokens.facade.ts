import { Inject, Injectable } from "@nestjs/common";

import { RETRIES, USERS, type UsersReader } from "./users.service";

@Injectable()
export class TokensFacade {
	constructor(
		@Inject(USERS) public readonly reader: UsersReader,
		@Inject(RETRIES) public readonly retries: number
	) {}
}
