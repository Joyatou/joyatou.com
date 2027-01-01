(() => {
  "use strict";

  const form = document.querySelector("form");
  const kanryo = document.querySelector(".kanryo");
  const matome = form.querySelector(".matome");
  const f = form.elements;
  const ran = (id) => document.getElementById(`ran-${id}`);

  const kyushinbi = JSON.parse(form.closest("[data-kyushin]").dataset.kyushin);

  const yobi = (v) => new Date(`${v}T00:00`).getDay();
  const kyushin = (v) => {
    const tsukihi = v.slice(5);
    const [hajime, owari] = kyushinbi.nenmatsu;
    const nenmatsu = hajime > owari ? tsukihi >= hajime || tsukihi <= owari : tsukihi >= hajime && tsukihi <= owari;
    return kyushinbi.teikyu.includes(yobi(v)) || kyushinbi.shukujitsu.includes(v) || nenmatsu;
  };
  const kyou = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  // 全角の数字と長音で打たれた番号は、直してもらわずにこちらで半角へそろえる
  const hankaku = (v) =>
    v.trim().replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/[‐‑–—−ーｰ－]/g, "-");
  const MAIL = /^[!-?A-~]+@(?:[A-Za-z0-9-]+\.)+[A-Za-z0-9-]{2,}$/;
  const toiawase = () => f.yoken.value === "toiawase";

  // 第1希望から第3希望までの、日付と時間帯
  const BAN = ["", "2", "3"];
  const nichiji = (n) => `${f[`hi${n}`].value} ${f[`jikantai${n}`].value}`;
  const hiduke = (n) => (d) => {
    const v = f[`hi${n}`].value;
    if (toiawase()) return "";
    if (!v) return f[`jikantai${n}`].value ? d.kara : "";
    if (v <= kyou()) return d.sugita;
    if (kyushin(v)) return d.yasumi;
    return BAN.slice(0, BAN.indexOf(n)).some((mae) => nichiji(mae) === nichiji(n)) ? d.kasanari : "";
  };
  const jikantai = (n) => (d) => {
    const v = f[`hi${n}`].value;
    return !toiawase() && f[`jikantai${n}`].value === "yugata" && v && yobi(v) === 6 ? d.doyo : "";
  };

  const machigai = {
    yoken: (d) => (f.yoken.value ? "" : d.kara),
    onamae: (d) => (f.onamae.value.trim() ? "" : d.kara),
    mail: (d) => {
      const v = (f.mail.value = f.mail.value.trim());
      if (!v) return f[d.dochira]?.value.trim() ? "" : d.kara;
      return MAIL.test(v) ? "" : d.katachi;
    },
    denwa: (d) => {
      const v = (f.denwa.value = hankaku(f.denwa.value));
      if (!v) return "";
      if (!/^[\d-]+$/.test(v)) return d.katachi;
      return [10, 11].includes(v.replaceAll("-", "").length) ? "" : d.keta;
    },
    ...Object.fromEntries(BAN.flatMap((n) => [[`hi${n}`, hiduke(n)], [`jikantai${n}`, jikantai(n)]])),
    naiyo: (d) => (toiawase() && !f.naiyo.value.trim() ? d.kara : ""),
    doui: (d) => (f.doui.checked ? "" : d.kara),
  };
  const JUN = Object.keys(machigai);

  // ラジオボタンの組は、1つずつでなく組の全体に間違いの印を付ける
  const aite = (id) => (ran(id).matches("fieldset") ? ran(id) : f[id]);

  const shimesu = (id, bun = machigai[id](ran(id).dataset)) => {
    const r = ran(id);
    const p = document.getElementById(`${id}-ayamari`);
    p.textContent = bun;
    p.hidden = !bun;
    r.classList.toggle("chigai", Boolean(bun));
    aite(id).toggleAttribute("aria-invalid", false);
    if (bun) aite(id).setAttribute("aria-invalid", "true");
    const setsumei = [document.getElementById(`${id}-hosoku`) ?? r.closest("#ran-kibo")?.querySelector("#kibo-hosoku"), bun && p].filter(Boolean).map((e) => e.id).join(" ");
    if (setsumei) aite(id).setAttribute("aria-describedby", setsumei);
    else aite(id).removeAttribute("aria-describedby");
    return bun;
  };

  const kirikae = () => {
    ran("kibo").hidden = toiawase();
    f.naiyo.required = toiawase();
    const shirushi = ran("naiyo").querySelector("small");
    shirushi.className = toiawase() ? "hissu" : "";
    shirushi.textContent = toiawase() ? "必須" : "任意";
  };

  // 欄を離れた時に知らせを消すと下の部品が上へずれ、押しかけたボタンから指が外れる。押し終わるまで待つ
  let oshita = false;
  let yubi = false;
  addEventListener("pointerdown", () => { yubi = true; }, true);
  ["pointerup", "pointercancel"].forEach((na) => addEventListener(na, () => { yubi = false; }, true));
  const naosu = () => {
    if (!oshita) return;
    const suru = () => setTimeout(() => { matome.hidden = !JUN.map((id) => shimesu(id)).some(Boolean); });
    if (yubi) addEventListener("pointerup", suru, { once: true });
    else suru();
  };
  form.addEventListener("change", (e) => {
    if (e.target.name === "yoken") kirikae();
    naosu();
  });

  const utsuru = (hako, saki) => {
    hako.scrollIntoView();
    saki.focus({ preventScroll: true });
  };
  const kanryoGamen = (sunda) => {
    form.hidden = sunda;
    kanryo.hidden = !sunda;
  };

  const okuru = form.querySelector("[type=submit]");
  const mitei = matome.innerHTML;
  const kanryoHe = (bun) => {
    if (bun) kanryo.querySelector("h2").textContent = bun;
    kanryoGamen(true);
    utsuru(kanryo, kanryo.querySelector("h2"));
  };
  const okurenai = (bun) => {
    matome.textContent = bun;
    matome.hidden = false;
    utsuru(matome, matome);
  };

  form.addEventListener("submit", (e) => {
    oshita = true;
    matome.innerHTML = mitei;
    const aru = JUN.map((id) => shimesu(id)).some(Boolean);
    matome.hidden = !aru;
    if (aru) {
      // フォームのプラグインも同じ送信を待っているので、間違いが残っている間はそこまで届かせない
      e.preventDefault();
      e.stopImmediatePropagation();
      utsuru(matome, matome);
    } else if ("mihon" in kanryo.dataset) {
      e.preventDefault();
      kanryoHe();
    } else {
      okuru.disabled = true;
    }
  });
  form.addEventListener("wpcf7submit", (e) => {
    okuru.disabled = false;
    const { status, message, invalid_fields: chigai = [] } = e.detail.apiResponse;
    if (status === "mail_sent") {
      kanryoHe(message);
      return;
    }
    chigai.forEach(({ field, message: bun }) => shimesu(field, bun));
    if (chigai.length) {
      matome.innerHTML = mitei;
      matome.hidden = false;
      utsuru(matome, matome);
    } else {
      okurenai(message);
    }
  });
  // 通信が切れると、プラグインは wpcf7submit を出さずに止まる。ボタンが押せないままにならないよう、ここで受ける
  addEventListener("unhandledrejection", (e) => {
    if (form.hidden || !okuru.disabled) return;
    e.preventDefault();
    okuru.disabled = false;
    okurenai(form.dataset.shippai);
  });
  // 送信が済むとプラグインが入力を消し、用件も初めの選択に戻る
  form.addEventListener("reset", () => setTimeout(kirikae));
  kanryo.querySelector("button")?.addEventListener("click", () => {
    oshita = false;
    kanryoGamen(false);
    utsuru(form, form.querySelector("h2"));
  });

  form.noValidate = true;
  form.querySelector("[type=submit]").disabled = false;
  kirikae();
  // ブラウザが入力を戻すのは読み込みのあとなので、選んだ用件へもう一度合わせる
  addEventListener("pageshow", kirikae);
})();
