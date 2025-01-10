import {GenerateByRatio} from "./template";
import { moe } from "../moe";
const option = moe.option;

// 原料
const from: string = "矿物";
// 合成物
const to: string = "石板";
const ratio: number = 0.95;

const generate石板from矿物 = new GenerateByRatio(from, to, option.Period.S30秒, ratio);

generate石板from矿物.oriScript = generate石板from矿物.script;
const script = () => {generate石板from矿物.oriScript();};
const flag = generate石板from矿物.flag;

option.regiterOption(generate石板from矿物);

export { script, flag };
