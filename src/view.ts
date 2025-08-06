/**
 * @author XiaoLOrange
 * @time 2025.01.07
 * @title
 */
import { getLogger } from "./util/logger";
const log = getLogger("view", "console");
const moe = getLogger("view", "moe");
import {NAME} from "./moe"
import { hour, min, sec } from "./util/time";
import { setting } from "./store";
import { TechName } from "./kittensgame";

/**
 * 表示运行周期
 */
export enum Period {
	T5S = sec(5),
	T15S = sec(15),
	T30S = sec(30),
	T1M = min(1),
	T5M = min(5),
	T10M = min(10),
	T1H = hour(1),
}

export abstract class Option {
	static ALL_CLASS = "moe-moescript";
	static CLASS_PREFIX = "moe-moescript-";
	static ID_PREFIX = "moe-";

	/**
	 * 控制选项的顺序，越小越靠前
	 */
	abstract index: number;
	/**
	 * 选项类型
	 */
	abstract panel: string;
	/**
	 * 选项名称
	 */
	abstract name: string;
	/**
	 * 显示当前选项的条件
	 */
	abstract condition?: {
		science?: TechName[];
	}

	/**
	 * 对当前选项的功能描述
	 */
	abstract description: {
		activate: string;
		deactivate: string;
	};

	/**
	 * 保存在浏览器Local Storage中的键，选项的唯一标识
	 */
	abstract flag: string;

	/**
	 * 选项的html代码
	 * @param activate 选项当前状态，true代表选项已激活
	 * @returns 
	 */
	abstract html(activate: boolean): string;
	/**
	 * 在向面板中添加选项后调用，用于绑定html的相关事件
	 * @param callback 用于设置该选项flag的状态，当activate为true时，到达执行周期period后，执行script函数，如果period为空，则代表该选项已激活
	 * @returns
	 */
	abstract bind(callback: (activate: boolean) => void): void;

	/**
	 * 运行周期
	 * 不存在运行周期时，不做任何操作
	 */
	abstract period?: Period;

	/**
	 * period存在，则script必须存在
	 * 每个周期执行的事件
	 * @param options 所有选项的字典，可以对OptionConfig进行修改但是无法对字典本身进行修改
	 * @param config 选项的启用情况，无法修改。
	 * @returns 反馈是否执行了操作，返回true，代表本次循环执行了操作
	 */
	abstract script?: () => Promise<boolean>;
}

export abstract class RadioOption extends Option {
	html(activate: boolean): string {
		return `
			<label style="white-space:nowrap; cursor: pointer; display: inline-block;">
				<input id="${Option.ID_PREFIX}${this.flag}" type="checkbox" style="display:inline" ${activate ? 'checked' : ''}>
				<span>${this.name}</span>
			</label>`;
	}

	bind(callback: (activate: boolean) => void): void {
		$(`#${Option.ID_PREFIX}${this.flag}`).on('click', (e) => {
			const activate = $(e.currentTarget).is(':checked');
			callback(activate);
		});
	}
}

export namespace view {

	let initialized = false;
	//@ts-ignore
	let optionContainer: Option[];

	export function init(): void {
		/**
		 * 添加浏览器样式
		 */
		// Add at the start of the file
		const OPTION_STYLES = `
		.moe-tabs-header {
			border-bottom: 1px solid #999;
			margin-bottom: 15px;
		}

		.moe-tab {
			display: inline-block;
			padding: 5px 15px;
			margin-right: 5px;
			text-decoration: none;
			color: inherit;
		}

		.moe-tab.moe-active {
			border: 1px solid #999;
			border-bottom: none;
			background: #fff;
		}
			`;

		// Add before optionPanel function
		GM_addStyle(OPTION_STYLES);


		/**
		 * 添加标签页结构
		 */
		const optionsDiv = $('#optionsDiv');

		// 创建标签页结构
		const tabsHtmlPrefix = `
			<a id="optionsDialogClose" href="#" class="close" onclick="gamePage.closeOptions()" style="position: absolute; top: 10px; right: 15px;">关闭</a>
			<div class="moe-tabs-header" style="margin: 10px 0;">
				<a href="#" class="moe-tab moe-active" data-tab="moe-game">游戏选项</a>
				<a href="#" class="moe-tab" data-tab="moe-moe">${NAME}</a>
			</div>`;
		const tabsHtmlInner = `<div class="moe-tab-content" id="moe-gameTab" style="display: block;"></div>`;// #optionsDiv原本的内容会被放到这个div中

		const tabsHtmlSuffix = `
			<div class="moe-tab-content" id="moe-moeTab" style="display: none;">
				<!-- 添加更多MoeScript选项 -->
				<p style="color: red">说明: 喵喵插件并不追求完全的自动化，只是提供一些便利功能，提高挂机体验。如果追求完全自动化，建议开启小猫珂学家。</p>
			</div>
		`;

		// 在保持原节点事件的同时将其包裹在新的元素中
		optionsDiv.wrapInner(tabsHtmlInner);
		optionsDiv.prepend(tabsHtmlPrefix);
		optionsDiv.append(tabsHtmlSuffix);

		// 给选项标签页绑定点击事件
		$('.moe-tab').on('click', function(e) {
			e.preventDefault();
			const targetTab = $(this).data('tab');

			// 更新标签状态
			$('.moe-tab').removeClass('moe-active');
			$(this).addClass('moe-active');

			// 切换内容
			$('.moe-tab-content').hide();
			$(`#${targetTab}Tab`).show();
		});

		initialized = true;
	}

	export function addOptions(options: Option[]): void {
		if (!initialized) {
			log.error("视图未初始化，请先调用view.init()");
		}
		
		optionContainer = options;

		const moeTab: JQuery<HTMLDivElement> = $('#moe-moeTab');
		const flags: string[] = [];
		for (const opt of options) {
			if (flags.includes(opt.flag)) {
				moe.error(`功能【${opt.name}】无法运行，存在同名缓存键: flag = ${opt.flag}`);
			} else {
				flags.push(opt.flag);
			}

			const html = opt.html(setting.flag(opt.flag));
			moeTab.append(`<p class="${Option.ALL_CLASS}">${html}</p>`);
			opt.bind((activate: boolean) => {
				if(activate) {
					moe.info(`开启选项【${opt.name}】${opt.description.activate}`);
				} else {
					moe.info(`关闭选项【${opt.name}】${opt.description.deactivate}`);
				}
				setting.set(opt.flag, activate);
			});
			// TODO 根据period设置组件运行周期
		}

	}

}
