/** Mock configuration that replaces what the mocked function returns, resolves, rejects, or does. */
export const MOCK_VALUE_METHODS: ReadonlySet<string> = new Set([
	"mockResolvedValue",
	"mockResolvedValueOnce",
	"mockRejectedValue",
	"mockRejectedValueOnce",
	"mockReturnValue",
	"mockReturnValueOnce",
	"mockImplementation",
	"mockImplementationOnce"
]);
