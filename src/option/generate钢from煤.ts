import { GenerateByRatio } from "./template";
import { moe } from "../moe";
const option = moe.option;

// 原料
const from: string = "煤";
// 合成物
const to: string = "钢";
const ratio: number = 0.95

/**
 * 根据煤的库存判断自动合成钢
 */
const generate钢from煤 = new GenerateByRatio(from, to, option.Period.M1分钟, ratio);

generate钢from煤.oriScript = generate钢from煤.script;
const script = () => {generate钢from煤.oriScript();};
const flag = generate钢from煤.flag;

option.regiterOption(generate钢from煤);

export { script, flag }
