import { forwardRef, Module } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";

import { ConfigModule, DatabaseModule, OrdersModule, SHARED_MODULES } from "./database.module";
import { Clock, HybridController, UsersController, UsersFilter, UsersService } from "./users";

@Module({
	imports: [DatabaseModule, forwardRef(() => OrdersModule), ConfigModule.forRoot(), Clock],
	controllers: [UsersController, HybridController, Clock],
	providers: [
		UsersService,
		UsersFilter,
		HybridController,
		Clock,
		DiscoveryModule,
		...SHARED_MODULES,
		{ provide: "users", useClass: UsersController }
	]
})
export class AcceptedModule {}
