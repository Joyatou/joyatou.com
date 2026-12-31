(() => {
  "use strict";

  const root = document.documentElement;
  const all = (s, p = document) => [...p.querySelectorAll(s)];
  const one = (s, p = document) => p.querySelector(s);

  /* ---- 打刻の記録 ---- */

  const KAGI = "hakaru-dakoku";
  let kiroku = { shukkin: null, taikin: null };

  // 閲覧の設定で保存が止められている端末でも、そのページの中では打刻を試せるようにしておく
  const yomu = () => {
    try {
      kiroku = JSON.parse(sessionStorage.getItem(KAGI)) || kiroku;
    } catch { /* 保存なしで続ける */ }
  };
  const nokosu = () => {
    try {
      sessionStorage.setItem(KAGI, JSON.stringify(kiroku));
    } catch { /* 保存なしで続ける */ }
  };

  const jifun = (t) => {
    const d = new Date(t);
    return `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
  };
  const fun = (t) => Math.floor(t / 60000);
  const nagasa = (a, b) => {
    const m = Math.max(0, fun(b) - fun(a));
    return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
  };
  const jotai = () => (!kiroku.shukkin ? "mae" : kiroku.taikin ? "go" : "chu");

  const kesuKiroku = () => {
    kiroku = { shukkin: null, taikin: null };
    nokosu();
  };

  const kirokuEgaku = (ima) => {
    // 出勤中のまま日付が変わった時は、退勤を打刻するまで24:00を超えて数え続ける
    if (kiroku.taikin && new Date(kiroku.taikin).toDateString() !== ima.toDateString()) kesuKiroku();
    const j = jotai();
    const atai = {
      shukkin: kiroku.shukkin ? jifun(kiroku.shukkin) : "",
      taikin: kiroku.taikin ? jifun(kiroku.taikin) : "",
      jikan: kiroku.shukkin ? nagasa(kiroku.shukkin, kiroku.taikin || ima.getTime()) : "",
      nissu: kiroku.shukkin ? "1" : "",
      // 1日8時間を超えた分
      jikangai: kiroku.shukkin ? nagasa(kiroku.shukkin + 8 * 3600000, kiroku.taikin || ima.getTime()) : "",
    };
    root.dataset.kinmu = j;
    all("[data-kiroku]").forEach((e) => { e.textContent = atai[e.dataset.kiroku]; });
    const na = { mae: ["出勤前", "出勤"], chu: ["出勤中", "退勤"], go: ["退勤済", "出勤"] }[j];
    all("[data-jotai]").forEach((e) => { e.textContent = na[0]; });
    all(".dakoku").forEach((e) => { e.textContent = na[1]; });
    all(".keika").forEach((e) => { e.hidden = j !== "chu"; });
  };

  const osu = (e) => {
    const ima = new Date();
    if (jotai() === "chu") kiroku.taikin = ima.getTime();
    else kiroku = { shukkin: ima.getTime(), taikin: null };
    nokosu();
    kirokuEgaku(ima);
    const yomi = one("[data-yomi]");
    if (yomi) yomi.textContent = kiroku.taikin ? `退勤 ${jifun(kiroku.taikin)}` : `出勤 ${jifun(kiroku.shukkin)}`;
    // 退勤を打刻するとボタンが消えるので、キーボードの位置を同じ場所に出る次の行き先へ移す
    if (kiroku.taikin) one(".owari a, .mou", e.currentTarget.parentElement).focus({ preventScroll: true });
  };

  const modosu = (e) => {
    kesuKiroku();
    kirokuEgaku(new Date());
    one(".dakoku", e.currentTarget.closest(".uchikomi, .ban-naka")).focus({ preventScroll: true });
  };

  /* ---- 時計の面 ---- */

  const tomeru = matchMedia("(prefers-reduced-motion: reduce)");

  const jikokuEgaku = (ima) => {
    const moji = [...jifun(ima)];
    // 1桁の時刻は数字が短く、ボタンとの間が空く。CSSでボタンを広げる印にする
    root.toggleAttribute("data-hitoketa", moji.length === 4);
    const hizuke = `${ima.getMonth() + 1}月${ima.getDate()}日（${"日月火水木金土"[ima.getDay()]}）`;
    all(".tokei").forEach((men) => {
      const { hidari, masu, koron, moji: okisa, soko, hitoketa } = men.dataset;
      const bai = moji.length === 4 ? Number(hitoketa) : 1;
      // 「1」は字の左の余白が広く、そのままでは日付や目盛りの左端より内側に見える
      let x = Number(hidari) - (moji[0] === "1" ? okisa * bai * 0.07 : 0);
      one(".jikoku", men).setAttribute("font-size", okisa * bai);
      all(".jikoku text", men).forEach((t, i) => {
        const haba = Number(moji[i] === ":" ? koron : masu) * bai;
        t.textContent = moji[i] || "";
        t.setAttribute("x", x + haba / 2);
        t.setAttribute("y", soko);
        x += haba;
      });
      one(".hizuke", men).textContent = hizuke;
    });
    const time = one(".ban time");
    if (time) {
      time.textContent = jifun(ima);
      time.dateTime = jifun(ima).padStart(5, "0");
    }
    all("[data-ima]").forEach((e) => { e.textContent = jifun(ima); });
  };

  const byoEgaku = (byo) => {
    all(".tokei").forEach((men) => {
      const x = Number(men.dataset.x0) + Number(men.dataset.haba) * byo;
      const shirushi = one(".ima", men);
      one(".sugita", men).setAttribute("width", tomeru.matches ? men.viewBox.baseVal.width : x);
      shirushi.setAttribute("x", x - shirushi.width.baseVal.value / 2);
    });
  };

  /* ---- 部署ごとの出勤の表 ---- */

  const NA = { chu: "出勤中", mae: "出勤前", zumi: "退勤済", yu: "有給", yasumi: "休み" };

  // 2027年の祝日と振替休日（内閣府「国民の祝日について」）
  const SHUKUJITSU = { 2027: [101, 111, 211, 223, 321, 322, 429, 503, 504, 505, 719, 811, 920, 923, 1011, 1103, 1123] };

  // 見本の会社の休業日。12月の画面の休みと同じく、土日・祝日・年末年始を休みにする
  const yasumi = (d) => {
    const tsukihi = (d.getMonth() + 1) * 100 + d.getDate();
    return d.getDay() % 6 === 0 || tsukihi >= 1229 || tsukihi <= 103 || (SHUKUJITSU[d.getFullYear()] || []).includes(tsukihi);
  };

  // 日勤の人が居る時間の外では、どの部署にもほとんど人が居ない図になる。その間は、画面と同じ12月15日の10:24を例に出す
  const REI = new Date(2026, 11, 15, 10, 24);

  // 夜勤の帯は0時で2本に分かれている。2本の間は、朝に退勤したあとの時間として扱う。
  // 0時からの帯は前の日の夜勤の続きなので、前の日が休業日なら無い
  const bushoEgaku = (ima) => {
    const zu = one(".busho-zu");
    if (!zu) return;
    const genzai = !yasumi(ima) && ima.getHours() >= 7 && ima.getHours() < 18;
    const toki = genzai ? ima : REI;
    const m = toki.getHours() * 60 + toki.getMinutes();
    const kazu = { chu: 0, mae: 0, zumi: 0, yu: 0, yasumi: 0 };
    const kino = yasumi(new Date(toki.getFullYear(), toki.getMonth(), toki.getDate() - 1));
    all("text ~ use", zu).forEach((hito) => {
      const { obi = "", kyuka } = hito.dataset;
      const jikan = obi.split(" ").filter(Boolean).map((o) => o.split("-").map(Number)).filter(([a]) => a !== 0 || !kino);
      const naka = jikan.some(([a, b]) => a <= m && m < b);
      const ato = jikan.some(([, b]) => b <= m);
      const cls = kyuka || (naka ? "chu" : ato ? "zumi" : "mae");
      hito.setAttribute("class", cls);
      hito.setAttribute("href", cls === "yu" ? "#hito-yu" : "#hito");
      kazu[cls] += 1;
    });
    zu.setAttribute("aria-label", Object.keys(NA).map((k) => `${NA[k]}${kazu[k]}名`).join("、"));
    all("[data-kazu]").forEach((e) => { e.textContent = kazu[e.dataset.kazu]; });
    all("[data-jokyo]").forEach((e) => { e.hidden = (e.dataset.jokyo === "ima") !== genzai; });
  };

  /* ---- 時を進める ---- */

  let mae = -1;
  const susumu = () => {
    const ima = new Date();
    if (fun(ima) !== mae) {
      mae = fun(ima);
      jikokuEgaku(ima);
      kirokuEgaku(ima);
      bushoEgaku(ima);
    }
    byoEgaku(ima.getSeconds());
    setTimeout(susumu, 1000 - (Date.now() % 1000));
  };

  yomu();
  all(".dakoku").forEach((b) => {
    b.disabled = false;
    b.addEventListener("click", osu);
  });
  all(".mou").forEach((b) => b.addEventListener("click", modosu));
  susumu();
  addEventListener("pageshow", (e) => {
    if (e.persisted) {
      yomu();
      kirokuEgaku(new Date());
    }
  });

  // 打刻のボタンが見えている間だけ、ヘッダーの申し込みを黒にして黄を1か所に絞る
  const ban = one(".ban");
  if (ban) new IntersectionObserver(([e]) => root.toggleAttribute("data-sugita", !e.isIntersecting), { rootMargin: "-64px 0px 0px" }).observe(ban);

  /* ---- 携帯のメニュー ---- */

  const menu = one(".zenmen");
  one("button.hiraku").addEventListener("click", () => {
    menu.showModal();
    root.classList.add("tomeru");
  });
  one(".tojiru").addEventListener("click", () => menu.close());
  menu.addEventListener("close", () => root.classList.remove("tomeru"));
  matchMedia("(min-width:1100px)").addEventListener("change", (e) => { if (e.matches && menu.open) menu.close(); });

  /* ---- 機能の一覧 ---- */

  const ichiran = all(".mokuji a");
  if (ichiran.length) {
    const kino = ichiran.map((a) => one(a.getAttribute("href")));
    const shirusu = () => {
      const i = kino.reduce((n, k, j) => (k.getBoundingClientRect().top < innerHeight * 0.4 ? j : n), 0);
      ichiran.forEach((a, j) => (i === j ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    };
    addEventListener("scroll", shirusu, { passive: true });
    shirusu();
  }

  /* ---- よくある質問 ---- */

  // JavaScriptが動かない時も全部読めるよう、HTMLでは開いておき、ここで閉じる
  all(".bunrui details").forEach((d) => { d.open = false; });

  /* ---- 月額の計算 ---- */

  const keisan = one(".keisan");
  if (keisan) {
    const en = (n) => `${n.toLocaleString("ja-JP")}円`;
    const suji = one("[type=number]", keisan);
    const subu = one("[type=range]", keisan);
    const gyo = (na, n, tanka) => {
      const e = one(`[data-gyo="${na}"]`, keisan);
      const kin = n * tanka;
      e.hidden = !n;
      one(".nin", e).textContent = n;
      one("dd", e).textContent = en(kin);
      return kin;
    };
    // つまみは100名までを広く取る。1〜100は1名ずつ、101からは5名ずつ進む
    const tsumami = (n) => (n <= 100 ? n : 100 + Math.round((n - 100) / 5));
    const ninzu = (v) => (v <= 100 ? v : 100 + (v - 100) * 5);
    // 人数が決まらない間は、前の金額が今の人数の物に見えないように金額を消す
    const kesu = (bun) => {
      all("[data-gyo]", keisan).forEach((e) => { e.hidden = true; });
      one("output", keisan).textContent = bun;
    };
    // ページの終わりの案内に、計算した金額を写す。人数が決まらない間は前の金額を残す
    const utsusu = (n) => {
      const kazu = all("[type=checkbox]:checked", keisan).length;
      const atai = { nin: n, kin: one("output", keisan).textContent, option: kazu ? `オプション${kazu}つ` : "オプションなし" };
      all("[data-utsushi]").forEach((e) => { e.textContent = atai[e.dataset.utsushi]; });
    };
    const tanka = JSON.parse(keisan.dataset.tanka);
    const kazoeru = (n) => {
      one("[data-gyo=kihon]", keisan).hidden = false;
      let kei = tanka.kihon + gyo("juichi", Math.max(0, n - 10), tanka.juichi);
      all("[type=checkbox]", keisan).forEach((c) => { kei += gyo(c.name, c.checked ? n : 0, tanka.option); });
      one("output", keisan).textContent = en(kei);
    };
    const koshin = () => {
      const n = Number(suji.value);
      const ooi = n > 500;
      const dekiru = suji.value !== "" && Number.isInteger(n) && n >= 1 && !ooi;
      one(".oosugi", keisan).textContent = ooi ? "501名以上の場合は、お問い合わせください。" : "";
      suji.setAttribute("aria-invalid", !dekiru);
      one("[data-moushikomi]", keisan).hidden = ooi;
      one("[data-toiawase]", keisan).hidden = !ooi;
      subu.value = dekiru || ooi ? tsumami(Math.min(n, 500)) : 1;
      one(".subu", keisan).classList.toggle("mitei", !dekiru && !ooi);
      one(".shiki", keisan).classList.toggle("nashi", !dekiru);
      if (dekiru) {
        kazoeru(n);
        utsusu(n);
      } else kesu(ooi ? "お問い合わせください" : "人数を入力してください");
      subu.setAttribute("aria-valuetext", `${ninzu(Number(subu.value))}名`);
      subu.style.setProperty("--ima", (subu.value - 1) / 179);
    };
    suji.addEventListener("input", koshin);
    subu.addEventListener("input", () => {
      suji.value = ninzu(Number(subu.value));
      koshin();
    });
    keisan.addEventListener("change", (e) => { if (e.target.type === "checkbox") koshin(); });
    keisan.addEventListener("submit", (e) => e.preventDefault());
    koshin();
  }
})();
