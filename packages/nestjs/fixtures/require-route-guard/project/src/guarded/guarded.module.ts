import { Module } from "@nestjs/common";

import { SecurityModule } from "../security.module";
import { SharedModule } from "../shared.controller";
import { UsersController } from "./users.controller";

@Module({ controllers: [UsersController] })
export class FeatureModule {}

@Module({ imports: [FeatureModule, SecurityModule, SharedModule] })
export class GuardedModule {}
