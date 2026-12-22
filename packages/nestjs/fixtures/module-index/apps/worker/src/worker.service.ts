import { CacheService } from "@app/shared";
import { Injectable } from "@nestjs/common";

@Injectable()
export class WorkerService {
	constructor(cache: CacheService) {}
}
