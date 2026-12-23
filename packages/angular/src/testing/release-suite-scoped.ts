import { releaseSuiteScoped } from "@gabroberge/oxlint-testing";
import { afterAll } from "vitest";

import { sharedWorkspace } from "../workspace";

// Vitest setup file: a worker keeps its modules from one spec file to the next, and what they hold with them.
afterAll(() => {
	releaseSuiteScoped();
	sharedWorkspace().reset();
});
