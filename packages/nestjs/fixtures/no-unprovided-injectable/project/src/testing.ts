import type { TestingModule } from "@nestjs/testing";
import { Test } from "@nestjs/testing";

import { TestedService } from "./reported";

export function testingModule(): Promise<TestingModule> {
	return Test.createTestingModule({ providers: [TestedService] }).compile();
}
