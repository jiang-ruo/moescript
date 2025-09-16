/**
 * @author XiaoLOrange
 * @time 2025.01.07
 * @title
 */
import { getLogger } from "./util/logger";
const log = getLogger("view", "console");
const moe = getLogger("view", "moe");
import { NAME } from "./moe"
import { timeobj } from "./util/time";
import { setting } from "./store";
import { TabId, TechName } from "./kittensgame";

export interface Condition {
	// 判断条件为 game.science.get("calendar").researched === true
	science?: TechName[];
	// 判断条件为 game.tabs.visible === true
	tab?: TabId[];
}

export abstract class Option {
	static ALL_CLASS = "moe-moescript";
	static CLASS_PREFIX = "moe-moescript-";
	static ID_PREFIX = "moe-";

	/**
	 * 控制选项的顺序，越小越靠前
	 */
	abstract index?: number;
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
	abstract condition?: Condition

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
	 * 存档级别
	 * true - 跨存档级别的保存项
	 * false - 仅当前存档级别的保存项，删档或重置游戏后就不适用
	 */
	abstract crossSaver?: boolean;

	/**
	 * 选项的html代码
	 * @param activate 选项当前状态，true代表选项已激活
	 * @returns 
	 */
	abstract html(activate?: boolean | {activate: boolean}): string;
	/**
	 * 在向面板中添加选项后调用，用于绑定html的相关事件
	 * @param callback 选项变更时调用，justUpdate为true时，不触发选项开关日志，仅更新配置
	 * @param activate 初始状态
	 * @returns
	 */
	abstract bind(callback: (activate: boolean | {activate: boolean}, justUpdate?: boolean) => void, activate?: boolean | {activate: boolean}): void;

	/**
	 * 运行周期，最小单位为秒
	 * 不存在运行周期时，不做任何操作
	 */
	abstract period?: timeobj.Time;

	/**
	 * period存在，则script必须存在
	 * 每个周期执行的事件
	 * @param options 所有选项的字典，可以对OptionConfig进行修改但是无法对字典本身进行修改
	 * @param config 选项的启用情况，无法修改。
	 * @returns 反馈是否执行了操作，返回true，代表本次循环执行了操作
	 */
	abstract script?: () => boolean;
}

export interface OptionComponent<T, H extends HTMLElement> {
	data?: T;
	html(status?: T): string;
	dom: JQuery<H>;
	bind(callback: (status: T) => void): void;
}

export namespace view {

	let initialized = false;
	//@ts-ignore
	let optionContainer: readonly Option[];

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

	/**
	 * TODO 添加min定时器
	 */
	class ViewInterval {
		#sec: {[key: string]: {time: number, opt: Option}} = {};
		// #min: {[key: string]: Option[]} = {};

		addOption(opt: Option): void {
			if(!(opt.script && opt.period)) return;
			this.#sec[opt.flag] = {time: opt.period.sec(), opt};
		}

		sec(): () => void {
			return () => {
				const flags = Object.keys(this.#sec);
				for(const flag of flags){
					const opt = this.#sec[flag];
					if(!opt) continue;
					opt.time--;
					if(opt.time > 0) continue; // 如果时间未到，跳过
					opt.time = opt.opt.period!.sec(); // 重置时间
					opt.opt.script!(); // 执行脚本
				}
			}
		}
	}
	export const optionInterval = new ViewInterval();

	/**
	 * // TODO 在调用Option时进行异常处理
	 * @param options 
	 * @returns 
	 */
	export function addOptions(options: readonly Option[]): ViewInterval {
		if (!initialized) {
			log.error("视图未初始化，请先调用view.init()");
		}
		
		optionContainer = options;

		// 对options进行分类和排序，按照panel分类，按照index排序
		const optionMap: {[panel: string]: Option[]} = {};
		for (const opt of options) {
			if (!optionMap[opt.panel]) {
				optionMap[opt.panel] = [];
			}
			optionMap[opt.panel].push(opt);
		}

		const moeTab: JQuery<HTMLDivElement> = $('#moe-moeTab');
		const flags: string[] = [];
		for (const panel in optionMap) {
			const opts = optionMap[panel].sort((a, b) => (a.index ?? 9999) - (b.index ?? 9999));

			// 构造html
			let optHtml = "";
			const runOpts: Option[] = [];
			for (const opt of opts) {
				if (flags.includes(opt.flag)) {
					moe.error(`功能【${opt.name}】无法运行，存在同名缓存键: flag = ${opt.flag}`);
					continue; // 跳过重复的选项
				} else {
					flags.push(opt.flag); // 将选项添加到flags中
					runOpts.push(opt);
				}

				const sval = setting.flag(opt.flag);
				log.debug(`选项【${opt.name}】的flag: ${opt.flag}，值:`, sval);
				const html = opt.html(sval);
				optHtml += `<p class="${Option.ALL_CLASS}">${html}</p>`;
			}
			moeTab.append(`<div>
                <h4>${panel}</h4>
                <div>
                    ${optHtml}
                </div>
            </div>`)
			log.debug(`选项面板${panel}的html代码为: ${optHtml}`)
			// 绑定事件
			for (const opt of runOpts) {
				opt.bind((activate: boolean | {activate: boolean}, justUpdate: boolean = false) => {
					if(!justUpdate) {
						if((typeof activate === "boolean") ? activate : activate.activate) {
							moe.info(`开启选项【${opt.name}】${opt.description.activate}`);
						} else {
							moe.info(`关闭选项【${opt.name}】${opt.description.deactivate}`);
						}
					}
					setting.set(opt.flag, activate, opt.crossSaver ?? false);
				}, setting.flag(opt.flag));
				// 绑定定时器
				optionInterval.addOption(opt);
			}
		}
		return optionInterval;
	}

}
