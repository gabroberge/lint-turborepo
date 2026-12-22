import type { RoutePath } from "../path/route-path";
import type { RouteVersion } from "../version/route-version";

/** What the arguments of `@Controller` declare. */
export interface ControllerOptions {
	prefixes: RoutePath[];
	/** `null` when the controller declares no version. */
	version: RouteVersion | null;
}
