import { Cache, SharedModule } from "@app/shared";
import { Module, Scope } from "@nestjs/common";

import { UsersService as AdminUsersService } from "../admin/users.service";
import { UsersCache } from "./users.cache";

import { UsersController, UsersService } from "./index";

@Module({
	imports: [SharedModule.forRoot(60)],
	controllers: [UsersController],
	providers: [UsersService, AdminUsersService, { provide: Cache, useClass: UsersCache, scope: Scope.REQUEST }],
	exports: [UsersService]
})
export class UsersModule {}
