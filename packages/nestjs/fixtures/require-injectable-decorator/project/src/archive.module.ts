import { Module } from "@nestjs/common";

import { ConfigService } from "./config.service";
import { Shared } from "./reported";

@Module({ providers: [ConfigService, Shared] })
export class ArchiveModule {}
