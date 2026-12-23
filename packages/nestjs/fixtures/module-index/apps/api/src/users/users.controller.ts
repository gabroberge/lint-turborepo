import { Controller, Scope } from "@nestjs/common";

import { UsersService } from "./users.service";

@Controller({ path: "users", scope: Scope.REQUEST })
export class UsersController {
	constructor(users: UsersService) {}
}
