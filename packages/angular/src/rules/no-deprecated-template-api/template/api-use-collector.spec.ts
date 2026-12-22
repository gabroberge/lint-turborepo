import { parseTemplate, TmplAstTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { ApiUseCollector } from "./api-use-collector";

function collect(template: string): ApiUseCollector {
	const collector = new ApiUseCollector();

	for (const node of parseTemplate(template, "component.ts").nodes) {
		collector.visit(node);
	}

	return collector;
}

describe(ApiUseCollector, () => {
	it("collects the attributes, property bindings and event bindings", () => {
		expect.assertions(1);

		const { bindings } = collect('<app-card class="a" [size]="count" (closed)="save()"><p tip="x"></p></app-card>');

		expect(bindings.map((binding) => binding.name)).toStrictEqual(["class", "size", "closed", "tip"]);
	});

	it("collects the bindings of a structural directive", () => {
		expect.assertions(1);

		const { bindings } = collect('<p *appShow="visible; else other"></p>');

		expect(bindings.map((binding) => binding.name)).toStrictEqual(["appShow", "appShowElse"]);
	});

	it("collects the elements and the templates", () => {
		expect.assertions(1);

		const { hosts } = collect('<app-card><p *appShow="visible"></p></app-card><ng-template></ng-template>');
		const names = hosts.map((host) => {
			if (host instanceof TmplAstTemplate) {
				return `template ${host.tagName ?? ""}`;
			}

			return host.name;
		});

		expect(names).toStrictEqual(["app-card", "template p", "p", "template ng-template"]);
	});

	it("collects the pipes", () => {
		expect.assertions(1);

		const { pipes } = collect('<p [title]="title | label">{{ total | old }}</p>');

		expect(pipes.map((pipe) => pipe.name)).toStrictEqual(["label", "old"]);
	});

	it("collects the property reads, a safe read and the reads of a handler included", () => {
		expect.assertions(1);

		const { reads } = collect('{{ account.login }}{{ user?.name }}<button (click)="submit(count)"></button>');

		expect(reads.map((read) => read.name)).toStrictEqual(["login", "account", "name", "user", "submit", "count"]);
	});

	it("collects nothing from a template of text", () => {
		expect.assertions(1);

		const { bindings, hosts, pipes, reads } = collect("Orders");

		expect([bindings, hosts, pipes, reads]).toStrictEqual([[], [], [], []]);
	});
});
