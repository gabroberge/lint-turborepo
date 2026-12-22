import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { reportComponentFindings } from "../../../workspace";
import { unstableTracks } from "../tracks/unstable-tracks";

/**
 * Report each `track` expression that gives `@for` no key that identifies
 * an item, where the linted file writes it. One that is so for only some of
 * the components sharing a template names them.
 */
export function reportUnstableTracks(context: Context, contexts: readonly TemplateContext[]): void {
	reportComponentFindings(context, contexts, unstableTracks, (track) => ({
		data: track.data,
		messageId: track.verdict,
		span: track.span
	}));
}
