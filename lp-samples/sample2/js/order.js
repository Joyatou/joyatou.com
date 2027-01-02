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
  const SHINA = [
    { id: "toki-6", na: "「季」6個入", tanka: 4320, cool: true },
    { id: "hatsushimo-2", na: "「初霜」2棹入", tanka: 2916 },
    { id: "hatsushimo-4", na: "「初霜」4棹入", tanka: 5400 },
    { id: "kawagiri-8", na: "「川霧」8個入", tanka: 3780 },
    { id: "kawagiri-16", na: "「川霧」16個入", tanka: 7020 },
  ];
  const SHIHARAI = {
    クレジットカード: "ご注文の確定時にお支払い",
    銀行振込: "ご注文から3日以内にお振り込み、ご入金の確認後に発送",
    代金引換: "お受け取り時にお支払い",
  };
  const MURYO_KARA = 8640;
  const DAIBIKI = 330;
  const SAITAN_NISSU = 5;
  const YOKUYOKUJITSU_KEN = "青森県 岩手県 宮城県 秋田県 山形県 福島県 新潟県 北海道 沖縄県".split(" ");
  const GOZEN_FUKA_KEN =
    "茨城県 栃木県 群馬県 埼玉県 千葉県 東京都 神奈川県 山梨県 静岡県 長野県 佐賀県 長崎県 熊本県 大分県 宮崎県 鹿児島県".split(" ");

  const byId = (id) => document.getElementById(id);
  const form = byId("chumon");
  const atama = byId("chumon-atama");
  const atamaJi = atama.textContent;
  const kakunin = byId("kakunin");
  const kakutei = byId("kakutei");
  const matome = byId("matome");
  const dankai = [...document.querySelectorAll(".dankai li")];
  const suuryo = SHINA.map(({ id }) => byId(id));

  const trimmed = (id) => byId(id).value.trim();
  const chosen = (name) => form.elements[name].value;
  const saki = () => (byId("saki-betsu").checked ? "saki" : "chu");
  const sakiKen = () => byId(`${saki()}-ken`).value;
  const hasToki = () => Number(byId("toki-6").value) > 0;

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

  const youbi = (value) => {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day).getDay();
  };

  // 「季」は作った日に送るので、発送を休む水曜と正月は、届くまでの日数の分だけお届け日に響く。
  const checkHi = (value) => {
    if (!value) return "お届け日をお選びください。";
    if (value < saitanBi()) return "お届け日はご注文日の5日後からお選びいただけます。";
    const ken = sakiKen();
    const tooi = YOKUYOKUJITSU_KEN.includes(ken);
    if (hasToki() && tooi && /-01-0[1-4]$/.test(value)) {
      return "東北・新潟・北海道・沖縄への「季」は、新年のお届けが1月5日からとなります。1月5日以降の日をお選びください。";
    }
    if (/-01-0[1-3]$/.test(value)) {
      return "1月1日〜3日のお届けは承っておりません。1月4日以降の日をお選びください。";
    }
    // 都道府県が決まるまでは、木曜と金曜のどちらが届けられない日か分からない。
    if (!hasToki() || !ken) return "";
    if (tooi && youbi(value) === 5) {
      return "水曜は発送をお休みしておりますので、東北・新潟・北海道・沖縄への「季」は、金曜にはお届けできません。ほかの日をお選びください。";
    }
    if (!tooi && youbi(value) === 4) {
      return "水曜は発送をお休みしておりますので、「季」は木曜にはお届けできません。ほかの日をお選びください。";
    }
    return "";
  };

  const checkJikan = (value) =>
    value === "午前中" && hasToki() && GOZEN_FUKA_KEN.includes(sakiKen())
      ? "関東・山梨・静岡・長野・九州（福岡を除く）への「季」は、午前中にはお届けできません。14時以降の時間帯をお選びください。"
      : "";

  const hissu = (bun) => (value) => (value ? "" : bun);
  const denwa = (value) => {
    if (!value) return "お電話番号をご入力ください。";
    return /^\d{10,11}$/.test(sujiDake(value)) ? "" : "お電話番号は10けたか11けたの数字でご入力ください。";
  };
  const yubin = (value) => {
    if (!value) return "郵便番号をご入力ください。";
    return /^\d{7}$/.test(sujiDake(value)) ? "" : "郵便番号は7けたの数字でご入力ください。";
  };
  const mail = (value) => {
    if (!value) return "メールアドレスをご入力ください。";
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "メールアドレスは「name@example.jp」の形でご入力ください。";
  };
  const ken = hissu("都道府県をお選びください。");
  const jusho = hissu("市区町村・番地・建物名をご入力ください。");

  const RULES = {
    hi: checkHi,
    jikan: checkJikan,
    "chu-namae": hissu("お名前をご入力ください。"),
    "chu-denwa": denwa,
    "chu-mail": mail,
    "chu-yubin": yubin,
    "chu-ken": ken,
    "chu-jusho": jusho,
    "saki-namae": hissu("お届け先のお名前をご入力ください。"),
    "saki-denwa": denwa,
    "saki-yubin": yubin,
    "saki-ken": ken,
    "saki-jusho": jusho,
    youto: hissu("のし紙・掛け紙のご用途をご入力ください。"),
  };

  const showAyamari = (controls, oku, bun) => {
    const id = `${controls[0].id}-ayamari`;
    let p = byId(id);
    if (bun && !p) {
      p = document.createElement("p");
      p.id = id;
      p.className = "ayamari";
      oku(p);
    }
    if (p) {
      p.textContent = bun;
      p.hidden = !bun;
    }
    controls.forEach((control) => {
      const hoka = (control.getAttribute("aria-describedby") || "").split(" ").filter((x) => x && x !== id);
      if (bun) {
        control.setAttribute("aria-invalid", "true");
        control.setAttribute("aria-describedby", [id, ...hoka].join(" "));
      } else {
        control.removeAttribute("aria-invalid");
        if (hoka.length) control.setAttribute("aria-describedby", hoka.join(" "));
        else control.removeAttribute("aria-describedby");
      }
    });
  };

  const fields = Object.keys(RULES).map(byId);
  const check = (field) => {
    // 「別の住所」や掛け紙の欄は、選んでいない間はCSSで隠れていて、必須にならない。
    const bun = field.offsetParent ? RULES[field.id](field.value.trim()) : "";
    showAyamari([field], (p) => field.after(p), bun);
  };
  const checkSuuryo = () => {
    const bun = suuryo.some(({ value }) => Number(value)) ? "" : "詰合せの数量をお選びください。";
    showAyamari(suuryo, (p) => suuryo[0].closest("fieldset").querySelector("legend").after(p), bun);
  };

  const yen = (kingaku) => `${kingaku.toLocaleString("ja-JP")}円`;
  const hizuke = (value) => {
    const [year, month, day] = value.split("-").map(Number);
    return `${year}年${month}月${day}日（${"日月火水木金土"[youbi(value)]}）`;
  };

  const put = (id, gyo) => {
    byId(id).replaceChildren(
      ...gyo.map((text) => {
        const p = document.createElement("p");
        p.textContent = text;
        return p;
      }),
    );
  };
  const putRyo = (id, shown, text) => {
    byId(id).closest("tr").hidden = !shown;
    put(id, shown ? [text] : []);
  };
  const hito = (ran) => [
    trimmed(`${ran}-namae`),
    `${sujiDake(trimmed(`${ran}-yubin`)).replace(/^(\d{3})/, "$1-")}　${byId(`${ran}-ken`).value}${trimmed(`${ran}-jusho`)}`,
    hankaku(trimmed(`${ran}-denwa`)),
  ];

  const eranda = () =>
    SHINA.map((item) => ({ ...item, hako: Number(byId(item.id).value) })).filter(({ hako }) => hako);
  const daikin = (list) => list.reduce((sum, { tanka, hako }) => sum + tanka * hako, 0);
  const putShoukei = () => {
    byId("daikin").textContent = yen(daikin(eranda()));
  };

  const fillKakunin = () => {
    const shina = eranda();
    const cool = shina.filter((item) => item.cool);
    const hoka = shina.filter((item) => !item.cool);
    const chiiki = OKURIRYO.find((row) => row.ken.split(" ").includes(sakiKen()));
    const hi = byId("hi").value;
    const natsu = ["07", "08", "09"].includes(hi.slice(5, 7));
    const coolRyo = cool.length ? chiiki.cool : 0;
    const hokaRyo = hoka.length && daikin(hoka) < MURYO_KARA ? chiiki.jouon : 0;
    const tesuryo = chosen("shiharai") === "代金引換" ? DAIBIKI : 0;
    // 7〜9月はどちらの行も「送料（クール便）」になり、2本並ぶと見分けが付かない。
    const narabu = natsu && cool.length && hoka.length;

    put("k-shina", shina.map(({ na, hako }) => `${na}　${hako}箱`));
    put("k-daikin", [yen(daikin(shina))]);
    byId("k-cool-na").textContent = `${narabu ? "「季」の" : ""}送料（クール便）`;
    byId("k-hoka-na").textContent = `${narabu ? "「初霜」「川霧」の" : ""}送料（${natsu ? "クール便" : "常温便"}）`;
    putRyo("k-cool", cool.length > 0, yen(coolRyo));
    putRyo("k-hoka", hoka.length > 0, hokaRyo ? yen(hokaRyo) : "無料");
    putRyo("k-tesuryo", tesuryo > 0, yen(tesuryo));
    byId("k-gokei").textContent = yen(daikin(shina) + coolRyo + hokaRyo + tesuryo);
    put("k-shiharai", [chosen("shiharai"), SHIHARAI[chosen("shiharai")]]);

    const jikan = byId("jikan").value;
    put("k-hi", [
      hizuke(hi),
      jikan === "指定なし" ? "時間帯の指定なし" : jikan,
      ...(cool.length && sakiKen() === "長野県"
        ? ["お届けの地域により18時以降となる場合は、お電話にてご連絡いたします。"]
        : []),
    ]);
    put("k-chu", [...hito("chu"), trimmed("chu-mail")]);
    put("k-saki", hito(saki()));
    put(
      "k-kake",
      byId("kake-nashi").checked
        ? ["なし"]
        : [`ご用途：${trimmed("youto")}`, `名入れ：${trimmed("naire") || "なし"}`, `掛け方：${chosen("kake")}`],
    );
    put("k-bikou", [trimmed("bikou") || "なし"]);
  };

  const showGamen = (gamen, ban, focus) => {
    [form, kakunin, kakutei].forEach((element) => {
      element.hidden = element !== gamen;
    });
    atama.hidden = gamen === kakutei;
    atama.textContent = gamen === kakunin ? "ご注文内容の確認" : atamaJi;
    dankai.forEach((li, i) => {
      if (i === ban) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
    });
    window.scrollTo(0, 0);
    focus.focus({ preventScroll: true });
  };

  byId("hi").min = saitanBi();

  // 商品のページのボタンは「#toki-6」のように品を付けて開くので、その品を1箱にしておく。
  const shitei = suuryo.find(({ id }) => id === location.hash.slice(1));
  if (shitei && shitei.value === "0") shitei.value = "1";

  byId("shoukei").hidden = false;
  putShoukei();
  // 前の画面から戻ると、ブラウザが数量だけを元に戻すことがある。
  window.addEventListener("pageshow", putShoukei);

  // 打ち終わる前に誤りの文を出さないよう、確かめ直すのは一度出した欄だけにする。
  // お届け日と時間帯は、商品や都道府県を替えただけで選べなくなるので、確認へ進もうとしたあとは毎回確かめる。
  let kakuninZumi = false;
  form.addEventListener("input", ({ target }) => {
    putShoukei();
    if (!kakuninZumi) return;
    checkSuuryo();
    fields
      .filter((field) => field.matches("[aria-invalid]") || (field !== target && ["hi", "jikan"].includes(field.id)))
      .forEach(check);
    matome.hidden = !form.querySelector("[aria-invalid]");
  });

  byId("kakunin-he").addEventListener("click", () => {
    kakuninZumi = true;
    checkSuuryo();
    fields.forEach(check);
    const first = form.querySelector("[aria-invalid]");
    matome.hidden = !first;
    if (first) {
      first.focus({ preventScroll: true });
      (first.closest(".kou") || first.closest("fieldset")).scrollIntoView({ block: "center" });
      return;
    }
    fillKakunin();
    showGamen(kakunin, 1, atama);
  });

  byId("modoru").addEventListener("click", () => showGamen(form, 0, atama));

  byId("kakutei-suru").addEventListener("click", () => {
    form.reset();
    putShoukei();
    kakuninZumi = false;
    showGamen(kakutei, 2, byId("kakutei-atama"));
  });
})();
