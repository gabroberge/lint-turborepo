import { componentSource } from "./component-source";

/** A component file whose template is written inline, in backticks. */
export function inlineComponent(template: string): string {
	return componentSource(`template: \`${template}\``);
}
