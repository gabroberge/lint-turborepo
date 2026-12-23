import { forwardRef, Module } from "@nestjs/common";

import { DatabaseModule, OrdersModule } from "./database.module";
import { HybridController, UsersController, UsersFilter, UsersService } from "./users";

@Module({
	imports: [UsersService, UsersController, forwardRef(() => UsersFilter), HybridController],
	controllers: [UsersService, OrdersModule],
	providers: [DatabaseModule, UsersController]
})
export class ReportedModule {}
