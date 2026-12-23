import { Controller, Get, Injectable, UseGuards } from "@nestjs/common";

@Injectable()
export class ListedService {}

@Injectable()
export class EnvService {}

@Injectable()
export class ClassOnlyService {}

@Injectable()
export class ExistingService {}

@Injectable()
export class HeldService {}

@Injectable()
export class ArchiveService {}

@Injectable()
export class WorkerService {}

@Injectable()
export class ReportsResolver {}

@Injectable()
export class EventsGateway {}

@Injectable()
export abstract class BaseRepository {}

@Injectable()
class LocalGuard {
	public canActivate(): boolean {
		return true;
	}
}

@Controller("listed")
export class ListedController {
	@Get()
	@UseGuards(LocalGuard)
	public find(): string {
		return "listed";
	}
}

@Injectable()
class BaseHandler {}

@Injectable()
export class ListedHandler extends BaseHandler {}
