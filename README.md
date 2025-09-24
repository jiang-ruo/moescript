# 前言
本项目由[tampermonkey-typescript油猴脚本脚手架](https://github.com/xcr1234/tampermonkey-typescript)和[moescript游戏《猫国建设者》网页自动化插件](https://github.com/visnz/moescript)二开，修复原代码的bug，添加新功能，优化代码结构。

[猫国建设者源码](https://bitbucket.org/bloodrizer/kitten-game/src/master/)点击此处

## 功能说明

## TODOLIST
1. 选项添加按照当前科技逐一显示的功能，物品解锁使用注册回调(即在option中设置一个回调函数，通知该选项已解锁)
2. 优化队列，添加并行功能，即同时监测多个操作
3. 将切换职业队伍功能添加到队列操作中
4. 新解锁的选项，会在选项面板最上方。
5. view.ts中的html方法，支持直接返回DOM节点(此时应该合并html与bind方法，因为dom节点即使未挂载，也能够绑定事件了)
6. 保存备份按钮，添加防误触功能(保存存档时，保存5个栏位，且依次顺延。)
7. 设置一个合成的基类
8. 游戏的任务队列中，会显示合成需要的资源数量，且所需资源数量超过上限时显示为红色。
9. 自动合成手稿、贸易、升职器?
10. 合成系列，最大可合成次数，设置上限而不是+∞
11. 喵喵职业助手，按职业保存存在bug

## 版本说明
### v2.x.x
Option接口改为直接返回dom节点，无法与v1.x.x版本兼容
### v2.0.0
1. Option接口升级改造，删除html方法和bind方法，替换为dom方法

### v1.x.x
因为v0.x.x版与猫咪珂学家不兼容，在v1.x.x版本修复此问题
#### v1.0.13
0. v0.x.x版本的功能迁移完成
1. 修复插件与小猫珂学家冲突的问题。
2. 功能优化/升级/恢复
	1. 观测天空
	2. 光阴似箭
	3. 打猎
	4. 自动合成木材
	5. 自动合成木梁
	6. 自动合成石板
	7. 自动合成金属板
	8. 自动合成钢
	9. 打猎后自动合成羊皮纸
3. 新增功能
	1. 快捷备份
	2. 职业助手
	3. 任务队列

### v0.x.x
#### v0.14.6
1. 更新插件加载方式，在检测到游戏无法成功加载后，不激活插件

#### v0.14.5
1. 新增自动与斑马贸易功能

#### v0.14.4
1. 自动开启【光阴似箭】

#### (空)
 - 发现一个叫[小猫珂学家](https://lolitalibrary.com/wiki/?file=004-%E7%AC%AC%E4%B8%89%E6%96%B9%E5%B7%A5%E5%85%B7/02-%E5%B0%8F%E7%8C%AB%E7%A7%91%E5%AD%A6%E5%AE%B6)(T^T)的脚本，具备同样的功能，不需要油猴，就可以直接启用。

#### v0.14.2
1. 修复小猫升职器无法切换回原页面bug
2. 新增自动合成羊皮纸、自动合成手稿功能、打猎后自动合成羊皮纸功能
3. 提拔小猫时，使用游戏的内置函数，避免脚本操作页面导致玩家游戏体验下降。

#### v0.13(相对moescript的改动)
1. 修复原先插件中无法自动合成资源的问题
1. 右上角选择栏放到选项中
2. 将日志添加到游戏的日志框架中
3. 将插件设置保存到localStorage中，每次重新打开或刷新页面后不需要再手动设置一次
4. 插件的原则是，当玩家想要接管时，不至于没有资源进行操作，故仅在资源达到最大值后执行材料合成，而非原先的固定时间合成。
5. 功能：自动合成钢、木梁、石板、金属板，自动打猎，自动观测天空，小猫升职器

## 添加选项的方式
1. 实现`src/view.ts`中的`Option`。
2. 将Option注册到`src/optionLoader.ts`中

# moescript
游戏《猫国建设者》网页自动化插件（就是外挂）(随便测试版)

[moescript.js](https://github.com/visnz/moescript/blob/master/moescript.js) 是主要的程序文件，可以参考[博客图文](https://visn.online/post/daily6/moejqscript/)

[dist](https://github.com/visnz/moescript/tree/master/dist) 中存放已经优化过的脚本文件

> 因为使用了中文作为函数名，在脚本这边只使用经过优化处理的js代码。
> 将逐渐替换掉中文命名

## 功能简介

![](https://visnonline.oss-cn-shenzhen.aliyuncs.com/pics/moe/icon2.png)

目前完成了几个基本功能+自动合成

以及两个for循环实现的卡机刨木法


## 安装

[Greasy Fork](https://greasyfork.org/zh-TW/scripts/388950-%E7%8C%AB%E5%9B%BD%E5%BB%BA%E8%AE%BE%E8%80%85%E7%BD%91%E9%A1%B5%E6%8F%92%E4%BB%B6-%E9%9A%8F%E4%BE%BF%E6%B5%8B%E8%AF%95%E7%89%88)

## 其他

moecal 是一个关于0农民猫薄荷的均衡计算器（已废）



# 油猴脚本脚手架

特性
- TypeScript完全支持
- 最新版本放弃旧webpack编译，用vite编译
- 热更新部署 每次更新会自动同步到油猴中，不需要手动复制粘贴！


## 使用方式

clone本项目，然后执行

```
npm install -g yarn
yarn
```

## 开发

一个完整的油猴脚本格式如下

```javascript
// ==UserScript==

// 这部分是头部区域，一般来说不会经常修改

// ==/UserScript==

// 这里是正文，也就是脚本的执行部分，是需要经常修改的
console.log('hello world')
```

## 头部区域

头部区域的开发是在`header/index.ts`或`header/head`。`header/index.ts`使用了typescript，这样会有IDE完全支持，而不是单纯的写几个注释；`header/head`则直接将油猴脚本头部放入head文件即可。

![img](https://pic.imgdb.cn/item/6506d2f7661c6c8e5458afce.png)

开发完毕后不需要手动编译

## 正文

正文开发是在`src/index.ts`，在开发时，如果使用到`GM_`相关函数，有完整的声明支持：

![img](https://pic.imgdb.cn/item/6506d31d661c6c8e5458b3b2.png)

## 热部署

1.先执行 `yarn build` 编译一次，编译结果为 `dist/main.js`

2.执行 `yarn start:server` 启动 `http://localhost:7000`服务

默认用户名/密码为`derjanb / secret`

在油猴中设置

![img](https://pic.imgdb.cn/item/6506d353661c6c8e5458beb1.png)


3.点 + ，把第1步编译的结果`dist/main.js`粘贴进去 保存

![img](https://pic.imgdb.cn/item/6506d37a661c6c8e5458c3a0.png)

![img](https://pic.imgdb.cn/item/6506d37a661c6c8e5458c389.png)

![img](https://pic.imgdb.cn/item/6506d37a661c6c8e5458c393.png)

4.执行 `yarn build:sync`进行编译，就会自动同步到油猴中了，不需要手动粘贴！

## 发布

执行 `yarn build` 编译最新的文件

## 备注

本项目中引用以下资源

[tempermonkey.d.ts](https://www.cnblogs.com/stumpx/p/15211436.html)

[server.cjs](https://github.com/Tampermonkey/tamperdav/blob/master/server.js)  （有修改）