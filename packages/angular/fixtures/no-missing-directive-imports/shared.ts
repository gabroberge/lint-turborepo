import { Component } from "@angular/core";

import { Tip } from "./directives";

@Component({ imports: [Tip], selector: "app-first", templateUrl: "./shared.html" })
export class First {}

@Component({ selector: "app-second", templateUrl: "./shared.html" })
export class Second {}
