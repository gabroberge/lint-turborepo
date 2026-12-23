---
"@gabroberge/typescript-workspace": patch
---

A file that a referenced project lists in its tsconfig file, through `files` or `include`, now builds the program of that project alone. The programs of the candidates tried before it were built and kept too. A file no candidate lists is still looked for in the program of each candidate in turn.

When an earlier candidate reaches a file only through an import and a later one lists it, the file now goes to the project that lists it.
