import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { noImplementationMockingRule } from "./no-implementation-mocking";
import { lint } from "./testing/lint";

const mockedImplementation = { messageId: "mockedImplementation", severity: 1 };

function orderSuite(...body: string[]): string {
	return lines(
		'describe("OrderService", () => {',
		"	let service: OrderService;",
		"	let repository: OrderRepository;",
		"",
		"	beforeEach(() => {",
		"		repository = new OrderRepository();",
		"		service = new OrderService(repository);",
		"	});",
		"",
		...body.map((line) => `\t${line}`),
		"});"
	);
}

function totalTest(...body: string[]): string {
	return orderSuite('it("calculates the total", () => {', ...body.map((line) => `\t${line}`), "});");
}

describe("no-implementation-mocking meta", () => {
	it("warns by default", () => {
		expect.assertions(1);

		expect(noImplementationMockingRule.defaultSeverity).toBe("warn");
	});

	it("is not recommended", () => {
		expect.assertions(1);

		expect(noImplementationMockingRule.meta?.docs?.recommended).toBeUndefined();
	});

	it("offers no autofix", () => {
		expect.assertions(1);

		expect(noImplementationMockingRule.meta?.fixable).toBeUndefined();
	});
});

describe("no-implementation-mocking", () => {
	describe("when the asserted value comes from the mocked method", () => {
		it.each([
			[
				"a mockReturnValue in beforeEach",
				orderSuite(
					"beforeEach(() => {",
					'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
					"});",
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			],
			[
				"a mockReturnValue in the test",
				orderSuite(
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			],
			[
				"an awaited mockResolvedValue",
				orderSuite(
					"beforeEach(() => {",
					'	vi.spyOn(service, "findCustomers").mockResolvedValue([]);',
					"});",
					"",
					'it("finds the customers", async () => {',
					"	expect.assertions(1);",
					"	expect(await service.findCustomers()).toStrictEqual([]);",
					"});"
				)
			],
			[
				"a mockResolvedValue asserted with resolves",
				orderSuite(
					"beforeEach(() => {",
					'	vi.spyOn(service, "findCustomers").mockResolvedValue([]);',
					"});",
					"",
					'it("finds the customers", async () => {',
					"	expect.assertions(1);",
					"	await expect(service.findCustomers()).resolves.toStrictEqual([]);",
					"});"
				)
			],
			[
				"a mockRejectedValue asserted with rejects",
				orderSuite(
					"beforeEach(() => {",
					'	vi.spyOn(service, "findCustomers").mockRejectedValue(new Error("down"));',
					"});",
					"",
					'it("fails", async () => {',
					"	expect.assertions(1);",
					'	await expect(service.findCustomers()).rejects.toThrow("down");',
					"});"
				)
			],
			[
				"a mockImplementation",
				orderSuite(
					"beforeEach(() => {",
					'	vi.spyOn(service, "calculateTotal").mockImplementation(() => 42);',
					"});",
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	expect(service.calculateTotal()).not.toBe(0);",
					"});"
				)
			],
			[
				"a mockReturnValueOnce right before the assertion",
				orderSuite(
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					'	vi.spyOn(service, "calculateTotal").mockReturnValueOnce(42);',
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			],
			[
				"a spy variable configured in the test",
				orderSuite(
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					'	const totalSpy = vi.spyOn(service, "calculateTotal");',
					"	totalSpy.mockReturnValue(42);",
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			],
			[
				"a spy assigned in beforeEach and configured in the test",
				orderSuite(
					"let totalSpy: MockInstance;",
					"",
					"beforeEach(() => {",
					'	totalSpy = vi.spyOn(service, "calculateTotal");',
					"});",
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	totalSpy.mockReturnValue(42);",
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			],
			[
				"a mock inherited from an outer describe",
				orderSuite(
					"beforeEach(() => {",
					'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
					"});",
					"",
					'describe("with a discount", () => {',
					'	it("calculates the total", () => {',
					"		expect.assertions(1);",
					"		expect(service.calculateTotal()).toBe(42);",
					"	});",
					"});"
				)
			],
			[
				"a mock in a module-level beforeEach",
				lines(
					"let service: OrderService;",
					"",
					"beforeEach(() => {",
					"	service = new OrderService();",
					'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
					"});",
					"",
					'describe("OrderService", () => {',
					'	it("calculates the total", () => {',
					"		expect.assertions(1);",
					"		expect(service.calculateTotal()).toBe(42);",
					"	});",
					"});"
				)
			],
			[
				"an expression-bodied beforeEach",
				orderSuite(
					'beforeEach(() => vi.spyOn(service, "calculateTotal").mockReturnValue(42));',
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			],
			[
				"a constant holding the mocked result",
				orderSuite(
					"beforeEach(() => {",
					'	vi.spyOn(service, "findCustomers").mockResolvedValue([]);',
					"});",
					"",
					'it("finds the customers", async () => {',
					"	expect.assertions(1);",
					"	const customers = await service.findCustomers();",
					"	expect(customers).toStrictEqual([]);",
					"});"
				)
			],
			[
				"a template method name and a string-literal call",
				orderSuite(
					"beforeEach(() => {",
					"	vi.spyOn(service, `calculateTotal`).mockReturnValue(42);",
					"});",
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					'	expect(service["calculateTotal"]()).toBe(42);',
					"});"
				)
			],
			[
				"a mock set again after restoring every mock",
				orderSuite(
					"beforeEach(() => {",
					"	vi.restoreAllMocks();",
					'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
					"});",
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			],
			[
				"a reset of a different spy",
				orderSuite(
					"let saveSpy: MockInstance;",
					"",
					"beforeEach(() => {",
					'	saveSpy = vi.spyOn(repository, "save");',
					'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
					"});",
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	saveSpy.mockReset();",
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			],
			[
				"a parameterized test",
				orderSuite(
					"beforeEach(() => {",
					'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
					"});",
					"",
					'it.each([1, 2])("calculates the total for %i", (quantity) => {',
					"	expect.assertions(1);",
					"	expect(service.calculateTotal(quantity)).toBe(42);",
					"});"
				)
			]
		])("reports %s", (_, code) => {
			expect.assertions(2);

			const result = lint(code);

			expect(result.messages).toMatchObject([mockedImplementation]);
			expect(result.output).toBe(code);
		});

		it("reports each assertion of the mocked method", () => {
			expect.assertions(1);

			const code = orderSuite(
				"beforeEach(() => {",
				'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
				"});",
				"",
				'it("calculates the total", () => {',
				"	expect.assertions(2);",
				"	expect(service.calculateTotal()).toBe(42);",
				"	expect(service.calculateTotal()).toBeGreaterThan(0);",
				"});"
			);

			expect(lint(code).messages).toMatchObject([mockedImplementation, mockedImplementation]);
		});

		it("reports the asserted value", () => {
			expect.assertions(1);

			const code = orderSuite(
				'it("calculates the total", () => {',
				"	expect.assertions(1);",
				'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
				"	expect(service.calculateTotal()).toBe(42);",
				"});"
			);

			expect(lint(code).messages).toMatchObject([{ column: 10, endColumn: 34, line: 13 }]);
		});
	});

	describe("when the test mocks a dependency or checks an interaction", () => {
		it.each([
			[
				"a dependency mocked for the method under test",
				orderSuite(
					"beforeEach(() => {",
					'	vi.spyOn(repository, "findAll").mockResolvedValue([]);',
					"});",
					"",
					'it("returns the active customers", async () => {',
					"	expect.assertions(1);",
					"	const result = await service.findActiveCustomers();",
					"	expect(result).toStrictEqual([]);",
					"});"
				)
			],
			[
				"another method of the same receiver",
				orderSuite(
					"beforeEach(() => {",
					'	vi.spyOn(service, "taxRate").mockReturnValue(0.2);',
					"});",
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	expect(service.calculateTotal()).toBe(120);",
					"});"
				)
			],
			[
				"a call assertion on the mocked dependency",
				orderSuite(
					"beforeEach(() => {",
					'	vi.spyOn(repository, "findAll").mockResolvedValue([]);',
					"});",
					"",
					'it("loads the customers", async () => {',
					"	expect.assertions(1);",
					"	await service.findActiveCustomers();",
					"	expect(repository.findAll).toHaveBeenCalledOnce();",
					"});"
				)
			],
			[
				"a call assertion on the spy",
				orderSuite(
					"let totalSpy: MockInstance;",
					"",
					"beforeEach(() => {",
					'	totalSpy = vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
					"});",
					"",
					'it("calculates the total once", () => {',
					"	expect.assertions(1);",
					"	service.checkout();",
					"	expect(totalSpy).toHaveBeenCalledWith();",
					"});"
				)
			],
			[
				"the mocked method passed to toThrow as a function",
				orderSuite(
					"beforeEach(() => {",
					'	vi.spyOn(service, "calculateTotal").mockImplementation(() => {',
					'		throw new Error("down");',
					"	});",
					"});",
					"",
					'it("fails", () => {',
					"	expect.assertions(1);",
					'	expect(() => service.calculateTotal()).toThrow("down");',
					"});"
				)
			]
		])("allows %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the spy keeps the original implementation", () => {
		it.each([
			[
				"a bare spy in beforeEach",
				orderSuite(
					"beforeEach(() => {",
					'	vi.spyOn(service, "calculateTotal");',
					"});",
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			],
			[
				"a spy kept in a variable and never configured",
				orderSuite(
					'it("calculates the total", () => {',
					"	expect.assertions(2);",
					'	const totalSpy = vi.spyOn(service, "calculateTotal");',
					"	expect(service.calculateTotal()).toBe(42);",
					"	expect(totalSpy).toHaveBeenCalledOnce();",
					"});"
				)
			],
			[
				"a spy that only clears its calls",
				orderSuite(
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					'	vi.spyOn(service, "calculateTotal").mockClear();',
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			]
		])("allows %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the mock is set up where it does not apply", () => {
		it.each([
			[
				"a beforeEach in a sibling describe",
				orderSuite(
					'describe("with a discount", () => {',
					"	beforeEach(() => {",
					'		vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
					"	});",
					"});",
					"",
					'describe("without a discount", () => {',
					'	it("calculates the total", () => {',
					"		expect.assertions(1);",
					"		expect(service.calculateTotal()).toBe(42);",
					"	});",
					"});"
				)
			],
			[
				"a beforeAll",
				orderSuite(
					"beforeAll(() => {",
					'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
					"});",
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			],
			[
				"a helper called from beforeEach",
				orderSuite(
					"function mockTotal(): void {",
					'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
					"}",
					"",
					"beforeEach(() => {",
					"	mockTotal();",
					"});",
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			],
			[
				"a helper passed to beforeEach",
				orderSuite(
					"function mockTotal(): void {",
					'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
					"}",
					"",
					"beforeEach(mockTotal);",
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			],
			[
				"an earlier hook when a later hook at the same level is passed by reference",
				orderSuite(
					"beforeEach(() => {",
					'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
					"});",
					"",
					"beforeEach(restoreMocks);",
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			],
			[
				"a test registered in a loop",
				orderSuite(
					"beforeEach(() => {",
					'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
					"});",
					"",
					"for (const quantity of [1, 2]) {",
					'	it("calculates the total", () => {',
					"		expect.assertions(1);",
					"		expect(service.calculateTotal(quantity)).toBe(42);",
					"	});",
					"}"
				)
			],
			[
				"a mock configured in a nested block of the test",
				orderSuite(
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	if (enabled) {",
					'		vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
					"	}",
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			],
			[
				"a mock configured after the assertion",
				orderSuite(
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	expect(service.calculateTotal()).toBe(42);",
					'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
					"});"
				)
			]
		])("allows %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the receivers are different variables", () => {
		it.each([
			[
				"a receiver shadowed in the test",
				orderSuite(
					"beforeEach(() => {",
					'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
					"});",
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	const service = new OrderService(repository);",
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			],
			[
				"a receiver shadowed in beforeEach",
				orderSuite(
					"beforeEach(() => {",
					"	const service = new OrderService(repository);",
					'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
					"});",
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			],
			[
				"a receiver shadowed by a test parameter",
				orderSuite(
					"beforeEach(() => {",
					'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
					"});",
					"",
					'it.each([new OrderService(repository)])("calculates the total", (service) => {',
					"	expect.assertions(1);",
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			],
			[
				"a member receiver",
				orderSuite(
					"beforeEach(() => {",
					'	vi.spyOn(fixture.service, "calculateTotal").mockReturnValue(42);',
					"});",
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	expect(fixture.service.calculateTotal()).toBe(42);",
					"});"
				)
			]
		])("allows %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the mock is reset or replaced before the assertion", () => {
		it.each([
			["mockRestore on the spy", "totalSpy.mockRestore();"],
			["mockReset on the spy", "totalSpy.mockReset();"],
			["vi.restoreAllMocks", "vi.restoreAllMocks();"],
			["vi.resetAllMocks", "vi.resetAllMocks();"],
			["a reset of a spy the rule cannot identify", "unknownSpy.mockRestore();"],
			["a reset through the receiver", "vi.mocked(service.calculateTotal).mockReset();"],
			["a conditional reset", "if (restore) { totalSpy.mockRestore(); }"],
			["a reset in a callback", "cleanups.forEach(() => vi.restoreAllMocks());"],
			["a reassigned receiver", "service = new OrderService(repository);"],
			["a replaced method", "service.calculateTotal = () => 0;"]
		])("allows %s", (_, reset) => {
			expect.assertions(1);

			const code = orderSuite(
				"let totalSpy: MockInstance;",
				"",
				"beforeEach(() => {",
				'	totalSpy = vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
				"});",
				"",
				'it("calculates the total", () => {',
				"	expect.assertions(1);",
				`	${reset}`,
				"	expect(service.calculateTotal()).toBe(42);",
				"});"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("allows a mock reset by an inner beforeEach", () => {
			expect.assertions(1);

			const code = orderSuite(
				"beforeEach(() => {",
				'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
				"});",
				"",
				'describe("after a restore", () => {',
				"	beforeEach(() => {",
				"		vi.restoreAllMocks();",
				"	});",
				"",
				'	it("calculates the total", () => {',
				"		expect.assertions(1);",
				"		expect(service.calculateTotal()).toBe(42);",
				"	});",
				"});"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("allows a mockReturnValueOnce that an earlier call may have consumed", () => {
			expect.assertions(1);

			const code = orderSuite(
				"beforeEach(() => {",
				'	vi.spyOn(service, "calculateTotal").mockReturnValueOnce(42);',
				"});",
				"",
				'it("calculates the total", () => {',
				"	expect.assertions(1);",
				"	service.checkout();",
				"	expect(service.calculateTotal()).toBe(42);",
				"});"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("allows a result stored before the method was mocked", () => {
			expect.assertions(1);

			const code = orderSuite(
				'it("calculates the total", () => {',
				"	expect.assertions(1);",
				"	const total = service.calculateTotal();",
				'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
				"	expect(total).toBe(42);",
				"});"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the mocked method cannot be compared", () => {
		it.each([
			[
				"a dynamic method name in spyOn",
				orderSuite(
					"beforeEach(() => {",
					"	vi.spyOn(service, methodName).mockReturnValue(42);",
					"});",
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			],
			[
				"a template method name with an expression",
				orderSuite(
					"beforeEach(() => {",
					"	vi.spyOn(service, `calculate${kind}`).mockReturnValue(42);",
					"});",
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			],
			[
				"a dynamic method name in the call",
				orderSuite(
					"beforeEach(() => {",
					'	vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
					"});",
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	expect(service[methodName]()).toBe(42);",
					"});"
				)
			],
			[
				"a getter spy",
				orderSuite(
					"beforeEach(() => {",
					'	vi.spyOn(service, "calculateTotal", "get").mockReturnValue(() => 42);',
					"});",
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			],
			[
				"vi.mocked configuration",
				orderSuite(
					"beforeEach(() => {",
					"	vi.mocked(service.calculateTotal).mockReturnValue(42);",
					"});",
					"",
					'it("calculates the total", () => {',
					"	expect.assertions(1);",
					"	expect(service.calculateTotal()).toBe(42);",
					"});"
				)
			]
		])("allows %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when a persistent mock and a Once value are combined", () => {
		it.each([
			[
				"a Once value chained after a persistent mock",
				['vi.spyOn(service, "calculateTotal").mockReturnValue(1).mockReturnValueOnce(2);']
			],
			[
				"a persistent mock chained after a Once value",
				['vi.spyOn(service, "calculateTotal").mockReturnValueOnce(2).mockReturnValue(1);']
			],
			[
				"a Once value configured separately on the spy",
				[
					'const totalSpy = vi.spyOn(service, "calculateTotal").mockReturnValue(1);',
					"totalSpy.mockReturnValueOnce(2);"
				]
			]
		])("reports the first and the later call for %s", (_, setup) => {
			expect.assertions(1);

			const code = totalTest(
				"expect.assertions(2);",
				...setup,
				"expect(service.calculateTotal()).toBe(2);",
				"expect(service.calculateTotal()).toBe(1);"
			);

			expect(lint(code).messages).toMatchObject([mockedImplementation, mockedImplementation]);
		});

		it("reports only the call that a Once-only mock can still answer", () => {
			expect.assertions(1);

			const code = totalTest(
				"expect.assertions(2);",
				'vi.spyOn(service, "calculateTotal").mockReturnValueOnce(2);',
				"expect(service.calculateTotal()).toBe(2);",
				"expect(service.calculateTotal()).toBe(0);"
			);

			expect(lint(code).messages).toMatchObject([{ ...mockedImplementation, line: 13 }]);
		});

		it("keeps the persistent mock after a Once value may have been consumed", () => {
			expect.assertions(1);

			const code = orderSuite(
				"let totalSpy: MockInstance;",
				"",
				"beforeEach(() => {",
				'	totalSpy = vi.spyOn(service, "calculateTotal").mockReturnValue(1);',
				"});",
				"",
				'it("calculates the total", () => {',
				"	expect.assertions(1);",
				"	totalSpy.mockReturnValueOnce(2);",
				"	service.checkout();",
				"	expect(service.calculateTotal()).toBe(1);",
				"});"
			);

			expect(lint(code).messages).toMatchObject([mockedImplementation]);
		});

		it("allows a call after a reset that follows both", () => {
			expect.assertions(1);

			const code = totalTest(
				"expect.assertions(1);",
				'const totalSpy = vi.spyOn(service, "calculateTotal").mockReturnValue(1);',
				"totalSpy.mockReturnValueOnce(2);",
				"totalSpy.mockReset();",
				"expect(service.calculateTotal()).toBe(0);"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when a mocked result is captured before a restore", () => {
		it.each([
			["mockRestore on the spy", "totalSpy.mockRestore();"],
			["mockReset on the spy", "totalSpy.mockReset();"],
			["vi.restoreAllMocks", "vi.restoreAllMocks();"],
			["vi.resetAllMocks", "vi.resetAllMocks();"]
		])("reports the captured result after %s", (_, reset) => {
			expect.assertions(1);

			const code = totalTest(
				"expect.assertions(1);",
				'const totalSpy = vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
				"const total = service.calculateTotal();",
				reset,
				"expect(total).toBe(42);"
			);

			expect(lint(code).messages).toMatchObject([mockedImplementation]);
		});

		it("allows a call made after the restore", () => {
			expect.assertions(1);

			const code = totalTest(
				"expect.assertions(2);",
				'const totalSpy = vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
				"totalSpy.mockRestore();",
				"const total = service.calculateTotal();",
				"expect(total).toBe(0);",
				"expect(service.calculateTotal()).toBe(0);"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the mock or the assertion runs conditionally", () => {
		const mock = 'vi.spyOn(service, "calculateTotal").mockReturnValue(42);';
		const assertion = "expect(service.calculateTotal()).toBe(42);";

		it.each([
			["an if", [`if (enabled) { ${mock} }`]],
			["an else", [`if (enabled) { service.reset(); } else { ${mock} }`]],
			["a switch", ["switch (mode) {", `	case "mocked": ${mock} break;`, "}"]],
			["a try", [`try { ${mock} } catch { service.reset(); }`]],
			["a catch", [`try { service.reset(); } catch { ${mock} }`]],
			["a finally", [`try { service.reset(); } finally { ${mock} }`]],
			["a for loop", [`for (const mode of modes) { ${mock} }`]],
			["a while loop", [`while (pending()) { ${mock} }`]],
			["a block", [`{ ${mock} }`]],
			["a logical expression", [`enabled && ${mock}`]],
			["a conditional expression", [`enabled ? ${mock.slice(0, -1)} : undefined;`]],
			["a callback", [`modes.forEach(() => ${mock.slice(0, -1)});`]],
			["a nested function", ["function arrange(): void {", `	${mock}`, "}", "arrange();"]]
		])("allows a mock configured in %s", (_, setup) => {
			expect.assertions(1);

			const code = totalTest("expect.assertions(1);", ...setup, assertion);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("allows a mock configured conditionally in beforeEach", () => {
			expect.assertions(1);

			const code = orderSuite(
				"beforeEach(() => {",
				`	if (enabled) { ${mock} }`,
				"});",
				"",
				'it("calculates the total", () => {',
				"	expect.assertions(1);",
				`	${assertion}`,
				"});"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it.each([
			["an if", [`if (enabled) { ${assertion} }`]],
			["a try", [`try { ${assertion} } finally { service.reset(); }`]],
			["a loop", [`for (const mode of modes) { ${assertion} }`]],
			["a callback", [`modes.forEach(() => { ${assertion} });`]],
			["a logical expression", ["expect(enabled && service.calculateTotal()).toBe(42);"]],
			["a conditional expression", ["expect(enabled ? service.calculateTotal() : 0).toBe(42);"]]
		])("allows an assertion in %s", (_, body) => {
			expect.assertions(1);

			const code = totalTest("expect.assertions(1);", mock, ...body);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it.each([
			["a return", "return;"],
			["a throw", 'throw new Error("unreachable");']
		])("allows an assertion after %s", (_, exit) => {
			expect.assertions(1);

			const code = totalTest(mock, exit, assertion);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("allows a mock configured after a return in beforeEach", () => {
			expect.assertions(1);

			const code = orderSuite(
				"beforeEach(() => {",
				"	return;",
				`	${mock}`,
				"});",
				"",
				'it("calculates the total", () => {',
				"	expect.assertions(1);",
				`	${assertion}`,
				"});"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("reports an assertion after a conditional return", () => {
			expect.assertions(1);

			const code = totalTest("expect.assertions(1);", mock, "if (skipped) { return; }", assertion);

			expect(lint(code).messages).toMatchObject([mockedImplementation]);
		});
	});

	describe("when the mocked result is captured in a variable", () => {
		const mock = 'vi.spyOn(service, "calculateTotal").mockReturnValue(42);';

		it.each([
			[
				"an alias",
				["const result = service.calculateTotal();", "const actual = result;", "expect(actual).toBe(42);"]
			],
			[
				"successive aliases",
				[
					"const first = service.calculateTotal();",
					"const second = first;",
					"const third = second;",
					"expect(third).toBe(42);"
				]
			],
			["a let", ["let result = service.calculateTotal();", "expect(result).toBe(42);"]],
			[
				"an alias of a let",
				["let result = service.calculateTotal();", "const actual = result;", "expect(actual).toBe(42);"]
			],
			[
				"a let next to a write to another variable",
				["let result = service.calculateTotal();", "let other = 0;", "other = 1;", "expect(result).toBe(42);"]
			]
		])("reports %s", (_, body) => {
			expect.assertions(1);

			expect(lint(totalTest(mock, ...body)).messages).toMatchObject([mockedImplementation]);
		});

		it.each([
			[
				"an alias of a value that was not mocked",
				[mock, "const rate = service.taxRate();", "const actual = rate;", "expect(actual).toBe(42);"]
			],
			[
				"an alias declared before the mock",
				["const result = service.calculateTotal();", "const actual = result;", mock, "expect(actual).toBe(42);"]
			],
			[
				"a variable declared with var",
				[mock, "var result = service.calculateTotal();", "expect(result).toBe(42);"]
			]
		])("allows %s", (_, body) => {
			expect.assertions(1);

			expect(lint(totalTest(...body)).messages).toStrictEqual([]);
		});

		it("allows an alias that shadows an outer variable inside a block", () => {
			expect.assertions(1);

			const code = orderSuite(
				"let actual = 0;",
				"",
				'it("calculates the total", () => {',
				`	${mock}`,
				"	const result = service.calculateTotal();",
				"	{",
				"		const actual = result;",
				"	}",
				"	expect(actual).toBe(42);",
				"});"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("allows a result assigned to an outer variable in beforeEach", () => {
			expect.assertions(1);

			const code = orderSuite(
				"let result = 0;",
				"",
				"beforeEach(() => {",
				`	${mock}`,
				"	result = service.calculateTotal();",
				"});",
				"",
				'it("calculates the total", () => {',
				"	expect(result).toBe(42);",
				"});"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it.each([
			["a reassignment to a legitimate value", "result = computeExpected();"],
			["a compound assignment", "result += 1;"],
			["an increment", "result++;"],
			["a write in a condition", "if (adjust) { result = 0; }"],
			["a write in a block", "{ result = 0; }"],
			["an array destructuring", "[result] = [0];"],
			["an object destructuring", "({ result } = adjusted);"],
			["a for...of target", "for (result of totals) { service.reset(); }"],
			["a write in a callback", "totals.forEach(() => { result = 0; });"]
		])("allows a let after %s", (_, write) => {
			expect.assertions(1);

			const code = totalTest(mock, "let result = service.calculateTotal();", write, "expect(result).toBe(42);");

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("allows a let written by a function declared before it", () => {
			expect.assertions(1);

			const code = totalTest(
				mock,
				"function adjust(): void {",
				"	result = 0;",
				"}",
				"let result = service.calculateTotal();",
				"adjust();",
				"expect(result).toBe(42);"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the mocked result is captured in an object literal", () => {
		const mock = 'vi.spyOn(service, "calculateTotal").mockReturnValue(42);';

		it.each([
			[
				"a normal property",
				["const result = { count: 1, total: service.calculateTotal() };", "expect(result.total).toBe(42);"]
			],
			[
				"a shorthand property",
				[
					"const total = service.calculateTotal();",
					"const result = { total };",
					"expect(result.total).toBe(42);"
				]
			],
			[
				"a string-literal key read with brackets",
				['const result = { "total": service.calculateTotal() };', 'expect(result["total"]).toBe(42);']
			],
			[
				"the captured object when a block only mentions a shadowing variable",
				[
					"const result = { total: service.calculateTotal() };",
					"{",
					"	const result = { total: 0 };",
					"	applyDiscount(result);",
					"}",
					"expect(result.total).toBe(42);"
				]
			]
		])("reports %s", (_, body) => {
			expect.assertions(1);

			expect(lint(totalTest(mock, ...body)).messages).toMatchObject([mockedImplementation]);
		});

		it.each([
			[
				"a spread after the field",
				["const result = { total: service.calculateTotal(), ...overrides };", "expect(result.total).toBe(42);"]
			],
			[
				"a spread before the field",
				["const result = { ...defaults, total: service.calculateTotal() };", "expect(result.total).toBe(42);"]
			],
			[
				"a computed key",
				["const result = { [key]: 0, total: service.calculateTotal() };", "expect(result.total).toBe(42);"]
			],
			[
				"a mutation of the field",
				[
					"const result = { total: service.calculateTotal() };",
					"result.total = 0;",
					"expect(result.total).toBe(42);"
				]
			],
			[
				"a call that receives the object",
				[
					"const result = { total: service.calculateTotal() };",
					"applyDiscount(result);",
					"expect(result.total).toBe(42);"
				]
			],
			["a let object", ["let result = { total: service.calculateTotal() };", "expect(result.total).toBe(42);"]],
			[
				"another field",
				["const result = { count: 1, total: service.calculateTotal() };", "expect(result.count).toBe(1);"]
			],
			[
				"a dynamic field read",
				["const result = { total: service.calculateTotal() };", "expect(result[field]).toBe(42);"]
			],
			[
				"a nested object",
				[
					"const result = { summary: { total: service.calculateTotal() } };",
					"expect(result.summary.total).toBe(42);"
				]
			]
		])("allows %s", (_, body) => {
			expect.assertions(1);

			expect(lint(totalTest(mock, ...body)).messages).toStrictEqual([]);
		});
	});

	describe("when the mock may have been restored conditionally", () => {
		const positions: [string, (reset: string) => string][] = [
			["an if", (reset) => `if (restore) { ${reset} }`],
			["an else", (reset) => `if (keep) { service.reset(); } else { ${reset} }`],
			["a try", (reset) => `try { ${reset} } catch { service.reset(); }`],
			["a catch", (reset) => `try { service.reset(); } catch { ${reset} }`],
			["a loop", (reset) => `for (const attempt of attempts) { ${reset} }`],
			["a logical expression", (reset) => `restore && ${reset}`],
			["a callback", (reset) => `attempts.forEach(() => { ${reset} });`]
		];
		const resets = ["vi.restoreAllMocks();", "vi.resetAllMocks();", "totalSpy.mockRestore();"];

		it.each(
			positions.flatMap(([position, wrap]) =>
				resets.map((reset): [string, string, string] => [reset, position, wrap(reset)])
			)
		)("allows %s in %s", (_, __, conditionalReset) => {
			expect.assertions(1);

			const code = totalTest(
				'const totalSpy = vi.spyOn(service, "calculateTotal").mockReturnValue(42);',
				conditionalReset,
				"expect(service.calculateTotal()).toBe(42);"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});
});
