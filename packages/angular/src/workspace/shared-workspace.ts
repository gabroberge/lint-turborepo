import type { AngularWorkspace } from "./angular-workspace";
import { angularWorkspace } from "./angular-workspace";

const DISK_CHECK_INTERVAL = 1000;

let workspace: AngularWorkspace | undefined;

/** The workspace of the process: every rule shares its projects and their programs. */
export function sharedWorkspace(): AngularWorkspace {
	workspace ??= angularWorkspace(DISK_CHECK_INTERVAL);

	return workspace;
}
