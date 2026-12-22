import * as shared from "@app/shared";
import { forwardRef, Module } from "@nestjs/common";
import { APP_GUARD, DiscoveryModule } from "@nestjs/core";

import { AdminModule } from "./admin/admin.module";
import { AppGuard } from "./app.guard";
import { UsersModule } from "./users/users.module";

@Module({
	imports: [UsersModule, forwardRef(() => AdminModule), shared.SharedModule, DiscoveryModule],
	providers: [{ provide: APP_GUARD, useClass: AppGuard }]
})
export class AppModule {}
