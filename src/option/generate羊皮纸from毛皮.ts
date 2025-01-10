import {GenerateByPeriod} from "./template";
import { moe } from "../moe";
const option = moe.option;

// 原料
const from: string = "毛皮";
// 合成物
const to: string = "羊皮纸";

const generate羊皮纸from毛皮 = new GenerateByPeriod(from, to, option.Period.H1小时);

generate羊皮纸from毛皮.oriScript = generate羊皮纸from毛皮.script;
const script = () => {generate羊皮纸from毛皮.oriScript();};
const flag = generate羊皮纸from毛皮.flag;

option.regiterOption(generate羊皮纸from毛皮);

export { script, flag }
