(function () {
  "use strict";

  const C = CONFIG;
  const D = GAME_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const escapeHtml = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const STORE_KEY = "bday-stage-v1";
  const GIFT_KEY = "bday-gift-v1";
  const params = new URLSearchParams(location.search);

  // localStorage có thể bị chặn (ẩn danh, webview…): dự phòng bằng bộ nhớ tạm
  const memStore = {};
  const store = {
    get(k) {
      try { return localStorage.getItem(k); } catch (e) { return k in memStore ? memStore[k] : null; }
    },
    set(k, v) {
      try { localStorage.setItem(k, v); } catch (e) { memStore[k] = v; }
    },
    remove(k) {
      try { localStorage.removeItem(k); } catch (e) { delete memStore[k]; }
    },
  };

  /* ------------------------------------------------------------------
   * Ngày sinh, tuổi, nhịp tim
   * ---------------------------------------------------------------- */
  const [by, bm, bd] = C.BIRTHDAY.split("-").map(Number);
  const birth = new Date(by, bm - 1, bd);
  const age = (() => {
    const now = new Date();
    let a = now.getFullYear() - by;
    // Đầu năm sau mà mở lại thì vẫn tính là sinh nhật vừa qua
    const thisYearBday = new Date(now.getFullYear(), bm - 1, bd);
    if (thisYearBday - now > 183 * 864e5) a -= 1;
    return a;
  })();
  const dateLabel = `${String(bd).padStart(2, "0")}.${String(bm).padStart(2, "0")}`;

  function heartbeats() {
    return Math.floor(((Date.now() - birth.getTime()) / 60000) * C.AVG_BPM);
  }
  setInterval(() => {
    const v = heartbeats().toLocaleString("vi-VN");
    $$("[data-heartbeats]").forEach((el) => (el.textContent = v));
  }, 60000 / C.AVG_BPM);

  function fill(str) {
    return String(str)
      .replace(/\{name\}/g, escapeHtml(C.RECIPIENT_NAME))
      .replace(/\{sender\}/g, escapeHtml(C.SENDER_NAME))
      .replace(/\{age\}/g, age)
      .replace(/\{bpm\}/g, C.AVG_BPM)
      .replace(/\{date\}/g, dateLabel)
      .replace(
        /\{heartbeats\}/g,
        `<span class="heartbeats" data-heartbeats>${heartbeats().toLocaleString("vi-VN")}</span>`
      );
  }

  /* ------------------------------------------------------------------
   * Tiện ích UI
   * ---------------------------------------------------------------- */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  function quip(el, msg, type = "") {
    el.className = "quip" + (type ? " " + type : "");
    el.innerHTML = msg;
    el.classList.remove("pop");
    void el.offsetWidth;
    el.classList.add("pop");
  }

  function shake(el) {
    el.classList.remove("shake");
    void el.offsetWidth;
    el.classList.add("shake");
  }

  const STAGE_LABELS = {
    c1: "Thử thách 1/1 · cũng là cuối cùng",
    c2: "Thử thách 2/2 · lần này cuối thật",
    c3: "Thử thách 3/3 · cuối thật sự luôn, thề 🤞",
  };

  let current = null;
  function show(id) {
    const next = $("#screen-" + id);
    if (!next || current === id) return;
    $$(".screen.active").forEach((s) => s.classList.remove("active"));
    next.classList.add("active");
    current = id;
    window.scrollTo({ top: 0, behavior: "smooth" });

    const chip = $("#stage-chip");
    if (STAGE_LABELS[id]) {
      chip.textContent = STAGE_LABELS[id];
      chip.hidden = false;
    } else chip.hidden = true;

    if (["c1", "c2", "c3", "gifts"].includes(id)) saveStage(id);
    (enter[id] || (() => {}))();
  }

  const saveStage = (s) => store.set(STORE_KEY, s);
  const loadStage = () => store.get(STORE_KEY);

  /* ------------------------------------------------------------------
   * Bầu trời sao
   * ---------------------------------------------------------------- */
  (function stars() {
    const sky = $("#sky");
    const n = innerWidth < 600 ? 60 : 110;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("i");
      const size = Math.random() < 0.85 ? 1 + Math.random() * 1.5 : 2.5;
      s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${size}px;height:${size}px;animation-delay:${(Math.random() * 5).toFixed(2)}s;animation-duration:${(3 + Math.random() * 4).toFixed(2)}s`;
      sky.appendChild(s);
    }
  })();

  /* Điền {name}… vào các phần tử tĩnh */
  $$("[data-fill]").forEach((el) => (el.innerHTML = fill(el.innerHTML)));
  $$("[data-wish]").forEach((el) => (el.innerHTML = fill(C.WISHES[el.dataset.wish] || "")));

  const enter = {};

  /* ------------------------------------------------------------------
   * INTRO
   * ---------------------------------------------------------------- */
  enter.intro = () => {
    const saved = loadStage();
    $("#intro-resume").hidden = !saved;
  };
  $("#intro-open").addEventListener("click", () => {
    $(".envelope").classList.add("open");
    setTimeout(() => show("story"), 650);
  });
  $("#intro-resume").addEventListener("click", () => show(loadStage() || "story"));

  /* ------------------------------------------------------------------
   * STORY
   * ---------------------------------------------------------------- */
  let storyIdx = 0;
  const dots = $("#story-dots");
  C.STORY.forEach(() => dots.appendChild(document.createElement("span")));

  function renderStory(dir = 1) {
    const card = $("#story-card");
    const scene = C.STORY[storyIdx];
    card.classList.remove("in-left", "in-right");
    void card.offsetWidth;
    card.classList.add(dir > 0 ? "in-right" : "in-left");
    const g = $("#story-glyph");
    g.className = "glyph " + (scene.glyphClass || "");
    g.textContent = scene.glyph;
    $("#story-title").innerHTML = fill(scene.title);
    $("#story-body").innerHTML = fill(scene.html);
    $$("span", dots).forEach((d, i) => d.classList.toggle("on", i <= storyIdx));
    $("#story-prev").style.visibility = storyIdx === 0 ? "hidden" : "visible";
    $("#story-next").textContent = storyIdx === C.STORY.length - 1 ? "Nhận quà ngay! 🎁" : "Tiếp";
  }
  enter.story = () => {
    storyIdx = 0;
    renderStory();
  };
  $("#story-next").addEventListener("click", () => {
    if (storyIdx < C.STORY.length - 1) {
      storyIdx++;
      renderStory(1);
    } else show("c1");
  });
  $("#story-prev").addEventListener("click", () => {
    if (storyIdx > 0) {
      storyIdx--;
      renderStory(-1);
    }
  });

  /* ------------------------------------------------------------------
   * THỬ THÁCH 1: CAPTCHA (3 tầng)
   * ---------------------------------------------------------------- */
  const c1Quip = $("#c1-quip");
  function c1Step(step) {
    $$("#screen-c1 .c1-step").forEach((s) => (s.hidden = s.dataset.step !== step));
  }

  enter.c1 = () => {
    c1Step("a");
    quip(c1Quip, "");
    robotReset();
  };

  // --- 1a: ô "Tôi không phải robot" biết chạy trốn
  let escapes = 0;
  let robotDone = false;
  const arena = $("#robot-arena");
  const robot = $("#robot-check");

  function robotReset() {
    escapes = 0;
    robotDone = false;
    robot.style.left = "";
    robot.style.top = "";
    robot.classList.remove("checking", "checked");
    robot.disabled = false;
  }

  function robotEscape(e) {
    if (robotDone || escapes >= D.captcha.escapeQuips.length) return;
    if (e) e.preventDefault();
    const a = arena.getBoundingClientRect();
    const r = robot.getBoundingClientRect();
    const curX = r.left - a.left;
    const curY = r.top - a.top;
    let x, y, tries = 0;
    do {
      x = Math.random() * Math.max(0, a.width - r.width);
      y = Math.random() * Math.max(0, a.height - r.height);
      tries++;
    } while (Math.hypot(x - curX, y - curY) < Math.min(a.width, 160) * 0.5 && tries < 20);
    robot.style.left = x + "px";
    robot.style.top = y + "px";
    quip(c1Quip, D.captcha.escapeQuips[escapes]);
    escapes++;
  }

  robot.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") robotEscape();
  });
  robot.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") robotEscape(e);
  });
  robot.addEventListener("click", async () => {
    if (robotDone) return;
    if (escapes < D.captcha.escapeQuips.length) return robotEscape();
    robotDone = true;
    robot.disabled = true;
    robot.classList.add("checking");
    quip(c1Quip, "Đang phân tích cách bạn bấm chuột…");
    await sleep(1400);
    robot.classList.remove("checking");
    robot.classList.add("checked");
    quip(c1Quip, "Hmm… bấm vậy thấy hơi giống robot 🤨 Xác minh thêm chút nha.", "warn");
    await sleep(1600);
    c1Step("b");
    captchaReset();
  });

  // --- 1b: captcha chữ méo mó
  const cv = $("#captcha-canvas");
  const cctx = cv.getContext("2d");
  let captchaWord = "";
  let captchaPassedOnce = false;
  let captchaWrong = 0;

  function drawCaptcha(keepWord = false) {
    if (!keepWord) captchaWord = pick(D.captcha.words.filter((w) => w !== captchaWord));
    if (params.has("dev")) console.info("[dev] captcha:", captchaWord);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const W = cv.clientWidth || 300;
    const H = 96;
    cv.width = W * dpr;
    cv.height = H * dpr;
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const g = cctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#f3efe6");
    g.addColorStop(1, "#e4ddf0");
    cctx.fillStyle = g;
    cctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 70; i++) {
      cctx.fillStyle = `hsla(${Math.random() * 360},40%,50%,.35)`;
      cctx.beginPath();
      cctx.arc(Math.random() * W, Math.random() * H, Math.random() * 2.2, 0, 7);
      cctx.fill();
    }

    const fonts = ["Georgia", "Courier New", "Times New Roman", "Trebuchet MS", "Verdana"];
    const chars = captchaWord.split("");
    const step = (W - 30) / chars.length;
    chars.forEach((ch, i) => {
      const size = 30 + Math.random() * 14;
      cctx.save();
      cctx.translate(18 + i * step + Math.random() * 5, H / 2 + 10 + (Math.random() - 0.5) * 18);
      cctx.rotate((Math.random() - 0.5) * 0.8);
      cctx.transform(1, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.5, 1, 0, 0);
      cctx.font = `${Math.random() < 0.5 ? "bold " : ""}${Math.random() < 0.4 ? "italic " : ""}${size}px "${pick(fonts)}"`;
      cctx.fillStyle = `hsl(${200 + Math.random() * 140},45%,${22 + Math.random() * 18}%)`;
      cctx.fillText(Math.random() < 0.5 ? ch.toLowerCase() : ch, 0, 0);
      cctx.restore();
    });

    for (let i = 0; i < 4; i++) {
      cctx.strokeStyle = `hsla(${Math.random() * 360},50%,35%,.55)`;
      cctx.lineWidth = 1 + Math.random() * 1.6;
      cctx.beginPath();
      cctx.moveTo(0, Math.random() * H);
      cctx.bezierCurveTo(W / 3, Math.random() * H, (2 * W) / 3, Math.random() * H, W, Math.random() * H);
      cctx.stroke();
    }
  }

  function captchaReset() {
    captchaPassedOnce = false;
    captchaWrong = 0;
    $("#captcha-input").value = "";
    drawCaptcha();
    quip(c1Quip, "");
    setTimeout(() => $("#captcha-input").focus({ preventScroll: true }), 50);
  }

  $("#captcha-refresh").addEventListener("click", () => {
    drawCaptcha();
    $("#captcha-input").value = "";
    quip(c1Quip, "Đổi cái khác cũng không dễ hơn đâu 😌");
  });

  $("#captcha-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = $("#captcha-input");
    const val = input.value.replace(/\s+/g, "").toUpperCase();
    if (!val) return shake(input);

    if (val === captchaWord) {
      if (!captchaPassedOnce) {
        captchaPassedOnce = true;
        quip(c1Quip, "⏰ Captcha đã hết hạn sau 0,3 giây. Vui lòng thử lại.", "warn");
        input.value = "";
        drawCaptcha();
        return;
      }
      quip(c1Quip, "✅ Chính xác! Lần này tính thật.", "ok");
      await sleep(1000);
      c1Step("c");
      tilesReset();
      return;
    }

    captchaWrong++;
    shake(input);
    const hint =
      captchaWrong >= 2
        ? ` Gợi ý: là một thuật ngữ giải phẫu/sinh lý, bắt đầu bằng chữ <b>${captchaWord[0]}</b>.`
        : "";
    quip(c1Quip, "❌ Sai rồi." + hint, "err");
    // Từ lần sai thứ 2: giữ nguyên từ để gợi ý khớp, chỉ đổi kiểu méo
    drawCaptcha(captchaWrong >= 2);
    input.value = "";
  });

  // --- 1c: chọn ô có tim thật
  let tiles = [];
  function tilesReset() {
    const decoys = shuffle(D.captcha.decoys).slice(0, D.captcha.gridSize - D.captcha.realCount);
    tiles = shuffle([...Array(D.captcha.realCount).fill(D.captcha.realHeart), ...decoys]).map((e) => ({ e, sel: false }));
    const grid = $("#tile-grid");
    grid.innerHTML = "";
    tiles.forEach((t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tile";
      b.textContent = t.e;
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => {
        t.sel = !t.sel;
        b.classList.toggle("sel", t.sel);
        b.setAttribute("aria-pressed", String(t.sel));
      });
      grid.appendChild(b);
    });
    quip(c1Quip, "");
  }

  $("#tile-verify").addEventListener("click", async () => {
    const real = D.captcha.realHeart;
    const wrongSel = tiles.filter((t) => t.sel && t.e !== real);
    const missed = tiles.filter((t) => !t.sel && t.e === real).length;
    if (wrongSel.length) {
      const e = wrongSel[0].e;
      const msg =
        e === "🫁" ? "🫁 Đó là phổi mà! Tim nằm ngay bên cạnh thôi."
        : e === "🧠" ? "🧠 Não chứ đâu phải tim. Dùng nó để suy nghĩ lại đi 😌"
        : e === "🩸" ? "🩸 Giọt máu thôi, chưa tới tim."
        : e === "🫶" ? "🫶 Cái đó là bàn tay, bác sĩ tương lai ơi."
        : `${e} là icon thả tim, không phải cơ quan nha 😤`;
      quip(c1Quip, msg, "err");
      shake($("#tile-grid"));
      return;
    }
    if (missed) {
      quip(c1Quip, `Còn sót ${missed} quả tim kìa 👀`, "warn");
      shake($("#tile-grid"));
      return;
    }
    quip(c1Quip, "✅ Xác minh thành công: bạn là người thật (và có học giải phẫu).", "ok");
    await sleep(1500);
    show("end1");
  });

  /* ------------------------------------------------------------------
   * KẾT THÚC GIẢ #1
   * ---------------------------------------------------------------- */
  let end1Phase = 0;
  enter.end1 = async () => {
    end1Phase = 0;
    const theEnd = $("#end1-theend");
    const btn = $("#end1-btn");
    theEnd.classList.remove("show");
    btn.classList.remove("show");
    btn.textContent = "Ủa… quà đâu?";
    btn.disabled = false;
    quip($("#end1-quip"), "");
    Confetti.burst({ count: 180 });
    setTimeout(() => Confetti.burst({ x: 0.2, y: 0.5, count: 80 }), 400);
    setTimeout(() => Confetti.burst({ x: 0.8, y: 0.5, count: 80 }), 700);
    await sleep(2600);
    theEnd.classList.add("show");
    await sleep(1400);
    btn.classList.add("show");
  };
  $("#end1-btn").addEventListener("click", async () => {
    const btn = $("#end1-btn");
    if (end1Phase === 0) {
      end1Phase = 1;
      btn.disabled = true;
      btn.textContent = "Đang tìm quà…";
      await sleep(1600);
      quip($("#end1-quip"), "À… quà nằm sau thử thách tiếp theo.<br>Ai nói là hết rồi đâu 😇", "warn");
      btn.textContent = "Chơi thì chơi 😤";
      btn.disabled = false;
    } else show("c2");
  });

  /* ------------------------------------------------------------------
   * THỬ THÁCH 2: NONOGRAM
   * ---------------------------------------------------------------- */
  const SOL = D.nonogram.solution.map((r) => [...r].map((c) => (c === "#" ? 1 : 0)));
  const NH = SOL.length;
  const NW = SOL[0].length;
  const lineClue = (line) => {
    const out = [];
    let n = 0;
    for (const v of line) {
      if (v === 1) n++;
      else if (n) { out.push(n); n = 0; }
    }
    if (n) out.push(n);
    return out.length ? out : [0];
  };
  const rowClues = SOL.map(lineClue);
  const colClues = [...Array(NW).keys()].map((c) => lineClue(SOL.map((r) => r[c])));

  let board = [];
  let nonoMode = "fill";
  let nonoSolved = false;
  let hintCount = 0;
  const nonoEl = $("#nono");
  const nonoQuip = $("#nono-quip");

  function buildNonogram() {
    board = Array.from({ length: NH }, () => new Array(NW).fill(0));
    nonoSolved = false;
    nonoEl.classList.remove("solved");
    nonoEl.innerHTML = "";
    nonoEl.style.setProperty("--cols", NW);
    nonoEl.style.setProperty("--rows", NH);

    const corner = document.createElement("div");
    corner.className = "nono-corner";
    nonoEl.appendChild(corner);

    colClues.forEach((cl, c) => {
      const d = document.createElement("div");
      d.className = "clue clue-col" + (c % 5 === 4 && c !== NW - 1 ? " sep" : "");
      d.dataset.col = c;
      d.innerHTML = cl.map((n) => `<span>${n}</span>`).join("");
      nonoEl.appendChild(d);
    });

    for (let r = 0; r < NH; r++) {
      const d = document.createElement("div");
      d.className = "clue clue-row" + (r % 5 === 4 && r !== NH - 1 ? " sep" : "");
      d.dataset.row = r;
      d.innerHTML = rowClues[r].map((n) => `<span>${n}</span>`).join("");
      nonoEl.appendChild(d);
      for (let c = 0; c < NW; c++) {
        const cell = document.createElement("div");
        cell.className = "cell";
        if (c % 5 === 4 && c !== NW - 1) cell.classList.add("sep-r");
        if (r % 5 === 4 && r !== NH - 1) cell.classList.add("sep-b");
        if (r === 0) cell.classList.add("edge-t");
        if (c === 0) cell.classList.add("edge-l");
        if (r === NH - 1) cell.classList.add("edge-b");
        if (c === NW - 1) cell.classList.add("edge-r");
        cell.dataset.r = r;
        cell.dataset.c = c;
        nonoEl.appendChild(cell);
      }
    }
    $("#nono-next").hidden = true;
    quip(nonoQuip, "");
  }

  function cellEl(r, c) {
    return nonoEl.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);
  }

  function setCell(r, c, v) {
    if (board[r][c] === v) return;
    board[r][c] = v;
    const el = cellEl(r, c);
    el.classList.toggle("filled", v === 1);
    el.classList.toggle("crossed", v === 2);
  }

  function checkNonogram() {
    let ok = true;
    for (let r = 0; r < NH; r++) {
      const done = lineClue(board[r]).join() === rowClues[r].join();
      nonoEl.querySelector(`.clue-row[data-row="${r}"]`).classList.toggle("done", done);
      if (!done) ok = false;
    }
    for (let c = 0; c < NW; c++) {
      const done = lineClue(board.map((row) => row[c])).join() === colClues[c].join();
      nonoEl.querySelector(`.clue-col[data-col="${c}"]`).classList.toggle("done", done);
      if (!done) ok = false;
    }
    if (ok && !nonoSolved) nonogramSolved();
  }

  async function nonogramSolved() {
    nonoSolved = true;
    for (let r = 0; r < NH; r++) for (let c = 0; c < NW; c++) if (board[r][c] === 2) setCell(r, c, 0);
    nonoEl.classList.add("solved");
    quip(nonoQuip, `🫀 Hiện ra rồi: <b>${D.nonogram.title}</b>.<br>Nhịp vẫn đều, tim vẫn khoẻ. Giỏi lắm!`, "ok");
    Confetti.burst({ count: 90 });
    await sleep(1200);
    $("#nono-next").hidden = false;
  }

  // Tô bằng chuột / cảm ứng, có kéo
  let painting = null; // { value }
  nonoEl.addEventListener("contextmenu", (e) => e.preventDefault());
  nonoEl.addEventListener("pointerdown", (e) => {
    if (nonoSolved) return;
    const cell = e.target.closest(".cell");
    if (!cell) return;
    e.preventDefault();
    const r = +cell.dataset.r;
    const c = +cell.dataset.c;
    const mode = e.button === 2 ? "cross" : nonoMode;
    const target = mode === "fill" ? 1 : 2;
    const value = board[r][c] === target ? 0 : target;
    painting = { value };
    nonoEl.setPointerCapture(e.pointerId);
    setCell(r, c, value);
    checkNonogram();
  });
  nonoEl.addEventListener("pointermove", (e) => {
    if (!painting || nonoSolved) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const cell = el && el.closest && el.closest(".cell");
    if (!cell || !nonoEl.contains(cell)) return;
    setCell(+cell.dataset.r, +cell.dataset.c, painting.value);
    checkNonogram();
  });
  const stopPaint = () => (painting = null);
  nonoEl.addEventListener("pointerup", stopPaint);
  nonoEl.addEventListener("pointercancel", stopPaint);

  $$("#screen-c2 .seg-btn").forEach((b) =>
    b.addEventListener("click", () => {
      nonoMode = b.dataset.mode;
      $$("#screen-c2 .seg-btn").forEach((x) => x.classList.toggle("active", x === b));
    })
  );

  $("#nono-hint").addEventListener("click", () => {
    if (nonoSolved) return;
    const teases = D.nonogram.hintTeases;
    if (hintCount < teases.length - 1) {
      quip(nonoQuip, teases[hintCount++]);
      return;
    }
    if (hintCount === teases.length - 1) quip(nonoQuip, teases[hintCount]);
    hintCount++;
    // Ưu tiên sửa ô tô sai, sau đó lộ ra một ô cần tô
    const wrong = [];
    const missing = [];
    for (let r = 0; r < NH; r++)
      for (let c = 0; c < NW; c++) {
        if (board[r][c] === 1 && SOL[r][c] === 0) wrong.push([r, c]);
        else if (board[r][c] !== 1 && SOL[r][c] === 1) missing.push([r, c]);
      }
    const target = wrong.length ? pick(wrong) : pick(missing);
    if (!target) return;
    const [r, c] = target;
    setCell(r, c, SOL[r][c] ? 1 : 2);
    const el = cellEl(r, c);
    el.classList.remove("hinted");
    void el.offsetWidth;
    el.classList.add("hinted");
    if (hintCount > teases.length) {
      quip(nonoQuip, wrong.length ? "Ô nhấp nháy đó tô sai rồi nè 👆" : "Ô nhấp nháy đó cần tô nè 👆");
    }
    checkNonogram();
  });

  $("#nono-reset").addEventListener("click", () => {
    if (nonoSolved) return;
    if (!board.flat().some((v) => v)) return quip(nonoQuip, "Có tô gì đâu mà làm lại 🙄");
    for (let r = 0; r < NH; r++) for (let c = 0; c < NW; c++) setCell(r, c, 0);
    checkNonogram();
    quip(nonoQuip, "Làm lại từ đầu. Bình tĩnh, tự tin, không cay 😌");
  });

  $("#nono-next").addEventListener("click", () => show("end2"));

  enter.c2 = () => {
    hintCount = 0;
    buildNonogram();
    checkNonogram();
  };

  /* ------------------------------------------------------------------
   * KẾT THÚC GIẢ #2: hộp quà lồng hộp quà + loading 99%
   * ---------------------------------------------------------------- */
  let boxStage = 0;
  enter.end2 = () => {
    boxStage = 0;
    const box = $("#giftbox");
    box.textContent = "🎁";
    box.disabled = false;
    box.hidden = false;
    $("#giftbox-label").innerHTML = "Bấm vào hộp quà để mở";
    $("#end2-loading").hidden = true;
    $("#end2-btn").hidden = true;
    Confetti.rain(2.5);
  };
  $("#giftbox").addEventListener("click", async () => {
    const box = $("#giftbox");
    const label = $("#giftbox-label");
    box.disabled = true;
    shake(box);
    await sleep(600);
    if (boxStage === 0) {
      boxStage = 1;
      box.textContent = "📦";
      label.innerHTML = "Bên trong là… <b>một hộp nhỏ hơn.</b><br>Mở tiếp đi.";
      box.disabled = false;
    } else if (boxStage === 1) {
      boxStage = 2;
      box.textContent = "✉️";
      label.innerHTML = "Bên trong là một lá thư:<br><em>“Quà đang được chuyển tới, vui lòng chờ…”</em>";
      await sleep(1200);
      runFakeLoading();
    }
  });

  async function runFakeLoading() {
    const wrap = $("#end2-loading");
    const fillEl = $("#end2-fill");
    const text = $("#end2-loading-text");
    wrap.hidden = false;
    wrap.classList.remove("error");
    const steps = [
      [12, "Đang gói quà…"],
      [34, "Đang thắt nơ…"],
      [58, "Đang đo huyết áp người nhận…"],
      [77, "Đang kiểm tra chứng chỉ…"],
      [92, "Sắp xong rồi…"],
      [99, "Sắp xong rồi…"],
    ];
    for (const [p, t] of steps) {
      fillEl.style.width = p + "%";
      text.textContent = `${t} ${p}%`;
      await sleep(p === 99 ? 2600 : 750);
    }
    wrap.classList.add("error");
    text.innerHTML =
      "<b>Lỗi 403:</b> Người nhận chưa có chứng chỉ hành nghề 🩺<br>Vui lòng vượt qua kỳ thi thuật ngữ y khoa để nhận quà.";
    await sleep(800);
    $("#end2-btn").hidden = false;
  }
  $("#end2-btn").addEventListener("click", () => show("c3"));

  /* ------------------------------------------------------------------
   * THỬ THÁCH 3: NỐI THUẬT NGỮ (2 hiệp)
   * ---------------------------------------------------------------- */
  const PAIR_COLORS = ["#ff6b8b", "#ffc96b", "#7ee0c3", "#9fb4ff", "#e39bff", "#ff9a6b", "#6bd4ff", "#c8f06b"];
  let mRound = 1;
  let mPairs = [];
  let mMatched = new Map(); // id -> colorIdx
  let mSel = null; // { side, id, el }
  let mWrong = 0;
  let mLocked = false;
  const matchEl = $("#match");
  const mQuip = $("#match-quip");

  function pickRound1() {
    // Trộn đều các chuyên khoa
    const byTag = {};
    D.matching.round1.forEach((p) => (byTag[p.tag] = byTag[p.tag] || []).push(p));
    const pools = Object.values(byTag).map(shuffle);
    const out = [];
    let i = 0;
    while (out.length < D.matching.round1Count && pools.some((p) => p.length)) {
      const pool = pools[i++ % pools.length];
      if (pool.length) out.push(pool.pop());
    }
    return out;
  }

  function startRound(n) {
    mRound = n;
    mMatched = new Map();
    mSel = null;
    mLocked = false;
    const pairs = n === 1 ? pickRound1() : shuffle(D.matching.round2).slice(0, D.matching.round2Count);
    mPairs = pairs.map((p, i) => ({ ...p, id: i }));

    $("#match-title").textContent = n === 1 ? "Nối thuật ngữ · Hiệp 1" : "Nối thuật ngữ · Hiệp 2";
    $("#match-sub").textContent =
      n === 1
        ? "Nối thuật ngữ tiếng Anh với nghĩa tiếng Việt. Tim mạch, huyết học, hô hấp… trộn hết rồi đó."
        : "Nối chữ viết tắt với tên đầy đủ. Đi lâm sàng là gặp mỗi ngày đó nha.";
    $("#match-total").textContent = mPairs.length;
    $("#match-next").hidden = true;
    matchEl.classList.toggle("abbr", n === 2);
    quip(mQuip, "");

    const left = $("#match-left");
    const right = $("#match-right");
    left.innerHTML = "";
    right.innerHTML = "";
    shuffle(mPairs).forEach((p) => left.appendChild(matchItem("L", p.id, p.en)));
    shuffle(mPairs).forEach((p) => right.appendChild(matchItem("R", p.id, p.vi)));
    updateMatchStats();
    requestAnimationFrame(drawLines);
  }

  function matchItem(side, id, text) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "m-item";
    b.dataset.side = side;
    b.dataset.id = id;
    b.textContent = text;
    b.addEventListener("click", () => onMatchClick(side, id, b));
    return b;
  }

  async function onMatchClick(side, id, el) {
    if (mLocked || mMatched.has(id)) return;
    if (!mSel || mSel.side === side) {
      if (mSel) mSel.el.classList.remove("active");
      if (mSel && mSel.el === el) {
        mSel = null;
        return;
      }
      mSel = { side, id, el };
      el.classList.add("active");
      return;
    }
    const other = mSel;
    mSel = null;
    other.el.classList.remove("active");
    if (other.id === id) {
      const colorIdx = mMatched.size % PAIR_COLORS.length;
      mMatched.set(id, colorIdx);
      [other.el, el].forEach((x) => {
        x.classList.add("matched");
        x.style.setProperty("--pair", PAIR_COLORS[colorIdx]);
      });
      drawLines(id);
      updateMatchStats();
      if (mMatched.size === mPairs.length) roundComplete();
    } else {
      mWrong++;
      mLocked = true;
      [other.el, el].forEach((x) => x.classList.add("wrong"));
      quip(mQuip, D.matching.wrongQuips[(mWrong - 1) % D.matching.wrongQuips.length], "err");
      updateMatchStats();
      await sleep(650);
      [other.el, el].forEach((x) => x.classList.remove("wrong"));
      mLocked = false;
    }
  }

  function updateMatchStats() {
    $("#match-done").textContent = mMatched.size;
    $("#match-wrong").textContent = mWrong;
  }

  function drawLines(newId) {
    const svg = $("#match-lines");
    const box = matchEl.getBoundingClientRect();
    svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    svg.innerHTML = "";
    mMatched.forEach((colorIdx, id) => {
      const l = matchEl.querySelector(`.m-item[data-side="L"][data-id="${id}"]`).getBoundingClientRect();
      const r = matchEl.querySelector(`.m-item[data-side="R"][data-id="${id}"]`).getBoundingClientRect();
      const x1 = l.right - box.left;
      const y1 = l.top + l.height / 2 - box.top;
      const x2 = r.left - box.left;
      const y2 = r.top + r.height / 2 - box.top;
      const mx = (x1 + x2) / 2;
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`);
      path.setAttribute("stroke", PAIR_COLORS[colorIdx]);
      if (id === newId) {
        path.setAttribute("pathLength", "1");
        path.classList.add("new");
      }
      svg.appendChild(path);
    });
  }
  addEventListener("resize", () => current === "c3" && drawLines());

  async function roundComplete() {
    mLocked = true;
    const next = $("#match-next");
    if (mRound === 1) {
      Confetti.burst({ count: 70 });
      quip(mQuip, "🎉 Xong rồi! Nhận quà thôi!<br><small>…ủa khoan, ai nói chỉ có 1 hiệp? 🙃</small>", "ok");
      await sleep(900);
      next.textContent = "Vào hiệp 2 😮‍💨";
      next.hidden = false;
      next.onclick = () => startRound(2);
    } else {
      Confetti.burst({ count: 120 });
      const verdict =
        mWrong === 0 ? "Không sai câu nào. Giỏi vậy ai chơi lại 😳"
        : mWrong <= 3 ? `Sai ${mWrong} câu thôi, vậy là đậu rồi!`
        : `Sai ${mWrong} câu… nhưng hôm nay sinh nhật nên cho qua 😌`;
      quip(mQuip, `🩺 Chứng chỉ hành nghề: <b>ĐÃ CẤP</b>.<br>${verdict}`, "ok");
      await sleep(900);
      next.textContent = "Lần này hết thật chưa? 🥺";
      next.hidden = false;
      next.onclick = () => show("final");
    }
  }

  enter.c3 = () => {
    mWrong = 0;
    startRound(1);
  };

  /* ------------------------------------------------------------------
   * LỜI CHÚC THẬT
   * ---------------------------------------------------------------- */
  enter.final = () => {
    Confetti.burst({ count: 200, spread: 1.2 });
    setTimeout(() => Confetti.rain(4), 500);
  };
  $("#final-btn").addEventListener("click", () => show("gifts"));

  /* ------------------------------------------------------------------
   * CHỌN QUÀ
   * ---------------------------------------------------------------- */
  function giftVisual(g, cls = "") {
    return g.image
      ? `<img class="gift-img ${cls}" src="${escapeHtml(g.image)}" alt="${escapeHtml(g.name)}" loading="lazy" />`
      : `<div class="gift-img gift-emoji ${cls}">${escapeHtml(g.emoji || "🎁")}</div>`;
  }

  function giftLink(g) {
    const url = new URL(location.href);
    url.search = "";
    url.hash = "";
    url.searchParams.set(C.GIFT_PARAM, g.id);
    url.searchParams.set(C.GIFT_NAME_PARAM, g.name);
    return url.toString();
  }

  function getChosen() {
    const id = store.get(GIFT_KEY);
    return C.GIFTS.find((g) => g.id === id) || null;
  }
  function setChosen(g) {
    if (g) store.set(GIFT_KEY, g.id);
    else store.remove(GIFT_KEY);
  }

  function renderGifts() {
    const chosen = getChosen();
    const grid = $("#gift-grid");
    grid.innerHTML = "";
    C.GIFTS.forEach((g, i) => {
      const card = document.createElement("article");
      card.className = "gift-card" + (chosen && chosen.id === g.id ? " is-chosen" : "") + (chosen && chosen.id !== g.id ? " is-dim" : "");
      card.style.animationDelay = i * 90 + "ms";
      card.innerHTML = `
        ${giftVisual(g)}
        <div class="gift-info">
          <h3>${escapeHtml(g.name)}</h3>
          <p>${escapeHtml(g.description || "")}</p>
          ${g.link ? `<a class="gift-link" href="${escapeHtml(g.link)}" target="_blank" rel="noopener">Xem trên Shopee ↗</a>` : ""}
        </div>
        <button class="btn ${chosen && chosen.id === g.id ? "btn-ghost" : "btn-primary"} btn-block" type="button" ${chosen ? "disabled" : ""}>
          ${chosen && chosen.id === g.id ? "✓ Đã chọn" : "Chọn món này"}
        </button>`;
      card.querySelector("button").addEventListener("click", () => confirmGift(g));
      grid.appendChild(card);
    });

    const panel = $("#chosen-panel");
    if (chosen) {
      panel.hidden = false;
      $("#chosen-gift").innerHTML = `${giftVisual(chosen, "small")}<div><h3>${escapeHtml(chosen.name)}</h3><p>${escapeHtml(chosen.description || "")}</p></div>`;
      $("#share-link").value = giftLink(chosen);
      $("#share-link-btn").hidden = !navigator.share;
    } else panel.hidden = true;
  }

  function confirmGift(g) {
    openModal({
      emoji: g.emoji || "🎁",
      title: `Chọn “${g.name}”?`,
      text: "Chọn rồi là chốt đơn, không đổi được đâu nha. (Thật đó.)",
      ok: "Chốt!",
      onOk: () => {
        setChosen(g);
        renderGifts();
        Confetti.burst({ count: 160 });
        toast("Đã chọn! Giờ gửi link đi nè 👇");
        setTimeout(() => $("#chosen-panel").scrollIntoView({ behavior: "smooth", block: "center" }), 150);
      },
    });
  }

  $("#copy-link").addEventListener("click", async () => {
    const input = $("#share-link");
    try {
      await navigator.clipboard.writeText(input.value);
    } catch (e) {
      input.select();
      document.execCommand("copy");
    }
    toast("Đã sao chép link ✓");
  });

  $("#share-link-btn").addEventListener("click", async () => {
    const g = getChosen();
    if (!g || !navigator.share) return;
    try {
      await navigator.share({ title: "Quà sinh nhật", text: `Mình chọn: ${g.name} 🎁`, url: giftLink(g) });
    } catch (e) {}
  });

  let changeTries = 0;
  $("#change-gift").addEventListener("click", () => {
    changeTries++;
    if (changeTries === 1) {
      toast("Đã nói là không đổi được mà 😤");
      return;
    }
    openModal({
      emoji: "🙄",
      title: "Đổi ý thật hả?",
      text: "Thôi được rồi, lần này thôi đó.",
      ok: "Cho đổi đi mà",
      onOk: () => {
        changeTries = 0;
        setChosen(null);
        renderGifts();
      },
    });
  });

  $("#replay").addEventListener("click", () => {
    $(".envelope").classList.remove("open");
    show("intro");
  });

  enter.gifts = renderGifts;

  /* ------------------------------------------------------------------
   * MODAL
   * ---------------------------------------------------------------- */
  let modalOk = null;
  function openModal({ emoji, title, text, ok, onOk }) {
    $("#modal-emoji").textContent = emoji;
    $("#modal-title").textContent = title;
    $("#modal-text").textContent = text;
    $("#modal-ok").textContent = ok || "OK";
    modalOk = onOk;
    $("#modal").hidden = false;
    $("#modal-ok").focus();
  }
  function closeModal() {
    $("#modal").hidden = true;
    modalOk = null;
  }
  $("#modal-ok").addEventListener("click", () => {
    const fn = modalOk;
    closeModal();
    if (fn) fn();
  });
  $("#modal-cancel").addEventListener("click", closeModal);
  $("#modal [data-close]").addEventListener("click", closeModal);
  addEventListener("keydown", (e) => e.key === "Escape" && !$("#modal").hidden && closeModal());

  /* ------------------------------------------------------------------
   * TRANG NHẬN QUÀ (khi mở link ?gift=...)
   * ---------------------------------------------------------------- */
  enter.claim = () => {
    const id = params.get(C.GIFT_PARAM);
    const nameParam = params.get(C.GIFT_NAME_PARAM);
    const g = C.GIFTS.find((x) => x.id === id) || C.GIFTS.find((x) => x.name === nameParam);
    const body = $("#claim-body");
    const home = new URL(location.href);
    home.search = "";
    $("#claim-home").href = home.toString();

    if (!g && !nameParam) {
      body.innerHTML = `<div class="gift-img gift-emoji">❓</div><h2>Không tìm thấy quà</h2><p class="sub">Link có vẻ bị thiếu hoặc sai.</p>`;
      return;
    }
    const name = g ? g.name : nameParam;
    body.innerHTML = `
      ${g ? giftVisual(g) : `<div class="gift-img gift-emoji">🎁</div>`}
      <p class="eyebrow">${escapeHtml(C.RECIPIENT_NAME)} đã chọn</p>
      <h2 class="claim-name">${escapeHtml(name)}</h2>
      ${g && g.description ? `<p class="sub">${escapeHtml(g.description)}</p>` : ""}
      <dl class="claim-meta">
        <div><dt>Mã quà</dt><dd>${escapeHtml(id || "—")}</dd></div>
        <div><dt>Ngày</dt><dd>${new Date().toLocaleDateString("vi-VN")}</dd></div>
      </dl>
      ${g && g.link ? `<a class="btn btn-primary btn-block" href="${escapeHtml(g.link)}" target="_blank" rel="noopener">Mở trên Shopee ↗</a>` : ""}
      ${!g ? `<p class="tip">Không khớp quà nào trong file cấu hình, đang hiện tên lấy từ link.</p>` : ""}
    `;
    Confetti.burst({ count: 100 });
  };

  /* ------------------------------------------------------------------
   * DEV: ?dev để nhảy nhanh giữa các màn, ?reset để xoá tiến độ
   * ---------------------------------------------------------------- */
  if (params.has("reset")) {
    store.remove(STORE_KEY);
    store.remove(GIFT_KEY);
  }
  const DEV_SCREENS = ["intro", "story", "c1", "end1", "c2", "end2", "c3", "final", "gifts"];
  // ?dev=gifts (hoặc final, c2…) để mở thẳng màn đó
  const devStart = DEV_SCREENS.includes(params.get("dev")) ? params.get("dev") : null;
  if (params.has("dev")) {
    const panel = $("#dev-panel");
    panel.hidden = false;
    DEV_SCREENS.forEach((s) => {
      const b = document.createElement("button");
      b.textContent = s;
      b.addEventListener("click", () => {
        current = null;
        show(s);
      });
      panel.appendChild(b);
    });
  }

  /* ------------------------------------------------------------------
   * KHỞI ĐỘNG
   * ---------------------------------------------------------------- */
  if (params.has(C.GIFT_PARAM) || params.has(C.GIFT_NAME_PARAM)) show("claim");
  else show(devStart || "intro");
})();
