import { getLogger } from "../util/logger";
const log = getLogger("option/任务队列", "console");
import { Moe } from "../moe";
import { Condition, Option } from "../view";
import { RadioComponent } from "./component/Radio";
import { QueueType } from "../kittensgame";
import dragula from "dragula";

/**
 * 任务队列的接口
 * 在Option的基础上添加了once和util
 */
interface QueueFunction {
	/**
	 * 控制选项的顺序，越小越靠前
	 */
	index?: number;
	/**
	 * 选项类型
	 */
	panel: string;
	/**
	 * 显示当前选项的条件
	 */
	condition?: Condition

	/**
	 * 选项的唯一标识
	 */
	flag: string;
    /**
     * 执行一次，只允许执行一次
     * @returns 是否执行
     */
    once?: () => boolean;
    /**
     * 标识once是否还能执行
     */
    onceCalled?: boolean;
    /**
     * 执行一次，但是允许无数次调用
     * @returns 是否执行
     */
    repeat?: () => boolean;
    /**
     * 执行到num，例：合成木材到num，升级建筑到num
     * @param num 
     * @returns 是否达成目标
     */
    util?: (num: number) => boolean;
}

interface Task {
    type: "GameTask" | "MoeTask",
    /**
     * 任务的唯一标识
     */
    id: number
}

interface GameTaskMeta extends Task {
    type: "GameTask";
    meta: {
        /**
         * 任务项目的id
         */
        name: string;
        /**
         * 资源名称
         */
        label: string;
        /**
         * 任务项目的类型
         */
        type: QueueType;
        /**
         * 任务项目的数量
         */
        value: number;
    }
}
interface MoeTaskMeta extends Task {
    type: "MoeTask",
    meta: {
        flag: string,
        /**
         * time - 执行time次
         * util - 执行到util
         */
        type: "time" | "util",
        /**
         * type的目标
         */
        value: number;
    }
}

class 任务队列 implements Option {
	panel: string = "杂项";
    // TODO 根据游戏版本(判断game.time.queue是否存在)，提示“开启任务队列功能”/“任务队列增强”
	name: string = "任务队列增强";
	description = {
		activate: "任务队列支持并行任务",
		deactivate: `【喵喵插件~】的任务将会从队列中删除`
	};
	flag: string = "任务队列";
    #radio: RadioComponent = new RadioComponent(this.flag, this.name);
    crossSaver = false;
	html(activate?: boolean | {activate: boolean, task: Array<(GameTaskMeta | MoeTaskMeta)[]>}): string {
        if(typeof activate === "boolean") {
            return this.#radio.html(activate);
        } else {
            return this.#radio.html(activate?.activate ?? false);
        }
	}
    #queue?: {
        task: Array<(GameTaskMeta | MoeTaskMeta)[]>;
        // 日志按钮点击事件
        logclick?: () => void;
        css?: HTMLStyleElement;
        containerDrake?: dragula.Drake;
        taskDrake?: dragula.Drake;
        queueOption: {[key: string]: QueueFunction[]};
    }
    #meta = (() => {
        type ContainerType = {
            get(id: number | string): JQuery<Element>;
            id(id: number): ((strs: TemplateStringsArray, ...values: (string | null | number)[]) => string);
        }
        const meta = {
            containerId:  Option.ID_PREFIX + "rightTabQueue",
            btnId: Option.ID_PREFIX + "queueLink",
            folderClass: Option.CLASS_PREFIX + `${this.flag}-folder`,
            folderActiveClass: Option.CLASS_PREFIX + `${this.flag}-folder-active`,
            dataContainerClass: Option.CLASS_PREFIX + `${this.flag}-container`,
            folderProp: `moe-${this.flag}-data-id`,
            css: "",
            /**
             * 容器的模板
             */
            container: {} as ContainerType,
            // 
            taskClass: Option.CLASS_PREFIX + `${this.flag}-task`,
            taskProp: `moe-${this.flag}-task-id`,
        }
        meta.css = `
.${meta.folderActiveClass} {
    --folder-bg: #ffaecb !important;
    --folder-border-color: #ff98be !important;
}
.${meta.folderClass} {
    --folder-width: 35px;
    --folder-height: 15px;
    --folder-border-radius: 2px;
    --folder-bg: #cccccc;
    --folder-border-color: #cccccc;
    --min-height: 1em; /* 最小高度为1em */

    position: relative;
    margin: calc(var(--folder-height) + 2px) auto 0;
    border-radius: 0 var(--folder-border-radius) var(--folder-border-radius) var(--folder-border-radius);
    border: 1px solid var(--folder-border-color);
}
.${meta.folderClass}::before {
    position: absolute;
    top: calc(0px - var(--folder-height));
    left: 0;
    background-color: var(--folder-bg);
    width: var(--folder-width);
    height: var(--folder-height);
    border-radius: var(--folder-border-radius) 0 0 0;
    content: '';
    cursor: move;
}
.${meta.folderClass}::after {
    position: absolute;
    top: calc(0px - var(--folder-height));
    left: var(--folder-width);
    /* height: var(--folder-height); */
    border-top: var(--folder-height) solid white;
    border-left: var(--folder-height) solid var(--folder-bg);
    content: '';
    cursor: move;
}
.${meta.dataContainerClass} {
    min-height: var(--min-height);
}
.${meta.taskClass} {
    display: flex;
}

.${meta.taskClass}::before {
    content: "";
    display: block;
    width: 20px;
    cursor: move;
    user-select: none;
    background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-grip-vertical" viewBox="0 0 16 16"><path d="M7 2a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM7 5a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM7 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm-3 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm-3 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0z"/></svg>');
    background-repeat: repeat-y;
    background-size: 20px 24px;
}
.${meta.taskClass}>p{
    margin: 2px;
    width: 100%;
}
        `;
        meta.container = {
            get: (id: number | string): JQuery<Element> => {
                return $(`.${meta.folderClass}[${meta.folderProp}="${id}"]`)
            },
            id: (id: number) => {
                return function(strs: TemplateStringsArray, ...values: (string | null | number)[]): string {
                    const strarr = [];
                    for(let i = 0; i < strs.length; i++) {
                        strarr.push(strs[i]);
                        if(values[i]) {
                            strarr.push(values[i]);
                        }
                    }
                    const html = strarr.join("");
                    return `<div class="${meta.folderClass}" ${meta.folderProp}="${id}">
                        <div class="${meta.dataContainerClass}">
                            ${html}
                        </div>
                    </div>`
                };
            }
        }
        return meta;
    })()
    #id = (function* () {
        let i = 1;
        while(true) {
            yield i++;
        }
    })()
    #activate(tasks: Array<(GameTaskMeta | MoeTaskMeta)[]>, _callback: (task: Array<(GameTaskMeta | MoeTaskMeta)[]>) => void) {
        this.#buildQueue();
        // TODO 存档导入事件 - 存档导入时，需要更新this.#queue.task列表
        // const event = Moe.getInstance().event;
        // // 注册存档导入事件，存档导入时会重置game.time.queue.queueItems，需要重新代理
        // event.on.import(this.flag, () => {
        //     this.#buildQueu(true);
        // });
        this.#queueContainer();
        // 初始化数据
        this.#buildData(tasks);
        // 绑定事件
        this.#bindFunction();
    }
    #deactivate() {
        // 取消事件注册
        const event = Moe.getInstance().event;
        event.off.queueAdd(this.flag);
        if(this.#queue) {
            const game = Moe.getInstance().game;
            if(game.time.queue) {
                // TODO 还原队列
                const queueItems: Array<GameTaskMeta["meta"]> = [];
                for (const folder of this.#queue!.task) {
                    for (const task of folder) {
                        if(task.type === "GameTask") queueItems.push(task.meta);
                    }
                }
                // queueItems.reverse();
                for (const task of queueItems) {
                    game.time.queue.addToQueue(task.name, task.type, task.label);
                }
            }

            // 还原html
            $(`#${this.#meta.containerId}`).remove();
            if(game.time.queue) {
                // 任务队列版本
                $("#queueViewport>.queue-container[data-reactid='.2']>div:nth-of-type(2)[data-reactid='.2.4']").removeAttr("style");
            } else {
                // 无任务队列版本
                // 移除html
                $(`#${this.#meta.btnId}`).remove();
                // 删除#rightTabLog的style属性
                $("#rightTabLog").removeAttr("style");
                // 删除日志按钮的点击事件
                $(`#logLink`).off("click", this.#queue!.logclick);
            }

            // 释放css资源
            this.#queue?.css?.remove();
            // 释放drake资源
            this.#queue?.containerDrake?.destroy();
            this.#queue?.taskDrake?.destroy();
            this.#queue = undefined;
        }
    }
    /**
     * 构建队列任务
     * @param isload 是否是加载存档时调用
     * @returns 
     */
    #buildQueue() {
        // 如果已经激活，则直接返回
        // isload = true 导入存档后需要重建队列，因为game对象会更换新的game.time.queue.queueItems
        if(this.#queue) return;
        // 如果游戏没有任务队列，则直接返回
        // game.time.queue.queueItems
        this.#queue = this.#queue ?? {
            task: [],
            queueOption: {},
        }
        const event = Moe.getInstance().event;
        event.on.queueAdd(this.flag, (_name: string, _type: QueueType, _label: string, _addAll?: boolean) => {
            // TODO 任务队列添加事件
        });
    }
    /**
     * 构建队列容器(html)
     */
    #queueContainer() {
        // 监听任务队列渲染
        const mgame = Moe.getInstance();
        if(mgame.game.time.queue) {
            // 当前版本存在任务队列
            // .right-tab#rightTabQueue>#queueViewport>.queue-container[data-reactid='.2']>div:nth-of-type(2)[data-reactid='.2.4']
            $("#queueViewport>.queue-container[data-reactid='.2']>div:nth-of-type(2)[data-reactid='.2.4']").hide();
            $("#queueViewport>.queue-container[data-reactid='.2']").append(`<div id="${this.#meta.containerId}"></div>`);
        } else {
            // 当前版本不存在任务队列

            // 插入html
            $(".right-tab-header").append(`<a id="${this.#meta.btnId}" href="#">队列</a>`);
            // 在#rightColumn最后插入一个#moe-rightTabQueue(日志面板#rightTabLog)
            $("#rightColumn").append(`<div id="${this.#meta.containerId}" style="display: none;"></div>`);
            // 给队列按钮绑定监听事件
            $(`#${this.#meta.btnId}`).on("click", () => {
                // 跳转到任务队列
                $("#rightTabLog").hide();
                $(`#${this.#meta.containerId}`).show();
            });
            // 给日志按钮绑定监听事件
            this.#queue!.logclick = () => {
                // 跳转到日志
                $("#rightTabLog").show();
                $(`#${this.#meta.containerId}`).hide();
            }
            $(`#logLink`).on("click", this.#queue!.logclick);
        }
        const css = GM_addStyle(GM_getResourceText("dragula_css") + this.#meta.css);
        this.#queue!.css = css;
    }
    #task2Html(...tasks: (GameTaskMeta | MoeTaskMeta)[]): string[] {
        const htmls: string[] = [];
        for (const task of tasks) {
            const type = task.type;
            const label = type === "GameTask" ? task.meta.label : undefined;
            const html = `<div class="${this.#meta.taskClass}" ${this.#meta.taskProp}="${task.id}"><p>${label} <span>[x]</span></p></div>`
            htmls.push(html);
        }
        return htmls;
    }
    /**
     * 生成数据
     * 在导入存档后需要重新刷新的数据
     */
    #buildData(tasks: Array<(GameTaskMeta | MoeTaskMeta)[]>){
        const game = Moe.getInstance().game;
        const container = $(`#${this.#meta.containerId}`)
        // 加载游戏的任务队列，game.time.queue和入参taskks二者只会存在一个。
        if(game.time.queue) {
            log.debug(`游戏原任务队列:`, game.time.queue.queueItems);
            // 当前版本存在任务队列
            for (const gtask of game.time.queue.queueItems) {
                for(let i = 0; i < gtask.value; i++) {
                    const id = this.#id.next().value;
                    this.#queue!.task.push([{
                        type: "GameTask",
                        id,
                        meta: {
                            name: gtask.name,
                            label: gtask.label,
                            type: gtask.type,
                            value: 1,
                        },
                    }]);
                }
            }
            // 清空队列
            game.time.queue.queueItems.length = 0;
        }
        // 更新tasks中的id
        tasks.forEach(ts => ts.forEach(task => {task.id = this.#id.next().value;}));
        // 加载缓存中的task
        this.#queue!.task.push(...tasks);
        log.debug(`加载任务队列: `, this.#queue!.task);
        // 生成html
        for (const folder of this.#queue!.task) {
            const taskHtml = this.#task2Html(...folder).join("");
            container.append(this.#meta.container.id(this.#id.next().value)`${taskHtml}`);
        }
        // 加载存档中的任务队列，最后面放一个空的folder
        container.append(this.#meta.container.id(this.#id.next().value)``);



        const meta = this.#meta;
        const cdrake = dragula([container[0]], {
            // 没有用到的入参，以_开头(eslint)
            moves: function (_el?: Element, _container?: Element, handle?: Element): boolean {
                // 选中handle元素时，才能拖动
                return handle ? $(handle).hasClass(meta.folderClass) : false;
                // return handle?.classList.contains(moveClass) ?? false;
            }
        });
        this.#queue!.containerDrake = cdrake;
        const tdrake = dragula($(`.${meta.dataContainerClass}`).toArray() as Element[], {
            moves: function (_el?: Element, _container?: Element, handle?: Element): boolean {
                return handle ? $(handle).hasClass(meta.taskClass) : false;
            }
        });
        // drake.on('drop', (el, target, source, sibling) => {
        //     // 元素拖动事件
        //     log.debug(el, target, source, sibling);
        // });
        this.#queue!.taskDrake = tdrake;
    }
    /**
     * 绑定事件
     */
    #bindFunction() {
        $(`.${this.#meta.folderClass}`)
            .off("click") // 卸掉之前绑定的所有点击事件。
            .on("click", (e) => {
                const t = $(e.target);
                if(t.hasClass(this.#meta.folderClass)) {
                    t.toggleClass(this.#meta.folderActiveClass);
                } else {
                    $(`.${this.#meta.folderClass}`).removeClass(this.#meta.folderActiveClass);
                    t.addClass(this.#meta.folderActiveClass);
                }
        });
    }
    // #addTask(task: GameTaskMeta | MoeTaskMeta) {
    // }
	bind(callback: (activate: boolean | {activate: boolean, task?: Array<(GameTaskMeta | MoeTaskMeta)[]>}, justUpdate?: boolean) => void, activate?: boolean | {activate: boolean, task: Array<(GameTaskMeta | MoeTaskMeta)[]>}): void {
        activate = typeof activate === "boolean" ? {activate: activate, task: []} : activate;
        const activateCallback = (task: Array<(GameTaskMeta | MoeTaskMeta)[]>) => {
            callback({activate: true, task}, true);
        }
        if(activate?.activate) {
            this.#activate(activate.task, activateCallback);
        }
        return this.#radio.bind((activate: boolean) => {
            if(activate) {
                this.#activate([], activateCallback);
            } else {
                this.#deactivate();
            }
            callback({activate, task: this.#queue?.task});
        });
	}

}

const option = new 任务队列();
export { option as 任务队列 };
export type { QueueFunction};