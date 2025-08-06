
import { createMoe } from "./moe";

(async function() {
	"use strict";
	const moe = await createMoe();
	moe.run();
})();