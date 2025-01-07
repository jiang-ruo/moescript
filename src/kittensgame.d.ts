/**
 * 该文件中的定义数据从游戏官方git中提取：https://github.com/nuclear-unicorn/kittensgame
 * 辅以网页中数据逆向。
 */

interface GameConsole {
	msg: (msg: string) => void;
}

/**
 * https://github.com/nuclear-unicorn/kittensgame/blob/master/js/resources.js
 */
interface ResourceInfo {
	// 资源名称(英文)，资源的唯一值
	name: string;
	// 显示在面板上的资源名称
	title: string;
	// 资源类型
	type: "common" | "uncommon" | "rare" | "exotic";

	isHidden : boolean;
	// 最大容量
	maxValue: number;
	// 每Tick的产量，1秒5Tick
	perTickCached: number;
	// 玩家当前阶段是否解锁了该资源
	unlocked: boolean;
	// 当前值
	value: number;

	visible?: boolean;
	craftable?: boolean;
	transient?: boolean;
	display?: boolean;
	// 字体颜色
	color?: string;
	description?: string;

	calculatePerTick?: boolean;
	calculatePerDay?: boolean;
	calculatePerTickAndDay?: boolean;
	calculateOnYear?: boolean;

	aiCanDestroy?: boolean;
	isNotRefundable?: boolean;
	// 没细究过，不知道干啥的
	isRefundable?: (game: Game) => any; // 或根据项目实际类型调整

	persists?: boolean;
	tag?: string;
}

interface ResourceManager {
	game: Game;
	resources: ResourceInfo[];
	resourceMap: { [key: string]: ResourceInfo };
}

declare class Game {
	/**
	 * 是否暂停
	 * true - 暂停
	 * false - 未暂停
	 */
	isPaused: boolean;
	console: GameConsole;
	resPool: ResourceManager;
	// 里面存放的是职业和每只猫咪的数据
	village: any;
	// 里面存放的是工坊中的可升级项
	workshop: any;
}

export { Game, ResourceInfo };

