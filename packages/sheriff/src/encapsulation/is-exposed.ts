/** Whether a file of a barrel-less module, at `pathInModule` inside it, lies outside the encapsulated part. */
export function isExposed(pathInModule: string, encapsulationPattern: RegExp | string): boolean {
	if (typeof encapsulationPattern === "string") {
		return !pathInModule.startsWith(encapsulationPattern);
	}

	return encapsulationPattern.exec(pathInModule) === null;
}
