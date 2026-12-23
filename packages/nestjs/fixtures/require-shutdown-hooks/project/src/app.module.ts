import { Module } from "@nestjs/common";

import { ConfigService } from "./config/config.service.js";

@Module({ exports: [ConfigService], providers: [ConfigService] })
export class AppModule {}
