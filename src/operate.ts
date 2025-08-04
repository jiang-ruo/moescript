import { ResourceInfo } from "./kittensgame";
import { moe } from "./moe";

/**
 * 所有资源的初始值
 */
const RESOURCE_INITIAL_INFO = [
	{ "name": "catnip",       "title": "猫薄荷",     "type": "common" },
	{ "name": "wood",         "title": "木材",       "type": "common" },
	{ "name": "minerals",     "title": "矿物",       "type": "common" },
	{ "name": "coal",         "title": "煤",         "type": "common" },
	{ "name": "iron",         "title": "铁",         "type": "common" },
	{ "name": "titanium",     "title": "钛",         "type": "common" },
	{ "name": "gold",         "title": "黄金",       "type": "common" },
	{ "name": "oil",          "title": "石油",       "type": "common" },
	{ "name": "uranium",      "title": "铀",         "type": "common" },
	{ "name": "unobtainium",  "title": "难得素",     "type": "common" },
	{ "name": "antimatter",   "title": "反物质",     "type": "common" },
	{ "name": "manpower",     "title": "喵力",       "type": "common" },
	{ "name": "science",      "title": "科学",       "type": "common" },
	{ "name": "culture",      "title": "文化",       "type": "common" },
	{ "name": "faith",        "title": "信仰",       "type": "common" },
	{ "name": "kittens",      "title": "猫口",       "type": "common" },
	{ "name": "zebras",       "title": "斑马",       "type": "common" },
	{ "name": "starchart",    "title": "星图",       "type": "common" },
	{ "name": "temporalFlux", "title": "时间通量",   "type": "common" },
	{ "name": "gflops",       "title": "浮点",       "type": "common" },
	{ "name": "hashrates",    "title": "哈希率",     "type": "common" },
	{ "name": "furs",         "title": "毛皮",       "type": "uncommon" },
	{ "name": "ivory",        "title": "象牙",       "type": "uncommon" },
	{ "name": "spice",        "title": "香料",       "type": "uncommon" },
	{ "name": "unicorns",     "title": "独角兽",     "type": "rare" },
	{ "name": "alicorn",      "title": "天角兽",     "type": "rare" },
	{ "name": "necrocorn",    "title": "死灵兽",     "type": "rare" },
	{ "name": "tears",        "title": "眼泪",       "type": "rare" },
	{ "name": "karma",        "title": "业",         "type": "rare" },
	{ "name": "paragon",      "title": "领导力",     "type": "common" },
	{ "name": "burnedParagon","title": "燃烧领导力", "type": "common" },
	{ "name": "timeCrystal",  "title": "时间水晶",   "type": "common" },
	{ "name": "sorrow",       "title": "悲伤",       "type": "common" },
	{ "name": "relic",        "title": "遗物",       "type": "exotic" },
	{ "name": "void",         "title": "虚空",       "type": "exotic" },
	{ "name": "elderBox",     "title": "礼物盒",     "type": "exotic" },
	{ "name": "wrappingPaper","title": "包装纸",     "type": "exotic" },
	{ "name": "blackcoin",    "title": "黑币",       "type": "exotic" },
	{ "name": "bloodstone",   "title": "血石",       "type": "exotic" },
	{ "name": "tMythril",     "title": "T秘银",      "type": "exotic" },
	{ "name": "beam",         "title": "木梁",       "type": "common" },
	{ "name": "slab",         "title": "石板",       "type": "common" },
	{ "name": "plate",        "title": "金属板",     "type": "common" },
	{ "name": "steel",        "title": "钢",         "type": "common" },
	{ "name": "concrate",     "title": "混凝土",     "type": "common" },
	{ "name": "gear",         "title": "齿轮",       "type": "common" },
	{ "name": "alloy",        "title": "合金",       "type": "common" },
	{ "name": "eludium",      "title": "E合金",      "type": "common" },
	{ "name": "scaffold",     "title": "脚手架",     "type": "common" },
	{ "name": "ship",         "title": "船",         "type": "common" },
	{ "name": "tanker",       "title": "油轮",       "type": "common" },
	{ "name": "kerosene",     "title": "煤油",       "type": "common" },
	{ "name": "parchment",    "title": "羊皮纸",     "type": "common" },
	{ "name": "manuscript",   "title": "手稿",       "type": "common" },
	{ "name": "compedium",    "title": "概要",       "type": "common" },
	{ "name": "blueprint",    "title": "蓝图",       "type": "common" },
	{ "name": "thorium",      "title": "钍",         "type": "common" },
	{ "name": "megalith",     "title": "巨石",       "type": "common" }
];

type ResourceEnum = typeof RESOURCE_INITIAL_INFO[number]["title"];

type ResourceBaseInfo = {
	name: string;
	title: ResourceEnum;
	type: string;
	// html的class样式
	class: string;
}
const resourceMap: {[key: ResourceEnum]: ResourceBaseInfo} = {}
for(const value of RESOURCE_INITIAL_INFO) {
	resourceMap[value.title] = {
		name: value.name,
		title: value.title,
		type: value.type,
		class: `resource_${value.name}`
	};
}

enum GenerateType {
	/**
	 * 合成1单位(未算加成)
	 */
	"GT1" = "craft-1pc",
	/**
	 * 合成5单位(未算加成)
	 */
	"GT5" = "craft-5pc",
	/**
	 * 合成10单位(未算加成)
	 */
	"GT10" = "craft-10pc",
	/**
	 * 全部合成
	 */
	"GT_ALL" = "all",
}

type MoeResourceInfo = {
	resource: ResourceEnum;
	value: number;
	maxValue: number;
	// 产量
	tickCached: number;
}


enum TabEnum {
	"篝火" = 1,
	"营火" = 1,
	"殖民地" = 3,
	"村庄" = 3,
	"小镇" = 3,
}

namespace operate {

	/**
	 * 获取资源数据
	 * @param resource 
	 * @returns 
	 */
	export function getResourceInfo(resource: ResourceEnum): MoeResourceInfo | undefined {
		const game = moe.game();
		if(!game) return;
		const base = resourceMap[resource];
		if(!base) {
			moe.log.console(`资源【${resource}】不存在`);
			return;
		}
		const res: ResourceInfo | undefined = game.resPool.resourceMap[base.name];
		if(!res) {
			moe.log.console(`资源【${resource}】不存在`);
			return;
		}
		return {
			resource: resource,
			value: res.value,
			maxValue: res.maxValue,
			tickCached: res.perTickCached
		}
	}

	export function getResourceRatio(resource: ResourceEnum): number {
		const ri = getResourceInfo(resource);
		if(!ri) return NaN;
		return ri.value / ri.maxValue;
	}

	/**
	 * 和成资源
	 * 这个数组表示左下角合成列表的定位,通过
	 * div.craft:nth-child( n ) > div:nth-child(1) 获取对应材料的名字
	 * div.craft:nth-child(1) > div:nth-child(6) > div:nth-child(1)  
	 * 6表示定位到"全部" 上面这行选择触发全部转换
	 * 
	 * GenerateResourceAll(20,1) 巨石换算1单位(未算加成)
	 * GenerateResourceAll("蓝图",2) 蓝图换算25单位(未算加成)
	 * GenerateResourceAll("蓝图",3) 蓝图换算100单位(未算加成)
	 * @param target 
	 * @param type
	 */
	export function generateResource(resource: string, type: GenerateType): void {
		const base = resourceMap[resource];
		if(!base) {
			moe.log.console(`资源【${resource}】不存在`);
			return;
		}
		// TODO 检测按钮，如果按钮不存在，则进入工坊进行点击
		$(`div.craft.${base.class} .${type}`).click();
	}

	/**
	 * 获取当前所在的标签页
	 */
	export function getActiveTab(): TabEnum {
		return $(".activeTab").parent().children(".activeTab").index() + 1;
	}
	/**
	 * 切换面板
	 * @param tab 
	 */
	export function changeTab(tab: TabEnum): void {
		$(`a.tab:nth-child(${tab})`)[0].click();
	}

	export function 提拔小猫(): void {
		const game = moe.game();
		game?.village.promoteKittens();
	}
	export enum SpecialEnum {
		蜥蜴 = 0,
		鲨鱼 = 1,
		狮鹫 = 2,
		娜迦 = 3,
		斑马 = 4,
	}
	export function specialName(special: SpecialEnum): string {
		switch(special) {
			case SpecialEnum.蜥蜴:
				return "蜥蜴";
			case SpecialEnum.鲨鱼:
				return "鲨鱼";
			case SpecialEnum.狮鹫:
				return "狮鹫";
			case SpecialEnum.娜迦:
				return "娜迦";
			case SpecialEnum.斑马:
				return "斑马";
			default:
				throw new Error("未知的特殊种族");
		}
	}
	export function trade(special: SpecialEnum): void {
		const game = moe.game();
		game?.diplomacy.trade(game.diplomacyTab.racePanels[special].race);
	}
	export function tradeAll(special: SpecialEnum): void {
		const game = moe.game();
		game?.diplomacy.tradeAll(game.diplomacyTab.racePanels[special].race);
	}
}




export { GenerateType, TabEnum, operate }
export type { MoeResourceInfo }
