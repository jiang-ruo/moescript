import {TradeByRatio} from "./template";
import { moe } from "../moe";
const option = moe.option;

// 原料
const from: "喵力" = "喵力";
// 合成物
const to: moe.operate.SpecialEnum = moe.operate.SpecialEnum.斑马;
const ratio: number = 0.95

const tradeWith斑马By喵力 = new TradeByRatio(from, to, option.Period.M5分钟, ratio);

tradeWith斑马By喵力.oriScript = tradeWith斑马By喵力.script;
const script = () => {tradeWith斑马By喵力.oriScript();};
const flag = tradeWith斑马By喵力.flag;

option.regiterOption(tradeWith斑马By喵力);

export { script, flag }
