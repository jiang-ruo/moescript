import { script as script打猎, flag as flag打猎 } from './自动打猎'
import { script as script合成羊皮纸 } from './generate羊皮纸from毛皮'
import { sleep } from '../util/system'
import { moe } from "../moe";
const option = moe.option;

const generate羊皮纸After打猎: moe.option.OptionConfig = {
	panel: "合成",
	name: "自动打猎后执行合成羊皮纸",
	description: {
		activate: "自动打猎后将会自动合成羊皮纸，该功能需要启用【自动打猎】",
		deactivate: "自动打猎后将不再自动合成羊皮纸"
	},
	flag: "打猎合成羊皮纸",
	script: async function (activate: boolean, options: { [key: string]: moe.option.OptionConfig }): Promise<boolean> {
		const opt = options[flag打猎];
		if(activate) {
			opt.script = async function (): Promise<boolean> {
				const hunt: boolean = await script打猎();
				if(hunt) {
					// 执行了打猎动作
					await sleep(1000);
					await script合成羊皮纸();
					return true;
				}
				return false;
			}
		} else {
			opt.script = script打猎;
		}
		return true;
	},
	period: option.Period.S0立即执行
}

// generate羊皮纸After打猎中没有使用到this，所以可以直接使用script
const script = generate羊皮纸After打猎.script;
const flag = generate羊皮纸After打猎.flag;

option.regiterOption(generate羊皮纸After打猎);

export { script, flag }

