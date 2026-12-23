import { Module } from "@nestjs/common";

@Module({
	providers: [{ provide: "retries", useValue: 3 }]
})
export class DecidedModule {}
