import { Module } from "@nestjs/common";

import { ConfigModule } from "./database.module";

@Module({
	imports: [ConfigModule.forRoot()],
	providers: [{ provide: "retries", useValue: 3 }]
})
export class DecidedModule {}
