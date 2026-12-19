import { board } from "./scene.js";
import { puzzle, initial, moves, checked, after, notation } from "./rules.js";
import { icon } from "./icons.js";
import { unlock, toggle, sound } from "./sound.js";
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const wars = [
  [
    "垓下之战",
    "楚汉争霸",
    "刘邦",
    "项羽",
    "汉",
    "楚",
    "金锋破阵",
    "汉军合围，楚歌四起。金色剑光掠过黄土。",
  ],
  [
    "赤壁之战",
    "汉末风云",
    "周瑜",
    "曹操",
    "孙",
    "曹",
    "烈火连营",
    "赤壁江上，火船借风。刀锋卷起灼热的飞焰。",
  ],
  [
    "长平之战",
    "战国烽烟",
    "赵括",
    "白起",
    "赵",
    "秦",
    "寒戈碎甲",
    "山隘对垒，青铜戈落。霜雪与碎甲一同飞散。",
  ],
];
const missions = ["四面楚歌", "火船破阵", "奇兵断后"];
let challenge = false;
const modal = $("#modal");
let g,
  b = initial(),
  s = 1,
  hist = [],
  war = 0,
  ai = true,
  level = 1,
  sel = -1,
  legal = [],
  thinking = false,
  busy = false,
  end = "",
  flipped = false;
let cinema = !matchMedia("(prefers-reduced-motion: reduce)").matches;
let timer,
  job,
  version = 0;
function toast(msg = "", delay = 1600) {
  clearTimeout(timer);
  $("#tip").textContent = msg;
  if (msg) timer = setTimeout(() => toast(), delay);
}
function show(title, html) {
  $("#content").innerHTML = "<h2>" + title + "</h2>" + html;
  if (!modal.open) modal.showModal();
}
function confirmGame(title, text, fn) {
  if (busy) return;
  if (!hist.length && !thinking) return fn();
  show(
    title,
    "<p>" +
      text +
      '，当前对局将结束。</p><button class="start" id="agree">确定开局</button>',
  );
  $("#agree").onclick = () => {
    modal.close();
    fn();
  };
}
function player(side) {
  const el = $(side === 1 ? "#red" : "#black"),
    red = side === 1,
    w = wars[war];
  el.classList.toggle("active", side === s && !end);
  const state = end
    ? "已结束"
    : s !== side
      ? "等待中"
      : busy
        ? "行棋中"
        : thinking
          ? "思考中"
          : checked(b, s)
            ? "被将军"
            : (red ? "红" : "黑") + "方行棋";
  el.innerHTML =
    '<div class="portrait" data-seal="' +
    w[red ? 4 : 5] +
    '" style="background-position:' +
    war * 50 +
    "% " +
    (red ? 0 : 100) +
    '%"></div><div><strong>' +
    w[red ? 2 : 3] +
    "</strong><small>" +
    (ai ? (red ? "我方" : "电脑") : red ? "红方" : "黑方") +
    '</small><div class="state">' +
    state +
    "</div></div>";
}
function report() {
  player(1);
  player(-1);
  $("#count").textContent =
    "第 " + Math.max(1, Math.ceil((hist.length + (end ? 0 : 1)) / 2)) + " 回合";
  let text = "";
  for (let i = 0; i < hist.length; i += 2)
    text +=
      '<div class="entry"><span>' +
      String(1 + i / 2).padStart(2, "0") +
      "</span><b>" +
      hist[i].label +
      "</b><div>" +
      (hist[i + 1]?.label || "") +
      "</div></div>";
  $("#history").innerHTML =
    text || '<div class="empty">' + icon("scroll") + "静候落子</div>";
  $("#history").scrollTop = $("#history").scrollHeight;
  $("#undo").disabled = busy || !hist.length;
  $("#hint").disabled = busy || thinking || !!end;
  for (const id of ["view", "flip", "battle", "computer", "duo", "restart"])
    $("#" + id).disabled = busy;
  all(".levels button").forEach((el, i) => {
    el.classList.toggle("on", ai && i === level);
    el.disabled = !ai || busy;
  });
  $("#computer").classList.toggle("on", ai);
  $("#duo").classList.toggle("on", !ai);
  $("#war").textContent = wars[war][0];
  $("#era").textContent = challenge ? "残局 · " + missions[war] : wars[war][1];
}
function mark() {
  g.highlight(sel, legal, hist.at(-1)?.m, checked(b, s) ? b.indexOf(s) : -1);
}
function refresh() {
  sel = -1;
  legal = [];
  g.sync(b);
  mark();
  report();
}
function cancel() {
  job?.terminate();
  version++;
  thinking = false;
  toast();
}
function start(mode = ai, next = war, preset = challenge) {
  cancel();
  challenge = preset;
  b = challenge ? puzzle(next) : initial();
  s = 1;
  hist = [];
  end = "";
  ai = mode;
  if (war !== next) {
    war = next;
    document.body.dataset.theme = war;
    g.reskin(war);
  }
  refresh();
  if (challenge) toast(missions[war] + " · 红先一步取胜", 2350);
}
function select(i) {
  sel = i;
  legal = i < 0 ? [] : moves(b, s, i);
  mark();
}
function tap(i) {
  if (thinking || busy || modal.open) return;
  if (end) return result();
  cancel();
  if (i === sel || i < 0) return select(-1);
  if (b[i] * s > 0) {
    sound("select");
    select(i);
    if (!legal.length) toast("此子暂无可行着法");
    return;
  }
  const m = legal.find((m) => m[1] === i);
  if (m) play(m);
  else if (sel >= 0) toast("此处不可落子", 830);
  else toast(s === 1 ? "请先选择红方棋子" : "请先选择黑方棋子", 950);
}
function think(hint = false) {
  cancel();
  const id = version;
  thinking = true;
  report();
  const workerURL = URL.createObjectURL(
    new Blob([FILES.worker], { type: "text/javascript" }),
  );
  job = new Worker(workerURL);
  URL.revokeObjectURL(workerURL);
  const now = performance.now();
  job.onmessage = ({ data: m }) => {
    job.terminate();
    setTimeout(
      () => {
        if (version !== id) return;
        if (modal.open && !hint) {
          modal.addEventListener(
            "close",
            () => {
              if (version === id) think();
            },
            { once: true },
          );
          return;
        }
        thinking = false;
        if (hint) {
          select(m[0]);
          g.highlight(m[0], [m], null, -1);
          toast(notation(b, m));
          report();
        } else play(m);
      },
      Math.max(0, 480 - performance.now() + now),
    );
  };
  job.onerror = () => {
    cancel();
    if (!hint) play(moves(b, s)[0]);
    else {
      report();
      toast("提示暂不可用");
    }
  };
  job.postMessage([b, s, hint ? 1 : level]);
}
async function play(m) {
  busy = true;
  sel = -1;
  legal = [];
  g.highlight(-1, [], null, -1);
  report();
  const label = notation(b, m);
  await g.play(m, s, cinema);
  hist.push({ b, s, m, label });
  b = after(b, m);
  s = -s;
  busy = false;
  if (!moves(b, s).length)
    end =
      (s === 1 ? "黑" : "红") + "方胜 · " + (checked(b, s) ? "将死" : "困毙");
  else if (
    hist.filter((h) => h.s === s && h.b.every((p, i) => p === b[i])).length >= 2
  )
    end = "和棋 · 三次重复";
  refresh();
  if (end) {
    sound("win");
    result();
    return;
  }
  if (checked(b, s)) {
    sound("check", war);
    toast("将 军", 850);
  }
  if (ai && s === -1) think();
}
function result() {
  show(
    end,
    "<p>" +
      (challenge
        ? s < 0 && hist.length === 1
          ? "一步破局！"
          : "本题有一步胜法，可重新挑战。"
        : "") +
      "本局共走 " +
      hist.length +
      ' 步。关闭可查看终局或悔棋。</p><button class="start" id="again">再战一局</button>',
  );
  $("#again").onclick = () => {
    modal.close();
    start();
  };
}
function init() {
  $("#sound").innerHTML = icon("sound");
  $("#sound").onclick = () => {
    let on = toggle();
    $("#sound").innerHTML = icon(on ? "sound" : "mute");
    toast(on ? "音效已开启" : "已静音");
    sound("select");
  };
  $("#close").onclick = () => modal.close();
  modal.onclick = (e) => {
    if (e.target === modal) {
      let r = modal.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        modal.close();
    }
  };
  $("#full").onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      toast("浏览器不支持全屏");
    }
  };
  $("#tiny").onclick = () => {
    show(
      "对局棋谱",
      '<div class="scroll">' + $("#history").innerHTML + "</div>",
    );
    $(".scroll").scrollTop = $(".scroll").scrollHeight;
  };
  $("#help").onclick = () => {
    show(
      "对局说明",
      '<p>红方先行。点选己方棋子，青点可走，红圈可吃。再点一次可取消选择。</p><p>马走日，象走田，车走直线，炮隔一子吃。将帅和士守九宫，象不过河，兵卒过河后可横走。不得送将或让将帅照面。</p><p>将死或困毙判负。同一方行棋的相同局面出现三次判和。双人模式在本机轮流走棋。</p><p>三场战役采用标准象棋开局，服饰与特效为艺术演绎。视角键可在斜视、俯视和低角度之间切换。</p><button id="cinema" class="start"></button>',
    );
    const btn = $("#cinema"),
      update = () => (btn.textContent = "吃子特写　" + (cinema ? "开" : "关"));
    btn.onclick = () => {
      cinema = !cinema;
      update();
    };
    update();
  };
  $("#undo").onclick = () => {
    if (busy || !hist.length) return;
    cancel();
    let h = hist.pop();
    if (ai && h.s === -1 && hist.length) h = hist.pop();
    b = h.b;
    s = h.s;
    end = "";
    refresh();
    sound("drop");
  };
  $("#hint").onclick = () => think(true);
  $("#restart").onclick = () =>
    confirmGame("重新开局", "重新布阵", () => start());
  $("#computer").onclick = () => {
    if (!ai) confirmGame("人机对战", "切换为人机对战", () => start(true));
  };
  $("#duo").onclick = () => {
    if (ai) confirmGame("双人对战", "切换为本机双人对战", () => start(false));
  };
  all(".levels button").forEach(
    (el, i) =>
      (el.onclick = () => {
        level = i;
        report();
        if (thinking && s < 0) think();
      }),
  );
  $("#battle").onclick = () => {
    let preset = challenge;
    show(
      "选择战役",
      '<div class="modes"><button id="classic">标准开局</button><button id="challenge">战役残局</button></div><div id="note"></div>' +
        wars
          .map(
            (w, i) =>
              '<button class="choice ' +
              (i === war ? "on" : "") +
              '"><i>' +
              icon("flag") +
              "</i><div><strong>" +
              w[0] +
              "</strong><br><small>" +
              w[1] +
              " · " +
              w[6] +
              "</small><br>" +
              w[7] +
              "</div></button>",
          )
          .join(""),
    );
    const display = (enabled) => {
      preset = enabled;
      $("#classic").classList.toggle("on", !preset);
      $("#challenge").classList.toggle("on", preset);
      $("#note").textContent = preset
        ? "按战役意象编排的残局，红方先行，一步取胜。"
        : "";
      all(".choice").forEach((el, i) => {
        el.classList.toggle("on", i === war && preset === challenge);
        el.querySelector("small").textContent =
          wars[i][1] + " · " + (preset ? missions[i] : wars[i][6]);
      });
    };
    display(preset);
    $("#classic").onclick = () => display(false);
    $("#challenge").onclick = () => display(true);
    all(".choice").forEach(
      (el, i) =>
        (el.onclick = () => {
          modal.close();
          if (i !== war || preset !== challenge)
            confirmGame(wars[i][0], "切换战役或开局", () =>
              start(ai, i, preset),
            );
        }),
    );
  };
  $("#flip").onclick = () => {
    g.view("flip");
    flipped = !flipped;
    const a = $("aside"),
      d = flipped ? "#red" : "#black";
    a.insertBefore($(d), $(".records"));
    a.insertBefore($(flipped ? "#black" : "#red"), $(".tools"));
    refresh();
  };
  $("#view").onclick = () => {
    toast(["立体视角", "俯视棋盘", "低角度视角"][g.view("mode")], 800);
  };
}
async function boot() {
  document.addEventListener("pointerdown", unlock);
  for (let i = 0; i < 36; i++)
    $("#embers").insertAdjacentHTML(
      "beforeend",
      '<b style="left:' +
        Math.random() * 100 +
        "%;animation-delay:-" +
        Math.random() * 10 +
        "s;animation-duration:" +
        (5 + Math.random() * 8) +
        's"></b>',
    );
  await Promise.all([
    document.fonts.load("32px Kai"),
    document.fonts.load("32px Brush"),
  ]);
  g = await board($("#board"), tap, (k) => sound(k, war));
  g.reskin(0);
  init();
  start();
  if (location.hash === "#qa")
    window.qa = {
      pos: g.project,
      state: () => ({
        b,
        s,
        war,
        hist: hist.length,
        ai,
        thinking,
        busy,
        sel,
        end,
      }),
    };
}
boot().catch((e) => {
  console.error(e);
  $("#tip").textContent = "无法加载棋盘，请使用支持 WebGL 2 的浏览器";
});
