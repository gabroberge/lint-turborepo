import { Injectable, Module } from "@nestjs/common";

@Injectable()
export class Connection {}

@Module({
	providers: [Connection],
	exports: [Connection]
})
export class DatabaseModule {}
