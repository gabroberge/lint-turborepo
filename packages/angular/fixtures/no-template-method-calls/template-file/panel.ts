import { Component } from "@angular/core";

import { Base } from "./base";

@Component({ host: { "[class.active]": "isActive()" }, selector: "app-panel", templateUrl: "./panel.html" })
export class Panel extends Base {}
