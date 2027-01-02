(() => {
  "use strict";
  const form = document.querySelector(".wpcf7-form");
  if (!form) return;
  const one = (s, p = form) => p.querySelector(s);
  const all = (s, p = form) => [...p.querySelectorAll(s)];
  const waku = form.closest(".moushi");
  const okuru = one("[type=submit]");
  const matome = one(".wpcf7-response-output");
  const ran = (na) => form.elements[na];
  const hajime = (na) => (ran(na) instanceof RadioNodeList ? ran(na)[0] : ran(na));
  const kimari = (na) => hajime(na).closest(".ran").dataset;
  // 間違いの時の文と、「資料請求」だけで決まりが変わる欄は、HTMLのdata属性に書いてある
  const HITSUYOU = [...new Set(all(".ran[data-kara] [name]").map((e) => e.name))];
  const shiryoDake = () => ran("kibou").value === kimari("kibou").shiryo;

  const machigai = (na) => {
    const { kara, karaShiryo, katachi, keta, nini } = kimari(na);
    const v = na === "doui" ? ran(na).checked : ran(na).value.trim();
    if (!v) {
      if (!shiryoDake()) return kara;
      return nini === undefined ? karaShiryo ?? kara : "";
    }
    if (na === "mail") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : katachi;
    if (na !== "tel") return "";
    if (!/^[0-9-]+$/.test(v)) return katachi;
    return [10, 11].includes(v.replace(/-/g, "").length) ? "" : keta;
  };

  const kirikae = () => {
    const dake = shiryoDake();
    waku.toggleAttribute("data-shiryo", dake);
    all("[data-toki]", waku).forEach((e) => { e.hidden = (e.dataset.toki === "shiryo") !== dake; });
    // 資料請求だけの時は、同じ説明が見出しの下に出る
    one("div[data-ryouhou]", waku).hidden = ran("kibou").value !== kimari("kibou").ryouhou;
    ran("tel").setAttribute("aria-required", !dake);
  };

  const shirase = (na, bun) => {
    const e = hajime(na);
    const tsutsumi = e.closest(".wpcf7-form-control-wrap");
    const id = `${na}-machigai`;
    one(".wpcf7-not-valid-tip", tsutsumi)?.remove();
    const moji = na === "kibou" || na === "doui" ? null : e;
    moji?.classList.toggle("wpcf7-not-valid", Boolean(bun));
    e.setAttribute("aria-invalid", Boolean(bun));
    if (!bun) {
      e.removeAttribute("aria-describedby");
      return;
    }
    const tip = Object.assign(document.createElement("span"), { className: "wpcf7-not-valid-tip", id, textContent: bun });
    tsutsumi.append(tip);
    e.setAttribute("aria-describedby", id);
  };

  // URLの ?kibou=shiryo は「資料請求」のボタンから来た印。選択肢の値は日本語なので、ここで読み替える
  if (new URLSearchParams(location.search).get("kibou") === "shiryo") ran("kibou").value = kimari("kibou").shiryo;
  kirikae();
  form.addEventListener("change", (e) => { if (e.target.name === "kibou") kirikae(); });

  // フォームのプラグインは、欄を1つ直すたびに自分の決まりでも確かめる。電話番号が任意になる決まりを知らないので、そこまで届かせない
  form.addEventListener("change", (e) => e.stopImmediatePropagation());

  form.addEventListener("submit", (e) => {
    const dame = HITSUYOU.map((na) => [na, machigai(na)])
      .filter(([na, bun]) => { shirase(na, bun); return bun; });
    form.classList.toggle("invalid", dame.length > 0);
    if (dame.length) {
      // プラグインも同じ送信を待っているので、間違いが残っている間はそこまで届かせない
      e.preventDefault();
      e.stopImmediatePropagation();
      const [na, bun] = dame[0];
      const saki = hajime(na).id;
      matome.innerHTML = `<p>${dame.length}件の項目をご確認ください。</p><p><a href="#${saki}"></a></p>`;
      one("a", matome).textContent = bun;
      matome.focus();
      return;
    }
    matome.textContent = "";
    if ("mihon" in form.dataset) {
      e.preventDefault();
      e.stopImmediatePropagation();
      form.classList.add("sent");
      one(".okutta h2").focus();
      return;
    }
    okuru.disabled = true;
  });

  form.addEventListener("wpcf7submit", (e) => {
    okuru.disabled = false;
    const { status, message } = e.detail.apiResponse;
    if (status === "mail_sent") {
      one(".okutta h2").textContent = message;
      one(".okutta h2").focus();
    } else {
      matome.focus();
    }
  });
  // 通信が切れると、プラグインは wpcf7submit を出さずに止まる。ボタンが押せないままにならないよう、ここで受ける
  addEventListener("unhandledrejection", (e) => {
    if (!okuru.disabled) return;
    e.preventDefault();
    okuru.disabled = false;
    matome.textContent = form.dataset.shippai;
    matome.focus();
  });
  // 送信が済むとプラグインが入力を消し、希望の内容も初めの選択に戻る
  form.addEventListener("reset", () => setTimeout(kirikae));

  one(".okutta button").addEventListener("click", () => {
    form.classList.remove("sent");
    ran("kibou")[0].focus();
  });
})();
