import { getLogger } from "../util/logger";
const log = getLogger("src/option/任务队列", "console");
const moe = getLogger("src/option/任务队列", "moe");
import { Moe, NAME } from "../moe";
import { Condition, Option } from "../view";
import { RadioComponent } from "./component/Radio";
import { QueueType } from "../kittensgame";
import dragula from "dragula";
import { Queue } from "../loader";
import { SelectComponent } from "./component/Select";
import { NumInputComponent } from "./component/NumInput";
import { timeobj } from "../util/time";

interface QueueBase {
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
     * 任务队列的标签
     */
    label: string;
}

interface QueueOnce extends QueueBase {
    /**
     * 标识once是否能执行
     */
    onceable: boolean;
    /**
     * 执行一次，只允许执行一次
     * @returns 是否执行
     */
    once: () => boolean;
}

interface QueueRepeatable extends QueueBase {
    /**
     * 执行一次，但是允许无数次调用
     * @param time 需要执行多少次合成，默认1次
     * @returns 执行了多少次合成
     */
    repeat: (time?: number) => number;
    /**
     * 执行到num，例：合成木材到num，升级建筑到num
     * @param num 
     * @returns 是否达成目标
     */
    until: (num: number) => boolean;
}

/**
 * 任务队列的接口
 * 在Option的基础上添加了once和until
 */
type QueueFunction = QueueOnce | QueueRepeatable;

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
         * until - 执行到until
         */
        type: "time" | "until" | "once",
        /**
         * type的目标
         */
        value: number;
    }
}

class Folder extends Array<GameTaskMeta | MoeTaskMeta>{
    readonly id: number;
    constructor(id: number, ...tasks: Array<GameTaskMeta | MoeTaskMeta>) {
        super(...tasks);
        this.id = id;
    }
}

class QueueOptionManager {
    __options: readonly QueueFunction[] = [];
    constructor() {
        this.__options = Queue.load();
    }
    #canRun(opt: QueueFunction): boolean {
        if("onceable" in opt && "once" in opt
            && "repeat" in opt && "until" in opt) {
                moe.error(`【${NAME}】插件异常！队列任务不能同时支持onceable和repeatable`);
                return false;
            }
        if("onceable" in opt && "once" in opt) return true;
        if("repeat" in opt && "until" in opt) return true;
        return false;
    }
    get panels(): string[] {
        const rs: string[] = [];
        for(const option of this.__options) {
            if(!rs.includes(option.panel)) {
                if(this.#canRun(option)) {
                    rs.push(option.panel);
                }
            }
        }
        return rs;
    }
    panel(panel: string): QueueFunction[] {
        const rs: QueueFunction[] = [];
        for(const option of this.__options) {
            if(option.panel === panel) {
                if(this.#canRun(option)) {
                    rs.push(option);
                }
            }
        }
        // rs按照index排序
        rs.sort((a, b) => (a.index ?? Number.MAX_SAFE_INTEGER) - (b.index ?? Number.MAX_SAFE_INTEGER));
        return rs;
    }
    flag(flag: string): QueueFunction | undefined {
        for(const option of this.__options) {
            if(option.flag === flag) {
                return option;
            }
        }
        return undefined;
    }
}

class 任务队列 implements Option {
	panel: string = "杂项";
	get name(): string {
        const game = Moe.getInstance().game;
        if(game.time.queue) {
            return "任务队列增强";
        } else {
            return "任务队列";
        }
    }
	description = {
		get activate() {
            const game = Moe.getInstance().game;
            if(game.time.queue) {
                return "任务队列支持并行任务";
            } else {
                return "";
            }
        },
		get deactivate() {
            const game = Moe.getInstance().game;
            if(game.time.queue) {
                return `【${NAME}】的任务将会从队列中删除`;
            } else {
                return "所有的任务都将被清空";
            }
        }
	};
	flag: string = "任务队列";
    #radioInstance?: RadioComponent;
    /**
     * 这里直接new RadioComponent会导致this.name报错，Moe未初始化，所以这里使用懒加载
     */
    get #radio(): RadioComponent {
        if(!this.#radioInstance) {
            this.#radioInstance = new RadioComponent(this.flag, this.name);
        }
        return this.#radioInstance;
    }
    crossSaver = false;
	html(activate?: boolean | {activate: boolean, task: Array<(GameTaskMeta | MoeTaskMeta)[]>}): string {
        if(typeof activate === "boolean") {
            return this.#radio.html(activate);
        } else {
            return this.#radio.html(activate?.activate ?? false);
        }
	}
    /**
     * 该方法用于在浏览器控制台显示option选项
     */
    get options(): QueueOptionManager | undefined {
        return this.#queue?.queueOption;
    }
    /**
     * 该字段用于在浏览器控制台显示option选项
     */
    queueOption?: QueueOptionManager;
    /**
     * 该字段用于在浏览器控制台显示task选项
     */
    get task(): readonly Folder[] | undefined {
        return this.#queue?.task;
    }
    #queue?: {
        task: Folder[];
        queueOption: QueueOptionManager;
        // moe的回调函数
        callback: (tasks: Array<(GameTaskMeta | MoeTaskMeta)[]>) => void,
        css: HTMLStyleElement;
        panelSelector: SelectComponent;
        optionSelector: SelectComponent;
        typeSelector: SelectComponent;
        numInput: NumInputComponent;
        // 日志按钮点击事件
        logclick?: () => void;
        containerDrake?: dragula.Drake;
        taskDrake?: dragula.Drake;
    }
    #meta = (() => {
        type ContainerType = {
            get(id: number | string): JQuery<Element>;
            id(id: number): ((strs: TemplateStringsArray, ...values: (string | null | number)[]) => string);
        }
        const meta = {
            containerId:  Option.ID_PREFIX + "rightTabQueue",
            btnId: Option.ID_PREFIX + "queueLink",
            queueAdderId: Option.ID_PREFIX + `${this.flag}-queue-adder`,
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
            typeOption: [
                {name: "合成x次", value: "time"},
                {name: "合成到x", value: "until"},
            ]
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
.${meta.taskClass}>p>span {
    cursor: pointer;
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
    #activate(tasks: Array<(GameTaskMeta | MoeTaskMeta)[]>, callback: (task: Array<(GameTaskMeta | MoeTaskMeta)[]>) => void) {
        // 构建任务队列
        this.#buildQueue(callback);
        // 加载数据
        this.#loadData(tasks);
    }
    #deactivate() {
        // 取消事件注册
        const event = Moe.getInstance().event;
        event.off.queueAdd(this.flag);
        event.off.import(this.flag);
        if(this.#queue) {
            const game = Moe.getInstance().game;
            if(game.time.queue) {
                // 将任务队列中的内容，还原到游戏的任务队列中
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

                if(game.time.queue.queueItems.length > 0) {
                    // 保存游戏数据，避免在自动保存前关闭/刷新页面，导致数据丢失。
                    game.save();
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
            this.queueOption = undefined;
        }
    }
    /**
     * 构建队列
     * 注册事件+队列html
     * @param isload 是否是加载存档时调用
     * @returns 
     */
    #buildQueue(callback: (tasks: Array<(GameTaskMeta | MoeTaskMeta)[]>) => void) {
        // 如果已经激活，则直接返回
        if(this.#queue) return;
        
        // 加载css
        const css = GM_addStyle(GM_getResourceText("dragula_css") + this.#meta.css);
        const queueOption = new QueueOptionManager();
        this.queueOption = queueOption;
        const panelOption: Array<{value: string, name: string}> = [];
        for (const panel of queueOption.panels) {
            panelOption.push({
                value: panel,
                name: panel,
            })
        }
        const optOption: Array<{value: string, name: string}> = [];
        for (const opt of queueOption.panel(panelOption[0].value)) {
            optOption.push({
                name: opt.label,
                value: opt.flag
            })
        }
        this.#queue = {
            task: [],
            queueOption,
            callback,
            css,
            panelSelector: new SelectComponent(this.flag, panelOption),
            optionSelector: new SelectComponent(this.flag, optOption),
            typeSelector: new SelectComponent(this.flag, this.#meta.typeOption),
            numInput: new NumInputComponent(this.flag, {min: 1, step: 1, prelabel: "x = "}),
        }
        const mgame = Moe.getInstance();
        const event = mgame.event;
        const game = mgame.game;
        event.on.queueAdd.before(this.flag, () => {
            // 游戏原生的任务队列添加事件
            // 添加任务队列事件 前 - 保存任务队列(此时这里的任务队列需要的，游戏原生的任务队列，仍然通过游戏机制执行，即放回到游戏的任务队列中)
            const g = Moe.getInstance().game;
            const tasks = [...g.time.queue!.queueItems];
            g.time.queue!.queueItems.length = 0;
            // 
            const e = Moe.getInstance().event;
            e.on.queueAdd.afterOnce(this.flag, () => {
                const gtasks: Array<GameTaskMeta> = this.#getTaskFromGame();
                this.#addTask(...gtasks);
                this.#queue!.callback(JSON.parse(JSON.stringify(this.#queue!.task)));
                g.time.queue!.queueItems.push(...tasks);
            });
        });
        // 注册存档导入事件，存档导入时会重置game.time.queue.queueItems，需要重新代理
        event.on.import(this.flag, () => {
            this.#loadData();
        });
        
        /**
         * 构建html
         */
        // 监听任务队列渲染
        if(game.time.queue) {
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

        const container = $(`#${this.#meta.containerId}`);
        const queueAdder = `
        <div id="${this.#meta.queueAdderId}">
            ${this.#queue!.panelSelector.html({activate: true, select: panelOption[0].value})}
            ${this.#queue!.optionSelector.html({activate: true, select: optOption[0].value})}
            <br/>
            ${this.#queue!.typeSelector.html({activate: true, select: this.#meta.typeOption[0].value})}
            ${this.#queue!.numInput.html(1)}
            <button>添加</button>
        </div>
        `;
        container.append(queueAdder);
        this.#refreshSelect();
        this.#queue!.panelSelector.bind(({ select }: {activate: boolean, select?: string}) => {
            // panel的选择事件
            const options = this.#queue!.queueOption.panel(select!);
            const opts: Array<{value: string, name: string}> = [];
            for (const opt of options) {
                opts.push({
                    name: opt.label,
                    value: opt.flag
                })
            }
            this.#queue!.optionSelector.update(opts);
            this.#refreshSelect();
        });
        this.#queue!.optionSelector.bind(({ select }: {activate: boolean, select?: string}) => {
            this.#refreshSelect(select);
        });
        $(`#${this.#meta.queueAdderId} > button`).on("click", () => {
            // moe的任务添加事件
            const option = this.#queue!.queueOption.flag(this.#queue!.optionSelector.val);
            if(!option) {
                moe.error(`【${this.name}】插件异常！选择的OptionFlag在Option中不存在`);
                return;
            }
            const once = "once" in option ? option.once : false;
            const repeat = "repeat" in option && "until" in option;
            if(once && repeat) {
                moe.error(`【${this.name}】插件异常！${option.flag}既可以once，又可以repeat`);
                return;
            }
            this.#addTask({
                type: "MoeTask",
                id: this.#id.next().value,
                meta: {
                    flag: option.flag,
                    type: repeat ? this.#queue!.typeSelector.val as "time" | "until" : "once",
                    value: repeat ? this.#queue!.numInput.val : 1,
                },
            });
            this.#queue!.callback(JSON.parse(JSON.stringify(this.#queue!.task)));
        });


        /**
         * 绑定drake
         */
        const cdrake = dragula([container[0]], {
            // 没有用到的入参，以_开头(eslint)
            moves: (_el?: Element, _container?: Element, handle?: Element): boolean => {
                // 选中handle元素时，才能拖动
                return handle ? $(handle).hasClass(this.#meta.folderClass) : false;
                // return handle?.classList.contains(moveClass) ?? false;
            }
        });
        /**
         * 监听移动事件
         * @param el
         * @param target 目标容器
         * @param source 源容器
         * @param sibling el(移动后)的后一个元素
         */
        cdrake.on('drop', (el, _target, _source, sibling) => {
            const id = Number.parseInt(el.getAttribute(this.#meta.folderProp)!);
            // 将this.#queue.task! 中的id移动到sid前
            const index = this.#queue!.task.findIndex(folder => folder.id === id);
            const folder = this.#queue!.task[index];
            this.#queue!.task.splice(index, 1);
            if(sibling) {
                const sid = Number.parseInt(sibling.getAttribute(this.#meta.folderProp)!);
                const sindex = this.#queue!.task.findIndex(folder => folder.id === sid);
                this.#queue!.task.splice(sindex, 0, folder);
            } else {
                // 把folder添加到this.#queue!.task的最后一个
                this.#queue!.task.push(folder);
            }
            this.#refresh();
            this.#queue!.callback(JSON.parse(JSON.stringify(this.#queue!.task)));
        });
        this.#queue!.containerDrake = cdrake;
        const tdrake = dragula($(`.${this.#meta.dataContainerClass}`).toArray() as Element[], {
            moves: (_el?: Element, _container?: Element, handle?: Element): boolean => {
                return handle ? $(handle).hasClass(this.#meta.taskClass) : false;
            }
        });
        tdrake.on('drop', (el, target, source, sibling) => {
            const taskId = Number.parseInt(el.getAttribute(this.#meta.taskProp)!);
            const tid = Number.parseInt($(target).parent().attr(this.#meta.folderProp)!);
            const sid = Number.parseInt($(source).parent().attr(this.#meta.folderProp)!);
            if(tid === sid) {
                // 在同一个 folder中移动
                const folder = this.#queue!.task.find(folder => folder.id === tid);
                const index = folder!.findIndex(task => task.id === taskId);
                const task = folder![index];
                folder!.splice(index, 1);
                if(sibling) {
                    const silbId = Number.parseInt(sibling.getAttribute(this.#meta.taskProp)!);
                    const sindex = folder!.findIndex(task => task.id === silbId);
                    folder!.splice(sindex, 0, task);
                } else {
                    folder!.push(task);
                }
            } else {
                // 在不同的 folder中移动
                const sfolder = this.#queue!.task.find(folder => folder.id === sid);
                log.debug("taskId: ", taskId);
                log.debug("source: ", $(source).parent());
                log.debug("sid: ", sid);
                log.debug("tid: ", tid);
                const sindex = sfolder!.findIndex(task => task.id === taskId)!;
                const task = sfolder![sindex];
                sfolder!.splice(sindex, 1);
                const folder = this.#queue!.task.find(folder => folder.id === tid);
                if(sibling) {
                    const silbId = Number.parseInt(sibling.getAttribute(this.#meta.taskProp)!);
                    const sindex = folder!.findIndex(task => task.id === silbId);
                    folder!.splice(sindex, 0, task);
                } else {
                    folder!.push(task);
                }
            }
            this.#refresh();
            this.#queue!.callback(JSON.parse(JSON.stringify(this.#queue!.task)));
        });
        this.#queue!.taskDrake = tdrake;
    }
    #task2Html(...tasks: (GameTaskMeta | MoeTaskMeta)[]): string[] {
        const htmls: string[] = [];
        for (const task of tasks) {
            const type = task.type;
            let label = "";
            if(type === "GameTask") {
                label = task.meta.label;
            } else {
                const option = this.#queue!.queueOption.flag(task.meta.flag);
                const mid = task.meta.type === "time" ? "" : "到";
                const suffix = task.meta.type === "time" ? "次" : "";
                label = `合成${option!.label}${mid}${task.meta.value}${suffix}`;
            }
            const html = `<div class="${this.#meta.taskClass}" ${this.#meta.taskProp}="${task.id}"><p>${label} <span>[x]</span></p></div>`
            htmls.push(html);
        }
        return htmls;
    }
    /**
     * 获取游戏的任务队列并将其清空
     */
    #getTaskFromGame(save: boolean = false): GameTaskMeta[] {
        const tasks: GameTaskMeta[] = [];
        const game = Moe.getInstance().game;
        if(game.time.queue) {
            log.debug(`游戏原任务队列:`, game.time.queue.queueItems);
            // 当前版本存在任务队列
            for (const gtask of game.time.queue.queueItems) {
                for(let i = 0; i < gtask.value; i++) {
                    tasks.push({
                        type: "GameTask",
                        id: this.#id.next().value,
                        meta: {
                            name: gtask.name,
                            label: gtask.label,
                            type: gtask.type,
                            value: 1,
                        },
                    })
                }
            }
            // 清空队列
            if(game.time.queue.queueItems.length > 0) {
                game.time.queue.queueItems.length = 0;
                // 保存游戏数据，如果不保存，在游戏自动保存之前关闭/刷新页面，会导致任务队列的数据重复。
                if(save) game.save();
            }
        }
        return tasks;
    }
    /**
     * 加载任务队列数据
     * @param tasks 缓存中的任务数据
     */
    #loadData(tasks: Array<(GameTaskMeta | MoeTaskMeta)[]> = []){
        // 清空原来的任务队列
        this.#queue!.task.length = 0;
        // 清空$(`#${this.#meta.containerId}`)中的所有folder
        $(`#${this.#meta.containerId} > .${this.#meta.folderClass}`).remove();
        // 加载数据
        // 加载游戏的task，game.time.queue和入参taskks二者只会存在一个。
        const gtasks = this.#getTaskFromGame(true);
        for(const gtask of gtasks) {
            this.#queue!.task.push(new Folder(this.#id.next().value, gtask));
        }
        // 加载缓存中的task
        for (const folder of tasks) {
            const f = new Folder(this.#id.next().value);
            for (const task of folder) {
                // 更新tasks中的id
                task.id = this.#id.next().value;
                f.push(task);
            }
            this.#queue!.task.push(f);
        }
        
        log.debug(`加载任务队列: `, this.#queue!.task);
        // 生成html
        const container = $(`#${this.#meta.containerId}`);
        for (const folder of this.#queue!.task) {
            const taskHtml = this.#task2Html(...folder).join("");
            container.append(this.#meta.container.id(folder.id)`${taskHtml}`);
        }

        // 刷新
        this.#refresh();
    }
    /**
     * 根据选项刷新type
     */
    #refreshSelect(flag?: string) {
        if(!flag) flag = this.#queue!.optionSelector.val;
        const option = this.#queue!.queueOption.flag(flag);
        if(!option) {
            moe.error(`选项${flag}不存在`);
            return;
        }
        // const opts = []
        let repeat = false;
        if("repeat" in option) {
            // opts.push({name: "合成x次", value: "time"});
            repeat = true;
        }
        if("until" in option) {
            // opts.push({name: "合成到x", value: "until"});
            repeat = true;
        }
        if(!repeat) {
            this.#queue!.typeSelector.dom.hide();
            this.#queue!.numInput.dom.hide();
        } else {
            this.#queue!.typeSelector.val = 0;
            this.#queue!.numInput.val = 1;
            this.#queue!.typeSelector.dom.show();
            this.#queue!.numInput.dom.show();
        }
    }
    /**
     * 刷新任务，
     * 1. 删除为空的folder(最后一个除外)
     * 2. 添加容器后，刷新容器
     * 3. 刷新任务的drake(负责任务的拖动排序)
     */
    #refresh() {
        // 删除为空的folder(最后一个除外)
        for(let i = this.#queue!.task.length - 2; i >= 0; i--) {
            const folder = this.#queue!.task[i];
            if(folder.length === 0) {
                this.#queue!.task.splice(i, 1);
                const fid = folder.id;
                $(`.${this.#meta.folderClass}[${this.#meta.folderProp}="${fid}"]`).remove();
            }
        }
        // 最后一个folder必为空，如果非空，则在最后面添加一个空的folder
        const folder = this.#queue!.task[this.#queue!.task.length - 1];
        if(folder.length > 0) {
            const id = this.#id.next().value;
            this.#queue!.task.push(new Folder(id));
            $(`#${this.#meta.containerId}`).append(this.#meta.container.id(id)``);
        }

        // 删除所有folder的点击事件并重新绑定
        $(`.${this.#meta.folderClass}`)
            .off("click")
            .on("click", (e) => {
                const t = $(e.target);
                if(t.hasClass(this.#meta.folderClass)) {
                    t.toggleClass(this.#meta.folderActiveClass);
                } else {
                    $(`.${this.#meta.folderClass}`).removeClass(this.#meta.folderActiveClass);
                    t.addClass(this.#meta.folderActiveClass);
                }
        });
        // 删除所有[x]的点击事件并重新绑定
        $(`.${this.#meta.taskClass}>p>span`)
        .off("click")
        .on("click", (e) => {
            // 删除当前的任务
            const t = $(e.target);
            log.debug("current task: ", t.parent().parent());
            const id = Number.parseInt(t.parent().parent().attr(this.#meta.taskProp)!);
            log.debug("current task id: ", id);
            this.#removeTask(id);
            this.#queue!.callback(JSON.parse(JSON.stringify(this.#queue!.task)));
        });
        // 清空drake的containers
        this.#queue!.taskDrake!.containers.length = 0;
        this.#queue!.taskDrake!.containers.push(...$(`.${this.#meta.dataContainerClass}`).toArray() as Element[]);
    }
    #addTask(...tasks: Array<MoeTaskMeta | GameTaskMeta>) {
        if(tasks.length === 0) return;
        const [task, ...ts] = tasks;
        // 查找active的folder，获取它的prop
        const activeId = $(`.${this.#meta.folderClass}.${this.#meta.folderActiveClass}`).attr(this.#meta.folderProp);
        let folder: Folder | undefined;
        if(activeId) {
            folder = this.#queue!.task.find(folder => folder.id === Number(activeId));
        } else {
            folder = this.#queue!.task[this.#queue!.task.length - 1];
        }
        if(!folder) {
            moe.error(`【${this.name}】插件异常！选择的FolderId在Folder中不存在`);
            return;
        }
        folder.push(task);
        const id = folder.id;
        const taskhtml = this.#task2Html(task).join("")
        log.debug(`添加任务: `, taskhtml);
        $(`.${this.#meta.folderClass}[${this.#meta.folderProp}="${id}"] > div`).append(taskhtml);

        // 递归添加任务
        if(ts.length > 0) {
            this.#addTask(...ts);
        } else {
            this.#refresh();
        }
    }
    #removeTask(id: number) {
        $(`.${this.#meta.taskClass}[${this.#meta.taskProp}="${id}"]`).remove();
        for(const folder of this.#queue!.task) {
            for(let i = 0; i < folder.length; i++) {
                const task = folder[i];
                if(task.id === id) {
                    folder.splice(i, 1);
                    log.debug("removeTask，准备刷新: ", JSON.stringify(this.#queue!.task));
                    this.#refresh();
                    return;
                }
            }
        }
    }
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

    period = timeobj.sec(1);

    script = () => {
        const tasks = [...this.#queue!.task[0]];
        const gqueue = Moe.getInstance().game.time.queue;
        for (const task of tasks) {
            if(task.type === "MoeTask") {
                const meta = task.meta;
                const opt: QueueFunction = this.#queue!.queueOption.flag(meta.flag)!;
                if(meta.type === "once") {
                    if("onceable" in opt) {
                        if(opt.onceable && opt.once()) {
                            this.#removeTask(task.id);
                        }
                    } else {
                        // task异常，直接移除
                        moe.error("任务队列中选项错误，详细信息见控制台");
                        log.error("任务队列中选项错误: ", task);
                        this.#removeTask(task.id);
                    }
                } else if(meta.type === "time") {
                    if("repeat" in opt) {
                        const time = opt.repeat(meta.value);
                        if(meta.value - time > 0) {
                            meta.value -= time;
                        } else {
                            this.#removeTask(task.id);
                        }
                    } else {
                        // task异常，直接移除
                        moe.error("任务队列中选项错误，详细信息见控制台");
                        log.error("任务队列中选项错误: ", task);
                        this.#removeTask(task.id);
                    }
                } else if(meta.type === "until") {
                    if("until" in opt) {
                        if(opt.until(meta.value)) {
                            this.#removeTask(task.id);
                        }
                    } else {
                        // task异常，直接移除
                        moe.error("任务队列中选项错误，详细信息见控制台");
                        log.error("任务队列中选项错误: ", task);
                        this.#removeTask(task.id);
                    }
                }
            } else if(task.type === "GameTask") {
                // 将任务放进游戏原生的任务队列中(此时原生任务队列一定是空的)
                const olength = gqueue!.queueItems.length;
                gqueue!.queueItems.push(task.meta);
                gqueue!.update();
                // 检查任务是否执行，执行则移除任务，否则将其从游戏任务队列中移除
                if(gqueue!.queueItems.length > olength) {
                    gqueue!.queueItems.pop();
                } else {
                    this.#removeTask(task.id);
                }
            } else {
                moe.error("任务队列中的任务类型错误，详细信息见控制台");
                log.error("任务队列中的任务类型错误: ", task);
            }
        }
        return true;
    }

}

const option = new 任务队列();
export { option as 任务队列 };
export type { QueueFunction, QueueOnce, QueueRepeatable};