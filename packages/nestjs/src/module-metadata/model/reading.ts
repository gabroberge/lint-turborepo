/**
 * How far the reader that produced an entry followed names:
 *
 * - `file`: one file alone. A name bound to an import is a reference to that
 *   import, though it may be bound to a provider object or to a dynamic
 *   module, which stand for a token the file does not show;
 * - `program`: a whole program. A reference is a class or a token for
 *   certain, whichever file or package declares it.
 */
export type Reading = "file" | "program";
