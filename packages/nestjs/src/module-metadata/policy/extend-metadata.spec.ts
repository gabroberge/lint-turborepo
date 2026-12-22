import { describe, expect, it } from "vitest";

import { metadataOf } from "../testing/metadata-of";
import { referenceTo } from "../testing/reference-to";
import { extendMetadata } from "./extend-metadata";

const registry = referenceTo("ConnectionRegistry");
const options = referenceTo("DATABASE_OPTIONS");

describe(extendMetadata, () => {
	describe("when both metadata are resolved", () => {
		it("holds the entries of the base, then those of the extension, in each array", () => {
			expect.assertions(1);

			const extended = extendMetadata(
				metadataOf({ providers: [registry] }),
				metadataOf({ exports: [registry, options], providers: [options] })
			);

			expect(extended).toStrictEqual(
				metadataOf({ exports: [registry, options], providers: [registry, options] })
			);
		});
	});

	describe("when an array of the base is unresolved", () => {
		it("leaves that array unresolved with the entries of both", () => {
			expect.assertions(1);

			const base = { ...metadataOf(), providers: { entries: [registry], resolved: false } };

			expect(extendMetadata(base, metadataOf({ providers: [options] })).providers).toStrictEqual({
				entries: [registry, options],
				resolved: false
			});
		});

		it("keeps the other arrays resolved", () => {
			expect.assertions(1);

			const base = { ...metadataOf(), providers: { entries: [registry], resolved: false } };

			expect(extendMetadata(base, metadataOf({ imports: [options] })).imports).toStrictEqual({
				entries: [options],
				resolved: true
			});
		});
	});

	describe("when an array of the extension is unresolved", () => {
		it("leaves that array unresolved with the entries of both", () => {
			expect.assertions(1);

			const extension = { ...metadataOf(), exports: { entries: [options], resolved: false } };

			expect(extendMetadata(metadataOf({ exports: [registry] }), extension).exports).toStrictEqual({
				entries: [registry, options],
				resolved: false
			});
		});
	});
});
