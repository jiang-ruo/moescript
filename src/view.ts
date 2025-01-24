import { moe } from "./moe";
import { GenerateType, MoeResourceInfo, TabEnum } from "./operate";

const options: {[key: string]: moe.option.OptionConfig} = {};

/**
 * 出现option.flag重复时，校验失败，
 * 校验在{@link regiterOption}注册时进行
 * 改函数仅返回校验结果
 */
let verifyOptions = function(): boolean {
    return true;
}

namespace option {

    const sec = (s: number): number => s * 1000;
    const min = (m: number): number => m * sec(60);
    const hour = (h: number): number => h * min(60);


    /**
     * 表示运行周期
     * S开头的枚举单位为秒
     * M开头的枚举单位为分钟
     * H开头的枚举单位为小时
     */
    export enum Period {
        S0立即执行 = sec(0), // 立即执行且只执行一次
        S5秒 = sec(5),
        S15秒 = sec(15),
        S30秒 = sec(30),
        M1分钟 = min(1),
        M5分钟 = min(5),
        M10分钟 = min(10),
        H1小时 = hour(1),
    }
    
    
    export interface OptionConfig {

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
        script: (activate: boolean, options: {[key: string]: OptionConfig}, config: {[key: string]: boolean}) => Promise<boolean>;
    
        /**
         * 运行周期
         */
        period: Period;
    }




    /**
     * 注册自动挂机脚本的功能
     */
    export function regiterOption(option: OptionConfig): void {
        if (options[option.flag]) {
            verifyOptions = function(): boolean {
                alert(`${moe.log.PREFIX}无法运行，因为定义了重复的缓存键: ${option.flag}`)
                return false;
            }
        } else {
            options[option.flag] = option;
        }
    }

}


let config: {[key: string]: boolean};

function loadConfig(): void {
    const configStr = localStorage.getItem(moe.STORAGE_KEY);
    config = configStr ? JSON.parse(configStr) : {};
	// 检查config中的所有flag是否都在option中，如果不在，则删除
	for(const key in config) {
		if(!options[key]) setConfig(false, key);
	}
}

const events: {[key: string]: option.OptionConfig[]} = {};

function interval(period: option.Period): void {
    const gp = moe.game();
    // 游戏暂停，不执行事件
    if(!gp || gp.isPaused) return;
    const opts = events[period];
    if(!opts) return;
    for(const option of opts) {
        option.script(true, {...options}, {...config});
    }
}

function setConfig(isSet: boolean, flag: string): void {
	if(isSet) {
		config[flag] = true;
    } else {
		delete config[flag];
	}
	localStorage.setItem(moe.STORAGE_KEY, JSON.stringify(config));
}

async function setEvent(isSet: boolean, option: option.OptionConfig): Promise<void> {
	try {
		// 只执行一次
		if(option.period === moe.option.Period.S0立即执行) {
            let game = moe.game();
            if(!game) await moe.waitInit();
            game = moe.game();
            if(!game) {
                alert(`${moe.log.PREFIX}无法完成初始化，因为游戏在10s内未加载完成。请排查网络或禁用该插件`);
                return;
            }
            // game对象已加载;
            option.script(isSet, {...options}, {...config});
            return;
        }
		// 周期执行
		if(isSet) {
			if(!events[option.period]) {
				events[option.period] = [];
				moe.log.console(`设置周期为${option.period}的事件`);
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
    const option = options[flag];
    
    if(target.checked) {
        // 选中事件
        setEvent(true, option);
        moe.log.game(`开启选项【${option.name}】${option.description.activate}`);
    } else {
        // 取消事件
        setEvent(false, option);
        moe.log.game(`关闭选项【${option.name}】${option.description.deactivate}`);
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
    const groupedOptions: { [panel: string]: option.OptionConfig[] } = {};

    for (const key in options) {
        const option = options[key];
        if(groupedOptions[option.panel]){
            groupedOptions[option.panel].push(option);
        } else {
            groupedOptions[option.panel] = [option];
        }
    }

    const allOperators: Array<{ panel: string, list: option.OptionConfig[] }> = [];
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
                    <input class="${moe.ALL_CLASS_NAME}" id="${id}" type="checkbox" style="display:inline">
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

    console.log("moe: ", moe);

    if(!verifyOptions()) return;

    // 加载localStorage中的配置
    loadConfig();

    // 在原有选项面板上添加MoeScript选项
    moeHtml();
}

export { option, optionPanel };
export { GenerateType, TabEnum };
export type { MoeResourceInfo };
