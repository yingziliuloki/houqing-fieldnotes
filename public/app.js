import { cases } from "./cases.js";
import {
  blankBook,
  matches,
  newDraft,
  posterior,
  readBook,
  storageKey,
} from "./model.js";
import { icon } from "./icons.js";

const main = document.querySelector("main");
const notice = document.querySelector("#notice");
const steps = ["初步判断", "辨别线索", "更新判断", "留下手记"];
const safe = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
const pretty = (n) => Number(n.toFixed(1)) + "%";
const dateText = (date) =>
  new Date(date).toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
let book = blankBook();
let memoryOnly = false;

function readSaved() {
  try {
    book = readBook(localStorage.getItem(storageKey));
  } catch {
    notice.textContent =
      "本机手记暂时读不到。你可以继续练习，完成后可导出手记。";
  }
}
readSaved();

// Merge this operation with the latest saved book, so sequential writes from other tabs survive.
function change(update) {
  if (!memoryOnly) readSaved();
  update(book);
  try {
    localStorage.setItem(storageKey, JSON.stringify(book));
    memoryOnly = false;
    notice.textContent = "";
  } catch {
    memoryOnly = true;
    notice.textContent =
      "浏览器暂时无法保存。当前页面仍保留你的作答，离开前可在「我的手记」导出已完成的记录。";
  }
}
const link = (url, label, secondary = false) =>
  `<a class="${secondary ? "ghost" : "button"}" href="#${url}">${label}</a>`;
const back = (url = "home", label = "回到练习桌") =>
  `<a class="back" href="#${url}">${icon("back")}${label}</a>`;
function home() {
  const completed = new Set(book.entries.map((e) => e.caseId));
  const next =
    cases.find((c) => book.drafts[c.id]) ||
    cases.find((c) => !completed.has(c.id)) ||
    cases[0];
  return `<section class="hero"><div><div class="eyebrow" lang="en">BAYESIAN FIELD NOTES</div>
    <h1>生活里的<br><em>贝叶斯练习</em></h1>
    <p>从一个猜想出发，看看新线索如何改变你的判断。<br>把每一次转念，写成自己的观察手记。</p>
    <div class="heroactions">${link("case/" + next.id, icon("book") + (book.drafts[next.id] ? "继续上次练习" : "开始情境练习"))}<span class="small meta">${icon("clock")} 每篇约 3 分钟</span></div></div>
    <figure><img src="./assets/coast.webp" width="1440" height="960" alt="暖色晨光下，灯塔立在海岸，海浪穿过远处的岬角。"><figcaption class="plate">海岸观察 · 晨光中的航标</figcaption></figure></section>
    <section class="library"><div class="sectionhead"><h2>情境练习册</h2><span class="small">${icon("book")} 已完成 ${completed.size} / ${cases.length} 篇</span></div>
    <div class="grid">${cases.map((c) => `<a class="card" href="#case/${c.id}"><div class="row"><span class="stamp">${icon(c.icon)}</span><span class="topic">${c.topic}</span></div><h3>${c.title}</h3><p>${c.teaser}</p><div class="cardfoot"><span>${book.drafts[c.id] ? "继续练习 · " + steps[book.drafts[c.id].step] : completed.has(c.id) ? "已完成 · 再练一次" : "进入情境"}</span>${icon("chevron")}</div></a>`).join("")}</div></section>`;
}
function range(key, label, value) {
  return `<label for="${key}" class="slider-label">${label}<output id="pct" for="${key}">${value}%</output></label><input class="range" id="${key}" type="range" min="0" max="100" step="1" value="${value}"><div class="ends"><span>0% · 不会发生</span><span>100% · 一定发生</span></div>`;
}
function lesson(c, d) {
  let body;
  if (d.step === 0)
    body = `<h2>${c.hypothesis}？</h2><p>${c.context}</p><div class="clue">${c.history}</div>${range("prior", "写下你此刻的把握", d.prior)}`;
  if (d.step === 1)
    body = `<h2>现场多了一条线索</h2><p>${c.clue}</p><fieldset><legend>${c.prompt}（${c.mode === "multiple" ? "多选" : "单选"}）</legend>${c.options.map((s, i) => `<label class="option"><input type="${c.mode === "multiple" ? "checkbox" : "radio"}" name="pick" value="${i}" ${d.picks.includes(i) ? "checked" : ""}>${s}</label>`).join("")}</fieldset><p class="error" role="alert" id="validation"></p>`;
  if (d.step === 2)
    body = `<h2>再看最初的猜想</h2><p>${c.hypothesis}。你最初给出的可能性是 <strong>${d.prior}%</strong>。</p><div class="clue">${c.clue}</div>${range("after", "现在你有多大把握？", d.after)}`;
  if (d.step === 3)
    body = `<h2>给这次判断留一句话</h2><p>你的判断从 <strong>${d.prior}%</strong> 变为 <strong>${d.after}%</strong>。</p><label for="note">${c.reflection}</label><textarea id="note" rows="4" maxlength="600" placeholder="可选，最多 600 字">${safe(d.note)}</textarea><p class="small">提交后可回看计算过程和线索解析。</p>`;
  return `<article class="page">${back()}<h1>${c.title}</h1><p class="lede">${c.topic} · 情境练习</p><ol class="progress">${steps.map((s, i) => `<li class="${i <= d.step ? "on" : ""}" ${i === d.step ? 'aria-current="step"' : ""}>${s}</li>`).join("")}</ol><section class="panel">${body}<div class="actions">${d.step ? '<button class="ghost" id="prev">上一步</button>' : "<span></span>"}<button id="next" class="button">${["查看线索", "记录选择", "写手记", "完成并查看复盘"][d.step]}</button></div></section><p class="small">练习数字为虚构教学样本。进度保存在当前浏览器。</p></article>`;
}
function attachLesson(c) {
  function edit(patch) {
    change((b) => {
      b.drafts[c.id] = { ...(b.drafts[c.id] || newDraft()), ...patch };
    });
  }
  main.querySelector(".range")?.addEventListener("input", ({ target }) => {
    document.querySelector("#pct").value = target.value + "%";
    edit({ [target.id]: Number(target.value) });
  });
  main.querySelector("fieldset")?.addEventListener("change", () => {
    edit({
      picks: [...main.querySelectorAll("[name=pick]:checked")].map((el) =>
        Number(el.value),
      ),
    });
    document.querySelector("#validation").textContent = "";
  });
  main
    .querySelector("textarea")
    ?.addEventListener("input", ({ target }) => edit({ note: target.value }));
  main.querySelector("#prev")?.addEventListener("click", () => {
    edit({ step: (book.drafts[c.id]?.step || 1) - 1 });
    render(true);
  });
  main.querySelector("#next").addEventListener("click", () => {
    const d = book.drafts[c.id] || newDraft();
    if (d.step === 1 && !d.picks.length) {
      document.querySelector("#validation").textContent =
        "先选一条你认为值得考虑的线索。";
      main.querySelector("[name=pick]").focus();
      return;
    }
    if (d.step < 3) {
      const patch = { step: d.step + 1 };
      if (d.step === 0 && !d.picks.length) patch.after = d.prior;
      edit(patch);
      render(true);
      return;
    }
    const id = crypto.randomUUID();
    change((b) => {
      b.entries.unshift({
        ...d,
        id,
        caseId: c.id,
        date: new Date().toISOString(),
      });
      delete b.drafts[c.id];
    });
    location.hash = "entry/" + id;
  });
}
function report(e) {
  const c = cases.find((c) => c.id === e.caseId);
  const result = posterior(e.prior, c.hit, c.falseAlarm);
  const baseResult = posterior(c.base, c.hit, c.falseAlarm);
  const metric = (label, value) =>
    `<div class="metric"><span>${label}</span><strong>${pretty(value)}</strong></div>`;
  return `<article class="page">${back("journal", "回到我的手记")}<h1>${c.title}</h1><p class="lede">${dateText(e.date)} · 练习复盘</p>
    <section class="panel"><h2>判断是怎样变化的</h2><p>${c.hypothesis}</p><div class="metrics">${metric("你的初判", e.prior)}${metric("你的更新", e.after)}${metric("按你的初判计算", result)}</div>
    <details><summary>展开贝叶斯计算</summary><div class="clue">P(H|E) = P(E|H)P(H) / [P(E|H)P(H) + P(E|¬H)(1 − P(H))]</div>
    <p>假设 H 为「${c.hypothesis}」。这条线索 E 在 H 成立时出现的概率是 ${c.hit}%，在 H 不成立时是 ${c.falseAlarm}%。</p>
    <p>用你的初判 ${e.prior}% 作先验，后验为 (${e.prior} × ${c.hit}) ÷ (${e.prior} × ${c.hit} + ${100 - e.prior} × ${c.falseAlarm}) = ${pretty(result)}。改用样本基线 ${c.base}% 作先验，结果为 ${pretty(baseResult)}。</p></details>
    <hr class="rule"><h2>线索复盘</h2><p>你选择了「${e.picks.map((i) => c.options[i]).join("」「")}」。${matches(e.picks, c.correct) ? "你找到了本题的关键信息。" : "可以再对照下面的参考选项。"}</p><p><strong>参考选择</strong> · ${c.correct.map((i) => c.options[i]).join("、")}</p><p>${c.feedback}</p>
    <hr class="rule"><h2>我的观察</h2><p class="note">${safe(e.note.trim() || "这次留白。")}</p><div class="clue">${c.takeaway}</div></section><div class="actions">${link("home", "回到练习桌", true)}${link("journal", "打开我的手记")}</div></article>`;
}
function journal() {
  const drafts = cases.filter((c) => book.drafts[c.id]);
  return `<article class="page">${back()}<h1>我的观察手记</h1><p class="lede">这里收藏你在当前浏览器里的判断和复盘。</p>
  ${drafts.length ? `<section class="panel"><h2>写到一半</h2><ul class="journal-list">${drafts.map((c) => `<li><a href="#case/${c.id}">${c.title} · 继续「${steps[book.drafts[c.id].step]}」</a></li>`).join("")}</ul></section>` : ""}
  <section class="panel"><div class="sectionhead"><h2>已完成的手记</h2><span class="small">${book.entries.length} 篇</span></div>
  ${book.entries.length ? `<ul class="journal-list">${book.entries.map((e) => `<li><a href="#entry/${e.id}"><strong>${cases.find((c) => c.id === e.caseId).title}</strong> · ${e.prior}% → ${e.after}%</a><span class="small">${dateText(e.date)}</span></li>`).join("")}</ul><button class="ghost" id="export">导出手记（文本）</button>` : `<p>完成一个情境后，这里就会出现你的第一篇手记。</p><div class="actions">${link("case/" + cases[0].id, "打开第一篇练习")}</div>`}</section></article>`;
}
function exportNotes() {
  const text = book.entries
    .map((e) => {
      const c = cases.find((c) => c.id === e.caseId);
      return [
        c.title,
        dateText(e.date),
        c.hypothesis,
        "初判 " + e.prior + "% → 更新 " + e.after + "%",
        "模型后验 " + pretty(posterior(e.prior, c.hit, c.falseAlarm)),
        "我的选择：" + e.picks.map((i) => c.options[i]).join("、"),
        c.feedback,
        e.note || "（留白）",
      ].join("\n");
    })
    .join("\n\n");
  const url = URL.createObjectURL(
    new Blob(["\uFEFF候晴 · 观察手记\n\n" + text], {
      type: "text/plain;charset=utf-8",
    }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "候晴-观察手记.txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function guide() {
  return `<article class="page guide">${back()}<h1>学习指南</h1><p class="lede">用三分钟，完整记录一次判断。</p><section class="panel"><h2>怎么读一篇情境</h2><ol><li>读背景和历史比例，写下自己的初判。</li><li>查看新证据，挑出能帮助判断的线索。</li><li>再次给出概率，记下自己调整或坚持的理由。</li><li>提交后展开公式，比较自己的更新与模型计算。</li></ol><hr class="rule"><h2>为什么要看两种出现率</h2><p>假设渡船晚点时有 75% 的机会听到广播，准点时也有 25%。同一条广播在晚点时更常见，它会让晚点这个猜想更可信。初判若为 20%，更新后约为 42.9%。</p><hr class="rule"><h2>参考学习与数据</h2><p>情境作答、信念调整和个人复盘的思路参考自 <a href="https://bayes.closeai.moe/" target="_blank" rel="noopener noreferrer">半步菩提 · 贝叶斯身心自在卷</a>。候晴是独立学习项目，案例、题目、计算示例与界面均为本项目创作，封面为 AI 生成插画。</p><p>练习使用虚构数据。作答在浏览器内计算并保存，换浏览器或清除站点数据会影响手记。你可以从「我的手记」导出文本副本。</p></section></article>`;
}
function render(focus = false) {
  let [route, id] = location.hash.slice(1).split("/");
  const c = cases.find((item) => item.id === id);
  const e = book.entries.find((item) => item.id === id);
  if (route === "case" && c) {
    main.innerHTML = lesson(c, book.drafts[id] || newDraft());
    attachLesson(c);
  } else if (route === "entry" && e) main.innerHTML = report(e);
  else if (route === "journal" || route === "entry") {
    route = "journal";
    main.innerHTML = journal();
    document.querySelector("#export")?.addEventListener("click", exportNotes);
  } else if (route === "guide") main.innerHTML = guide();
  else {
    route = "home";
    main.innerHTML = home();
  }
  const active = { case: "home", entry: "journal" }[route] || route;
  document.querySelectorAll("nav a").forEach((a) => {
    if (a.hash === "#" + active) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  document.title =
    (main.querySelector("h1")?.textContent || "观察手记") + " · 候晴";
  if (focus) {
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}
document.querySelector(".skip").addEventListener("click", (event) => {
  event.preventDefault();
  main.focus();
});
window.addEventListener("hashchange", () => render(true));
window.addEventListener("storage", (event) => {
  if ((event.key === storageKey || event.key === null) && !memoryOnly) {
    readSaved();
    render();
  }
});
render();
