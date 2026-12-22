import { PropertyReadCollector } from "../../../workspace";

/**
 * Collects, in visiting order, the property reads of the template nodes
 * and expressions it visits that Angular evaluates to render the template.
 * The handler of an event binding runs when its event fires: its reads are
 * left out.
 */
export class ReadCollector extends PropertyReadCollector {
	public override visitBoundEvent(): void {
		// A handler is not evaluated to render the template.
	}
}
