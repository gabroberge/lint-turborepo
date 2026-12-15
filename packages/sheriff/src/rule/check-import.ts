/** The message for one import of the linted file, or `undefined` when it is fine. */
export type CheckImport = (importCommand: string) => string | undefined;
