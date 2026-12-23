---
"@gabroberge/oxlint-estree": minor
---

Add `arrayElementRemovalRange`, the text to delete so an element leaves its array literal with one comma, read from the tokens around it; `arrayPropertyInsertion`, the position and text that append an element to the array a property of an object literal holds, or add that property when the object does not set it; and `declaredClass`, the class of the file that alone binds a name where it is written.
