import { turnCache } from "../cache";
import type { TypeScript } from "../typescript";
import type { Configuration } from "./configuration";
import { readConfiguration } from "./read-configuration";

const configurations = turnCache<string, Configuration>();

/** The configuration of the project rooted at `rootDirectory`, read once per event-loop turn. */
export function configurationFor(ts: TypeScript, rootDirectory: string): Configuration {
	const cached = configurations.get(rootDirectory);

	if (cached !== undefined) {
		return cached;
	}

	const configuration = readConfiguration(ts, rootDirectory);

	configurations.set(rootDirectory, configuration);

	return configuration;
}
