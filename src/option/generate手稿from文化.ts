import { Period, regiterOption } from "../view"
import { GenerateByRatio } from "./template";

// 原料
const from: string = "文化"
// 合成物
const to: string = "手稿";
const ratio = 0.95;

const generate手稿from文化 = new GenerateByRatio(from, to, Period.M10分钟, ratio);

generate手稿from文化.oriScript = generate手稿from文化.script;
const script = () => {generate手稿from文化.oriScript();};
const flag = generate手稿from文化.flag;

regiterOption(generate手稿from文化);

export { script, flag }
