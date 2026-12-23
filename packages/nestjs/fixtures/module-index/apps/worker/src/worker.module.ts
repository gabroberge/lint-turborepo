import { SharedModule } from "@app/shared";
import { Module } from "@nestjs/common";

import { WorkerService } from "./worker.service";

@Module({
	imports: [SharedModule],
	providers: [WorkerService]
})
export class WorkerModule {}
