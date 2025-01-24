
# 功能
如图所示，支持在基础资源达到95%时自动合成上级资源
- 木材→木梁
- 矿物→石板
- 煤/铁→钢
- 铁→钢/金属板
- 黄金→猫咪升职
- 喵力→打猎
- 文化→手稿
- 毛皮→羊皮纸
- 打猎后自动合成羊皮纸
- 发生天文事件时自动观测天空
- 自动与斑马贸易

![插件选项](https://greasyfork.s3.us-east-2.amazonaws.com/0627juskkltf2xq92001vmxts00a)

# 添加自定义功能

```typescript

// 实现选项需要的功能
interface OptionConfig {
	
	index?: number; // 控制选项的顺序
	panel: string; // 选项的分类，可以进行任意分类，例如【基本】【合成】
	name: string; // 显示在面板上的名称
	// 开启及关闭功能时的描述
	description: {
		activate: string;
		deactivate: string;
	};
	// 该选项的唯一标识符，不可重复
	flag: string;
	/**
	 * 事件周期到达后触发
	 * @param activate 选项是否选中 - 在period为0时有效，其它情况全部传入true
	 * @param options 所有选项
	 * @param config 已配置的所有选项
	 * @return 返回值对控制器来说没什么用，用于在其它脚本调用当前脚本时，表示返回是否符合预期。
	 */
	script: (activate: boolean, options, config) => Promise<boolean>;
	// 脚本运行周期，单位为微秒，值为0时仅在启用或关闭时运行一次脚本，关闭时activate传入false
	period: number;
}
const option: OptionConfig;
// 注册选项
moe.option.regiterOption(option);

```