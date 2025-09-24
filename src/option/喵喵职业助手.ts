/**
 * @author XiaoLOrange
 * @time 2025.08.06
 * @title
 */
import { getLogger } from "../util/logger";
const moe = getLogger("option/喵喵职业助手", "moe");
const log = getLogger("option/喵喵职业助手", "console");
import { Cat, JobName, TabId } from "../kittensgame";
import { Moe } from "../moe";
import { Option } from "../view";
import { RadioComponent } from "./component/Radio";
import { TextInputComponent } from "./component/TextIput";
import { compress, decompress } from "../util/lz";

type CatJob = {
	id: string; // 小猫的唯一标识: name+surname+age+trait.name+color+variety
	job: JobName; // 小猫的职业
}
/**
 * 小猫的职业数据
 */
type JobData = {
	name: string; // 存档名称
	/**
	 * 存档类型：按职业数量保存 按小猫职业保存
	 */
	type: "savebynumber" | "savebyname";
	/**
	 * 小猫数量
	 */
	length: number;
	/**
	 * data由Array<CatJob>压缩而来
	 */
	data: string;
}

class 喵喵职业助手 implements Option {
	panel: string = "杂项";
	name: string = "喵喵职业管理助手";
	condition = {
		tab: ["Village"] as TabId[],
	};
	description = {
		get activate(): string {
			const game = Moe.getInstance().game;
			const villageName = game.villageTab.tabName;
			return `请到【${villageName}】中查看`;
		},
		deactivate: "已保存的职业分配数据不会删除"
	};
	flag: string = "喵喵职业助手";
	crossSaver?: boolean;
	#config: { activate: boolean, save: JobData[] } = { activate: false, save: [] };
	#classLeft: string = `${Option.CLASS_PREFIX}${this.flag}-job-panel-left`;
	#classRight: string = `${Option.CLASS_PREFIX}${this.flag}-right`;
	// 因为游戏的contentDiv左右两侧有10px的padding，所以需要减去20px
	// @ts-ignore
	#style: HTMLStyleElement = GM_addStyle(`
		.${this.#classLeft} {
			width: 60%;
			float: left;
		}
		.${this.#classRight} {
			width: calc(40% - 20px);
			float: left;
		}
	`);
	#cat2id(cat: Cat): string {
		return `name: ${cat.name} ${cat.surname}
age: ${cat.age}
trait: ${cat.trait.name}
color: ${cat.color}
variety: ${cat.variety}`;
	}
	#load(name: string) {
		// 根据name找到对应的配置
		const jobData = this.#config.save.find(job => job.name === name);
		if(!jobData) {
			moe.error("未找到职业配置: " + name);
			return;
		}
		const game = Moe.getInstance().game;
		const village = game.village;
		// 先清空所有职业配置
		village.clearJobs(false);
		const jobs: CatJob[] = JSON.parse(decompress(jobData.data));
		if(jobData.type === "savebynumber") {
			// 按人数分配, 统计各个职业的人数
			// @ts-ignore
			const jobCount: Record<JobName, number> = {};
			for(const job of jobs) {
				jobCount[job.job] = (jobCount[job.job] || 0) + 1;
			}
			log.debug("jobCount", jobCount);
			for(const job of Object.keys(jobCount) as JobName[]) {
				village.assignJob(village.getJob(job), jobCount[job]);
			}
		} else if(jobData.type === "savebyname") {
			// 按职业分配
			const kittens = village.sim.kittens;
			for(const kitten of kittens) {
				const id = this.#cat2id(kitten);
				const data = jobs.find(data => data.id === id);
				if(data) {
					kitten.job = data.job;
					village.getJob(data.job).value++;
				}
			}
		}
		moe.debug("加载职业配置成功: " + name);
	};
	#delete(name: string, callback: (data: { activate: boolean, save: JobData[] }, justUpdate?: boolean) => void) {
		moe.debug("删除职业配置: " + name)
		this.#config.save = this.#config.save.filter(job => job.name !== name);
		this.#addLoader(callback);
	}
	#addLoader(callback: (data: { activate: boolean, save: JobData[] }, justUpdate?: boolean) => void) {
		// 清除${Option.ID_PREFIX}${this.flag}-loader-btn中的所有数据
		// 将this.#config.save的数据以按钮的形式添加进去添加进去，
		// 点击事件绑定为this.#load(name)
		const loader = this.#loaderBtn!;
		loader.empty();
		for(const job of this.#config.save) {
			const span = $("<p style='margin-top: 5px; margin-bottom: 5px;'></p>");
			// 在按钮后面添加一个x用于删除配置，和换行
			const button = $(`<button>${job.name}(${job.type === "savebynumber" ? "按人数" : "按职业"})(${job.length})</button>`);
			button.on("click", () => this.#load(job.name));
			const x = $(`<a style="color: red; cursor: pointer; margin-left: 3px;">[x]</a>`);
			x.on("click", () => {
				this.#delete(job.name, callback);
				callback(JSON.parse(JSON.stringify(this.#config)), true);
			});
			span.append(button);
			span.append(x);
			loader.append(span);
		}
	}
	#saveJobs(callback: (data: { activate: boolean, save: JobData[] }, justUpdate?: boolean) => void, 
	type: "savebynumber" | "savebyname", name: string = "默认") {
		name = name ? name.trim() : "默认";
		const game = Moe.getInstance().game;
		const kittens = game.village.sim.kittens;
		const jobs: Array<{
			id: string; // 小猫的唯一标识: name+surname+age+trait.name+color+variety
			job: JobName; // 小猫的职业
		}> = []
		for(const kitten of kittens) {
			jobs.push({
				id: this.#cat2id(kitten),
				job: kitten.job
			})
		}
		const jobStr = compress(JSON.stringify(jobs));
		// 检查是否有同名配置，如果有，则直接覆盖，并将其位置放到[0]的位置，否则将其添加到[0]的位置
		const existingJob = this.#config.save.find(job => job.name === name);
		if(existingJob) {
			existingJob.data = jobStr;
			existingJob.type = type;
			existingJob.length = jobs.length;
			this.#config.save.splice(this.#config.save.indexOf(existingJob), 1);
			this.#config.save.unshift(existingJob);
			moe.debug(`覆盖职业配置: ${name}，小猫数量: ${jobs.length}`)
		} else {
			this.#config.save.unshift({
				name,
				type: type,
				data: jobStr,
				length: jobs.length
			});
			moe.debug(`添加职业配置: ${name}，小猫数量: ${jobs.length}`)
		}
		this.#addLoader(callback);
	};
	// TODO 该功能开启的时候，会导致https://lolitalibrary.com/maomao/#页中第一个按钮变形
	#loaderBtn?: JQuery<HTMLDivElement>;
	#addHtml(callback: () => void) {
		const game = Moe.getInstance().game;
		const panel = game.villageTab.jobsPanel;
		if(!panel) {
			moe.error("村庄职业面板未加载");
			return;
		}
		// 美化input，增加圆角、边框、内边距、hover效果等
		const text = new TextInputComponent({
			prelabel: `保存为: `,
			placeholder: "默认"
		});
		$(text.dom.input!).css("width", "120px");
		// 在html的text.html()下添加一个label: 保存当前职业配置，然后添加两个按钮: 按职业人数保存，按小猫职业保存
		const content = $(panel.contentDiv).addClass(this.#classLeft);
		/**
		 * <div class="${this.#classRight}" style="padding-top: 30px;">
		 * 		<div>
		 * 			<input/>><br/>
		 * 			<span style="margin-top: 8px;">
		 * 				<label>保存当前职业配置: </label><br/>
		 * 				<button>按职业人数</button>
		 * 				<button>按小猫职业</button>
		 * 			</span>
		 * 		</div>
		 * 		<div id="${Option.ID_PREFIX}${this.flag}-loader-btn" style="margin-top: 15px;"></div>
		 * </div>
		 */
		const html = $(`<div class="${this.#classRight}" style="padding-top: 30px;"></div>`);
		const numberBtn = $(`<button>按职业人数</button>`);
		const nameBtn = $(`<button>按小猫职业</button>`);
		const span = $(`<span style="margin-top: 8px;"><label>保存当前职业配置: </label><br/></span>`).append(numberBtn, nameBtn);
		const div = $(`<div></div>`).append(text.$dom, "<br/>", span);
		this.#loaderBtn = $(`<div style="margin-top: 15px;"></div>`);
		html.append(div, this.#loaderBtn!);
		//
		content.after(html);
		// 在${this.#classRight}后面添加一个clear:both的div
		content.next().after(`<div style="clear:both;"></div>`);
		// 新版游戏中不知道为什么有一个loadout元素
		log.debug("loadout", $(".loadout").css("float", ""));
		// 绑定按钮点击事件
		numberBtn.on("click", () => {
			this.#saveJobs(callback, "savebynumber", text.val);
			callback();
		});
		nameBtn.on("click", () => {
			this.#saveJobs(callback, "savebyname", text.val);
			callback();
		});
		this.#addLoader(callback);
	}
	#activate(callback: () => void) {
		// 判断villegeTab是否已经加载
		const moegame = Moe.getInstance();
		const village = moegame.game.villageTab;
		if(village.jobsPanel) {
			// 面板已渲染
			this.#addHtml(callback);
		}
		// 不论面板是否渲染，都需要绑定render事件，因为每次切换tab时都会重新渲染
		moegame.event.on.render("Village", this.flag, () => {
			this.#addHtml(callback);
		});
	}

	dom(config: {activate: boolean, save: JobData[]} | undefined, callback: (config?: {activate: boolean, save: JobData[]}, option?: { justUpdate?: boolean; }) => void): JQuery<HTMLElement> {
		if(config) this.#config = config;
		const actcallback = () => {
			callback(JSON.parse(JSON.stringify(this.#config)), {justUpdate: true});
		};
		if(config?.activate) this.#activate(actcallback);
		return new RadioComponent({label: this.name}).create(config?.activate, (acti: boolean) => {
			this.#config.activate = acti;
			if(acti) {
				this.#activate(actcallback);
			} else {
				const moegame = Moe.getInstance();
				const panel = moegame.game.villageTab.jobsPanel;
				if(panel) {
					// 删除class left
					const content = $(panel.contentDiv).removeClass(this.#classLeft);
					const right = content.next();
					const clear = right.next();
					right.remove();
					clear.remove();
					// 删除loadout元素
					$(".loadout").css("float", "right");
				}
				moegame.event.off.render("Village", this.flag);
			}
			callback(JSON.parse(JSON.stringify(this.#config)));
		});
	}

}

const option = new 喵喵职业助手();
export default option;