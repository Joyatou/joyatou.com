(() => {
  "use strict";
  const one = (s, p = document) => p.querySelector(s);
  const all = (s, p = document) => [...p.querySelectorAll(s)];

  // JavaScriptが動かない時も答えを読めるよう、HTMLでは開いておき、ここで閉じる
  const tojiru = all(".faq details, details[data-tojiru]");
  tojiru.forEach((d) => { d.open = false; });
  let hiraita = [];
  addEventListener("beforeprint", () => {
    hiraita = all("main details").filter((d) => !d.open);
    hiraita.forEach((d) => { d.open = true; });
  });
  addEventListener("afterprint", () => hiraita.forEach((d) => { d.open = false; }));

  const menu = one(".sp-menu");
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.open) { menu.open = false; one("summary", menu).focus(); }
  });

  // 5×7の点の数字。打刻機の印字の形
  const TEN = {"0": "01110100011001110101110011000101110", "1": "00100011000010000100001000010001110", "2": "01110100010000100110010001000011111", "3": "11111000100010000010000011000101110", "4": "00010001100101010010111110001000010", "5": "11111100001111000001000011000101110", "6": "00110010001000011110100011000101110", "7": "11111000010001000100010000100001000", "8": "01110100011000101110100011000101110", "9": "01110100011000101111000010001001100"};
  const tenD = (t) => {
    let x = 0;
    let d = "";
    const maru = (a, b) => { d += `M${a * 10 + 1} ${b * 10 + 5}a4 4 0 1 0 8 0a4 4 0 1 0-8 0`; };
    [...t].forEach((c) => {
      if (c === ",") {
        maru(x, 6);
        maru(x, 7);
        x += 2;
        return;
      }
      // 1だけ幅が3点なので、左の空きを1点つめる
      const hosoi = c === "1" ? 1 : 0;
      [...TEN[c]].forEach((v, i) => { if (v === "1") maru(x + (i % 5) - hosoi, Math.floor(i / 5)); });
      x += hosoi ? 4 : 6;
    });
    return { d, haba: (x - 1) * 10 };
  };

  const keisan = one(".keisan");
  if (keisan) {
    const suji = one("[type=number]", keisan);
    const subu = one("[type=range]", keisan);
    const tanka = JSON.parse(keisan.dataset.tanka);
    const en = (v) => `${v.toLocaleString("ja-JP")}円`;
    // 導入する会社の大半は100名までなので、つまみは100名までを1名ずつ、その先を5名ずつ動かす
    const tsumami = (n) => (n <= 100 ? n : 100 + Math.round((n - 100) / 5));
    const ninzu = (v) => (v <= 100 ? v : 100 + (v - 100) * 5);
    const gyo = (na, n, tanka) => {
      const e = one(`[data-gyo="${na}"]`, keisan);
      if (e) {
        e.hidden = !n;
        all("[data-n]", e).forEach((x) => { x.textContent = n; });
        all("[data-kin]", e).forEach((x) => { x.textContent = en(n * tanka); });
      }
      return n * tanka;
    };
    const koshin = () => {
      const n = Number(suji.value);
      const over = n > 500;
      const ok = suji.value !== "" && Number.isInteger(n) && n >= 1 && !over;
      one(".shirase", keisan).textContent = ok ? "" : over ? "501名以上の場合は、お問い合わせください。" : "1名以上の整数で入力してください。";
      suji.setAttribute("aria-invalid", !ok);
      all("[data-toi]", keisan).forEach((e) => { e.hidden = !over; });
      all("[data-moushikomi]", keisan).forEach((e) => { e.hidden = over; });
      keisan.toggleAttribute("data-nashi", !ok);
      subu.value = tsumami(Math.min(Math.max(n || 1, 1), 500));
      subu.setAttribute("aria-valuetext", `${ninzu(Number(subu.value))}名`);
      subu.style.setProperty("--ima", (subu.value - 1) / 179);
      let kei = 0;
      if (ok) {
        kei = tanka.kihon + gyo("juichi", Math.max(0, n - 10), tanka.juichi);
        all("[type=checkbox]", keisan).forEach((c) => { kei += gyo(c.name, c.checked ? n : 0, tanka.option); });
        all("[data-nin]", keisan).forEach((e) => { e.textContent = n; });
      }
      one("output", keisan).textContent = ok ? en(kei) : "—";
      if (ok) {
        const { d, haba } = tenD(kei.toLocaleString("ja-JP"));
        const svg = one("[data-ten] svg", keisan);
        svg.setAttribute("viewBox", `0 0 ${haba} 80`);
        one("path", svg).setAttribute("d", d);
      }
    };
    suji.addEventListener("input", koshin);
    subu.addEventListener("input", () => { suji.value = ninzu(Number(subu.value)); koshin(); });
    keisan.addEventListener("change", (e) => { if (e.target.type === "checkbox") koshin(); });
    keisan.addEventListener("submit", (e) => e.preventDefault());
    koshin();
  }

  const uchi = one(".uchi");
  if (uchi) {
    // 実際の時刻で動かすと実働が0:00になって集計を見せられないので、見本の1日で進める
    const ICHINICHI = {
      mae: { na: "出勤前", btn: "出勤", setsumei: "※打刻の記録は送信されません。" },
      chu: { na: "出勤しました", btn: "退勤", setsumei: "※「退勤」を押すと、18:45に退勤した例を表示します。" },
      go: { na: "退勤しました", btn: "", setsumei: "※実働は休憩1:00を除いた時間です。" },
    };
    const btn = one("button.dakoku", uchi);
    const mou = one(".mou", uchi);
    const kaeru = (j) => {
      uchi.dataset.kinmu = j;
      one("[data-jotai]", uchi).textContent = ICHINICHI[j].na;
      one("[data-setsumei]", uchi).textContent = ICHINICHI[j].setsumei;
      all("[data-hyo]", uchi).forEach((e) => { e.hidden = e.dataset.hyo !== j; });
      btn.textContent = ICHINICHI[j].btn;
      btn.hidden = j === "go";
      mou.hidden = j !== "go";
    };
    btn.addEventListener("click", () => {
      kaeru(uchi.dataset.kinmu === "mae" ? "chu" : "go");
      if (btn.hidden) mou.focus({ preventScroll: true });
    });
    mou.addEventListener("click", () => {
      kaeru("mae");
      btn.focus({ preventScroll: true });
    });
    let mukashi = "mae";
    addEventListener("beforeprint", () => { mukashi = uchi.dataset.kinmu; kaeru("mae"); });
    addEventListener("afterprint", () => kaeru(mukashi));
  }
})();
