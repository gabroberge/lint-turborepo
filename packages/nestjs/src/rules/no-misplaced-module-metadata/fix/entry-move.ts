import { arrayElementRemovalRange, arrayPropertyInsertion } from "@gabroberge/oxlint-estree";
import type { ESTree, Fix, Fixer, SourceCode } from "@oxlint/plugins";

/**
 * The fix that moves `element` from its array to the end of the array the
 * object literal holding both gives the property `target`, which it adds
 * when the object does not set it. `null` when the move cannot be read from
 * the code: the element is not written as it is in an array literal that is
 * the value of a property, or `target` is set to something else than an
 * array literal.
 */
export function entryMove(
	sourceCode: SourceCode,
	element: ESTree.Expression,
	target: string
): ((fixer: Fixer) => Fix[]) | null {
	const array = element.parent;
	const property = array.parent;
	if (array.type !== "ArrayExpression" || property?.type !== "Property" || property.value !== array) {
		return null;
	}

	const object = property.parent;
	if (object.type !== "ObjectExpression") {
		return null;
	}

	const removal = arrayElementRemovalRange(sourceCode, element);
	const insertion = arrayPropertyInsertion(sourceCode, object, target, sourceCode.getText(element));
	if (removal === null || insertion === null) {
		return null;
	}

	const { position, text } = insertion;

	return (fixer) => {
		const removed = fixer.removeRange(removal);
		const inserted = fixer.insertTextBeforeRange([position, position], text);
		if (position < removal[0]) {
			return [inserted, removed];
		}

		return [removed, inserted];
	};
}
