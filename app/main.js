// America in Numbers — router, page renderers and controls.
// Hash routes: #/ (dashboard), #/economy, #/population, #/labor, #/trade.
// Every page is rendered from the figures in data.js; every control updates the page.
(function () {
  "use strict";

  var view = document.getElementById("view");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll("#nav a"));
  var chartRedraws = [];

  function el(html) {
    var t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstChild;
  }
  function money(n, digits) {
    return "$" + n.toLocaleString("en-US", { maximumFractionDigits: digits == null ? 0 : digits });
  }
  function signed(n, suffix) {
    return (n > 0 ? "+" : "") + n.toFixed(1) + (suffix || "%");
  }
  function clsFor(n) { return n >= 0 ? "pos" : "neg"; }

  function drawLater(canvasId, draw) {
    var canvas = document.getElementById(canvasId);
    if (!canvas) return;
    draw(canvas);
    chartRedraws.push(function () {
      var c = document.getElementById(canvasId);
      if (c) draw(c);
    });
  }

  var resizeTimer = null;
  window.addEventListener("resize", function () {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      chartRedraws.forEach(function (fn) { fn(); });
    }, 150);
  });

  function headCards() {
    return '<div class="cards">' + STATS.headline.map(function (h) {
      return '<div class="card"><div class="label">' + h.label + '</div>' +
        '<div class="value">' + h.value + '</div>' +
        '<div class="note">' + h.note + '</div>' +
        '<div class="src">Source: ' + h.source + '</div></div>';
    }).join("") + "</div>";
  }

  function sourceLine(text) {
    return '<p class="chart-note">' + text + '</p>';
  }

  // ---------- Dashboard ----------
  function renderDashboard() {
    var gdp = STATS.gdp;
    view.innerHTML =
      '<p class="kicker">Dashboard</p>' +
      '<h1>The United States at a glance</h1>' +
      '<p class="lede">Six headline indicators, a decade of growth and population change, and the biggest states — the numbers people look up first, each with its year and source.</p>' +
      headCards() +
      '<section class="block"><h2>Real GDP growth, 2019–2024</h2>' +
      '<p class="sub">Annual change in real GDP, percent &middot; Source: BEA</p>' +
      '<canvas class="chart" id="c-gdp" role="img" aria-label="Bar chart of real GDP growth 2019 to 2024"></canvas>' +
      sourceLine("The 2020 contraction (−2.2%) was the pandemic recession; 2021 rebounded 6.1%, the fastest since 1984.") +
      '</section>' +
      '<section class="block"><h2>Population, 2015–2024</h2>' +
      '<p class="sub">Resident population, millions &middot; Source: U.S. Census Bureau</p>' +
      '<canvas class="chart" id="c-pop" role="img" aria-label="Line chart of United States population 2015 to 2024"></canvas>' +
      sourceLine(STATS.populationNote) +
      '</section>' +
      '<section class="block"><h2>Largest states</h2>' +
      '<p class="sub">Resident population, millions, 2024 estimates &middot; Source: U.S. Census Bureau</p>' +
      '<table class="data"><thead><tr><th>State</th><th>Capital</th><th class="num">Population</th></tr></thead><tbody>' +
      STATS.states.slice(0, 5).map(function (s) {
        return "<tr><td>" + s.state + "</td><td>" + s.capital + '</td><td class="num">' + s.pop.toFixed(1) + "M</td></tr>";
      }).join("") +
      '</tbody></table><p class="chart-note"><a href="#/population">See all ten largest states &rarr;</a></p></section>';
    drawLater("c-gdp", function (c) {
      Charts.drawBarChart(c, gdp.map(function (g) { return { label: g.year, value: g.growth }; }), {
        format: function (v) { return signed(v); }
      });
    });
    drawLater("c-pop", function (c) {
      Charts.drawLineChart(c, STATS.population.map(function (p) { return { label: p.year, value: p.value }; }), {
        format: function (v) { return v.toFixed(1) + "M"; }
      });
    });
  }

  // ---------- Economy ----------
  var econYear = 2024;
  function renderEconomy() {
    var gdp = STATS.gdp;
    var row = gdp.filter(function (g) { return g.year === econYear; })[0];
    view.innerHTML =
      '<p class="kicker">Economy</p>' +
      '<h1>Economy: output, prices and debt</h1>' +
      '<p class="lede">Pick a year to see that year&rsquo;s economy in detail. Nominal GDP, real growth, consumer-price inflation and unemployment all come from the BEA and the BLS.</p>' +
      '<div class="controls" id="year-pick" role="group" aria-label="Choose a year">' +
      gdp.map(function (g) {
        return '<button class="yearbtn' + (g.year === econYear ? " on" : "") + '" data-year="' + g.year + '">' + g.year + "</button>";
      }).join("") + "</div>" +
      '<section class="block"><h2 id="econ-title">' + econYear + ' in detail</h2>' +
      '<dl id="econ-detail">' +
      '<div class="kv"><dt>Nominal GDP</dt><dd>' + money(row.nominal, 2) + ' trillion</dd></div>' +
      '<div class="kv"><dt>Real GDP growth</dt><dd class="' + clsFor(row.growth) + '">' + signed(row.growth) + '</dd></div>' +
      '<div class="kv"><dt>Consumer-price inflation (Dec, YoY)</dt><dd>' + row.cpi.toFixed(1) + '%</dd></div>' +
      '<div class="kv"><dt>Unemployment rate (annual avg.)</dt><dd>' + row.unemployment.toFixed(1) + '%</dd></div>' +
      '</dl>' + sourceLine("Sources: BEA (GDP), BLS (CPI and unemployment).") + "</section>" +
      '<section class="block"><h2>Nominal GDP, 2019–2024</h2>' +
      '<p class="sub">Trillion dollars &middot; Source: BEA</p>' +
      '<canvas class="chart" id="c-gdpn" role="img" aria-label="Bar chart of nominal GDP 2019 to 2024"></canvas></section>' +
      '<section class="block"><h2>The whole table</h2>' +
      '<p class="sub">Click a column heading to sort &middot; Sources: BEA, BLS</p>' +
      '<table class="data" id="econ-table"><thead><tr>' +
      '<th class="sortable" data-key="year">Year</th>' +
      '<th class="sortable num" data-key="nominal">GDP ($T)</th>' +
      '<th class="sortable num" data-key="growth">Real growth</th>' +
      '<th class="sortable num" data-key="cpi">CPI (Dec YoY)</th>' +
      '<th class="sortable num" data-key="unemployment">Unemployment</th>' +
      "</tr></thead><tbody></tbody></table></section>" +
      '<div class="callout"><p><strong>Federal debt: $36.2 trillion</strong> at the end of 2024 — about 121% of GDP (U.S. Department of the Treasury). GDP per capita was about <strong>$87,300</strong> in 2024 (BEA).</p></div>';
    drawLater("c-gdpn", function (c) {
      Charts.drawBarChart(c, gdp.map(function (g) { return { label: g.year, value: g.nominal }; }), {
        highlightIndex: gdp.findIndex(function (g) { return g.year === econYear; }),
        format: function (v) { return "$" + v.toFixed(1) + "T"; }
      });
    });
    var sortKey = "year", sortDir = 1;
    var tbody = view.querySelector("#econ-table tbody");
    function fillEconTable() {
      var rows = gdp.slice().sort(function (a, b) { return (a[sortKey] - b[sortKey]) * sortDir; });
      tbody.innerHTML = rows.map(function (g) {
        return "<tr" + (g.year === econYear ? ' class="selected"' : "") + "><td>" + g.year + '</td><td class="num">$' + g.nominal.toFixed(2) + 'T</td><td class="num ' + clsFor(g.growth) + '">' + signed(g.growth) + '</td><td class="num">' + g.cpi.toFixed(1) + '%</td><td class="num">' + g.unemployment.toFixed(1) + "%</td></tr>";
      }).join("");
    }
    fillEconTable();
    view.querySelectorAll("#econ-table th.sortable").forEach(function (th) {
      th.addEventListener("click", function () {
        var k = th.getAttribute("data-key");
        if (sortKey === k) sortDir = -sortDir; else { sortKey = k; sortDir = 1; }
        fillEconTable();
      });
    });
    view.querySelectorAll("#year-pick .yearbtn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        econYear = Number(btn.getAttribute("data-year"));
        renderEconomy();
      });
    });
  }

  // ---------- Population ----------
  function renderPopulation() {
    view.innerHTML =
      '<p class="kicker">Population</p>' +
      '<h1>Population: how many, how old, where</h1>' +
      '<p class="lede">The 2020 census counted 331.4 million residents; the Census Bureau&rsquo;s 2024 estimate is 340.1 million. The median age is 38.9 years (2023).</p>' +
      '<section class="block"><h2>Population, 2015–2024</h2>' +
      '<p class="sub">Resident population, millions &middot; Source: U.S. Census Bureau</p>' +
      '<canvas class="chart" id="c-pop2" role="img" aria-label="Line chart of United States population 2015 to 2024"></canvas>' +
      sourceLine(STATS.populationNote) + "</section>" +
      '<div class="split">' +
      '<section class="block"><h2>Age structure</h2>' +
      '<p class="sub">Share of population, 2024 &middot; Source: U.S. Census Bureau</p>' +
      '<canvas class="chart" id="c-age" role="img" aria-label="Donut chart of age structure"></canvas>' +
      sourceLine("Median age 38.9 years (2023). Fertility rate 1.62 children per woman (2023, CDC).") + "</section>" +
      '<section class="block"><h2>Largest metro areas</h2>' +
      '<p class="sub">Metro population, millions, 2024 &middot; Source: U.S. Census Bureau</p>' +
      '<table class="data"><thead><tr><th>Metro area</th><th class="num">Population</th></tr></thead><tbody>' +
      STATS.metros.map(function (m) {
        return "<tr><td>" + m.metro + '</td><td class="num">' + m.pop.toFixed(1) + "M</td></tr>";
      }).join("") + "</tbody></table></section></div>" +
      '<section class="block"><h2>Ten largest states</h2>' +
      '<p class="sub">Resident population, millions, 2024 estimates &middot; Source: U.S. Census Bureau</p>' +
      '<div class="controls"><input class="search" id="state-search" type="search" placeholder="Search states or capitals…" aria-label="Search states">' +
      '<span class="count-note" id="state-count"></span></div>' +
      '<table class="data" id="state-table"><thead><tr>' +
      '<th class="sortable" data-key="state">State</th><th class="sortable" data-key="capital">Capital</th><th class="sortable num" data-key="pop">Population</th>' +
      "</tr></thead><tbody></tbody></table></section>";
    drawLater("c-pop2", function (c) {
      Charts.drawLineChart(c, STATS.population.map(function (p) { return { label: p.year, value: p.value }; }), {
        format: function (v) { return v.toFixed(1) + "M"; }
      });
    });
    drawLater("c-age", function (c) {
      Charts.drawDonut(c, [
        { label: "Under 18", value: 21.7, color: "#1d4ed8" },
        { label: "18 to 64", value: 61.2, color: "#0f766e" },
        { label: "65 and over", value: 17.1, color: "#b45309" }
      ], { center: "340.1M", format: function (v) { return v.toFixed(1) + "%"; } });
    });
    var sortKey = "pop", sortDir = -1, query = "";
    var tbody = view.querySelector("#state-table tbody");
    var countNote = view.querySelector("#state-count");
    function fillStates() {
      var q = query.trim().toLowerCase();
      var rows = STATS.states.filter(function (s) {
        return !q || s.state.toLowerCase().indexOf(q) !== -1 || s.capital.toLowerCase().indexOf(q) !== -1;
      }).sort(function (a, b) {
        var av = a[sortKey], bv = b[sortKey];
        if (typeof av === "string") return av.localeCompare(bv) * sortDir;
        return (av - bv) * sortDir;
      });
      tbody.innerHTML = rows.map(function (s) {
        return "<tr><td>" + s.state + "</td><td>" + s.capital + '</td><td class="num">' + s.pop.toFixed(1) + "M</td></tr>";
      }).join("");
      countNote.textContent = rows.length === STATS.states.length
        ? "Showing all 10 states"
        : "Showing " + rows.length + " of 10 states";
      if (rows.length === 0) tbody.innerHTML = '<tr><td colspan="3">No state matches that search.</td></tr>';
    }
    fillStates();
    view.querySelector("#state-search").addEventListener("input", function (e) {
      query = e.target.value;
      fillStates();
    });
    view.querySelectorAll("#state-table th.sortable").forEach(function (th) {
      th.addEventListener("click", function () {
        var k = th.getAttribute("data-key");
        if (sortKey === k) sortDir = -sortDir; else { sortKey = k; sortDir = k === "pop" ? -1 : 1; }
        fillStates();
      });
    });
  }

  // ---------- Labor & Income ----------
  var sectorsTopOnly = true;
  function renderLabor() {
    var gdp = STATS.gdp;
    view.innerHTML =
      '<p class="kicker">Labor &amp; Income</p>' +
      '<h1>Labor: jobs, pay and who earns what</h1>' +
      '<p class="lede">Unemployment averaged 4.0% in 2024, and 62.5% of adults were in the labor force (BLS). The federal minimum wage has been $7.25 since 2009; Washington, D.C. pays $17.50 (2024).</p>' +
      '<div class="cards">' +
      '<div class="card"><div class="label">Labor force participation</div><div class="value">62.5%</div><div class="note">2024 average</div><div class="src">Source: BLS</div></div>' +
      '<div class="card"><div class="label">Federal minimum wage</div><div class="value">$7.25</div><div class="note">per hour, since 2009</div><div class="src">Source: U.S. Dept. of Labor</div></div>' +
      '<div class="card"><div class="label">Poverty rate</div><div class="value">11.1%</div><div class="note">2023</div><div class="src">Source: U.S. Census Bureau</div></div>' +
      '</div>' +
      '<section class="block"><h2>Unemployment rate, 2019–2024</h2>' +
      '<p class="sub">Annual average, percent &middot; Source: BLS</p>' +
      '<canvas class="chart" id="c-unemp" role="img" aria-label="Line chart of the unemployment rate 2019 to 2024"></canvas>' +
      sourceLine("The 2020 spike to 8.1% was the pandemic recession; the rate returned below 4% in 2022.") + "</section>" +
      '<section class="block"><h2>Employment by sector</h2>' +
      '<p class="sub">Jobs, millions, approx., 2024 &middot; Source: BLS</p>' +
      '<div class="controls"><button class="yearbtn" id="sector-toggle">' + (sectorsTopOnly ? "Show all 8 sectors" : "Show top 5 only") + '</button></div>' +
      '<canvas class="chart tall" id="c-sectors" role="img" aria-label="Bar chart of employment by sector"></canvas></section>' +
      '<section class="block"><h2>Median household income, selected states</h2>' +
      '<p class="sub">Dollars, 2023 &middot; Source: U.S. Census Bureau (ACS 1-year) &middot; click a heading to sort</p>' +
      '<table class="data" id="income-table"><thead><tr>' +
      '<th class="sortable" data-key="state">State</th><th class="sortable num" data-key="income">Median income</th>' +
      "</tr></thead><tbody></tbody></table>" +
      sourceLine("National median household income was $80,610 in 2023.") + "</section>";
    drawLater("c-unemp", function (c) {
      Charts.drawLineChart(c, gdp.map(function (g) { return { label: g.year, value: g.unemployment }; }), {
        format: function (v) { return v.toFixed(1) + "%"; }
      });
    });
    function drawSectors() {
      var list = sectorsTopOnly ? STATS.sectors.slice(0, 5) : STATS.sectors;
      var c = document.getElementById("c-sectors");
      if (!c) return;
      Charts.drawBarChart(c, list.map(function (s) {
        return { label: s.sector.split(" ")[0], value: s.jobs };
      }), { format: function (v) { return v.toFixed(1) + "M"; } });
    }
    drawLater("c-sectors", drawSectors);
    var sortKey = "income", sortDir = -1;
    var tbody = view.querySelector("#income-table tbody");
    function fillIncome() {
      var rows = STATS.incomeByState.slice().sort(function (a, b) {
        var av = a[sortKey], bv = b[sortKey];
        if (typeof av === "string") return av.localeCompare(bv) * sortDir;
        return (av - bv) * sortDir;
      });
      tbody.innerHTML = rows.map(function (r) {
        return "<tr><td>" + r.state + '</td><td class="num">' + money(r.income) + "</td></tr>";
      }).join("");
    }
    fillIncome();
    view.querySelectorAll("#income-table th.sortable").forEach(function (th) {
      th.addEventListener("click", function () {
        var k = th.getAttribute("data-key");
        if (sortKey === k) sortDir = -sortDir; else { sortKey = k; sortDir = k === "income" ? -1 : 1; }
        fillIncome();
      });
    });
    view.querySelector("#sector-toggle").addEventListener("click", function () {
      sectorsTopOnly = !sectorsTopOnly;
      renderLabor();
    });
  }

  // ---------- Trade & Energy ----------
  function renderTrade() {
    var t = STATS.trade;
    view.innerHTML =
      '<p class="kicker">Trade &amp; Energy</p>' +
      '<h1>Trade: what America sells, buys and burns</h1>' +
      '<p class="lede">In 2024 the U.S. exported $3.19 trillion of goods and services and imported $4.11 trillion — a $0.92 trillion deficit (BEA / Census Bureau).</p>' +
      '<div class="cards">' +
      '<div class="card"><div class="label">Exports</div><div class="value">$3.19T</div><div class="note">2024 &middot; goods $2.08T, services $1.11T</div><div class="src">Source: BEA</div></div>' +
      '<div class="card"><div class="label">Imports</div><div class="value">$4.11T</div><div class="note">2024 &middot; goods $3.27T, services $0.84T</div><div class="src">Source: BEA</div></div>' +
      '<div class="card"><div class="label">Trade deficit</div><div class="value">$0.92T</div><div class="note">2024, goods &amp; services</div><div class="src">Source: BEA</div></div>' +
      '</div>' +
      '<section class="block"><h2>Exports vs imports</h2>' +
      '<p class="sub">Goods and services, $ trillion, 2024 &middot; Source: BEA</p>' +
      '<canvas class="chart" id="c-trade" role="img" aria-label="Bar chart comparing exports and imports"></canvas></section>' +
      '<section class="block"><h2>Top trading partners</h2>' +
      '<p class="sub">Total goods trade, $ billion, 2024 &middot; Source: U.S. Census Bureau &middot; click a heading to sort</p>' +
      '<table class="data" id="partner-table"><thead><tr>' +
      '<th class="sortable" data-key="partner">Partner</th>' +
      '<th class="sortable num" data-key="exports">U.S. exports</th>' +
      '<th class="sortable num" data-key="imports">U.S. imports</th>' +
      '<th class="sortable num" data-key="total">Total trade</th>' +
      "</tr></thead><tbody></tbody></table>" +
      sourceLine("Mexico passed Canada and China as the largest goods-trading partner; the U.S. runs its largest goods deficit with China.") + "</section>" +
      '<div class="split">' +
      '<section class="block"><h2>Top exports</h2><p class="sub">Goods, 2024 &middot; Source: U.S. Census Bureau</p><ol>' +
      STATS.topExports.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol></section>" +
      '<section class="block"><h2>Top imports</h2><p class="sub">Goods, 2024 &middot; Source: U.S. Census Bureau</p><ol>' +
      STATS.topImports.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol></section></div>" +
      '<section class="block"><h2>Energy, 2024</h2>' +
      '<p class="sub">Source: U.S. Energy Information Administration (EIA)</p>' +
      '<dl>' +
      '<div class="kv"><dt>Crude oil production</dt><dd>13.2M barrels/day — world&rsquo;s largest producer</dd></div>' +
      '<div class="kv"><dt>Natural gas production</dt><dd>104 billion cu ft/day</dd></div>' +
      '<div class="kv"><dt>Renewables share of electricity</dt><dd>23%</dd></div>' +
      "</dl></section>";
    drawLater("c-trade", function (c) {
      Charts.drawBarChart(c, [
        { label: "Exports", value: t.exports },
        { label: "Imports", value: t.imports }
      ], { format: function (v) { return "$" + v.toFixed(2) + "T"; } });
    });
    var sortKey = "total", sortDir = -1;
    var tbody = view.querySelector("#partner-table tbody");
    function fillPartners() {
      var rows = STATS.partners.slice().sort(function (a, b) {
        var av = a[sortKey], bv = b[sortKey];
        if (typeof av === "string") return av.localeCompare(bv) * sortDir;
        return (av - bv) * sortDir;
      });
      tbody.innerHTML = rows.map(function (r) {
        return "<tr><td>" + r.partner + '</td><td class="num">$' + r.exports + 'B</td><td class="num">$' + r.imports + 'B</td><td class="num">$' + r.total + "B</td></tr>";
      }).join("");
    }
    fillPartners();
    view.querySelectorAll("#partner-table th.sortable").forEach(function (th) {
      th.addEventListener("click", function () {
        var k = th.getAttribute("data-key");
        if (sortKey === k) sortDir = -sortDir; else { sortKey = k; sortDir = k === "partner" ? 1 : -1; }
        fillPartners();
      });
    });
  }

  // ---------- Router ----------
  var routes = {
    "": renderDashboard,
    economy: renderEconomy,
    population: renderPopulation,
    labor: renderLabor,
    trade: renderTrade
  };
  function currentRoute() {
    var hash = window.location.hash.replace(/^#\/?/, "").split("/")[0];
    return routes[hash] ? hash : "";
  }
  function render() {
    var route = currentRoute();
    chartRedraws = [];
    routes[route]();
    navLinks.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-route") === route);
    });
    window.scrollTo(0, 0);
    document.title = route === "" ? "America in Numbers — United States National Statistics"
      : "America in Numbers — " + route.charAt(0).toUpperCase() + route.slice(1);
  }
  window.addEventListener("hashchange", render);
  render();
})();
