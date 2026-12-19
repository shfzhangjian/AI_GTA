# 玥玥美甲店与糕点店

[去美甲店](https://shfzhangjian.github.io/AI_GTA/yueyue/?shop=salon) · [去糕点店](https://shfzhangjian.github.io/AI_GTA/yueyue/?shop=bakery) · [观看 21 秒实录](https://shfzhangjian.github.io/AI_GTA/yueyue/previews/gameplay.mp4) · [下载离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/yueyue/index.html)

草莓兔想把五颗草莓糖画在指尖，月亮魔女想找回睡丢的月亮。接待九位客人，给她们做美甲、烤糕点，再用两家店一起赚的金币布置美甲店。鼠标和触屏都能玩。

## 第一单美甲

1. 选草莓粉，点击或划过五片指甲。切到「贴饰」，选爱心，点任意一片指甲。
2. 愿望单亮起绿勾后，点「完成美甲」。下一单需要调色时，点「调色罐」，把草莓粉和晴空蓝各加一滴，装罐后上色。
3. 可以叠加底色、闪粉和贴饰。卸甲工具能分层清除，箭头可撤销或重做。齿轮菜单可切换卡通与写实画风。

![给草莓兔做爱心美甲](previews/nails.jpg)

## 从配料到装盘

先按配方加料，多放了可点减号取回。在碗里滑动，或点三次搅拌按钮。烤箱指针到达金色区时出炉，交单时多得 15 枚金币。错过也可以继续。

| 糕点底 | 游戏中的配方 |
| --- | --- |
| 海绵蛋糕 | 面粉 1 份、鸡蛋 2 份、砂糖 1 份 |
| 酥皮挞 | 面粉 2 份、鸡蛋 1 份、黄油 1 份、砂糖 1 份 |
| 厚松饼 | 面粉、鸡蛋、牛奶各 1 份 |

![加入面粉、鸡蛋与砂糖](previews/mix.jpg)

用鲜奶油直接裱花，或拌入巧克力、抹茶粉，再选草莓、蓝莓或芒果。装盘后可以交单。做出了别的口味，可以返回修改，也可以收藏试做品。试做品会点亮图鉴，客人继续等原单。打开「食谱」查看全部 27 种搭配的收集进度。

![草莓奶油海绵蛋糕](previews/cake.jpg)

## 布置店面与存档

在美甲店点小房子进入「布置」。可拖动、缩放、翻转、调整前后顺序、收起家具或更换墙纸。每摆出一件购买的家具，美甲满分订单多得 3 枚金币。另有招牌灯箱、星光灯、会员手账三项经营升级。

![薄荷色墙面与粉色美甲桌](previews/salon-room.jpg)

两店共用金币和声誉，各自每接待三位客人结算一天。顶部按钮可以随时切店。进度保存在当前浏览器的本地存储里，在线版与下载版各自存档，清除站点数据会清除进度。

## 运行和开发

直接打开 `index.html` 即可离线游玩。开发时打开 `shell.html` 加载分离的源码与素材。修改后在本目录运行 `node build.cjs` 重新打包，构建只使用 Node.js 内置模块。

- [美甲、店铺和存档](game.js) · [糕点制作与图鉴](bakery.js)
- [美甲界面](style.css) · [糕点界面](bakery.css)
- [27 种糕点订单回归测试](tests/recipes.cjs) 使用 Playwright。在本目录执行 `npm install --no-save --package-lock=false playwright`、`npx playwright install chromium`、`node tests/recipes.cjs`。
- 游戏图像由 AI 辅助生成。手部使用二维底图和 SVG 指甲图层。站酷快乐体随包提供，[字体许可](assets/FONT-LICENSE.txt)。
