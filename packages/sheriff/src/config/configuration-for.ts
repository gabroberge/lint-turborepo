import type { Configuration } from "./configuration";
import { readConfiguration } from "./read-configuration";

// Sheriff reads the config again for every linted file. It only changes between lint runs, so it is read once per
// project root and process.
const configurations = new Map<string, Configuration>();

/** The configuration of the project rooted at `rootDirectory`, read once per process. */
export function configurationFor(rootDirectory: string): Configuration {
	const cached = configurations.get(rootDirectory);

	if (cached !== undefined) {
		return cached;
	}

	const configuration = readConfiguration(rootDirectory);

	configurations.set(rootDirectory, configuration);

	return configuration;
}
