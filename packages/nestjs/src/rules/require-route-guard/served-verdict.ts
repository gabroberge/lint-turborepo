import type { Context, ESTree } from "@oxlint/plugins";

import type { ProjectApplication } from "../../application-index";
import { programApplications } from "../../application-index";
import { lintedDeclaration } from "../../module-index";
import { controllerMembership } from "./application/controller-membership";
import { applicationGuard } from "./guard/application-guard";
import { inheritedGuard } from "./guard/inherited-guard";
import type { RouteVerdict } from "./verdict/route-verdict";
import { routeVerdict } from "./verdict/route-verdict";

const HTTP_FACTORY = "create";

const UNSERVED: RouteVerdict = { kind: "unserved" };

/**
 * What the applications of the project that holds the linted file say of the
 * routes of a controller that declare no guard in the file, the guards of
 * the classes it extends counted. `unserved` when no project holds the file,
 * or when none of its HTTP applications serves the controller.
 *
 * Asks for the program of the project: call it once the file alone has not
 * decided.
 */
export function servedVerdict(context: Context, node: ESTree.Class): RouteVerdict {
	const declared = lintedDeclaration(context, node);
	if (declared === null) {
		return UNSERVED;
	}

	const indexed = declared.index.classOf(declared.token);
	if (indexed === null) {
		return UNSERVED;
	}

	const applications = programApplications(declared.reader).filter(
		(application) => application.method === HTTP_FACTORY
	);
	const verdict = routeVerdict(
		applications.flatMap((application) => {
			const membership = controllerMembership(application.modules, declared.token);
			if (membership === "absent") {
				return [];
			}

			return [{ guard: applicationGuard(application), membership, name: rootName(application) }];
		})
	);
	if (verdict.kind !== "uncovered") {
		return verdict;
	}

	const inherited = inheritedGuard(declared.reader, indexed.declaration);
	if (inherited === "present") {
		return { kind: "covered" };
	}

	if (inherited === "unknown") {
		return { kind: "unknown" };
	}

	return verdict;
}

function rootName(application: ProjectApplication): string {
	const { root } = application;
	if (root.kind === "unknown" || root.token.kind !== "declaration") {
		return "unknown";
	}

	return root.token.name;
}
