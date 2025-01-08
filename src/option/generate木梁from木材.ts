import { Period, regiterOption } from "../view"
import { GenerateByRatio } from "./template.ts";

// 原料
const from: string = "木材";
// 合成物
const to: string = "木梁";
const ratio: number = 0.95;

const generate木梁from木材 = new GenerateByRatio(from, to, Period.S30秒, ratio);

// 保持一份不会被修改的原始脚本
generate木梁from木材.oriScript = generate木梁from木材.script;
const script = () => {generate木梁from木材.oriScript();};
const flag = generate木梁from木材.flag;

regiterOption(generate木梁from木材);

export { script, flag };
