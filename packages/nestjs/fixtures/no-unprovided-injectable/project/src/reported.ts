import type { CanActivate } from "@nestjs/common";
import { Controller, Get, Injectable } from "@nestjs/common";

@Injectable()
export class ReportsService {}

@Controller("reports")
export class ReportsController {
	@Get()
	public find(): string[] {
		return [];
	}
}

@Injectable()
export class OrphanGuard implements CanActivate {
	public canActivate(): boolean {
		return true;
	}
}

@Injectable()
class Helper {}

@Injectable()
export class TestedService {
	constructor(public readonly helper: Helper) {}
}

@Injectable()
export class ListedService {}
