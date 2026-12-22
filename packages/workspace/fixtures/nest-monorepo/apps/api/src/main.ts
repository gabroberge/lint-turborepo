import { SharedService } from "@app/shared";

import { ApiService } from "./api.service";

const shared = new SharedService();

console.log(new ApiService(shared).greet());
