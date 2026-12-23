import { describe, expect, it } from "vitest";

import { metadataEmission } from "./metadata-emission";

describe(metadataEmission, () => {
	describe("when both decorator options are enabled", () => {
		it("is emitted", () => {
			expect.assertions(1);

			expect(metadataEmission({ emitDecoratorMetadata: true, experimentalDecorators: true })).toBe("emitted");
		});
	});

	describe("when emitDecoratorMetadata is set to false", () => {
		it.each([
			["with experimentalDecorators", { emitDecoratorMetadata: false, experimentalDecorators: true }],
			["alone", { emitDecoratorMetadata: false }]
		])("is disabled %s", (_, options) => {
			expect.assertions(1);

			expect(metadataEmission(options)).toBe("disabled");
		});
	});

	describe("when the options do not say whether metadata is emitted", () => {
		it.each([
			["no decorator option", {}],
			["experimentalDecorators alone", { experimentalDecorators: true }],
			["emitDecoratorMetadata without experimentalDecorators", { emitDecoratorMetadata: true }],
			[
				"emitDecoratorMetadata with experimentalDecorators set to false",
				{ emitDecoratorMetadata: true, experimentalDecorators: false }
			]
		])("is unknown for %s", (_, options) => {
			expect.assertions(1);

			expect(metadataEmission(options)).toBe("unknown");
		});
	});
});
