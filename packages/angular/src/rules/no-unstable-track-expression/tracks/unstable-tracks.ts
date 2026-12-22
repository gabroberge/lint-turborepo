import type { AST } from "@angular/compiler";
import { isCallable } from "@gabroberge/typescript-ast";

import type { TemplateContext } from "../../../workspace";
import { trackExpressions } from "../template/track-expressions";
import { newIdentities } from "./new-identities";
import type { UnstableTrack } from "./unstable-track";

/**
 * What the `track` expressions of a template context's `@for` blocks do
 * wrong, in the order of the template: a value that is a new identity each
 * time, which the syntax tells, or a function that is not called, which the
 * type Angular gives the expression tells.
 */
export function unstableTracks(context: TemplateContext): UnstableTrack[] {
	return trackExpressions(context.nodes).flatMap((track) => {
		const identities = newIdentities(track);

		if (identities.length > 0) {
			return identities.map((identity): UnstableTrack => ({
				data: { kind: identity.kind },
				span: identity.span,
				verdict: "newIdentity"
			}));
		}

		return uncalledFunction(context, track);
	});
}

function uncalledFunction(context: TemplateContext, track: AST): UnstableTrack[] {
	const type = context.typeOf(track);

	if (type === null || !isCallable(context.checker, type)) {
		return [];
	}

	return [
		{
			data: { type: context.checker.typeToString(type) },
			span: { end: track.sourceSpan.end, start: track.sourceSpan.start },
			verdict: "constantKey"
		}
	];
}
