/**
 * @author XiaoLOrange
 * @time 2025.08.08
 * @title
 */
import { getLogger } from "../util/logger";
const moe = getLogger("option/备份助手", "moe");
import { TechName, TabId } from "../kittensgame";
import { Moe } from "../moe";
import { Option } from "../view";
import { RadioComponent } from "./component/Radio";

class 备份助手 implements Option {
	panel: string = "杂项";
	name: string = "快捷备份";
	condition?: { science?: TechName[]; tab?: TabId[]; } | undefined;
	description = { 
		activate: "在上方添加【保存备份】【导入备份】按钮",
		deactivate: "已恢复游戏页面",
	};
	flag: string = "备份";
	crossSaver = true;

    #config: { activate: boolean; save: string } = { activate: false, save: "" };

    #activate(callback: (save: string, justUpdate?: boolean) => void) {
        // 在$("#topBar .links-block")最前面添加两个a标签
        $("#topBar .links-block").prepend(`
            <span id="${Option.ID_PREFIX}${this.flag}backup"><a href="#" title="与游戏保存按钮相互独立的备份功能">保存备份</a> |</span>
            <span id="${Option.ID_PREFIX}${this.flag}import"><a href="#" title="将备份导入游戏">导入备份</a> |</span>
        `);
        // 给a标签绑定事件
        $(`#${Option.ID_PREFIX}${this.flag}backup a`).on("click", () => {
            const moegame = Moe.getInstance();
			callback(moegame.event.save(), true);
            moe.debug("已成功备份游戏存档!");
        });
        $(`#${Option.ID_PREFIX}${this.flag}import a`).on("click", () => {
			if(!this.#config.save) {
				alert("请先备份游戏数据，才能使用进行导入功能");
				return;
			}
            const game = Moe.getInstance().game;
			game.saveImport(this.#config.save);
            moe.debug("已成功导入备份的游戏存档!");
        });
    }

    dom(config: { activate: boolean; save: string } | undefined, callback: (config?: { activate: boolean; save: string }, option?: {justUpdate?: boolean}) => void): JQuery<HTMLElement> {
        if(config) this.#config = config;
        const actcallback = (save: string) => {
            this.#config.save = save;
            callback(JSON.parse(JSON.stringify(this.#config)), {justUpdate: true});
        };
        if(config?.activate) this.#activate(actcallback);
        return new RadioComponent({label: this.name}).create(config?.activate, (activate: boolean) => {
            if(activate) {
                this.#config.activate = true;
                this.#activate(actcallback);
            } else {
                this.#config.activate = false;
                // 删除备份按钮
                $(`#${Option.ID_PREFIX}${this.flag}backup`).remove();
                $(`#${Option.ID_PREFIX}${this.flag}import`).remove();
            }
			callback(JSON.parse(JSON.stringify(this.#config)));
        });
    }
}

const option = new 备份助手();
export default option;