# 将进酒 · 李白

[在线观影](https://shfzhangjian.github.io/AI_GTA/jiang-jin-jiu/) · [播放版 MP4](https://shfzhangjian.github.io/AI_GTA/jiang-jin-jiu/media/film.mp4) · [独立字幕](assets/将进酒.srt) · [Blender 工程生成指南](BUILD.md)

[![月照江面，临水亭前一叶孤舟](media/poster.jpg)](https://shfzhangjian.github.io/AI_GTA/jiang-jin-jiu/)

“天生我材必有用”浮现时，白鹤乘风飞过江面。酒盏、七弦琴和檐铃接连入画，灯火散去，江上只剩一叶舟。

这部 84 秒的三维动画用 15 个镜头演绎李白《将进酒》。全诗随画面逐句出现，配乐以合成琴音、箫声、鼓点和水声为主，无人声朗诵。网页播放版为 1920 × 804，24 帧每秒，H.264 视频与 AAC 立体声，约 43 MiB。

## 观影方式

- 点“播放全片”从头观看。播放器可暂停、拖动进度、调节音量和全屏播放。
- 点“诗文点播”中的任一句，跳转到对应画面。手动滚动诗文时会暂停自动跟随，再点“跟随播放”即可恢复。
- 在“分镜选看”中横向滑动或点击左右箭头，点缩略图即可重看该镜头。
- 影片已印入全诗字幕。独立 SRT 可用于剪辑和重新排版。

| 片段 | 诗句 | 跳转 |
| --- | --- | --- |
| 青丝 | 朝如青丝暮成雪 | [00:14](https://shfzhangjian.github.io/AI_GTA/jiang-jin-jiu/media/film.mp4#t=14) |
| 举杯 | 莫使金樽空对月 | [00:21](https://shfzhangjian.github.io/AI_GTA/jiang-jin-jiu/media/film.mp4#t=21) |
| 长风 | 天生我材必有用 | [00:28](https://shfzhangjian.github.io/AI_GTA/jiang-jin-jiu/media/film.mp4#t=28) |
| 平乐 | 陈王昔时宴平乐 | [01:03](https://shfzhangjian.github.io/AI_GTA/jiang-jin-jiu/media/film.mp4#t=63) |
| 万古愁 | 与尔同销万古愁 | [01:17](https://shfzhangjian.github.io/AI_GTA/jiang-jin-jiu/media/film.mp4#t=77) |

## 本地使用

下载项目后，直接在浏览器中打开 [index.html](index.html)，保留同目录下的样式、脚本、媒体和字幕。页面无需构建，资源均来自本目录。通过 HTTP 托管时，请使用支持字节范围请求的静态服务，以便大文件在加载途中跳转。

## 从源码制作

三维场景、摄影机、人物与飞鹤动作、光照、原声和后期合成的源码在 [src](src/)。已生成的 Blender 大文件和无字帧序列未纳入版本库。按[制作与渲染](BUILD.md)安装依赖后，运行 `python build.py` 可生成带贴图、配乐和 15 个时间线标记的 `将进酒.blend`。
