import { Controller, Get, Module } from "@nestjs/common";

import { SecuredController } from "./secured.controller.js";

@Controller("feature")
export class FeatureController {
	@Get()
	public find(): string {
		return "feature";
	}
}

@Module({ controllers: [FeatureController] })
export class FeatureModule {}

@Controller("inherited")
export class InheritedController extends SecuredController {
	@Get()
	public find(): string {
		return "inherited";
	}
}
