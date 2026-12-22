// The program knows the directives of a package only once one of its files imports from it.
import type { FormControl } from "@angular/forms";
import type { Routes } from "@angular/router";

export const routes: Routes = [];

export let control: FormControl | undefined;
