import { describe, expect, it } from "vitest";

import type {
	MetadataList,
	ModuleDefinition,
	ModuleEntry,
	ModuleMetadata,
	TokenIdentity
} from "../../../module-metadata";
import { classExport } from "./class-export";

const FILE = "/app/users.module.ts";

const usersService: TokenIdentity = { file: FILE, kind: "declaration", name: "UsersService", start: 10 };

const ordersService: TokenIdentity = { file: FILE, kind: "declaration", name: "OrdersService", start: 40 };

const named: ModuleEntry = { kind: "reference", token: usersService };

const other: ModuleEntry = { kind: "reference", token: ordersService };

const forwarded: ModuleEntry = { kind: "forward-reference", token: usersService };

const provided: ModuleEntry = { kind: "provider", token: usersService, use: "useExisting" };

const called: ModuleEntry = { kind: "dynamic-module", method: "forRoot", token: usersService };

const unreadable: ModuleEntry = { kind: "unknown" };

const unreadableProvider: ModuleEntry = { kind: "provider", token: { kind: "unknown" }, use: "useValue" };

const unreadableForward: ModuleEntry = { kind: "forward-reference", token: { kind: "unknown" } };

/** Metadata whose `exports` is `exported`, and whose other arrays are empty. */
function exporting(exported: MetadataList<ModuleEntry>): ModuleMetadata {
	return { controllers: list([]), exports: exported, imports: list([]), providers: list([]) };
}

function list(entries: ModuleEntry[], resolved = true): MetadataList<ModuleEntry> {
	return { entries, resolved };
}

/** A module with `exported` under `@Module`, and `returned` as the exports of the objects its static methods return. */
function moduleExporting(
	exported: MetadataList<ModuleEntry>,
	returned: MetadataList<ModuleEntry>[] = [],
	dynamicResolved = true
): ModuleDefinition {
	return { decorator: exporting(exported), dynamic: returned.map((each) => exporting(each)), dynamicResolved };
}

describe(classExport, () => {
	describe("a module whose exports hold the class", () => {
		it.each([
			["by its name", named],
			["behind forwardRef", forwarded],
			["as the token of a provider object", provided]
		])("exports it when it is written %s", (_, entry) => {
			expect.assertions(1);

			expect(classExport(moduleExporting(list([other, entry])), usersService)).toBe("present");
		});

		it("exports it from the object a static method returns", () => {
			expect.assertions(1);

			expect(classExport(moduleExporting(list([]), [list([named])]), usersService)).toBe("present");
		});

		it("exports it beside a part that cannot be read", () => {
			expect.assertions(1);

			expect(classExport(moduleExporting(list([named, unreadable], false)), usersService)).toBe("present");
		});
	});

	describe("a module whose exports are read and hold other entries", () => {
		it.each([
			["nothing", []],
			["another class", [other]],
			["a dynamic module call on the class", [called]]
		])("does not export the class beside %s", (_, entries) => {
			expect.assertions(1);

			expect(classExport(moduleExporting(list(entries)), usersService)).toBe("absent");
		});
	});

	describe("a module whose exports cannot be read in full", () => {
		it.each([
			["an array that is not a literal", moduleExporting(list([], false))],
			["an entry that cannot be read", moduleExporting(list([other, unreadable]))],
			["a provider object whose token cannot be read", moduleExporting(list([unreadableProvider]))],
			["a forward reference that cannot be read", moduleExporting(list([unreadableForward]))],
			["an unreadable object a static method returns", moduleExporting(list([other]), [list([], false)])],
			["a static method that cannot be read", moduleExporting(list([other]), [], false)]
		])("is unknown for %s", (_, definition) => {
			expect.assertions(1);

			expect(classExport(definition, usersService)).toBe("unknown");
		});
	});
});
