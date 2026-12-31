(() => {
  "use strict";

  const one = (s, p = document) => p.querySelector(s);
  const all = (s, p = document) => [...p.querySelectorAll(s)];

  const form = one(".moushikomi form");
  const kanryo = one(".kanryo");
  const matome = one(".matome");
  const denwa = form.elements.denwa;
  const doui = form.elements.doui;
  const ran = all("[data-kara]", form);

  /* ---- 希望の内容で変わる所 ---- */

  const kirikae = () => {
    const kibou = form.elements.kibou.value;
    all("[data-nagare]").forEach((e) => { e.hidden = kibou !== "ryouhou" && kibou !== e.dataset.nagare; });

    const hitsuyou = kibou !== denwa.closest(".ran").dataset.nini;
    const shirushi = one("small", denwa.closest(".ran"));
    denwa.required = hitsuyou;
    shirushi.className = hitsuyou ? "hissu" : "nini";
    shirushi.textContent = hitsuyou ? "必須" : "任意";
    one("#denwa-hosoku").hidden = !hitsuyou;
    setsumei(denwa.closest(".ran"));

    all("[data-kiyaku]", form).forEach((e) => { e.hidden = !hitsuyou; });
    doui.closest(".ran").dataset.kara = `${hitsuyou ? "利用規約と|" : ""}個人情報の|取扱いを|お読みのうえ、|同意いただける|場合は|チェックを|入れてください。`;
  };

  /* ---- 確かめ ---- */

  const hankaku = (v) => v.trim()
    .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/[‐‑–—−ーｰ－]/g, "-");

  const MAIL = /^[!-?A-~]+@(?:[A-Za-z0-9-]+\.)+[A-Za-z0-9-]{2,}$/;

  const machigai = (r) => {
    const { kara, katachi, keta } = r.dataset;
    const e = one("input", r);
    if (e.type === "radio") return form.elements[e.name].value ? "" : kara;
    if (e.type === "checkbox") return e.checked ? "" : kara;
    if (e.type === "email") e.value = e.value.trim();
    if (e.type === "tel") e.value = hankaku(e.value);
    if (!e.value.trim()) return e.required ? kara : "";
    if (e.type === "email") return MAIL.test(e.value) ? "" : katachi;
    if (e.type === "tel") {
      if (!/^[\d-]+$/.test(e.value)) return katachi;
      return [10, 11].includes(e.value.replaceAll("-", "").length) ? "" : keta;
    }
    return "";
  };

  /* ---- 知らせ ---- */

  // ラジオボタンの組は、1つずつでなく組の全体に間違いの印を付ける
  const saki = (r) => (r.matches("fieldset") ? r : one("input", r));

  const setsumei = (r) => {
    const id = all(".ayamari, .hosoku", r).filter((e) => !e.hidden).map((e) => e.id).join(" ");
    if (id) saki(r).setAttribute("aria-describedby", id);
    else saki(r).removeAttribute("aria-describedby");
  };

  // Safariは文節での改行に対応していないので、属性の「|」で分けた文節ごとに囲む
  const wakeru = (bun) => bun.split("|").map((ku) => {
    const e = document.createElement("span");
    e.className = "nwp";
    e.textContent = ku;
    return e;
  });

  const shimesu = (r, bun = machigai(r)) => {
    const ayamari = one(".ayamari", r);
    ayamari.replaceChildren(...(bun ? wakeru(bun) : []));
    ayamari.hidden = !bun;
    r.classList.toggle("chigai", Boolean(bun));
    if (bun) saki(r).setAttribute("aria-invalid", "true");
    else saki(r).removeAttribute("aria-invalid");
    setsumei(r);
    return bun;
  };

  const idou = (r) => {
    const e = one("input:checked", r) || one("input", r);
    r.scrollIntoView();
    e.focus({ preventScroll: true });
  };

  const matomeru = () => {
    const nokori = ran.filter((r) => r.matches(".chigai"));
    matome.hidden = !nokori.length;
    one("b", matome).textContent = nokori.length;
    one("ul", matome).replaceChildren(...nokori.map((r) => {
      const a = document.createElement("a");
      a.href = `#${one("input", r).id}`;
      a.append(...one(".ayamari", r).cloneNode(true).childNodes);
      a.addEventListener("click", (e) => {
        e.preventDefault();
        idou(r);
      });
      const li = document.createElement("li");
      li.append(a);
      return li;
    }));
    return nokori.length;
  };

  /* ---- 送信のあとの確かめ直し ---- */

  let oshita = false;
  let yubi = false;
  addEventListener("pointerdown", () => { yubi = true; }, true);
  ["pointerup", "pointercancel"].forEach((na) => addEventListener(na, () => { yubi = false; }, true));

  // 欄を離れた時に知らせを消すと下の部品が上へずれ、押しかけたボタンから指が外れる。押し終わるまで待つ
  const naoshi = (r) => {
    if (!oshita) return;
    const suru = () => setTimeout(() => {
      shimesu(r);
      matomeru();
    });
    if (yubi) addEventListener("pointerup", suru, { once: true });
    else suru();
  };

  form.addEventListener("focusout", (e) => {
    const r = e.target.closest("[data-kara]");
    if (r && !e.target.matches("[type=radio], [type=checkbox]")) naoshi(r);
  });
  form.addEventListener("change", (e) => {
    if (e.target.name === "kibou") {
      const mae = doui.closest(".ran").dataset.kara;
      kirikae();
      // 読んでいない規約への同意を残さないよう、同意する相手が変わったらチェックを外す
      if (doui.closest(".ran").dataset.kara !== mae) doui.checked = false;
      naoshi(denwa.closest(".ran"));
      naoshi(doui.closest(".ran"));
    }
    if (e.target.matches("[type=radio], [type=checkbox]")) naoshi(e.target.closest("[data-kara]"));
  });

  /* ---- 送信と完了 ---- */

  const utsuru = (hako, midashi) => {
    hako.scrollIntoView();
    midashi.focus({ preventScroll: true });
  };

  // 送信していないのに「お申し込み後の流れ」が隣に残らないよう、完了の間は流れの欄も隠す
  const kanryoGamen = (sunda) => {
    form.hidden = sunda;
    one(".nagare").hidden = sunda;
    kanryo.hidden = !sunda;
  };

  const okuru = one("[type=submit]", form);

  const kanryoHe = (bun) => {
    if (bun) one("h2", kanryo).textContent = bun;
    kanryoGamen(true);
    utsuru(kanryo, one("h2", kanryo));
  };

  form.addEventListener("submit", (e) => {
    oshita = true;
    one("p", matome).hidden = false;
    ran.forEach((r) => shimesu(r));
    if (matomeru()) {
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

  one("button", kanryo).addEventListener("click", () => {
    oshita = false;
    kanryoGamen(false);
    utsuru(form, one("h2", form));
  });

  const okurenai = (bun) => {
    const li = document.createElement("li");
    li.textContent = bun;
    one("ul", matome).replaceChildren(li);
    one("p", matome).hidden = true;
    matome.hidden = false;
  };

  form.addEventListener("wpcf7submit", (e) => {
    okuru.disabled = false;
    const { status, message, invalid_fields: chigai = [] } = e.detail.apiResponse;
    if (status === "mail_sent") {
      kanryoHe(message);
      return;
    }
    chigai.forEach(({ field, message: bun }) => {
      const r = ran.find((x) => one("input", x).name === field);
      if (r) shimesu(r, bun);
    });
    if (!matomeru()) okurenai(message);
    utsuru(matome, matome);
  });
  // 通信が切れると、プラグインは wpcf7submit を出さずに止まる。ボタンが押せないままにならないよう、ここで受ける
  window.addEventListener("unhandledrejection", (e) => {
    if (form.hidden || !okuru.disabled) return;
    e.preventDefault();
    okuru.disabled = false;
    okurenai(form.dataset.shippai);
    utsuru(matome, matome);
  });
  // 送信が済むとプラグインが入力を消し、希望の内容も初めの選択に戻る
  form.addEventListener("reset", () => setTimeout(kirikae));

  // 規約を読んで戻った時は、アドレスの指定より、本人が選び直した希望を残す
  const modotta = performance.getEntriesByType("navigation")[0]?.type === "back_forward";
  if (!modotta && new URLSearchParams(location.search).get("kibou") === "shiryo") form.elements.kibou.value = "shiryo";
  form.noValidate = true;
  one("[type=submit]", form).disabled = false;
  kirikae();
  // ブラウザが入力を戻すのは読み込みのあとなので、選んだ升へもう一度合わせる
  addEventListener("pageshow", kirikae);
})();
