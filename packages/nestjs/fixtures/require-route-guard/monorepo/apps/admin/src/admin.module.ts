import { Module } from "@nestjs/common";

import { UsersModule } from "../../../libs/users/src/users.module";
import { AuditController } from "./audit.controller";

@Module({ controllers: [AuditController], imports: [UsersModule] })
export class AdminModule {}
