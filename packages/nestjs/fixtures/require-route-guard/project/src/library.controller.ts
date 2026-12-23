import { Controller, Get } from "@nestjs/common";

import { PlainController } from "./base.controller";

@Controller("catalog")
export class CatalogController {
	@Get()
	public list(): string[] {
		return [];
	}
}

@Controller("archive")
export class ArchiveController extends PlainController {
	@Get()
	public list(): string[] {
		return [];
	}
}
