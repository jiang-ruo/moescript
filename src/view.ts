import { Game } from "./kittensgame";
import { getResourceInfo, generateResource, GenerateType, MoeResourceInfo, TabEnum, getActiveTab, changeTab, _提拔小猫 } from "./operate";

declare var gamePage: Game;
const STORAGE_KEY = "com.nuclearunicorn.kittengame.plugin.moe"
// 提供所有按钮组件的一个类进行统一控制
const ALL_CLASS_NAME = "moe-moescript"
const LOG_PREFIX = "猫国建设者挂机插件: ";
// 因为gamePage是在游戏加载完成后才会有的，如果在加载完成之前就打印日志，就先将日志保存在这里
const logs: string[] = [];
const getGame = (): Game | undefined => {
    try {
        return gamePage;
    }catch(e) {
        return undefined;
    }
}
const logMoe = (log?: string) => {
    const game = getGame();
    if(game){
        for(const l of logs) {
            game.console.msg(l);
        }
        logs.length = 0;
        if(log) game.console.msg(log);
    } else {
        if(log) logs.push(log);
        // 0.5秒后再次尝试打印日志
        setTimeout(() => {
            logMoe();
        }, 500);
    }
};

const sec = (s: number): number => s * 1000;
const min = (m: number): number => m * sec(60);
const hour = (h: number): number => h * min(60);


/**
 * 表示运行周期
 * S开头的枚举单位为秒
 * M开头的枚举单位为分钟
 * H开头的枚举单位为小时
 */
enum Period {
	S0立即执行 = sec(0), // 立即执行且只执行一次
    S5秒 = sec(5),
    S15秒 = sec(15),
    S30秒 = sec(30),
    M1分钟 = min(1),
    M5分钟 = min(5),
    H1小时 = hour(1),
}

interface OptionConfig {

    /**
     * 控制选项的顺序，越小越靠前，默认为9999
     */
    index?: number;
    /**
     * 选项类型
     */
    panel: string;
    /**
     * 选项名称
     */
    name: string;

    /**
     * 对当前选项的功能描述
     */
    description: {
        activate: string;
        deactivate: string;
    };

    /**
     * 保存在浏览器Local Storage中的键
     */
    flag: string;

    /**
	 * 每个周期执行的事件
	 * @param activate 该参数主要是针对{@link Period.S0立即执行}的脚本，这类脚本会在激活及关闭的时候都调用一次，其它情况的脚本只有激活情况会调用, 故只会传入true
	 * @param options 所有选项的字典，可以对OptionConfig进行修改但是无法对字典本身进行修改
	 * @param config 选项的启用情况，无法修改。
	 * @returns 反馈是否执行了操作，返回true，代表本次循环执行了操作
	 */
    script: (activate: boolean, options: {[key: string]: OptionConfig}, config: {[key: string]: boolean}) => boolean;

    /**
     * 运行周期
     */
    period: Period;
}

const options: {[key: string]: OptionConfig | OptionConfig[]} = {};

/**
 * 注册自动挂机脚本的功能
 */
function regiterOption(option: OptionConfig): void {
    if (options[option.flag]) {
        /**
         * 因为这本身就是错误情况，不允许设置多个相同flag的选项
         * 这里设置为[]是为了后续做校验判断
         */
        options[option.flag] = [];
    } else {
        options[option.flag] = option;
    }
}

function verifyOptions(): boolean {
    for (const key in options) {
        const option = options[key];
        if (Array.isArray(option)) {
            alert(`${LOG_PREFIX}无法运行，因为定义了重复的缓存键: ${key}`);
            return false;
        }
    }
    return true;
}

let config: {[key: string]: boolean};

function loadConfig(): void {
    const configStr = localStorage.getItem(STORAGE_KEY);
    config = configStr ? JSON.parse(configStr) : {};
}

const events: {[key: string]: OptionConfig[]} = {};

function interval(period: Period): void {
    const gp = getGame();
    // 游戏暂停，不执行事件
    if(!gp || gp.isPaused) return;
    const opts = events[period];
    if(!opts) return;
    for(const option of opts) {
        option.script(true, {...options as {[key: string]: OptionConfig}}, {...config});
    }
}

function setConfig(isSet: boolean, flag: string): void {
	if(isSet) {
		config[flag] = true;
    } else {
		delete config[flag];
	}
	localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

function setEvent(isSet: boolean, option: OptionConfig): void {
	try {
		// 只执行一次
		if(option.period === Period.S0立即执行) {
            option.script(isSet, {...options as {[key: string]: OptionConfig}}, {...config});
            return;
        }
		// 周期执行
		if(isSet) {
			if(!events[option.period]) {
				events[option.period] = [];
				console.log(`${LOG_PREFIX}设置周期为${option.period}的事件`);
				setInterval(() => {
					interval(option.period);
				}, option.period);
			}
			events[option.period].push(option);
		} else {
			const index = events[option.period].findIndex((o) => o === option);
			if(index >= 0) {
				events[option.period].splice(index, 1);
			}
		}
	} finally {
		setConfig(isSet, option.flag);
	}
}

function optionSelect(e: Event): void {
    const target = e.currentTarget as HTMLInputElement;
    // 获取元素的id，并且去掉前缀
    const flag = target.id.replace('moe-', '');
    const option = options[flag] as OptionConfig;
    
    if(target.checked) {
        // 选中事件
        setEvent(true, option);
        logMoe(`开启选项【${option.name}】${option.description.activate}`);
    } else {
        // 取消事件
        setEvent(false, option);
        logMoe(`关闭选项【${option.name}】${option.description.deactivate}`);
    }
}

function moeHtml(): void {
    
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


    // 构造选项
    const groupedOptions: { [panel: string]: OptionConfig[] } = {};

    for (const key in options) {
        const option = options[key] as OptionConfig;
        if(groupedOptions[option.panel]){
            groupedOptions[option.panel].push(option);
        } else {
            groupedOptions[option.panel] = [option];
        }
    }

    const allOperators: Array<{ panel: string, list: OptionConfig[] }> = [];
    for (const panel in groupedOptions) {
        allOperators.push({ panel, list: groupedOptions[panel] });
    }
    
    const bindClick: Array<() => void> = []
    const optionHtml = allOperators.map((operator) => {
        // 先对选项进行排序
        operator.list.sort((a, b) => {
            return (a.index || 9999) - (b.index || 9999);
        });
        const optionsHtml = operator.list.map((option) => {
            const id = `moe-${option.flag}`;
            bindClick.push(() => {
                $(`#${id}`).on('click', optionSelect);
                // 执行点击事件
                if(config[option.flag]) $(`#${id}`).click();
            });
            return `
                <span style="white-space:nowrap;">
                    <input class="${ALL_CLASS_NAME}" id="${id}" type="checkbox" style="display:inline">
                    <span>${option.name}</span>
                </span>
            `;
        }).join('');

        return `
            <div>
                <h4>${operator.panel}</h4>
                <div style="display:flex;flex-wrap:wrap">
                    ${optionsHtml}
                </div>
            </div>
        `;
    }).join('');


    /**
     * 添加标签页结构
     */
    const optionsDiv = $('#optionsDiv');
    if (optionsDiv.length === 0) return;

    // 保存原有内容
    const originalContent = optionsDiv.html();

    // 创建标签页结构
    const tabsHtml = `
        <a id="optionsDialogClose" href="#" class="close" onclick="gamePage.closeOptions()" style="position: absolute; top: 10px; right: 15px;">关闭</a>
        <div class="moe-tabs-header" style="margin: 10px 0;">
            <a href="#" class="moe-tab moe-active" data-tab="moe-game">游戏选项</a>
            <a href="#" class="moe-tab" data-tab="moe-moe">MoeScript</a>
        </div>
        <div class="moe-tab-content" id="moe-gameTab" style="display: block;">
            ${originalContent}
        </div>
        <div class="moe-tab-content" id="moe-moeTab" style="display: none;">
            <!-- 添加更多MoeScript选项 -->
            ${optionHtml}
        </div>
    `;

    // 应用新内容
    $('#optionsDiv').html(tabsHtml);

    // 给选项绑定事件
    for(const fn of bindClick) {
        fn();
    }
}

/**
 * 选项面板：在原选项面板中添加设置：
 * 1. 在关闭按钮下添加一个标签页切换器
 * 2. 将原内容放入默认标签页
 * 3. 添加MoeScript设置标签页
 */
function optionPanel() {

    if(!verifyOptions()) return;

    // 加载localStorage中的配置
    loadConfig();

    // 在原有选项面板上添加MoeScript选项
    moeHtml();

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
}

export { STORAGE_KEY, LOG_PREFIX }
export { Period, regiterOption, optionPanel, logMoe, getGame };
export { getResourceInfo, generateResource, GenerateType, TabEnum, getActiveTab, changeTab, _提拔小猫 }
export type { OptionConfig, MoeResourceInfo };
