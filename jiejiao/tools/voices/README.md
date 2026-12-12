# 街坊飞车配音

每城五句原创短台词。文件名从城市代码加数字 0 到 4，依次为起跑、放出城市道具、被整蛊，以及两句邻车喊话。字幕与普通话释义存放在 `src/dialect.js`。游戏直接读取打包的 MP3，游玩不需要联网。

|城市|声线|用语与口音|
|---|---|---|
|武汉|zh-CN-YunyangNeural|普通话朗读武汉话词汇。|
|北京|zh-CN-YunxiNeural|普通话，带北京口语和儿化。|
|上海|zh-CN-XiaoyiNeural|普通话朗读上海话词汇，未复现吴语声调。|
|重庆|zh-CN-YunjianNeural|普通话朗读山城口语。|
|成都|zh-CN-XiaoxiaoNeural|普通话朗读四川话词汇。|
|广州|zh-HK-HiuGaaiNeural|粤语，使用香港声线，合成时转为繁体写法。|
|哈尔滨|zh-CN-liaoning-XiaobeiNeural|东北口音，采用辽宁声线，未细分哈尔滨市区口音。|
|西安|zh-CN-shaanxi-XiaoniNeural|陕西方言声线。|
|杭州|zh-CN-XiaoxiaoNeural|普通话朗读杭州话词汇，未复现吴语声调。|
|三亚|zh-CN-YunxiaNeural|普通话台词结合海南饮食、赶海等生活用语。|

以上均为合成语音，无真人录音或音色克隆。使用时可按 `voiceTypes` 显示实际配音种类。所附释义方便不熟悉当地说法的玩家理解笑点。

## 重新合成

本次使用 Node.js 22、Python 3.13、edge-tts 7.3.1 和 FFmpeg。制作工具需联网，将每句台词交给合成服务。该过程无需上传游戏、模型或其他本地文件。

在项目根目录运行 `python tools/voices/produce.py` 补齐缺失音频。若改过台词，可加 `--force` 全量重制。脚本修剪首尾静音，目标响度为 −16 LUFS，生成 24 kHz 单声道 64 kbps MP3。再运行 `python tools/voices/check.py` 检查每句能否解码、时长、响度及是否重复。最后运行 `npm run build` 更新游戏包。

## 用词查考

台词按赛道事件另写，下列资料用于核对词义和地方生活习惯。

- 武汉的“拐子”“过早”见[长江网武汉生活习惯介绍](https://news.cjn.cn/bsy/wl_20088/202209/t4239975.htm)。“蛮扎实”见[荆楚网武汉方言报道](https://m.cnhubei.com/content/2024-08/28/content_18337524.html)。
- 北京“劳驾”和“您”的用法见[北京旅游网](https://mp.visitbeijing.com.cn/a1/48AKPUmWLn8)。上海“阿拉”“侬”可参看[新民晚报](https://paper.xinmin.cn/html/xmwb/2026-03-05/7/232943.html)。
- 重庆“雄起”等见[重庆晨报方言专题](https://cqcbcm.com/attachment/202507/29/97f9f3ea-f7af-429a-bf73-3c82ad707683.pdf)。成都用词参看[巴蜀方言报道](https://web.csp.chinamcloud.com/cms/cdgxqrmt_html/APP/sptdjcslm/4895344515.shtml)。
- 粤语让路用语见[香港粤语口头禅观察](https://hkguide.org/zh-hans/cantonese/hk-cantonese-catchphrases/)。东北方言中“整”的语义见[齐鲁晚报专栏](https://epaper.qlwb.com.cn/qlwb/PDF/20240112/A09.pdf)。
- 陕西地方文化参看[新华网《这就是陕西！》](https://www.xinhuanet.com/politics/2022-08/18/c_1211677357.htm)。杭州“耍子儿”“木佬佬”等见[杭州网方言专题](https://hznews.hangzhou.com.cn/shehui/content/2018-07/20/content_7038944_2.htm)。
- 海南喝老爸茶的习惯见[人民网海南频道](https://hi.people.com.cn/n2/2024/0116/c231190-40715108.html)。
