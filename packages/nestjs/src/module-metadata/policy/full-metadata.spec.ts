import { describe, expect, it } from "vitest";

import { metadataOf } from "../testing/metadata-of";
import { referenceTo } from "../testing/reference-to";
import { fullMetadata } from "./full-metadata";

const registry = referenceTo("ConnectionRegistry");
const options = referenceTo("DATABASE_OPTIONS");
const pool = referenceTo("ConnectionPool");

describe(fullMetadata, () => {
	describe("when the module has no static method returning metadata", () => {
		it("returns the metadata of the decorator", () => {
			expect.assertions(1);

			const decorator = metadataOf({ exports: [registry], providers: [registry] });

			expect(fullMetadata({ decorator, dynamic: [], dynamicResolved: true })).toStrictEqual(decorator);
		});
	});

	describe("when every static method can be read", () => {
		it("extends the decorator with the metadata of each of them", () => {
			expect.assertions(1);

			const full = fullMetadata({
				decorator: metadataOf({ exports: [options], providers: [registry] }),
				dynamic: [metadataOf({ providers: [options] }), metadataOf({ providers: [pool] })],
				dynamicResolved: true
			});

			expect(full).toStrictEqual(metadataOf({ exports: [options], providers: [registry, options, pool] }));
		});
	});

	describe("when a static method cannot be read", () => {
		it("marks the four arrays unresolved and keeps the entries that were read", () => {
			expect.assertions(1);

			const full = fullMetadata({
				decorator: metadataOf({ exports: [options], providers: [registry] }),
				dynamic: [metadataOf({ providers: [pool] })],
				dynamicResolved: false
			});

			expect(full).toStrictEqual({
				controllers: { entries: [], resolved: false },
				exports: { entries: [options], resolved: false },
				imports: { entries: [], resolved: false },
				providers: { entries: [registry, pool], resolved: false }
			});
		});
	});
});
