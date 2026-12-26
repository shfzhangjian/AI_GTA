"""Package the standalone game with a short Chinese quick start."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parents[1]
game = '森林发条救援.html'
with ZipFile(root / 'ForestRescue.zip', 'w', compression=ZIP_DEFLATED, compresslevel=9) as out:
    out.write(root / game, game)
    out.writestr('操作说明.txt', ('\ufeff森林发条救援\n\n解压后用浏览器打开「森林发条救援.html」。无需联网。\n'
        '方向键或 WASD 驾驶，按住空格上发条，按 Shift 慢行。按 Esc 暂停和选关。\n'
        '也可以拖动屏幕驾驶，按住左下角的金钥匙补充动力。\n'
        '先接爱心下的小动物，再开到红顶医院。点击爱心或医院标记可以自动沿小路前进。\n'))
