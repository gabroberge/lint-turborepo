import type { TestingModuleBuilder } from "@nestjs/testing";
import { Test } from "@nestjs/testing";

import { MailService, UsersService } from "./providers";

export function mailTestingModule(): TestingModuleBuilder {
	return Test.createTestingModule({ providers: [MailService, UsersService] });
}
