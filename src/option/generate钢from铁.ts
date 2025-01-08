import {Period, regiterOption} from "../view"
import {GenerateByRatio} from "./template.ts";

// 原料
const from: string = "铁";
// 合成物
const to: string = "钢";
const ratio: number = 0.95

const genearte钢from铁 = new GenerateByRatio(from, to, Period.M1分钟, ratio);

genearte钢from铁.oriScript = genearte钢from铁.script;
const script = () => {genearte钢from铁.oriScript();};
const flag = genearte钢from铁.flag;

regiterOption(genearte钢from铁);

export { script, flag }
