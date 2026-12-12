# 《将进酒》制作与渲染

本目录保留三维建模、镜头、动画、音乐和后期合成脚本。进入 `jiang-jin-jiu` 目录后运行以下命令，即可重新生成 84 秒、15 个镜头的 Blender 工程。

## 环境

- Blender 5.2，实测 5.2.1。脚本使用 Blender 自带的 Python 执行场景建模和 Cycles 渲染。
- 独立的 Python 3.12 环境用于合成配乐、生成天空和制作字幕。Python 依赖列于 [requirements.txt](requirements.txt)。
- 将 `ffmpeg` 加入 PATH，需支持 `loudnorm`、`libx264` 和 AAC。制作配乐时会测量响度。
- 全片渲染和后期建议预留 8 GB 磁盘空间。只生成工程和几帧预览时用量较小。

## 生成工程

```sh
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python build.py
```

Windows PowerShell 下用 `.venv\Scripts\Activate.ps1` 激活环境。如找不到 Blender，可用 `python build.py --blender "Blender 可执行文件的完整路径"`，或设置 `BLENDER` 环境变量。

首次运行会合成 `assets/霜天.hdr` 和 `assets/score.wav`，再将它们打包到 `将进酒.blend`。打开工程，时间线上可选镜头标记，按 F12 渲染当前帧。工程保留无字画面，字幕和调色在后期加入。

已有同名工程时，默认沿用已有工程。修改了建模、音乐或天空脚本后，先另存要保留的手动编辑，再使用 `python build.py --rebuild` 重新生成素材并覆盖工程。

## 选帧和整片

```sh
# 试渲染片头、举杯、换酒，帧号从 1 起，范围两端都包含
python build.py --frames 69,621,1777-1778 --samples 2

# 对第 69 帧合成片名，检查字体与色彩
python src/finish.py 69 69

# 按默认 8 个采样渲染全片，并完成配乐混流
python build.py --frames 1-2016 --finish
```

默认自动检测 GPU，找不到可用设备时使用 CPU。可用 `--device CPU` 指定 CPU。渲染会覆盖所选帧，输出到 `work/frames/`。中断后可指定剩余范围续渲。已有全部 2,016 帧时，直接运行 `python build.py --finish` 即可重新排字、调色和编码。

后期合成输出到 `work/master/`，最终文件是 `work/film.mp4`，规格为 1920 × 804、24 fps、H.264 和 AAC 立体声。网页播放使用独立的发布文件，构建过程不会改动它。

## 字体和字幕

原片使用 macOS 行楷、隶变和宋体。仓库不含字体文件。其他平台会尝试 Windows 宋体或 Linux 常用路径下的 Noto CJK 字体。也可用环境变量 `JJJ_FONT` 指定已获授权、支持简体中文的 TTF、OTF 或 TTC 文件。若要分别指定片名、印章和诗文，设置 `JJJ_FONT_XINGKAI`、`JJJ_FONT_LIBIAN`、`JJJ_FONT_SONGTI`。TTC 字体集合可额外指定对应的 `_INDEX`，例如 `JJJ_FONT_SONGTI_INDEX=2`。换字体会改变字形和间距。

诗句与时间码在 [calligraphy.py](src/calligraphy.py) 中。运行 `python src/calligraphy.py` 即可更新 [SRT 字幕](assets/将进酒.srt)。完整后期合成也会刷新此文件。

## 源码入口

| 文件 | 用途 |
| --- | --- |
| [film.py](src/film.py)、[stage.py](src/stage.py) | 场景、山水材质和各组模型的装配 |
| [shots.py](src/shots.py) | 15 个镜头的时间、机位、焦距和对焦距离 |
| [traveler.py](src/traveler.py)、[flight.py](src/flight.py)、[lamps.py](src/lamps.py) | 江上客、飞鹤与灯海动画 |
| [sky.py](src/sky.py)、[score.py](src/score.py) | 程序化天空和原创立体声配乐 |
| [finish.py](src/finish.py)、[build.py](build.py) | 画面合成、渲染调度与成片编码 |
