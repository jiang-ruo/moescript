/**
 * @author XiaoLOrange
 * @time 2025.01.07
 * @title
 */

/**
 * 该文件中的定义数据从游戏官方git中提取：https://github.com/nuclear-unicorn/kittensgame
 * 辅以网页中数据逆向。
 */

/**
 * 游戏源码js/science.js
 */
type TechName =
// 基础科技
| "calendar"
| "agriculture" 
| "archery"
| "mining"
| "metal"
| "animal"
| "brewery"  // 已废弃，不再使用

// 文明科技
| "civil"
| "math"
| "construction"
| "engineering"
| "currency"
| "writing"
| "philosophy"
| "machinery"
| "steel"
| "theology"

// 天文科技
| "astronomy"
| "navigation"
| "architecture"

// 物理科技
| "physics"
| "metaphysics"
| "chemistry"
| "acoustics"
| "drama"
| "archeology"
| "electricity"

// 生物科技
| "biology"
| "biochemistry"
| "genetics"

// 工业科技
| "industrialization"
| "mechanization"
| "metalurgy"
| "combustion"
| "ecology"
| "electronics"
| "robotics"
| "ai"

// 密码学科技
| "quantumCryptography"
| "blackchain"

// 核能科技
| "nuclearFission"
| "rocketry"
| "oilProcessing"
| "sattelites"
| "orbitalEngineering"
| "thorium"

// 地质科技
| "exogeology"
| "advExogeology"

// 纳米科技
| "nanotechnology"
| "superconductors"
| "antimatter"
| "terraformation"
| "hydroponics"
| "exogeophysics"

// 粒子物理科技
| "particlePhysics"
| "dimensionalPhysics"
| "artificialGravity"

// 时间科技
| "chronophysics"
| "tachyonTheory"

// 神秘科技
| "cryptotheology"
| "voidSpace"
| "paradoxalKnowledge";

// 科技分类
// export const TECH_CATEGORIES = {
// 	BASIC: ["calendar", "agriculture", "archery", "mining", "metal", "animal"] as const,
// 	CIVILIZATION: ["civil", "math", "construction", "engineering", "currency", "writing", "philosophy", "machinery", "steel", "theology"] as const,
// 	ASTRONOMY: ["astronomy", "navigation", "architecture"] as const,
// 	PHYSICS: ["physics", "metaphysics", "chemistry", "acoustics", "drama", "archeology", "electricity"] as const,
// 	BIOLOGY: ["biology", "biochemistry", "genetics"] as const,
// 	INDUSTRIAL: ["industrialization", "mechanization", "metalurgy", "combustion", "ecology", "electronics", "robotics", "ai"] as const,
// 	CRYPTOGRAPHY: ["quantumCryptography", "blackchain"] as const,
// 	NUCLEAR: ["nuclearFission", "rocketry", "oilProcessing", "sattelites", "orbitalEngineering", "thorium"] as const,
// 	GEOLOGY: ["exogeology", "advExogeology"] as const,
// 	NANOTECH: ["nanotechnology", "superconductors", "antimatter", "terraformation", "hydroponics", "exogeophysics"] as const,
// 	PARTICLE_PHYSICS: ["particlePhysics", "dimensionalPhysics", "artificialGravity"] as const,
// 	TEMPORAL: ["chronophysics", "tachyonTheory"] as const,
// 	MYSTICAL: ["cryptotheology", "voidSpace", "paradoxalKnowledge"] as const
//   } as const;

interface ScienceInfo {
	/**
	 * 英文名，唯一值
	 */
	name: TechName;
	/**
	 * 显示在面板上的科技名称
	 */
	label: string;
	/**
	 * 科技的详细描述
	 */
	description: string;
	/**
	 * 科技效果的描述
	 */
	effectDesc: string;
	/**
	 * 研究该科技所需的资源
	 * {name: 资源名, val: 数量}
	 */
	prices: Array<{name: string, val: number}>;
	/**
	 * 升级该科技后解锁的内容
	 * 包含的内容:
	 * 		tabs: 解锁的标签页
	 * 		tech: 解锁的科技
	 * 		buildings: 解锁的建筑
	 * 		jobs: 解锁的职业
	 * 		upgrades: 解锁的升级
	 * 		policies: 解锁的政策
	 * 		crafts: 解锁的制造品
	 * 		stages: 解锁的建筑阶段
	 * 		zebraUpgrades: 解锁的斑马升级
	 * 		challenges: 解锁的挑战
	 * 		voidSpace: 解锁的虚空空间内容
	 * 		chronoforge: 解锁的时间锻造内容
	 */
	unlocks: Array<{
		tabs?: string[];
		tech?: TechName[];
		buildings?: string[];
		jobs?: string[];
		upgrades?: string[];
		policies?: string[];
		crafts?: string[];
		stages?: Array<{bld: string; stage: number}>;
		zebraUpgrades?: string[];
		challenges?: string[];
		voidSpace?: string[];
		chronoforge?: string[];
	  }>;
	/**
	 * 科技是否已解锁
	 * 默认为false(calender默认为true)
	 */
	unlocked: boolean;
	/**
	 * 科技是否已研究
	 * 默认为false
	 */
	researched: boolean;
}

/**
 * 游戏源码js/resources.js
 */
type ResourceName = 
  // 基础资源
  | "catnip"
  | "wood"
  | "minerals"
  | "coal"
  | "iron"
  | "titanium"
  | "gold"
  | "oil"
  | "uranium"
  | "unobtainium"
  
  // 临时资源
  | "antimatter"
  | "manpower" // 喵力
  | "science"
  | "culture"
  | "faith"
  | "kittens"
  | "zebras"
  | "starchart"
  | "temporalFlux" // 时间通量
  | "gflops"
  | "hashrates"
  
  // 稀有资源
  | "furs"
  | "ivory"
  | "spice"
  | "unicorns"
  | "alicorn"
  | "necrocorn"
  | "tears"
  | "karma"
  
  // 特殊资源
  | "paragon"
  | "burnedParagon"
  | "timeCrystal"
  | "sorrow"
  
  // 异域资源
  | "relic"
  | "void"
  | "elderBox"
  | "wrappingPaper"
  | "blackcoin"
  | "bloodstone"
  | "tMythril"
  
  // 制作资源
  | "beam"
  | "slab"
  | "plate"
  | "steel"
  | "concrate"
  | "gear"
  | "alloy"
  | "eludium"
  | "scaffold"
  | "ship"
  | "tanker"
  | "kerosene"
  | "parchment"
  | "manuscript"
  | "compedium"
  | "blueprint"
  | "thorium"
  | "megalith";

interface ResourceInfo {
	/**
	 * 资源名称(英文)，资源的唯一值
	 */
	name: ResourceName;
	/**
	 * 显示在面板上的资源名称
	 */
	title: string;
	/**
	 * 资源类型
	 */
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
	// 是否可以通过工作坊制作
	craftable?: boolean;
	// 是否为临时资源
	transient?: boolean;
	// 特殊显示标记
	display?: boolean;
	// 字体颜色
	color?: string;
	description?: string;

	// 是否每tick计算产量
	calculatePerTick?: boolean;
	// 是否每天计算产量
	calculatePerDay?: boolean;
	// 是否同时按tick和天计算
	calculatePerTickAndDay?: boolean;
	// 是否每年计算产量
	calculateOnYear?: boolean;

	// AI是否可以销毁此资源
	aiCanDestroy?: boolean;
	// 是否不可退款
	isNotRefundable?: boolean;
	// 判断是否可退款
	isRefundable?: (game: Game) => any; // 或根据项目实际类型调整

	// 是否在游戏重置时保留
	persists?: boolean;
	// 资源标签
	tag?: "baseMetal" | "metallurgist" | "chemist";
}

type CraftName = 
 | wood   // 精炼猫薄荷
 | beam   // 木梁
 | slab   // 石板
 | plate    // 金属板
 | steel    // 钢
 | concrate   // 混凝土
 | gear   // 齿轮
 | alloy    // 合金
 | eludium    // E合金
 | scaffold   // 脚手架
 | ship   // 贸易船
 | tanker   // 油轮
 | kerosene   // 煤油
 | parchment    // 羊皮纸
 | manuscript   // 手稿
 | compedium    // 概要
 | blueprint    // 蓝图
 | thorium    // 钍
 | megalith   // 巨石
 | bloodstone   // 血石
 | tMythril;   // T秘银

 interface CraftRecipe {
  name: string;                    // 合成配方的唯一标识符
  label: string;                   // 显示名称（国际化后的文本）
  description: string;             // 描述文本（国际化后的文本）
  prices: Array<{name: string, val: number}>;           // 合成所需资源的价格列表
  ignoreBonuses?: boolean;         // 是否忽略加成效果（可选）
  progressHandicap: number;        // 进度障碍值，影响合成速度
  tier: number;                    // 合成等级/层级
  upgrades?: {                     // 合成后触发的升级效果（可选）
    buildings?: string[];          // 建筑升级列表
  };
 }

type TabId = 
| "Bonfire"      // 营火
| "Village"      // 小村庄
| "Science"      // 科学
| "Workshop"     // 工坊
| "Trade"        // 贸易
| "Religion"     // 宗教
| "Space"        // 太空
| "Time"         // 时间
| "Challenges"   // 挑战
| "Achievements" // 成就
| "Stats"        // 统计
| "Nummon"		// 概览

interface Tab {
	// [key: string]: any;
	/**
	 * html节点
	 */
	domNode?: HTMLElement;
	/**
	 * 是否可见
	 */
	visible: boolean;
	/**
	 * 唯一标识
	 */
	tabId: TabId;
	/**
	 * 显示在面板上的标签页名称
	 */
	tabName: string;

  render(tabContainer: HTMLElement): void;
}

interface Panel {
  /**
   * 面板名称
   */
  name: string;
  title: string;
  /**
   * panel的DOM元素
   */
  panelDiv: HTMLDivElement;
  /**
   * 内容的DOM元素
   */
  contentDiv: HTMLDivElement;
}

type EffectName = 
  // 资源相关
  | "catnipJobRatio"
  | "catnipDemandWorkerRatioGlobal"
  | "woodJobRatio"
  | "manpowerJobRatio"
  | "coalRatioGlobal"
  | "coalRatioGlobalReduction"
  | "oilReductionRatio"
  
  // 小猫相关
  | "maxKittens"
  | "maxKittensRatio"
  | "simScalingRatio"
  
  // 时间相关
  | "antimatterProduction"
  | "temporalFluxProduction"
  | "temporalFluxProductionChronosphere"
  
  // 杂项
  | "observatoryRatio"
  | "magnetoBoostRatio"
  | "skillXP"
  | "refineRatio"
  | "craftRatio"
  | "happiness"
  | "unhappinessRatio"
  | "tradeRatio"
  | "standingRatio"
  | "resStasisRatio"
  | "beaconRelicsPerDay"
  | "relicPerDay"
  | "routeSpeed"
  | "festivalRatio"
  | "festivalArrivalRatio"
  
  // 能源相关
  | "energyProduction"
  | "energyConsumption"
  | "energyProductionRatio"
  | "energyConsumptionRatio"
  | "energyConsumptionIncrease"
  
  // 生产相关
  | "productionRatio"
  | "magnetoRatio"
  | "spaceRatio"
  | "prodTransferBonus"
  
  // 星事件
  | "starEventChance"
  | "starAutoSuccessChance"
  
  // 工坊相关
  | "lumberMillRatio"
  | "barnRatio"
  | "warehouseRatio"
  | "acceleratorRatio"
  | "harborRatio"
  | "harborCoalRatio"
  | "catnipMaxRatio"
  | "hunterRatio"	// 派出猎人的增益
  | "solarFarmRatio"
  | "shipLimit"
  | "hutPriceRatio"
  | "coalSuperRatio"
  | "smelterRatio"
  | "calcinerRatio"
  | "calcinerSteelRatio"
  | "calcinerSteelCraftRatio"
  | "calcinerSteelReactorBonus"
  | "libraryRatio"
  | "hydroPlantRatio"
  | "spaceScienceRatio"
  | "oilWellRatio"
  | "unicornsGlobalRatio"
  | "biofuelRatio"
  | "cadBlueprintCraftRatio"
  | "skillMultiplier"
  | "masterSkillMultiplier"
  | "uraniumRatio"
  | "reactorEnergyRatio"
  | "reactorThoriumPerTick"
  | "starchartGlobalRatio"
  | "satnavRatio"
  | "broadcastTowerRatio"
  | "cultureMaxRatio"
  | "lunarOutpostRatio"
  | "crackerRatio"
  | "factoryRefineRatio"
  | "timeRatio"
  | "temporalParadoxVoid"
  | "temporalParadoxDay"
  | "temporalParadoxDayBonus"
  | "unicornsRatioReligion"
  | "riftChance"
  | "ivoryMeteorChance"
  | "ivoryMeteorRatio"
  | "goldMaxRatio"
  | "alicornChance"
  | "tcRefineRatio"
  | "corruptionRatio"
  | "cultureMaxRatioBonus"
  | "faithRatioReligion"
  | "solarRevolutionLimit"
  | "solarRevolutionRatio"
  | "faithSolarRevolutionBoost"
  | "relicRefineRatio"
  | "blsLimit"
  | "globalResourceRatio"
  | "timeImpedance"
  | "shatterTCGain"
  | "rrRatio"
  | "priceRatio"
  | "kittenGrowthRatio"
  | "t1CraftRatio"
  | "t2CraftRatio"
  | "t3CraftRatio"
  | "t4CraftRatio"
  | "t5CraftRatio"
  | "queueCap"
  
  // 太空港相关
  | "moonBaseStorageBonus"
  | "planetCrackerStorageBonus"
  | "cryostationStorageBonus"
  
  // 循环效果
  | "spaceElevator-prodTransferBonus"
  | "sattelite-starchartPerTickBaseSpace"
  | "sattelite-observatoryRatio"
  | "spaceStation-scienceRatio"
  | "moonOutpost-unobtainiumPerTickSpace"
  | "planetCracker-uraniumPerTickSpace"
  | "hydrofracturer-oilPerTickAutoprodSpace"
  | "researchVessel-starchartPerTickBaseSpace"
  | "sunlifter-energyProduction"
  | "cryostation-woodMax"
  | "cryostation-mineralsMax"
  | "cryostation-ironMax"
  | "cryostation-coalMax"
  | "cryostation-uraniumMax"
  | "cryostation-titaniumMax"
  | "cryostation-oilMax"
  | "cryostation-unobtainiumMax"
  | "spaceBeacon-starchartPerTickBaseSpace"
  | "hydroponics-catnipRatio"
  | "hrHarvester-energyProduction"
  | "entangler-gflopsConsumption"
  | "hrProgress"
  
  // AI相关
  | "aiLevel"
  | "gflopsConsumption"
  | "hashrate"
  | "nextHashLevelAt"
  | "hashRateLevel"
  | "corruptionBoostRatio"
  | "corruptionBoostRatioChallenge"
  | "bskSattelitePenalty"
  | "blsCorruptionRatio"
  | "baseMetalMaxRatio"
  | "scienceMaxCompendia"
  | "uplinkDCRatio"
  | "uplinkLabRatio"
  | "dataCenterAIRatio"
  | "compendiaTTBoostRatio"
  | "blackLibraryBonus"
  | "solarFarmSeasonRatio"
  | "tectonicBonus"
  | "umbraBoostRatio"
  | "eludiumAutomationBonus"
  
  // 热量相关
  | "heatMax"
  | "heatPerTick"
  | "heatMaxExpansion"
  
  // 虚空相关
  | "voidResonance"
  | "terraformingMaxKittensRatio"
  
  // 政策效果 - 时代1
  | "happinessKittenProductionRatio"
  | "cultureFromManuscripts"
  | "manuscriptParchmentCost"
  | "manuscriptCultureCost"
  
  // 政策效果 - 时代2
  | "rankLeaderBonusConversion"
  | "boostFromLeader"
  
  // 政策效果 - 时代3
  | "goldCostReduction"
  | "factoryCostReduction"
  | "logHouseCostReduction"
  | "communismProductionBonus"
  
  // 政策效果 - 时代4
  | "technocracyScienceCap"
  
  // 政策效果 - 时代5
  | "aiCoreProductivness"
  | "aiCoreUpgradeBonus"
  | "blsProductionBonus"
  | "leviathansEnergyModifier"
  | "holyGenocideBonus"
  
  // 外交政策效果
  | "tradeCatpowerDiscount"
  | "tradeGoldDiscount"
  | "zebraRelationModifier"
  | "nonZebraRelationModifier"
  | "sharedKnowledgeBonus"
  | "culturalExchangeBonus"
  | "embassyCostReduction"
  | "onAHillCultureCap"
  | "satelliteSynergyBonus"
  | "globalRelationsBonus"
  
  // 哲学政策效果
  | "luxuryDemandRatio"
  | "breweryConsumptionRatio"
  | "luxuryHappinessBonus"
  | "rationalityBonus"
  | "mysticismBonus"
  | "festivalLuxuryConsumptionRatio"
  | "consumableLuxuryHappiness"
  | "hapinnessConsumptionRatio"
  | "mintRatio"
  
  // 环境政策效果
  | "environmentMineralBonus"
  | "environmentWoodBonus"
  | "environmentHappinessBonus"
  | "environmentUnhappiness"
  | "environmentFactoryCraftBonus"
  | "coalPolicyRatio"
  | "ironPolicyRatio"
  | "titaniumPolicyRatio"
  | "faithPolicyRatio"
  | "unobtainiumPolicyRatio"
  | "sciencePolicyRatio"
  | "culturePolicyRatio"
  | "mineralsPolicyRatio"
  | "woodPolicyRatio"
  | "goldPolicyRatio"
  
  // 挑战效果
  | "springCatnipRatio"
  | "summerSolarFarmRatio"
  | "shatterCostReduction"
  | "temporalPressCap"
  | "heatEfficiency"
  | "shatterCostIncreaseChallenge"
  | "coldChance"
  | "coldHarshness"
  | "kittenLaziness"
  | "shatterVoidCost"
  | "challengeHappiness"
  | "tradeKnowledge"
  | "tradeKnowledgeRatio"
  | "steamworksFakeBought"
  | "embassyFakeBought"
  | "policyFakeBought"
  | "weaponEfficency"
  | "cryochamberSupport"
  | "arrivalSlowdown"
  | "mausoleumBonus"
  
  // 契约效果
  | "pactsAvailable"
  | "kittensKarmaPerMinneliaRatio"
  | "necrocornPerDay"
  | "pactGlobalResourceRatio"
  | "pactGlobalProductionRatio"
  | "pactFaithRatio"
  | "pyramidGlobalResourceRatio"
  | "pyramidGlobalProductionRatio"
  | "deficitRecoveryRatio"
  | "pyramidFaithRatio"
  | "pyramidSpaceCompendiumRatio"
  | "pactBlackLibraryBoost"
  | "pactDeficitRecoveryRatio"
  | "pactSpaceCompendiumRatio"
  
  // 污染相关
  | "cathPollutionPerTickProd"
  | "cathPollutionPerTickCon"
  | "cathPollutionRatio"
  
  // 斑马工坊升级
  | "zebraPreparations"
  | "academyMeteorBonus"
  | "activeHG";

export type ChallengeName =
  | "ironWill"
  | "winterIsComing"
  | "anarchy"
  | "energy"
  | "atheism"
  | "1000Years"
  | "blackSky"
  | "pacifism" // 和平主义
  | "postApocalypse";

interface Challenge {
  /**
   * 挑战名称，唯一值
   */
  name: ChallengeName;
  /**
   * 显示在面板上的挑战名称
   */
  label: string;
  /**
   * 是否已完成（可多次完成）
   */
  researched: boolean;
  /**
   * 是否已解锁
   */
  unlocked: boolean;
  /**
   * 延后应用（特定挑战用）
   */
  reserveDelay?: boolean;
}

type LockType = {
  tabs?: TabId[];
  tech?: TechName[];
  buildings?: string[];
  jobs?: string[];
  pacts?: string[];
  chronoforge?: string[];
  policies?: string[];
  upgrades?: string[];
  crafts?: string[];
  zebraUpgrades?: string[];
}

interface Cat {
  /**
   * 年龄
   */
  age: number;
  /**
   * 职业
   */
  job: JobName;
  /**
   * 名字
   */
  name: string;
  /**
   * 姓氏
   */
  surname: string;
  /**
   * 颜色
   */
  color: string; 
  /**
   * 品种
   */
  variety: string;
  /**
   * 特性(化学家、商人等)
   */
  trait: {name: string};
}

// 小猫职业名称联合类型
type JobName = 
  | "woodcutter"    // 伐木工
  | "farmer"        // 农民
  | "scholar"       // 学者
  | "hunter"        // 猎人
  | "miner"         // 矿工
  | "priest"        // 祭司
  | "geologist"     // 地质学家
  | "engineer";     // 工程师

interface Job {
  /**
   * 职业的英文名
   */
  name: JobName;
  /**
   * 职业的显示名称
   */
  title: string;
  /**
   * 资源产出修正值
   */
  modifiers: {
    [key: string]: number;
  };
  /**
   * 当前分配的小猫胡亮
   */
  value: number;
  /**
   * 是否已解锁
   */
  unlocked: boolean;
  /**
   * 动态计算效果的函数
   * @param self 
   * @param game 
   */
  calculateEffects?(self: Job, game: Game): void;
}

type QueueType = 
| "buildings"
| "chronoforge"
| "policies"
| "religion"
| "spaceBuilding"
| "spaceMission"
| "tech"
| "transcendenceUpgrade"
| "upgrades"
| "voidSpace"
| "zebraUpgrades"
| "zigguratUpgrade"

/**
 * 村庄tab
 */
interface VillageTab extends Tab {
  /**
   * 职业面板
   */
  jobsPanel: Panel
}

/**
 * 工坊tab
 */
interface workshopTab extends Tab {
	craftBtns: Array<{
		// 合成的资源名称
		craftName: string;
		domNode: HTMLElement;
	}>;
}

/**
 * 贸易tab
 */
interface DiplomacyTab extends Tab {
	racePanels: Array<{
		race: any;
	}>;
}


declare class Game {
	/**
	 * 是否暂停
	 * true - 暂停
	 * false - 未暂停
	 */
	isPaused: boolean;
	/**
	 * 切换暂停状态
	 */
	togglePause(): void;
	/**
	 * 在页面上输出日志
	 * @param message 
	 * @param type 日志类型
	 * @param type "default" | "notice" | "urgent" | "important" | "alert" - 日志对应颜色: 黑色、蓝色、紫罗兰色、橙色、红色
	 * @param type 添加日志类型 - 添加一个css选择器.msg.type_[样式名称] { color : xxx; } 来定义日志颜色
	 * @param tag 日志的标签，用于日志过滤
	 * @param noBullet 是否显示消息前的项目符号 - 默认显示 - false
	 */
	msg(message: string,
		type: "default" | "notice" | "urgent" | "important" | "alert" | Exclude<string, "date"> = "default",
		tag?: "astronomicalEvent" | "hunt" | "trade" | "craft" | "workshopAutomation" | "meteor" | "ivoryMeteor" | "unicornRift" | "unicornSacrifice" | "alicornRift" | "alicornSacrifice" | "alicornCorruption" | "tcShatter" | "tcRefine" | "faith" | "elders" | "blackcoin" | string,
		noBullet?: boolean
	): void;

  /**
   * 返回存档原始数据
   */
  save(): string;
  /**
   * 用于压缩存档 - 该方法支持压缩任意数据，但是若想要解压，要求压缩的数据必须以{开头
   * @param data 
   */
  compressLZData(data: string): string;
  /**
   * 
   * @param lzData 
   */
  decompressLZData(lzData: string): string;
  /**
   * 导入存档
   * 异步方法，底层是this.load();
   * saveImport -> saveImportDropboxText -> load
   * @param save 
   */
  saveImport(save: string);
  /**
   * 导入存档
   * 异步方法，底层是this.load();
   * @param save 
   * @param callback 回调，成功则无入参，失败则传入错误
   */
  saveImportDropboxText(save: string, callback: (err?: Error) => void);
  /**
   * 加载游戏数据，在加载网页和加载村当时调用
   */
  load(): void;

  unlock(lock: LockType): void;

  telemetry: {
    // 主版本号
    version: string;
    // 小版本号
    buildRevision: number;
    // 一个存档的唯一标识
    guid: string;
  }

	/**
	 * 页面右侧上方的日历
	 */
	calendar: {
		/**
		 * 观测天空按钮
		 */
		observeBtn?: HTMLButtonElement;
		/**
		 * 观测天空的事件
		 */
		observeHandler: () => void;
	};
	/**
	 * 科学相关的数据
	 */
	science: {
		/**
		 * 科技的所有数据
		 */
		metaCache: ScienceInfo[];
		/**
		 * 获取metaCache中的单个科技
		 * @param name 
		 */
		get(name: TechName): ScienceInfo;
	}

	time: {
		/**
		 * getter - 游戏当前是否处于加速状态
		 * setter - 开启/关闭加速
		 */
		isAccelerated: boolean;
    /**
     * 任务队列
     * @since 1494 // 具体哪个版本加入的功能不得而知，只知道1490版本没有该功能，但是1494版本存在该功能
     */
    queue?: {
      /**
       * 是否按照字母顺序排序
       */
      alphabeticalSort: boolean;
      /**
       * 队列当前的容量
       */
      cap: number;
      /**
       * 任务队列
       */
      queueItems: Array<{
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
      }>;
      /**
       * 可用于队列的项类型
       */
      queueSources: {[key in QueueType]: boolean};
      /**
       * 可用于队列的项类型
       */
      queueSourcesArr: Array<{name: QueueType, label: string}>;
      /**
       * 获取当前队列的长度
       */
      queueLength(): number;
      /**
       * 添加任务到队列
       * @param name 任务名称(例: steel)
       * @param type 任务类型(例: "tech")
       * @param label 任务标签(例: "钢")
       * @param addAll 是否添加到队列上限
       */
      addToQueue(name: string, type: QueueType, label: string, addAll?: boolean): void;
      /**
       * 检测任务队列中的第一个任务是否满足条件，
       * 满足条件则执行任务，并将其从队列中移除
       */
      update: () => void;
    }
	}

	/**
	 * 获取游戏中某种资源的效果加成或数值
	 */
	getEffect: (effectName: EffectName) => number;
	resPool: {
		resources: ResourceInfo[];
		resourceMap: { [key: string]: ResourceInfo };
		/**
		 * 获取resourceMap的单个资源
		 */
		get(name: ResourceName): ResourceInfo;
    /**
     * 资源变更接口，(用于消耗资源)
     * @param name 资源名称
     * @param value 变更数量
     * @return 实际变动量
     */
    addResEvent(name: ResourceName, value: number): number;

    /**
     * 检查当前拥有的资源是否满足合成/购买的需求
     * @param price 价格数组，包含需要消耗的资源及其数量(game.workshop.getCraftPrice的输出)
     * @param amount 表示要合成/购买多少个物品
     * @returns true - 资源充足，可以合成amount各物品
     * @returns false - 资源不足
     */
    hasRes(price: Array<{name: string, val: number}>, amount): boolean;
	};

  ui: {
    /**
     * 渲染任务队列
     * @since 1494
     */
    loadQueue: () => void;
    /**
     * 渲染日志
     * @since 1494
     */
    loadLog: () => void;
  }

	tabs: Tab[];

	// 里面存放的是职业和每只猫咪的数据
	village: {
		/**
		 * 派出猎人(该方法不消耗喵力)
		 * @param huntCount 派出猎人的次数
		 * @returns 
		 */
		gainHuntRes: (huntCount: number) => void;
    /**
     * 派出一次猎人(该方法会同步消耗喵力)
     * @returns 
     */
    sendHunters: () => void;
    /**
     * 派出所有猎人(该方法会同步消耗喵力)
     * @returns 
     */
    huntAll: () => void;
		// 村庄领袖的信息
		leader: any;
		// 职业相关数据
		jobNames: JobName[];
		// traits: any[];
    getJob(name: JobName): Job;
    /**
     * 清除职业
     * @param hard 是否清除工程师的专精设置
     */
    clearJobs(hard: boolean): void;
    /**
     * 分配职业
     * @param job 要分配的职业
     * @param count 分配数量
     */
    assignJob(job: Job, count: number): void;

    /**
     * 数据同步
     */
    updateResourceProduction(): void;


		// 
		sim: {
			// 储存了所有猫咪的数据
			kittens: Cat[];
			// 
			maxKittens: number;
		}

		// 对应的是提拔小猫按钮
		promoteKittens: () => void;
	};

  /**
   * 挑战相关
   */
  challenges: {
    /**
     * 当前的挑战
     */
    currentChallenge: ChallengeName;
    getChallenge(name: ChallengeName): Challenge;
    

  }

  /**
   * 获取资源合成加成
   * @param res 资源名称
   * @returns 合成的加成，总合成数=1+加成
   */
  getResCraftRatio(res: ResourceName): number;
	// 里面存放的是工坊中的可升级项
	workshop: {
    /**
     * 制作资源
     * @param res 资源名称
     * @param amt 制作数量
     * @param suppressUndo 是否禁止记录撤销(true 不允许撤销)
     * @param forceAll 资源不足时是否退化为“尽可能合成全部”（布尔，true 时会调用 craftAll）
     * @param bypassResourceCheck 是否绕过资源检查是否跳过资源充足性检查（布尔，true 时不做 hasRes 检查，直接扣资源）
     * @returns 表示是否成功执行合成或降级合成。
     */
    craft: (res: CraftName, amt: number, suppressUndo?: boolean, forceAll?: boolean, bypassResourceCheck?: boolean) => boolean;
    craftAll(res: CraftName): void;

    /**
     * 获取合成物品的信息
     * @param res 
     */
    getCraft(res: CraftName): CraftRecipe;
    /**
     * 
     * @param recipe CraftRecipe中的price是没有优惠的合成数据
     * @returns 返回的是最终价格，已经包含了：所有工坊升级的优惠、所有科技研究的优惠、所有领袖特长的优惠、所有政策研究的优惠、所有挑战模式的优惠
     */
    getCraftPrice(recipe: CraftRecipe): Array<{name: string, val: number}>;

    /**
     * 获取合成资源的最大数量
     * @param res 资源名称
     */
    getCraftAllCount(res: CraftName): number;
  };

	diplomacy: {
		trade: (race: Race) => void;
		tradeAll: (race: Race) => void;
	};

	// Tab
	// 营火tab
	bldTab: Tab;
	// 村庄tab
	villageTab: VillageTab;
	// 工坊tab
	workshopTab: workshopTab;
	// 交易tab
	diplomacyTab: DiplomacyTab;
	// 时间Tab
	timeTab: Tab;
	
}

export { Game, ScienceInfo, TechName, ResourceInfo, ResourceName, Tab, TabId, LockType, Cat, JobName, QueueType };

