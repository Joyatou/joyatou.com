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

  // 「季」は作った日に送るので、発送を休む水曜と正月は、届くまでの日数の分だけお届け日に響く。
  const TOKI_YOKUJITSU = { yasumi: SHOGATSU_YASUMI, youbi: 4, naze: "" };
  const TOKI_YOKUYOKUJITSU = { yasumi: /-01-0[1-4]$/, youbi: 5, naze: "-tooi" };
  const YOKUYOKUJITSU_KEN = "青森県 岩手県 宮城県 秋田県 山形県 福島県 新潟県 北海道 沖縄県".split(" ");
  const GOZEN_FUKA_KEN =
    "茨城県 栃木県 群馬県 埼玉県 千葉県 東京都 神奈川県 山梨県 静岡県 長野県 佐賀県 長崎県 熊本県 大分県 宮崎県 鹿児島県".split(" ");

  const byId = (id) => document.getElementById(id);
  const form = byId("chumon");
  const annai = byId("nyuryoku-annai");
  const kakunin = byId("kakunin");
  const kakutei = byId("kakutei");
  const matome = byId("matome").firstElementChild;
  const suuryo = [...form.querySelectorAll(".suuryo select")];
  const fields = [...form.querySelectorAll("[required], #jikan")];
  const chosen = (name) => form.elements[name].value;
  const sakiRan = () => (chosen("todoke") === "betsu" ? "todoke-" : "");
  const sakiKen = () => byId(`${sakiRan()}ken`).value;
  const hasToki = () => suuryo.some(({ dataset, value }) => dataset.bin === "cool" && Number(value));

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

  const youbi = (value) => {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day).getDay();
  };

  const hiAyamari = (value) => {
    const ken = sakiKen();
    // 都道府県が決まるまでは、木曜と金曜のどちらが届けられない日か分からない。
    if (hasToki() && ken) {
      const { yasumi, youbi: fuka, naze } = YOKUYOKUJITSU_KEN.includes(ken) ? TOKI_YOKUYOKUJITSU : TOKI_YOKUJITSU;
      if (yasumi.test(value)) return `yasumi${naze}`;
      if (youbi(value) === fuka) return `suiyo${naze}`;
    }
    return SHOGATSU_YASUMI.test(value) ? "yasumi" : "";
  };

  const jikanAyamari = (value) =>
    value === "午前中" && hasToki() && GOZEN_FUKA_KEN.includes(sakiKen()) ? "gozen" : "";

  const ayamari = (field) => {
    const value = field.value.trim();
    if (!value) return "kara";
    const kata = KATA[field.dataset.kata];
    if (kata && !kata(value)) return "katachi";
    if (field.id === "hi") return hiAyamari(value);
    return field.id === "jikan" ? jikanAyamari(value) : "";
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
    return `${year}年${month}月${day}日（${"日月火水木金土"[youbi(value)]}）`;
  };

  const putGyo = (cell, shown, text) => {
    cell.closest("tr").hidden = !shown;
    cell.textContent = shown ? text : "";
  };

  const putHito = (gyo, ran) => {
    byId(`${gyo}namae`).textContent = byId(`${ran}namae`).value.trim();
    byId(`${gyo}yubin`).textContent = sujiDake(byId(`${ran}yubin`).value).replace(/^(\d{3})/, "$1-");
    byId(`${gyo}jusho`).textContent = byId(`${ran}ken`).value + byId(`${ran}jusho`).value.trim();
    byId(`${gyo}denwa`).textContent = hankaku(byId(`${ran}denwa`).value);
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

    const ken = sakiKen();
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

    byId("k-nagano").hidden = !(cool.length && ken === "長野県");

    putHito("k-chumon-", "");
    byId("k-chumon-mail").textContent = byId("mail").value.trim();
    putHito("k-todoke-", sakiRan());

    const noshi = form.querySelector("[name=kakekata]:checked");
    const naire = byId("naire").value.trim();
    byId("k-noshi-nashi").hidden = noshi.value !== "nashi";
    byId("k-noshi").hidden = noshi.value === "nashi";
    byId("k-yoto").textContent = byId("yoto").value.trim();
    byId("k-naire").textContent = naire;
    byId("k-naire-nashi").hidden = naire !== "";
    byId("k-kakekata").textContent = noshi.labels[0].textContent;

    const biko = byId("biko").value.trim();
    byId("k-biko").textContent = biko;
    byId("k-biko").hidden = biko === "";
    byId("k-biko-nashi").hidden = biko !== "";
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
  // お届け日と時間帯は、商品や都道府県を替えただけで選べなくなるので、一度確認へ進もうとしたあとは毎回確かめる。
  let kakuninZumi = false;
  const renDou = (field, target) => kakuninZumi && field !== target && ["hi", "jikan"].includes(field.id);
  form.addEventListener("input", ({ target }) => {
    if (target.type === "radio") syncRan();
    if (suuryo[0].matches("[aria-invalid]")) checkSuuryo();
    fields.filter((field) => field.matches("[aria-invalid]") || renDou(field, target)).forEach(check);
    matome.hidden = !form.querySelector("[aria-invalid]");
  });

  byId("kakunin-he").addEventListener("click", () => {
    kakuninZumi = true;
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
    kakuninZumi = false;
    syncRan();
    showGamen(kakutei, kakutei.querySelector(".kakutei-atama"));
    window.scrollTo(0, 0);
  });

  // 戻るボタンで開き直すと、選んだラジオボタンだけが復元され、欄の開閉は初めの形に戻っている。
  window.addEventListener("pageshow", syncRan);
})();
