/* xajimuratov — сайт механизми */
(function () {
  "use strict";
  var S = window.SAYT;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var param = function (k) { return new URLSearchParams(location.search).get(k); };
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var fanTop = function (id) { return S.fanlar.filter(function (f) { return f.id === id; })[0]; };
  var ikki = function (n) { return (n < 10 ? "0" : "") + n; };
  var OYLAR = ["январ", "феврал", "март", "апрел", "май", "июн", "июл", "август", "сентябр", "октябр", "ноябр", "декабр"];
  var sanaYoz = function (s) { var d = s.split("-"); return +d[2] + " " + OYLAR[+d[1] - 1] + " " + d[0] + " й."; };

  /* ---------- Сарлавҳа ва пастки қисм ---------- */
  function qolip() {
    var sahifa = document.body.dataset.sahifa;
    var menyu = [
      ["index.html", "Бош саҳифа", "bosh"],
      ["fan.html?f=audit", "Аудит", "audit"],
      ["fan.html?f=buxgalteriya", "Бухгалтерия ҳисоби", "buxgalteriya"],
      ["fan.html?f=soliq", "Солиқ", "soliq"],
      ["elonlar.html", "Эълонлар", "elonlar"],
      ["portfolio.html", "Портфолио", "portfolio"],
      ["aloqa.html", "Боғланиш", "aloqa"]
    ];
    var faolFan = param("f");
    var li = menyu.map(function (m) {
      var faol = (m[2] === sahifa) || (m[2] === faolFan);
      return '<li><a href="' + m[0] + '"' + (faol ? ' class="faol"' : "") + ">" + m[1] + "</a></li>";
    }).join("");
    $("#sarlavha").innerHTML =
      '<header class="sarlavha"><div class="konteyner">' +
      '<a class="logo" href="index.html"><span class="belgi">X</span>' + esc(S.nomi) + "</a>" +
      '<button class="menyu-tugma" aria-label="Меню">☰</button>' +
      '<ul class="menyu">' + li + "</ul></div></header>";
    $(".menyu-tugma").onclick = function () { $(".menyu").classList.toggle("ochiq"); };
    $("#pastki").innerHTML =
      '<footer class="pastki"><div class="konteyner">' +
      "<div>© " + new Date().getFullYear() + " " + esc(S.nomi) + " · " + esc(S.muallif) + "</div>" +
      '<div>Материалларни нусха олиш ва тарқатиш муаллиф рухсатисиз тақиқланади.</div>' +
      "</div></footer>";
  }

  /* ---------- Нусха олишдан ҳимоя ---------- */
  function himoya() {
    document.body.classList.add("himoya");
    ["contextmenu", "copy", "cut", "dragstart", "selectstart"].forEach(function (e) {
      document.addEventListener(e, function (ev) {
        if (ev.target.closest && ev.target.closest("input,textarea")) return;
        ev.preventDefault();
      });
    });
    document.addEventListener("keydown", function (e) {
      var k = (e.key || "").toLowerCase();
      if ((e.ctrlKey || e.metaKey) && ["c", "x", "s", "p", "u", "a"].indexOf(k) > -1 && !(e.target.closest && e.target.closest("input"))) e.preventDefault();
      if (k === "f12" || ((e.ctrlKey || e.metaKey) && e.shiftKey && ["i", "j", "c"].indexOf(k) > -1)) e.preventDefault();
    });
  }

  /* ---------- Таблар ---------- */
  function tablar(idish, royxat) {
    var bosh = '<div class="tablar">' + royxat.map(function (t, i) {
      return '<button data-i="' + i + '"' + (i === 0 ? ' class="faol"' : "") + ">" + t[0] + "</button>";
    }).join("") + "</div>";
    var panel = royxat.map(function (t, i) {
      return '<div class="tab-panel' + (i === 0 ? " faol" : "") + '" data-i="' + i + '"></div>';
    }).join("");
    idish.innerHTML = bosh + panel;
    var tugmalar = idish.querySelectorAll(".tablar button"), panellar = idish.querySelectorAll(".tab-panel");
    royxat.forEach(function (t, i) { t[1](panellar[i]); });
    tugmalar.forEach(function (b) {
      b.onclick = function () {
        tugmalar.forEach(function (x) { x.classList.remove("faol"); });
        panellar.forEach(function (x) { x.classList.remove("faol"); });
        b.classList.add("faol"); panellar[b.dataset.i].classList.add("faol");
      };
    });
  }

  function sahifaBosh(sarlavha, yol) {
    $("#bosh").innerHTML = '<div class="sahifa-bosh"><div class="konteyner">' +
      (yol ? '<div class="yol">' + yol + "</div>" : "") + "<h1>" + sarlavha + "</h1></div></div>";
  }
  var bosh = function (belgi, matn) { return '<div class="bosh-xabar"><div class="katta-belgi">' + belgi + "</div><p>" + matn + "</p></div>"; };

  /* ---------- Бош саҳифа ---------- */
  function boshSahifa() {
    $("#bosh").innerHTML = '<div class="banner"><div class="konteyner">' +
      "<h1>Методик ишлар маркази</h1><p>" + esc(S.shior) + "</p>" +
      '<div class="tugmalar"><a class="tugma oq" href="#fanlar">Фанларни кўриш</a><a class="tugma chiziq" href="portfolio.html">Портфолио</a></div>' +
      "</div></div>";
    var fanlar = S.fanlar.map(function (f) {
      var tayyor = f.mavzular.filter(function (m) { return m.tayyor; }).length;
      return '<a class="karta" href="fan.html?f=' + f.id + '"><div class="katta-belgi">' + f.belgi + "</div><h3>" + f.nomi + "</h3><p>" + f.tavsif + "</p>" +
        '<span class="nishon tayyor" style="align-self:flex-start">' + f.mavzular.length + " мавзу · " + tayyor + " таси тайёр</span></a>";
    }).join("");
    var elon = S.elonlar.slice(0, 3).map(elonHtml).join("");
    $("#asosiy").innerHTML =
      '<section id="fanlar"><h2 class="bolim">Фанлар</h2><div class="tor">' + fanlar + "</div></section>" +
      '<section><h2 class="bolim">Сўнгги эълонлар</h2>' + (elon || bosh("📢", "Ҳозирча эълон йўқ.")) +
      '<p><a href="elonlar.html">Барча эълонлар →</a></p></section>';
  }
  function elonHtml(e) {
    return '<div class="elon"><div class="sana">' + sanaYoz(e.sana) + "</div><h3>" + e.sarlavha + "</h3><p>" + e.matn + "</p></div>";
  }

  /* ---------- Фан саҳифаси ---------- */
  function fanSahifa() {
    var f = fanTop(param("f"));
    if (!f) { sahifaBosh("Фан топилмади"); $("#asosiy").innerHTML = bosh("❓", '<a href="index.html">Бош саҳифага қайтиш</a>'); return; }
    document.title = f.nomi + " — " + S.nomi;
    sahifaBosh(f.belgi + " " + f.nomi, '<a href="index.html">Бош саҳифа</a> / ' + f.nomi);
    $("#asosiy").innerHTML = '<div id="fan-tab"></div>';
    tablar($("#fan-tab"), [
      ["Мавзулар", function (p) {
        p.innerHTML = '<ul class="mavzu-royxat">' + f.mavzular.map(function (m) {
          var nishon = m.parol ? '<span class="nishon parol">🔒 Парол</span>' : "";
          nishon += m.tayyor ? '<span class="nishon tayyor">Тайёр</span>' : '<span class="nishon kutilmoqda">Тез орада</span>';
          return '<li><a href="mavzu.html?f=' + f.id + "&m=" + m.n + '"><span class="raqam">' + m.n + '</span><span class="nom">' + m.nomi + "</span>" + nishon + "</a></li>";
        }).join("") + "</ul>";
      }],
      ["Силлабус", function (p) {
        var s = S.sillabus[f.id] || {};
        p.innerHTML = '<div class="mazmun"><h3>Фаннинг мақсади</h3><p>' + (s.maqsad || "") + "</p>" +
          "<h3>Ҳажми</h3><p>" + (s.soat || "") + "</p>" +
          "<h3>Мавзулар режаси</h3><table><tr><th>№</th><th>Мавзу</th></tr>" +
          f.mavzular.map(function (m) { return "<tr><td>" + m.n + "</td><td>" + m.nomi + "</td></tr>"; }).join("") + "</table>" +
          "<h3>Баҳолаш</h3><p>" + (s.baholash || "") + "</p>" +
          "<h3>Асосий адабиётлар</h3><ul>" + (s.adabiyot || []).map(function (a) { return "<li>" + a + "</li>"; }).join("") + "</ul></div>";
      }],
      ["Глоссарий", function (p) {
        var g = (S.glossariy[f.id] || []).slice().sort(function (a, b) { return a[0].localeCompare(b[0], "uz-Cyrl"); });
        p.innerHTML = '<div class="mazmun"><input class="qidiruv" placeholder="Атамани қидириш..."><dl class="glossariy">' +
          g.map(function (x) { return "<dt>" + x[0] + "</dt><dd>" + x[1] + "</dd>"; }).join("") + "</dl></div>";
        $(".qidiruv", p).oninput = function () {
          var q = this.value.toLowerCase();
          p.querySelectorAll("dt").forEach(function (dt) {
            var ok = (dt.textContent + dt.nextElementSibling.textContent).toLowerCase().indexOf(q) > -1;
            dt.style.display = dt.nextElementSibling.style.display = ok ? "" : "none";
          });
        };
      }]
    ]);
  }

  /* ---------- Мавзу саҳифаси ---------- */
  function mavzuSahifa() {
    var f = fanTop(param("f")), n = +param("m");
    var m = f && f.mavzular.filter(function (x) { return x.n === n; })[0];
    if (!m) { sahifaBosh("Мавзу топилмади"); $("#asosiy").innerHTML = bosh("❓", '<a href="index.html">Бош саҳифага қайтиш</a>'); return; }
    document.title = m.nomi + " — " + S.nomi;
    sahifaBosh(n + "-мавзу. " + m.nomi, '<a href="index.html">Бош саҳифа</a> / <a href="fan.html?f=' + f.id + '">' + f.nomi + "</a> / " + n + "-мавзу");
    var oldingi = f.mavzular.filter(function (x) { return x.n === n - 1; })[0];
    var keyingi = f.mavzular.filter(function (x) { return x.n === n + 1; })[0];
    var nav = '<div class="navigatsiya">' +
      (oldingi ? '<a class="tugma ikkinchi" href="mavzu.html?f=' + f.id + "&m=" + oldingi.n + '">← ' + oldingi.n + "-мавзу</a>" : "<span></span>") +
      (keyingi ? '<a class="tugma ikkinchi" href="mavzu.html?f=' + f.id + "&m=" + keyingi.n + '">' + keyingi.n + "-мавзу →</a>" : "<span></span>") + "</div>";
    $("#asosiy").innerHTML = '<div id="mavzu-ichi"></div>' + nav;
    var idish = $("#mavzu-ichi");
    var kalit = f.id + "-" + n;
    if (!m.tayyor) { idish.innerHTML = '<div class="mazmun">' + bosh("⏳", "Бу мавзу материаллари тез орада жойлаштирилади.") + "</div>"; return; }
    idish.innerHTML = bosh("⌛", "Юкланмоқда...");
    window.MAZMUN = window.MAZMUN || {};
    var sc = document.createElement("script");
    sc.src = "content/" + f.id + "/" + ikki(n) + ".js";
    sc.onload = function () {
      var d = window.MAZMUN[kalit];
      if (!d) { idish.innerHTML = bosh("⚠️", "Материал топилмади."); return; }
      if (d.shifr) parolSora(idish, d.shifr, kalit); else mavzuChiz(idish, d);
    };
    sc.onerror = function () { idish.innerHTML = '<div class="mazmun">' + bosh("⏳", "Бу мавзу материаллари тез орада жойлаштирилади.") + "</div>"; };
    document.body.appendChild(sc);
  }

  /* Парол: AES-GCM + PBKDF2 (tools/shifrla.mjs билан бир хил) */
  var b64 = function (s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); };
  function ochish(shifr, parol) {
    var enc = new TextEncoder();
    return crypto.subtle.importKey("raw", enc.encode(parol), "PBKDF2", false, ["deriveKey"]).then(function (k) {
      return crypto.subtle.deriveKey({ name: "PBKDF2", salt: b64(shifr.salt), iterations: shifr.iter || 200000, hash: "SHA-256" }, k, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    }).then(function (key) {
      return crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(shifr.iv) }, key, b64(shifr.data));
    }).then(function (buf) { return JSON.parse(new TextDecoder().decode(buf)); });
  }
  function parolSora(idish, shifr, kalit) {
    var saqlangan = sessionStorage.getItem("p-" + kalit);
    if (saqlangan) { ochish(shifr, saqlangan).then(function (d) { mavzuChiz(idish, d); }, function () { sessionStorage.removeItem("p-" + kalit); parolSora(idish, shifr, kalit); }); return; }
    if (!window.crypto || !crypto.subtle) { idish.innerHTML = bosh("⚠️", "Браузерингиз ҳимояланган материални очишни қўлламайди. Сайтни https:// орқали очинг."); return; }
    idish.innerHTML = '<form class="parol-oyna"><div style="font-size:2.4rem">🔒</div><h3>Бу мавзу парол билан ҳимояланган</h3>' +
      '<p style="color:var(--kulrang);margin:0">Паролни ўқитувчингиздан олинг.</p>' +
      '<input type="password" placeholder="Паролни киритинг" autocomplete="off" required><div class="xato-matn"></div>' +
      '<button class="tugma" type="submit">Очиш</button></form>';
    var form = $("form", idish);
    form.onsubmit = function (e) {
      e.preventDefault();
      var p = $("input", form).value, xato = $(".xato-matn", form);
      xato.textContent = "Текширилмоқда...";
      ochish(shifr, p).then(function (d) { sessionStorage.setItem("p-" + kalit, p); mavzuChiz(idish, d); },
        function () { xato.textContent = "Парол нотўғри. Қайта уриниб кўринг."; });
    };
  }

  function mavzuChiz(idish, d) {
    var bolimlar = [];
    bolimlar.push(["📖 Маъруза", function (p) { p.innerHTML = '<div class="mazmun">' + (d.maruza || bosh("⏳", "Тез орада.")) + "</div>"; }]);
    bolimlar.push(["✅ Тест", function (p) { d.test && d.test.length ? test(p, d.test) : (p.innerHTML = '<div class="mazmun">' + bosh("⏳", "Тест тез орада.") + "</div>"); }]);
    bolimlar.push(["🧩 Амалий топшириқ", function (p) { p.innerHTML = '<div class="mazmun">' + (d.topshiriq || bosh("⏳", "Тез орада.")) + "</div>"; }]);
    bolimlar.push(["🖥️ Тақдимот", function (p) { d.taqdimot && d.taqdimot.length ? slayd(p, d.taqdimot) : (p.innerHTML = '<div class="mazmun">' + bosh("⏳", "Тақдимот тез орада.") + "</div>"); }]);
    bolimlar.push(["🎬 Видео", function (p) {
      p.innerHTML = d.video ? '<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(d.video) + '?rel=0&modestbranding=1" allowfullscreen title="Видео дарс"></iframe></div>'
        : '<div class="mazmun">' + bosh("🎬", "Видео дарс тез орада жойлаштирилади.") + "</div>";
    }]);
    bolimlar.push(["📊 Инфографика ва BPMN", function (p) {
      var h = (d.infografika || "") + (d.bpmn ? '<h3>Жараён схемаси (BPMN)</h3><div class="bpmn">' + d.bpmn + "</div>" : "");
      p.innerHTML = '<div class="mazmun">' + (h || bosh("⏳", "Тез орада.")) + "</div>";
    }]);
    tablar(idish, bolimlar);
  }

  /* ---------- Онлайн тест ---------- */
  function aralash(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function test(p, savollar) {
    var tartib = aralash(savollar.map(function (s, i) { return i; }));
    var html = '<p style="color:var(--kulrang)">Жами ' + savollar.length + " та савол. Ҳар бир саволга битта жавобни белгиланг ва «Натижани кўриш» тугмасини босинг.</p>";
    html += tartib.map(function (si, k) {
      var s = savollar[si];
      var var_ = aralash(s.v.map(function (v, i) { return i; }));
      return '<div class="savol" data-s="' + si + '"><div class="s-matn">' + (k + 1) + ". " + s.s + "</div>" +
        var_.map(function (vi) { return '<label><input type="radio" name="s' + si + '" value="' + vi + '"> <span>' + s.v[vi] + "</span></label>"; }).join("") + "</div>";
    }).join("");
    html += '<div class="natija-joy"></div><button class="tugma" data-amal="tekshir">Натижани кўриш</button> <button class="tugma ikkinchi" data-amal="qayta" style="display:none">Қайта ечиш</button>';
    p.innerHTML = html;
    $('[data-amal="tekshir"]', p).onclick = function () {
      var togri = 0, javobsiz = 0;
      p.querySelectorAll(".savol").forEach(function (q) {
        var si = +q.dataset.s, t = savollar[si].t, tan = q.querySelector("input:checked");
        if (!tan) javobsiz++;
        q.querySelectorAll("label").forEach(function (l) {
          var inp = l.querySelector("input"); inp.disabled = true;
          if (+inp.value === t) l.classList.add("togri");
          else if (inp.checked) l.classList.add("xato");
        });
        if (tan && +tan.value === t) togri++;
      });
      var foiz = Math.round(togri * 100 / savollar.length);
      var daraja = foiz >= 86 ? ["yaxshi", "Аъло (5)"] : foiz >= 71 ? ["yaxshi", "Яхши (4)"] : foiz >= 56 ? ["orta", "Қониқарли (3)"] : ["past", "Қониқарсиз (2)"];
      $(".natija-joy", p).innerHTML = '<div class="natija ' + daraja[0] + '"><div class="foiz">' + foiz + "%</div>" +
        togri + " / " + savollar.length + " тўғри жавоб · " + daraja[1] + (javobsiz ? "<br><small>" + javobsiz + " та саволга жавоб берилмади</small>" : "") + "</div>";
      this.style.display = "none"; $('[data-amal="qayta"]', p).style.display = "";
      $(".natija-joy", p).scrollIntoView({ behavior: "smooth", block: "center" });
    };
    $('[data-amal="qayta"]', p).onclick = function () { test(p, savollar); };
  }

  /* ---------- Тақдимот (юклаб олинмайди) ---------- */
  function slayd(p, sl) {
    var i = 0;
    p.innerHTML = '<div class="slayd-oyna"><div class="slayd"></div><div class="slayd-boshqaruv"><button data-y="-1">← Олдинги</button><span class="hisob"></span><button data-y="1">Кейинги →</button></div></div>';
    function chiz() {
      var s = sl[i];
      $(".slayd", p).innerHTML = "<h3>" + s.sarlavha + "</h3>" + (s.punktlar ? "<ul>" + s.punktlar.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" : "") + (s.html || "");
      $(".hisob", p).textContent = (i + 1) + " / " + sl.length;
    }
    p.querySelectorAll("[data-y]").forEach(function (b) { b.onclick = function () { i = Math.min(sl.length - 1, Math.max(0, i + +b.dataset.y)); chiz(); }; });
    chiz();
  }

  /* ---------- Бошқа саҳифалар ---------- */
  function elonlarSahifa() {
    sahifaBosh("Эълонлар", '<a href="index.html">Бош саҳифа</a> / Эълонлар');
    $("#asosiy").innerHTML = S.elonlar.map(elonHtml).join("") || bosh("📢", "Ҳозирча эълон йўқ.");
  }
  function portfolioSahifa() {
    sahifaBosh("Портфолио", '<a href="index.html">Бош саҳифа</a> / Портфолио');
    $("#asosiy").innerHTML = '<section><h2 class="bolim">Ўқув-методик қўлланмалар</h2><div class="tor">' +
      S.portfolio.map(function (q) {
        return '<div class="karta"><div class="katta-belgi">📗</div><span class="nishon kutilmoqda" style="align-self:flex-start">' + q.tur + " · " + q.yil + "</span><h3>" + q.nomi + "</h3><p>" + q.izoh + "</p><small style=\"color:var(--kulrang)\">" + q.nashr + "</small></div>";
      }).join("") + "</div></section>";
  }
  function aloqaSahifa() {
    sahifaBosh("Боғланиш", '<a href="index.html">Бош саҳифа</a> / Боғланиш');
    var a = S.aloqa, tg = a.telegram.replace("@", "");
    $("#asosiy").innerHTML = '<div class="mazmun" style="max-width:640px">' +
      '<div class="aloqa-qator"><span class="belgi">📞</span><div><b>Телефон</b><br><a href="tel:' + a.telefon.replace(/[^+\d]/g, "") + '">' + a.telefon + "</a></div></div>" +
      '<div class="aloqa-qator"><span class="belgi">✈️</span><div><b>Telegram</b><br><a href="https://t.me/' + tg + '" target="_blank" rel="noopener">' + a.telegram + "</a></div></div>" +
      '<div class="aloqa-qator"><span class="belgi">✉️</span><div><b>Email</b><br><a href="mailto:' + a.email + '">' + a.email + "</a></div></div>" +
      '<div class="aloqa-qator" style="border:0"><span class="belgi">📍</span><div><b>Манзил</b><br>' + a.manzil + "</div></div></div>";
  }

  qolip();
  himoya();
  ({ bosh: boshSahifa, fan: fanSahifa, mavzu: mavzuSahifa, elonlar: elonlarSahifa, portfolio: portfolioSahifa, aloqa: aloqaSahifa }[document.body.dataset.sahifa] || function () {})();
})();
