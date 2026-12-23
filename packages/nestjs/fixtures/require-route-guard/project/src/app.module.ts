import { Module } from "@nestjs/common";

import { HealthController } from "./decided.controller";
import { SharedModule } from "./shared.controller";
import { ProfileController, ReportsController, UsersController } from "./users.controller";

@Module({
	controllers: [UsersController, ProfileController, ReportsController, HealthController],
	imports: [SharedModule]
})
export class AppModule {}
