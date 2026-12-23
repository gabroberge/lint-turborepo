import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const APPLICATION = fileURLToPath(new URL("./application.js", import.meta.url));

const DEADLINE = 10_000;

const RUNS: [scenario: string, signal: NodeJS.Signals][] = [
	["http without hooks", "SIGTERM"],
	["http with hooks", "SIGTERM"],
	["http with hooks", "SIGINT"],
	["http with hooks for SIGTERM", "SIGTERM"],
	["http with hooks for SIGTERM", "SIGINT"],
	["http with a handler that closes", "SIGTERM"],
	["microservice without hooks", "SIGTERM"],
	["microservice with hooks", "SIGTERM"],
	["hybrid with hooks on the host", "SIGTERM"],
	["hybrid with hooks on the microservice", "SIGTERM"]
];

/**
 * Starts the application of a scenario in a process of its own, sends it
 * the signal once it listens, and resolves with what it printed afterwards
 * and how it ended.
 */
async function run(scenario: string, signal: NodeJS.Signals): Promise<string> {
	return new Promise((resolve) => {
		const child = spawn(process.execPath, [APPLICATION, scenario], { stdio: ["ignore", "pipe", "pipe"] });
		let printed = "";
		let errors = "";
		let signalled = false;

		// An application that survives its signal would keep this script, and the spec that runs it, waiting forever.
		const deadline = setTimeout(() => {
			child.kill("SIGKILL");
		}, DEADLINE);

		child.stdout.setEncoding("utf8");
		child.stdout.on("data", (chunk: string) => {
			printed += chunk;

			if (!signalled && printed.includes("ready\n")) {
				signalled = true;
				child.kill(signal);
			}
		});

		child.stderr.setEncoding("utf8");
		child.stderr.on("data", (chunk: string) => {
			errors += chunk;
		});

		child.on("close", (code, killedBy) => {
			clearTimeout(deadline);

			const after = printed.split("\n").filter((line) => line !== "" && line !== "ready");
			const end = killedBy ?? `exit code ${code}`;

			resolve(`${scenario}, ${signal}: [${after.join(", ")}], ended by ${end}${errors}`);
		});
	});
}

async function main(): Promise<void> {
	for (const [scenario, signal] of RUNS) {
		console.log(await run(scenario, signal));
	}
}

void main();
