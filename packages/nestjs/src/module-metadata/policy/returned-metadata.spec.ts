import { describe, expect, it } from "vitest";

import { metadataOf } from "../testing/metadata-of";
import { returnedMetadata } from "./returned-metadata";

describe(returnedMetadata, () => {
	describe("when the method returns no module metadata", () => {
		it("adds nothing and is resolved", () => {
			expect.assertions(1);

			expect(returnedMetadata([], 2, false)).toStrictEqual({ metadata: [], resolved: true });
		});
	});

	describe("when every return is a metadata object", () => {
		it("is resolved with the metadata of each", () => {
			expect.assertions(1);

			const metadata = [metadataOf(), metadataOf()];

			expect(returnedMetadata(metadata, 2, true)).toStrictEqual({ metadata, resolved: true });
		});
	});

	describe("when a return could not be read", () => {
		it("is unresolved beside a metadata object", () => {
			expect.assertions(1);

			const metadata = [metadataOf()];

			expect(returnedMetadata(metadata, 2, false)).toStrictEqual({ metadata, resolved: false });
		});

		it("is unresolved for a method declared as returning a dynamic module", () => {
			expect.assertions(1);

			expect(returnedMetadata([], 1, true)).toStrictEqual({ metadata: [], resolved: false });
		});
	});
});
