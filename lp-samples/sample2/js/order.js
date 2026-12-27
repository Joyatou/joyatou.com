(() => {
  const OKURIRYO = [
    {
      jouon: 990,
      cool: 1320,
      ken: "鳥取県 島根県 岡山県 広島県 山口県 徳島県 香川県 愛媛県 高知県 滋賀県 京都府 大阪府 兵庫県 奈良県 和歌山県 福岡県 佐賀県 長崎県 熊本県 大分県 宮崎県 鹿児島県",
    },
    {
      jouon: 1210,
      cool: 1540,
      ken: "茨城県 栃木県 群馬県 埼玉県 千葉県 東京都 神奈川県 山梨県 新潟県 長野県 富山県 石川県 福井県 静岡県 愛知県 岐阜県 三重県",
    },
    { jouon: 1430, cool: 1760, ken: "青森県 岩手県 宮城県 秋田県 山形県 福島県" },
    { jouon: 1980, cool: 2310, ken: "北海道 沖縄県" },
  ];
  const MURYO_KARA = 8640;
  const DAIBIKI = 330;
  const SAITAN_NISSU = 5;
  const SHOGATSU_YASUMI = /-01-0[1-3]$/;

  const byId = (id) => document.getElementById(id);
  const form = byId("chumon");
  const annai = byId("nyuryoku-annai");
  const kakunin = byId("kakunin");
  const kakutei = byId("kakutei");
  const matome = byId("matome").firstElementChild;
  const suuryo = [...form.querySelectorAll(".suuryo select")];
  const fields = [...form.querySelectorAll("[required]")];
  const chosen = (name) => form.elements[name].value;

  // 全角の数字、長音記号、空白やかっこの区切り、〒の付いた番号も、打ち直しを求めずに受け取る。
  const hankaku = (value) =>
    value.normalize("NFKC").replace(/〒/g, "").replace(/[‐‑–—―−ー\s()-]+/g, "-").replace(/^-|-$/g, "");
  const sujiDake = (value) => hankaku(value).replace(/-/g, "");

  // 開いたまま日付が変わることがあるので、確かめるたびに数え直す。
  // toISOStringは協定世界時になり、日本の朝9時までは前の日が返る。
  const saitanBi = () => {
    const day = new Date();
    day.setDate(day.getDate() + SAITAN_NISSU);
    return [
      day.getFullYear(),
      String(day.getMonth() + 1).padStart(2, "0"),
      String(day.getDate()).padStart(2, "0"),
    ].join("-");
  };

  const KATA = {
    denwa: (value) => /^\d{10,11}$/.test(sujiDake(value)),
    mail: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    yubin: (value) => /^\d{7}$/.test(sujiDake(value)),
    hi: (value) => value >= saitanBi(),
  };

  const ayamari = (field) => {
    const value = field.value.trim();
    if (!value) return "kara";
    const kata = KATA[field.dataset.kata];
    if (kata && !kata(value)) return "katachi";
    return field.id === "hi" && SHOGATSU_YASUMI.test(value) ? "yasumi" : "";
  };

  const showAyamari = (controls, naze) => {
    controls.forEach((control) => {
      if (naze) control.setAttribute("aria-invalid", "true");
      else control.removeAttribute("aria-invalid");
    });
    controls[0].closest(".bun").querySelectorAll("[data-naze]").forEach((bun) => {
      bun.hidden = bun.dataset.naze !== naze;
    });
  };

  const check = (field) => {
    const naze = field.closest("[hidden]") ? "" : ayamari(field);
    showAyamari([field], naze);
  };
  const checkSuuryo = () => {
    showAyamari(suuryo, suuryo.some((select) => Number(select.value)) ? "" : "kara");
  };

  const syncRan = () => {
    byId("todoke-ran").hidden = chosen("todoke") !== "betsu";
    byId("noshi-ran").hidden = chosen("kakekata") === "nashi";
  };

  const yen = (kingaku) => `${kingaku.toLocaleString("ja-JP")}円`;

  const hizuke = (value) => {
    const [year, month, day] = value.split("-").map(Number);
    const youbi = "日月火水木金土"[new Date(year, month - 1, day).getDay()];
    return `${year}年${month}月${day}日（${youbi}）`;
  };

  const putGyo = (cell, shown, text) => {
    cell.closest("tr").hidden = !shown;
    cell.textContent = shown ? text : "";
  };

  const fillKakunin = () => {
    const shina = suuryo
      .map((select) => {
        const label = select.labels[0];
        return {
          na: label.querySelector(".shina").textContent,
          hako: Number(select.value),
          daikin: Number(select.value) * Number(label.querySelector("data").value),
          bin: select.dataset.bin,
        };
      })
      .filter(({ hako }) => hako);
    const daikin = (list) => list.reduce((sum, item) => sum + item.daikin, 0);
    const cool = shina.filter(({ bin }) => bin === "cool");
    const hoka = shina.filter(({ bin }) => bin === "jouon");

    const saki = chosen("todoke") === "betsu" ? "todoke-" : "";
    const ken = byId(`${saki}ken`).value;
    const chiiki = OKURIRYO.find((row) => row.ken.split(" ").includes(ken));
    const hi = byId("hi").value;
    const natsu = ["07", "08", "09"].includes(hi.slice(5, 7));

    const coolRyo = cool.length ? chiiki.cool : 0;
    const hokaRyo = hoka.length && daikin(hoka) < MURYO_KARA ? chiiki.jouon : 0;
    const tesuryo = chosen("shiharai") === "daibiki" ? DAIBIKI : 0;

    byId("k-shina").replaceChildren(
      ...shina.map(({ na, hako }) => {
        const gyo = document.createElement("p");
        const kazu = document.createElement("span");
        gyo.className = "kugiri-gyo";
        kazu.className = "kazu";
        kazu.textContent = `${hako}箱`;
        gyo.append(na, kazu);
        return gyo;
      }),
    );
    byId("k-daikin").textContent = yen(daikin(shina));
    putGyo(byId("k-cool"), cool.length > 0, yen(coolRyo));
    putGyo(byId("k-hoka"), hoka.length > 0, hokaRyo ? yen(hokaRyo) : "");
    byId("k-muryo").hidden = hokaRyo > 0;
    byId("k-hoka-jouon").hidden = natsu;
    byId("k-hoka-cool").hidden = !natsu;
    // 7〜9月はどちらの行も「送料（クール便）」になり、2本並ぶと見分けが付かない。
    const narabu = natsu && cool.length > 0 && hoka.length > 0;
    byId("k-cool-shina").hidden = !narabu;
    byId("k-hoka-shina").hidden = !narabu;
    putGyo(byId("k-tesuryo"), tesuryo > 0, yen(tesuryo));
    byId("k-gokei").textContent = yen(daikin(shina) + coolRyo + hokaRyo + tesuryo);
    kakunin.querySelectorAll("[data-shiharai]").forEach((gyo) => {
      gyo.hidden = gyo.dataset.shiharai !== chosen("shiharai");
    });

    byId("k-hi").textContent = hizuke(hi);
    byId("k-jikan").textContent = byId("jikan").value;

    byId("k-namae").textContent = byId(`${saki}namae`).value.trim();
    byId("k-yubin").textContent = sujiDake(byId(`${saki}yubin`).value).replace(/^(\d{3})/, "$1-");
    byId("k-jusho").textContent = ken + byId(`${saki}jusho`).value.trim();
    byId("k-denwa").textContent = hankaku(byId(`${saki}denwa`).value);

    const noshi = form.querySelector("[name=kakekata]:checked");
    const naire = byId("naire").value.trim();
    byId("k-noshi-nashi").hidden = noshi.value !== "nashi";
    byId("k-noshi").hidden = noshi.value === "nashi";
    byId("k-yoto").textContent = byId("yoto").value.trim();
    byId("k-naire").textContent = naire;
    byId("k-naire-nashi").hidden = naire !== "";
    byId("k-kakekata").textContent = noshi.labels[0].textContent;
  };

  const showGamen = (gamen, atama) => {
    annai.hidden = gamen !== form;
    [form, kakunin, kakutei].forEach((element) => {
      element.hidden = element !== gamen;
    });
    atama.focus({ preventScroll: true });
  };

  // 都道府県の47の名前を、HTMLの2か所に書かずに済ませる。
  byId("todoke-ken").replaceChildren(
    ...[...byId("ken").options].map((option) => option.cloneNode(true)),
  );
  byId("hi").min = saitanBi();

  // 打ち終わる前にエラーを出さないよう、確かめ直すのは一度エラーを出した欄だけにする。
  // 欄を閉じると、その中のエラーも要らなくなる。
  form.addEventListener("input", ({ target }) => {
    if (target.type === "radio") syncRan();
    if (suuryo[0].matches("[aria-invalid]")) checkSuuryo();
    fields.filter((field) => field.matches("[aria-invalid]")).forEach(check);
    matome.hidden = !form.querySelector("[aria-invalid]");
  });

  byId("kakunin-he").addEventListener("click", () => {
    checkSuuryo();
    fields.forEach(check);
    const first = form.querySelector("[aria-invalid]");
    matome.hidden = !first;
    if (first) {
      first.focus();
      // 詰合せの数量では、エラーの文が5品の下にあり、欄へ移るだけでは画面の外に残る。
      first.closest(".bun").querySelector(".ayamari").scrollIntoView({ block: "nearest" });
      return;
    }
    fillKakunin();
    showGamen(kakunin, byId("kakunin-atama"));
    byId("kakunin-atama").scrollIntoView();
  });

  byId("modoru").addEventListener("click", () => {
    showGamen(form, byId("chumon-atama"));
    byId("chumon-atama").scrollIntoView();
  });

  byId("kakutei-suru").addEventListener("click", () => {
    form.reset();
    syncRan();
    showGamen(kakutei, kakutei.querySelector(".kakutei-atama"));
    window.scrollTo(0, 0);
  });

  // 戻るボタンで開き直すと、選んだラジオボタンだけが復元され、欄の開閉は初めの形に戻っている。
  window.addEventListener("pageshow", syncRan);
})();
