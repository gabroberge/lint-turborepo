import { Inject, Injectable, Optional } from "@nestjs/common";

import { Repository, USERS, UsersPort, type UsersReader, UsersService } from "./users.service";

@Injectable()
export class AcceptedFacade {
	@Inject()
	public readonly service!: UsersService;

	public readonly undecorated: UsersReader | null = null;

	constructor(
		public readonly users: UsersService,
		public readonly port: UsersPort,
		public readonly repository: Repository<string>,
		@Optional() public readonly optional: UsersService,
		@Inject(USERS) public readonly reader: UsersReader,
		public readonly nullable: UsersService | null
	) {}
}
