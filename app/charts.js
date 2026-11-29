// Canvas chart helpers for America in Numbers.
// Plain Canvas 2D, no libraries: every chart is drawn from the figures in data.js
// and scales to its canvas. All text uses the page's system fonts.
(function () {
  "use strict";

  var NAVY = "#12263f";
  var RED = "#b4232a";
  var BLUE = "#1d4ed8";
  var TEAL = "#0f766e";
  var GOLD = "#b45309";
  var GRID = "#e2e0d8";
  var MUTED = "#6b7280";

  function fitCanvas(canvas) {
    var dpr = window.devicePixelRatio || 1;
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(280, Math.round(rect.width));
    var h = Math.max(180, Math.round(rect.height));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  function drawAxes(ctx, x0, y0, x1, y1, yLabels) {
    ctx.strokeStyle = GRID;
    ctx.fillStyle = MUTED;
    ctx.lineWidth = 1;
    ctx.font = "11px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (var i = 0; i < yLabels.length; i++) {
      var y = y0 + ((y1 - y0) * i) / (yLabels.length - 1);
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x1, y);
      ctx.stroke();
      ctx.fillText(yLabels[yLabels.length - 1 - i], x0 - 8, y);
    }
  }

  // Vertical bar chart. points: [{label, value}], highlightIndex colors one bar red.
  function drawBarChart(canvas, points, opts) {
    opts = opts || {};
    var fit = fitCanvas(canvas);
    var ctx = fit.ctx, w = fit.w, h = fit.h;
    var padL = 44, padR = 10, padT = 14, padB = 28;
    var values = points.map(function (p) { return p.value; });
    var min = Math.min(0, Math.min.apply(null, values));
    var max = Math.max.apply(null, values);
    if (max === min) max = min + 1;
    var top = Math.ceil(max * 1.1 * 10) / 10;
    var plotW = w - padL - padR, plotH = h - padT - padB;
    var yOf = function (v) { return padT + plotH * (1 - (v - min) / (top - min)); };
    var steps = 4;
    var labels = [];
    for (var s = 0; s <= steps; s++) labels.push((min + ((top - min) * s) / steps).toFixed(1));
    drawAxes(ctx, padL, padT, w - padR, padT + plotH, labels);
    var slot = plotW / points.length;
    var barW = Math.min(46, slot * 0.62);
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.font = "11px system-ui, sans-serif";
    points.forEach(function (p, i) {
      var x = padL + slot * i + (slot - barW) / 2;
      var y = yOf(p.value);
      var base = yOf(0);
      ctx.fillStyle = i === opts.highlightIndex ? RED : (p.value < 0 ? GOLD : BLUE);
      ctx.fillRect(x, Math.min(y, base), barW, Math.abs(base - y));
      ctx.fillStyle = NAVY;
      ctx.fillText(String(p.label), padL + slot * i + slot / 2, padT + plotH + 8);
      ctx.fillStyle = MUTED;
      ctx.fillText(opts.format ? opts.format(p.value) : String(p.value), x + barW / 2, Math.min(y, base) - 16);
    });
  }

  // Line chart with filled area. points: [{label, value}].
  function drawLineChart(canvas, points, opts) {
    opts = opts || {};
    var fit = fitCanvas(canvas);
    var ctx = fit.ctx, w = fit.w, h = fit.h;
    var padL = 44, padR = 14, padT = 14, padB = 28;
    var values = points.map(function (p) { return p.value; });
    var min = Math.min.apply(null, values);
    var max = Math.max.apply(null, values);
    var span = max - min || 1;
    min -= span * 0.12;
    max += span * 0.12;
    var plotW = w - padL - padR, plotH = h - padT - padB;
    var xOf = function (i) { return padL + (plotW * i) / (points.length - 1); };
    var yOf = function (v) { return padT + plotH * (1 - (v - min) / (max - min)); };
    var steps = 4;
    var labels = [];
    for (var s = 0; s <= steps; s++) labels.push((min + ((max - min) * s) / steps).toFixed(0));
    drawAxes(ctx, padL, padT, w - padR, padT + plotH, labels);
    ctx.beginPath();
    points.forEach(function (p, i) {
      if (i === 0) ctx.moveTo(xOf(i), yOf(p.value));
      else ctx.lineTo(xOf(i), yOf(p.value));
    });
    ctx.strokeStyle = BLUE;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.lineTo(xOf(points.length - 1), padT + plotH);
    ctx.lineTo(xOf(0), padT + plotH);
    ctx.closePath();
    ctx.fillStyle = "rgba(29, 78, 216, 0.10)";
    ctx.fill();
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.font = "11px system-ui, sans-serif";
    ctx.fillStyle = MUTED;
    points.forEach(function (p, i) {
      if (i % 2 === 0 || i === points.length - 1) ctx.fillText(String(p.label), xOf(i), padT + plotH + 8);
    });
    var last = points[points.length - 1];
    ctx.fillStyle = NAVY;
    ctx.font = "bold 12px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText((opts.format ? opts.format(last.value) : String(last.value)) + " (" + last.label + ")", Math.min(xOf(points.length - 1) - 110, w - 130), yOf(last.value) - 20);
  }

  // Donut chart. slices: [{label, value, color}]. Draws a legend at the right.
  function drawDonut(canvas, slices, opts) {
    opts = opts || {};
    var fit = fitCanvas(canvas);
    var ctx = fit.ctx, w = fit.w, h = fit.h;
    var total = slices.reduce(function (sum, s) { return sum + s.value; }, 0);
    var cx = Math.min(120, w * 0.28), cy = h / 2, r = Math.min(72, h / 2 - 16);
    var start = -Math.PI / 2;
    slices.forEach(function (s) {
      var frac = s.value / total;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, start + frac * Math.PI * 2);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.fill();
      start += frac * Math.PI * 2;
    });
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.fillStyle = NAVY;
    ctx.font = "bold 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(opts.center || "", cx, cy);
    var lx = cx + r + 26;
    ctx.textAlign = "left";
    ctx.font = "12px system-ui, sans-serif";
    slices.forEach(function (s, i) {
      var y = 18 + i * 26;
      ctx.fillStyle = s.color;
      ctx.fillRect(lx, y - 9, 12, 12);
      ctx.fillStyle = NAVY;
      ctx.fillText(s.label + " — " + (opts.format ? opts.format(s.value) : s.value), lx + 20, y);
    });
  }

  window.Charts = { drawBarChart: drawBarChart, drawLineChart: drawLineChart, drawDonut: drawDonut };
})();
