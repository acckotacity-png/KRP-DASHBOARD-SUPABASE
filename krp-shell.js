/* ============================================================
   KRP Shell - sidebar + topbar + mobile bottom nav
   Sirf dikhawat ka kaam. Koi maujooda function, id ya Supabase
   call nahi chhuta. Page ka purana content jaisa ka taisa
   uthakar <main> ke andar rakh diya jata hai.
   ============================================================ */
(function () {
  "use strict";

  // iframe ke andar (expense / udhari / transaction) shell nahi chahiye -
  // warna do-do sidebar dikhenge. Wahan sirf rang lagte hain.
  var inFrame = false;
  try { inFrame = window.self !== window.top; } catch (e) { inFrame = true; }

  var NAV = [
    { id: "form",        label: "Data Entry",      short: "Entry",    icon: "fa-pen",                 href: "index.html?view=form",        tab: "form",        bottom: true },
    { id: "tracker",     label: "Data Tracker",    short: "Tracker",  icon: "fa-list-ul",             href: "index.html?view=tracker",     tab: "tracker",     bottom: true },
    { id: "dashboard",   label: "Dashboard",       short: "Home",     icon: "fa-chart-pie",           href: "index.html?view=dashboard",   tab: "dashboard",   bottom: true },
    { id: "expense",     label: "Expenses",        short: "Expense",  icon: "fa-receipt",             href: "index.html?view=expense",     tab: "expense" },
    { id: "udhari",      label: "Udhari Khata",    short: "Udhari",   icon: "fa-book-open",           href: "index.html?view=udhari",      tab: "udhari" },
    { id: "notepad",     label: "Notepad",         short: "Notes",    icon: "fa-note-sticky",         href: "index.html?view=notepad",     tab: "notepad" },
    { id: "transaction", label: "Transaction Ledger", short: "Ledger", icon: "fa-money-bill-transfer", href: "index.html?view=transaction", tab: "transaction" },
    { id: "licenses",    label: "Upload Licenses", short: "Licenses", icon: "fa-id-card",             href: "upload-licenses.html",        bottom: true, adminOnly: true },
    { id: "admin",       label: "Access Control",  short: "Access",   icon: "fa-user-shield",         href: "admin.html",                  adminOnly: true },
    { id: "profile",     label: "My Profile",      short: "Profile",  icon: "fa-user-circle",         href: "profile.html" }
  ];

  var TITLES = {
    form:        ["Data Entry", "Nayi entry bhariye"],
    tracker:     ["Data Tracker", "Saari entries ek jagah"],
    dashboard:   ["Dashboard", "Aaj ka hisaab ek nazar me"],
    expense:     ["Expenses", "Rozana kharch"],
    udhari:      ["Udhari Khata", "Len-den ka hisaab"],
    notepad:     ["Notepad", "Chhoti yaadein"],
    transaction: ["Transaction Ledger", "KRP len-den"],
    licenses:    ["Upload Licenses", "Users, licenses aur payments"],
    admin:       ["Access Control", "Kiske paas kya pahunch hai"],
    profile:     ["My Profile", "Aapki jaankari"],
    pay:         ["ID Activation", "Payment aur activation"]
  };

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function currentPage() {
    if (document.body.dataset.ksPage) return document.body.dataset.ksPage;
    var file = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    if (file.indexOf("upload-licenses") === 0) return "licenses";
    if (file.indexOf("admin") === 0) return "admin";
    if (file.indexOf("profile") === 0) return "profile";
    if (file.indexOf("pay") === 0) return "pay";
    var view = new URLSearchParams(location.search).get("view");
    if (view) return view;
    try {
      var saved = localStorage.getItem("krp_active_dashboard_tab");
      if (saved) return saved;
    } catch (e) {}
    return "form";
  }

  // index.html par tab badalna - navigate karne ki zarurat nahi
  function go(item, ev) {
    var onIndex = /(^|\/)(index\.html)?(\?|$)/.test(location.pathname.split("/").pop() || "index.html")
      || (location.pathname.split("/").pop() || "").indexOf("index") === 0;
    if (item.tab && onIndex && typeof window.switchTab === "function") {
      if (ev) ev.preventDefault();
      try {
        window.switchTab(item.tab);
        setActive(item.id);
        closeDrawer();
        return;
      } catch (e) { /* fail ho to normal link chalega */ }
    }
    location.href = item.href;
  }

  function navRow(item, cur, small) {
    var a = el("a", item.id === cur ? "ks-cur" : "");
    a.href = item.href;
    a.innerHTML = '<span class="ks-lbl"><i class="fas ' + item.icon + '"></i><span>' +
      (small ? item.short : item.label) + "</span></span>";
    a.dataset.ksId = item.id;
    a.addEventListener("click", function (ev) { go(item, ev); });
    return a;
  }

  function setActive(id) {
    document.querySelectorAll("[data-ks-id]").forEach(function (n) {
      n.classList.toggle("ks-cur", n.dataset.ksId === id);
    });
    var t = TITLES[id];
    if (t) {
      var h = document.getElementById("ksTitle");
      var p = document.getElementById("ksSub");
      if (h) h.textContent = t[0];
      if (p) p.textContent = t[1];
    }
  }

  function openDrawer() {
    document.getElementById("ksDrawer").classList.add("open");
    document.getElementById("ksBackdrop").classList.add("open");
  }
  function closeDrawer() {
    var d = document.getElementById("ksDrawer"), b = document.getElementById("ksBackdrop");
    if (d) d.classList.remove("open");
    if (b) b.classList.remove("open");
  }

  function build() {
    var cur = currentPage();
    var t = TITLES[cur] || ["KRP Dashboard", ""];

    // --- purana content sambhal kar rakh lo ---
    var keep = [];
    Array.prototype.slice.call(document.body.childNodes).forEach(function (n) { keep.push(n); });

    // --- sidebar ---
    var side = el("aside", "ks-side");
    side.innerHTML =
      '<div class="ks-brand">' +
        '<div class="ks-brand-left">' +
          '<div class="ks-logo"><i class="fas fa-shield-halved"></i></div>' +
          '<div class="ks-brand-txt"><b>KRP Dashboard</b><span>Automation Adda</span></div>' +
        '</div>' +
        '<button class="ks-collapse" id="ksCollapse" aria-label="Sidebar chhota/bada karein">' +
          '<i class="fas fa-bars"></i></button>' +
      '</div>';
    var nav = el("nav", "ks-nav");
    NAV.forEach(function (it) { nav.appendChild(navRow(it, cur)); });
    var logout = el("button", "");
    logout.innerHTML = '<span class="ks-lbl"><i class="fas fa-right-from-bracket"></i><span>Logout</span></span>';
    logout.addEventListener("click", function () {
      if (typeof window.logoutKrpDashboard === "function") window.logoutKrpDashboard();
      else location.href = "login.html";
    });
    nav.appendChild(logout);
    side.appendChild(nav);
    var foot = el("div", "ks-side-foot");
    foot.innerHTML =
      '<div class="ks-user"><div class="ks-ava" id="ksAva">KR</div>' +
      '<div class="ks-user-txt"><b id="ksUser">KRP User</b><span id="ksRole">Signed in</span></div></div>';
    side.appendChild(foot);

    // --- main + topbar ---
    var main = el("div", "ks-main");
    var top = el("header", "ks-top");
    top.innerHTML =
      '<div class="ks-top-l">' +
        '<div class="ks-top-logo"><i class="fas fa-shield-halved"></i></div>' +
        '<div class="ks-ttl"><h1 id="ksTitle">' + t[0] + '</h1><p id="ksSub">' + t[1] + "</p></div>" +
      "</div>" +
      '<div class="ks-top-r">' +
        '<button class="ks-ico" id="ksSettingsBtn" style="display:none" aria-label="Settings">' +
          '<i class="fas fa-sliders-h"></i></button>' +
        '<button class="ks-ico" id="ksThemeBtn" aria-label="Theme badlein"><i class="fas fa-moon"></i></button>' +
      "</div>";
    var body = el("div", "ks-body");
    main.appendChild(top);
    main.appendChild(body);

    // --- bottom nav (mobile) ---
    var bot = el("nav", "ks-bot");
    var botIn = el("div", "ks-bot-in");
    NAV.filter(function (i) { return i.bottom; }).slice(0, 4).forEach(function (it) {
      var a = el("a", it.id === cur ? "ks-cur" : "");
      a.href = it.href;
      a.dataset.ksId = it.id;
      a.innerHTML = '<span class="ks-pip"><i class="fas ' + it.icon + '"></i></span><span>' + it.short + "</span>";
      a.addEventListener("click", function (ev) { go(it, ev); });
      botIn.appendChild(a);
    });
    var more = el("button", "");
    more.innerHTML = '<span class="ks-pip"><i class="fas fa-bars"></i></span><span>More</span>';
    more.addEventListener("click", openDrawer);
    botIn.appendChild(more);
    bot.appendChild(botIn);

    // --- drawer ---
    var backdrop = el("div", "ks-backdrop");
    backdrop.id = "ksBackdrop";
    backdrop.addEventListener("click", closeDrawer);
    var drawer = el("aside", "ks-drawer");
    drawer.id = "ksDrawer";
    drawer.innerHTML =
      '<div class="ks-drawer-head"><span><i class="fas fa-bars"></i> &nbsp;Menu</span>' +
      '<button class="ks-collapse" id="ksDrawerClose" aria-label="Band karein"><i class="fas fa-times"></i></button></div>';
    var dnav = el("nav", "ks-nav");
    NAV.forEach(function (it) { dnav.appendChild(navRow(it, cur)); });
    var dLogout = el("button", "");
    dLogout.innerHTML = '<span class="ks-lbl"><i class="fas fa-right-from-bracket"></i><span>Logout</span></span>';
    dLogout.addEventListener("click", function () {
      if (typeof window.logoutKrpDashboard === "function") window.logoutKrpDashboard();
      else location.href = "login.html";
    });
    dnav.appendChild(dLogout);
    drawer.appendChild(dnav);

    // --- jodo ---
    document.body.appendChild(side);
    document.body.appendChild(main);
    document.body.appendChild(bot);
    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    // purana content <main> ke andar - script tags body par hi rehne do
    keep.forEach(function (n) {
      if (n.nodeType === 1 && /^(SCRIPT|LINK|STYLE)$/.test(n.tagName)) {
        document.body.appendChild(n);
      } else {
        body.appendChild(n);
      }
    });

    document.body.classList.add("ks-on");
    document.getElementById("ksDrawerClose").addEventListener("click", closeDrawer);
    document.getElementById("ksCollapse").addEventListener("click", function () {
      document.body.classList.toggle("ks-collapsed");
      try { localStorage.setItem("ks_collapsed", document.body.classList.contains("ks-collapsed") ? "1" : "0"); } catch (e) {}
    });
    try { if (localStorage.getItem("ks_collapsed") === "1") document.body.classList.add("ks-collapsed"); } catch (e) {}

    // Settings hub - sirf tab jab page par wo maujood ho (admin)
    var sb = document.getElementById("ksSettingsBtn");
    if (typeof window.openHeaderSettingsHub === "function") {
      sb.style.display = "";
      sb.addEventListener("click", function () { window.openHeaderSettingsHub(); });
    }

    // theme toggle - maujooda theme.js ka hi istemal
    var tb = document.getElementById("ksThemeBtn");
    function paintTheme() {
      var dark = document.documentElement.classList.contains("krp-dark-theme");
      tb.innerHTML = '<i class="fas ' + (dark ? "fa-sun" : "fa-moon") + '"></i>';
    }
    tb.addEventListener("click", function () {
      if (typeof window.toggleKrpTheme === "function") window.toggleKrpTheme();
      setTimeout(paintTheme, 30);
    });
    paintTheme();

    // user ka naam - jo page par pehle se ho wahi dikha do
    setTimeout(function () {
      var src = document.getElementById("headerProfileName");
      var nm = src && src.textContent.trim();
      if (nm) {
        document.getElementById("ksUser").textContent = nm;
        document.getElementById("ksAva").textContent = nm.slice(0, 2).toUpperCase();
      }
      var meta = document.getElementById("headerProfileMeta");
      if (meta && meta.textContent.trim()) document.getElementById("ksRole").textContent = meta.textContent.trim();
    }, 600);

    // index.html par tab badle to sidebar bhi saath chale
    if (typeof window.switchTab === "function") {
      var orig = window.switchTab;
      window.switchTab = function (name) {
        var r = orig.apply(this, arguments);
        try { setActive(name); } catch (e) {}
        return r;
      };
    }
  }

  function start() {
    if (inFrame) { document.body.classList.add("ks-plain"); return; }
    try { build(); } catch (e) {
      // kuch bhi gadbad ho to page waisa hi chale - shell chhod do
      document.body.classList.remove("ks-on");
      if (window.console) console.warn("KRP shell skipped:", e);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
