import { Period, regiterOption } from "../view"
import {GenerateByRatio} from "./template.ts";

// 原料
const from: string = "铁";
// 合成物
const to: string = "金属板";
const ratio: number = 0.95

const generate金属板from铁 = new GenerateByRatio(from, to, Period.M1分钟, ratio);

generate金属板from铁.oriScript = generate金属板from铁.script;
const script = () => {generate金属板from铁.oriScript();};
const flag = generate金属板from铁.flag;

regiterOption(generate金属板from铁);

export { script, flag }
