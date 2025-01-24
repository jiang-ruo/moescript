import { moe } from "../moe";
const option = moe.option;

// 使用gamePage中的对象，可以不需要切换tab也可以触发相应的点击事件
// gamePage.timeTab.children[0].children[0].children[0].toggle.linkHandler[0].click()

const script = async function (activate: boolean): Promise<boolean> {
	const game = moe.game();
	if(!game) throw new Error("Game对象未加载");
	if(activate) {
		// 时间页下第一个面板(时间面板)
		const timeBtn = game.timeTab.children[0]
		// 第一个按钮
		.children[0]
		// 第一个按钮的第一个子元素(开关)
		.children[0];

		/**
		 * 修改gamePage加载逻辑，在选项脚本启用时，gamePage对象一定已经初始化完成
		 */
		// // 需要切换到时间tab过，才会产生后续的dom对象
		// if(!timeBtn.toggle) {
		// 	const tab = moe.operate.getActiveTab();
		// 	// 切换到时间页
		// 	game.timeTab.domNode.click()
		// 	await sleep(100);
		// 	// 切换回之前的页
		// 	moe.operate.changeTab(tab);
		// }
		
		// Dome对象
		timeBtn.toggle.linkHandler[0].click();
		return true;
	}
	return false;
}

const 光阴似箭: moe.option.OptionConfig = {
	panel: "基本",
	name: "自动开启【光阴似箭】",
	description: {
		activate: "在页面加载后自动开启【光阴似箭】",
		deactivate: "停止自动开启【光阴似箭】"
	},
	flag: "光阴似箭",
	script: script,
	period: option.Period.S0立即执行
}

const flag = 光阴似箭.flag;

option.regiterOption(光阴似箭);

export { script, flag }