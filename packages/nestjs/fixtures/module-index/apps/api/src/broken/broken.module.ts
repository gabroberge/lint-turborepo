import type { DynamicModule } from "@nestjs/common";
import { Module } from "@nestjs/common";

import { AdminModule } from "../admin/admin.module";
import { UsersModule } from "../users/users.module";
import { UsersService } from "../users/users.service";
import { buildModule, buildProviders, featureEnabled } from "./build-providers";

@Module({
	imports: [featureEnabled ? UsersModule : AdminModule],
	providers: buildProviders(),
	exports: [UsersService, ...buildProviders()]
})
export class BrokenModule {
	static register(): DynamicModule {
		return buildModule(BrokenModule);
	}
}
