import { getLogger } from "./util/logger";
const log = getLogger("index");
import { createMoe } from "./moe";

(async function() {
	"use strict";
	try{
		const moe = await createMoe();
		moe.run();
	} catch (e) {
		log.error(<any>e);
	}
})();