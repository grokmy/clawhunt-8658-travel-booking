"use strict";

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "shanhai-travel-00376-bookings-v1";
let trips = [];
let bookings = [];
let currentId = null;
let loaded = false;
let uid = 0;

const money = (n) => "¥" + Number(n).toLocaleString("zh-CN", { maximumFractionDigits: 2 });
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}
function addDays(value, n) {
  const d = new Date(value + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function formatDate(value) {
  const [y, m, d] = value.split("-");
  return y + "." + m + "." + d;
}

function landscape(theme, variant = 0) {
  const palettes = {
    island: ["#b9d9d2", "#f4dfb8", "#f6e8c7", "#78b4ad", "#3e9694", "#216f70", "#174f50"],
    forest: ["#c9d8c8", "#eddfb9", "#f8ecc9", "#91ad91", "#628e73", "#376e59", "#214f43"],
    desert: ["#e8b998", "#f6ddb7", "#fff0cf", "#dca877", "#cd8c60", "#b96d4d", "#8e513e"],
    town: ["#c7d5ce", "#efe2c5", "#faf0d5", "#9caea0", "#769589", "#4c756d", "#315d57"]
  };
  const p = palettes[theme] || palettes.island;
  const id = "art-" + (++uid);
  const shift = (variant % 3) * 24;
  let details = "";
  if (theme === "island") {
    details = `
      <path d="M0 190 Q110 153 180 170 T320 135 Q380 105 435 145 T640 160V240H0Z" fill="${p[3]}" opacity=".7"/>
      <path d="M0 215 Q160 195 320 211T640 205V400H0Z" fill="${p[4]}"/>
      <path d="M0 292 Q140 244 270 285T640 258V400H0Z" fill="${p[5]}"/>
      <path d="M0 340Q170 292 350 330T640 310V400H0Z" fill="${p[2]}"/>
      <path d="M0 355Q180 316 360 350T640 335V400H0Z" fill="${p[3]}" opacity=".55"/>
      <g stroke="#e6e5cf" stroke-width="2" opacity=".6" stroke-linecap="round">
        <path d="M90 236h70M220 255h100M410 229h120M310 294h85M480 289h90M60 280h65"/>
      </g>
      <g transform="translate(${440-shift} 207)">
        <path d="M0 0v-85l49 85Z" fill="#fff7e5"/><path d="M-6 0v-58l-34 58Z" fill="#f2dfbb"/>
        <path d="M-43 7h105l-20 18h-62Z" fill="${p[6]}"/>
      </g>
      <path d="M55 400Q73 280 42 155" fill="none" stroke="#315e50" stroke-width="12"/>
      <g fill="#234f43">
        <path d="M44 164Q-5 109-30 153Q10 139 44 174Z"/>
        <path d="M44 164Q10 88 65 89Q42 122 51 170Z"/>
        <path d="M44 164Q107 102 139 139Q88 139 48 176Z"/>
        <path d="M44 166Q133 151 145 199Q99 172 46 178Z"/>
        <path d="M44 166Q-12 153-25 208Q8 181 45 178Z"/>
      </g>`;
  } else if (theme === "forest") {
    let trees = "";
    for (let i = 0; i < 17; i++) {
      const x = i * 42 - 12;
      const base = 335 + (i % 4) * 18;
      const h = 90 + ((i * 37 + variant * 19) % 110);
      const color = i % 2 ? p[6] : p[5];
      trees += `<path d="M${x} ${base-h}l-${h*.27} ${h*.48}h${h*.12}l-${h*.23} ${h*.35}h${h*.76}l-${h*.23} -${h*.35}h${h*.12}Z" fill="${color}"/><rect x="${x-3}" y="${base-25}" width="6" height="70" fill="${color}"/>`;
    }
    details = `
      <path d="M0 240 110 105l65 70L300 65l130 155 95-99 115 105v174H0Z" fill="${p[3]}"/>
      <path d="m300 65-52 62 31-12 23 19 20-14 29 7Z" fill="#f5efd9" opacity=".85"/>
      <path d="M0 225Q140 130 280 230T520 180T640 190V400H0Z" fill="${p[4]}"/>
      <path d="M0 300Q200 245 350 288T640 260V400H0Z" fill="${p[3]}"/>
      <path d="M280 270Q380 315 300 345T390 400h120q-180-48-95-77t-75-53Z" fill="#e4dfbf"/>
      ${trees}`;
  } else if (theme === "desert") {
    details = `
      <path d="M0 220 80 210 115 145h100l40 70 95-8 38-95h85l55 110 112-12v190H0Z" fill="${p[3]}"/>
      <path d="M0 260Q150 145 320 245T640 200V400H0Z" fill="${p[4]}"/>
      <path d="M0 320Q220 190 390 285T640 270V400H0Z" fill="${p[5]}"/>
      <path d="M0 350Q160 350 320 370T640 310V400H0Z" fill="${p[3]}"/>
      <path d="M320 370Q470 290 640 310v90H320Z" fill="${p[6]}" opacity=".65"/>
      <g fill="none" stroke="#efd0a5" opacity=".65" stroke-width="2">
        <path d="M30 292q100-55 190-40M390 246q100-20 170-25M60 370q100-4 170 6"/>
      </g>
      <g transform="translate(${480-shift} 230)" fill="#79513b">
        <path d="M0 85V20q0-15 8-15t8 15v65Z"/>
        <path d="M2 57h-15q-9 0-9-10V30" fill="none" stroke="#79513b" stroke-width="9" stroke-linecap="round"/>
        <path d="M14 45h14q8 0 8-9V24" fill="none" stroke="#79513b" stroke-width="9" stroke-linecap="round"/>
      </g>`;
  } else {
    let houses = "";
    for (let i = 0; i < 7; i++) {
      const x = i * 100 - 20;
      const y = 170 + (i % 3) * 15;
      houses += `<g>
        <rect x="${x+8}" y="${y}" width="78" height="${300-y}" fill="${i%2 ? "#f1e6cb" : "#e5d8b9"}"/>
        <path d="M${x-5} ${y+5}Q${x+15} ${y} ${x+25} ${y-25}h45q12 25 30 30Z" fill="${p[6]}"/>
        <path d="M${x+35} 300v-48q12-18 25 0v48" fill="${p[5]}"/>
        <rect x="${x+22}" y="${y+20}" width="18" height="22" fill="${p[5]}"/>
        <rect x="${x+55}" y="${y+20}" width="18" height="22" fill="${p[5]}"/>
      </g>`;
    }
    details = `
      <path d="M0 190Q100 70 210 155T430 110T640 140V400H0Z" fill="${p[3]}"/>
      <path d="M0 235Q160 130 310 210T640 175V400H0Z" fill="${p[4]}"/>
      ${houses}
      <path d="M0 290h640v110H0Z" fill="${p[5]}"/>
      <path d="M100 365v-40q120-130 260 0v40h-35v-32q-95-100-190 0v32Z" fill="#e8dcc0"/>
      <path d="M85 323q135-145 290 0" fill="none" stroke="${p[6]}" stroke-width="7"/>
      <g stroke="#c6d3bd" opacity=".65" stroke-width="2"><path d="M30 380h100M390 330h130M420 375h150M180 382h120M560 355h60"/></g>
      <path d="M450 350h110l-20 17h-65Z" fill="${p[6]}"/>
      <path d="M475 349q5-32 30-32t30 32" fill="#e9d6ad"/>`;
  }
  return `<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${p[0]}"/><stop offset="1" stop-color="${p[1]}"/></linearGradient></defs>
    <rect width="640" height="400" fill="url(#${id})"/>
    <circle cx="${390+shift}" cy="105" r="53" fill="${p[2]}"/>
    <g fill="none" stroke="#fff8e8" stroke-width="2.5" stroke-linecap="round" opacity=".9"><path d="M150 95q10-10 20 0 10-10 20 0M205 70q7-7 14 0 7-7 14 0M500 75q10-10 20 0 10-10 20 0"/></g>
    ${details}
  </svg>`;
}

function remaining(trip) {
  const used = bookings.filter(b => b.trip_id === trip.trip_id && b.status === "submitted")
    .reduce((sum, b) => sum + b.travelers, 0);
  return trip.seats - used;
}

function readStoredBookings() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error("预订记录格式错误");
  const ids = new Set();
  const used = new Map();
  for (const b of parsed) {
    const t = b && trips.find(x => x.trip_id === b.trip_id);
    if (!t || typeof b.id !== "string" || ids.has(b.id) ||
        !Number.isSafeInteger(b.travelers) || b.travelers < 1 ||
        !["submitted", "cancelled"].includes(b.status)) {
      throw new Error("预订记录与当前线路数据不一致");
    }
    ids.add(b.id);
    if (b.status === "submitted") used.set(t.trip_id, (used.get(t.trip_id) || 0) + b.travelers);
  }
  for (const t of trips) {
    if ((used.get(t.trip_id) || 0) > t.seats) throw new Error("已存预订超过线路名额");
  }
  return parsed;
}

let storageError = "";
function syncBookings() {
  try {
    bookings = readStoredBookings();
    storageError = "";
    return true;
  } catch (e) {
    storageError = "无法读取浏览器中的预订记录，暂时不能提交或取消预订。请检查浏览器存储设置。";
    return false;
  }
}
function saveBookings(next) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  bookings = next;
}
async function withBookingLock(fn) {
  if (navigator.locks && navigator.locks.request) {
    return navigator.locks.request(STORAGE_KEY, fn);
  }
  return fn();
}

function filters() {
  return {
    destination: $("destination").value,
    from: $("date-from").value,
    to: $("date-to").value,
    min: $("price-min").value.trim(),
    max: $("price-max").value.trim()
  };
}
function filterError(f) {
  if ((f.from && !validDate(f.from)) || (f.to && !validDate(f.to))) return "请输入有效的出发日期。";
  for (const id of ["price-min", "price-max"]) {
    if ($(id).validity.badInput) return "价格必须是大于或等于 0 的数字。";
  }
  if ((f.min !== "" && (!Number.isFinite(Number(f.min)) || Number(f.min) < 0)) ||
      (f.max !== "" && (!Number.isFinite(Number(f.max)) || Number(f.max) < 0))) {
    return "价格必须是大于或等于 0 的数字。";
  }
  if (f.from && f.to && f.from > f.to) return "最早出发日期不能晚于最晚出发日期，请调整日期区间。";
  if (f.min !== "" && f.max !== "" && Number(f.min) > Number(f.max)) return "最低价格不能高于最高价格，请调整价格区间。";
  return "";
}
function filteredTrips() {
  const f = filters();
  if (filterError(f)) return [];
  const result = trips.filter(t =>
    (!f.destination || t.destination === f.destination) &&
    (!f.from || t.start_date >= f.from) &&
    (!f.to || t.start_date <= f.to) &&
    (f.min === "" || t.price >= Number(f.min)) &&
    (f.max === "" || t.price <= Number(f.max))
  );
  const sort = $("sort").value;
  const order = new Map(trips.map((t, i) => [t.trip_id, i]));
  result.sort((a, b) => {
    let diff = 0;
    if (sort === "date") diff = a.start_date.localeCompare(b.start_date);
    if (sort === "price-asc") diff = a.price - b.price;
    if (sort === "price-desc") diff = b.price - a.price;
    return diff || order.get(a.trip_id) - order.get(b.trip_id);
  });
  return result;
}

function filterDescription() {
  const f = filters();
  const out = [];
  if (f.destination) out.push("目的地：" + f.destination);
  if (f.from || f.to) out.push("出发日期：" + (f.from || "不限") + " 至 " + (f.to || "不限"));
  if (f.min !== "" || f.max !== "") out.push("每人价格：" + (f.min !== "" ? money(f.min) : "不限") + " 至 " + (f.max !== "" ? money(f.max) : "不限"));
  return out;
}

function seatLabel(n) {
  return n === 0 ? "已满员" : n <= 3 ? "仅剩 " + n + " 位" : "剩余 " + n + " 位";
}

function renderList() {
  if (!loaded) return;
  const error = filterError(filters());
  $("filter-error").hidden = !error;
  $("filter-error").textContent = error;
  const result = filteredTrips();
  $("result-count").textContent = String(result.length);
  $("total-hint").textContent = "/ 共 " + trips.length + " 条";
  $("seat-count").textContent = String(result.reduce((s, t) => s + remaining(t), 0));
  if (result.length) {
    const prices = result.map(t => t.price);
    const lo = Math.min(...prices), hi = Math.max(...prices);
    $("price-summary").textContent = lo === hi ? money(lo) : money(lo) + " – " + money(hi);
  } else {
    $("price-summary").textContent = "—";
  }
  const desc = filterDescription();
  $("active-filters").innerHTML = desc.length
    ? '<span>已选条件：</span>' + desc.map(d => '<span class="chip">' + esc(d) + '</span>').join("")
    : "";
  if (!result.length) {
    $("trip-grid").innerHTML = `<div class="empty">
      <h3>${error ? "请修正筛选条件" : "没有找到符合条件的旅行线路"}</h3>
      <p>${error ? esc(error) : "试试放宽出发日期或价格范围，或选择其他目的地。"}</p>
      <button class="btn primary" type="button" data-action="reset">重置筛选</button>
    </div>`;
    return;
  }
  $("trip-grid").innerHTML = result.map(t => {
    const n = remaining(t);
    return `<article class="trip-card" data-trip-id="${esc(t.trip_id)}">
      <div class="card-art">
        ${landscape(t.theme, trips.indexOf(t))}
        <span class="location">${esc(t.destination)}</span>
        <span class="duration">${t.days === 1 ? "一日游" : t.days + "天" + (t.days-1) + "晚"}</span>
      </div>
      <div class="card-body">
        <div class="trip-id">${esc(t.trip_id)}</div>
        <h3><a href="#trip/${encodeURIComponent(t.trip_id)}">${esc(t.title || t.destination + "旅行线路")}</a></h3>
        <div class="trip-meta"><span>出发日期</span><time datetime="${esc(t.start_date)}">${formatDate(t.start_date)}</time></div>
        <div class="card-bottom">
          <div class="price"><strong>${money(t.price)}</strong><span> / 人</span></div>
          <span class="seats ${n <= 3 ? "low" : ""}" data-seats>${seatLabel(n)}</span>
        </div>
        <a class="card-link" href="#trip/${encodeURIComponent(t.trip_id)}">查看行程详情 <span aria-hidden="true">→</span></a>
      </div>
    </article>`;
  }).join("");
}

function travelerError(trip, input) {
  const raw = input.value.trim();
  const n = remaining(trip);
  if (n === 0) return "该线路已满员，请选择其他旅行线路。";
  if (input.validity.badInput || raw === "" || !/^[0-9]+$/.test(raw) || !Number.isSafeInteger(Number(raw)) || Number(raw) < 1) {
    return "出行人数必须是大于或等于 1 的整数。";
  }
  if (Number(raw) > n) return "预订未提交：出行人数超过剩余名额，当前仅剩 " + n + " 位。请减少人数。";
  return "";
}

function renderDetail(preserve = false) {
  const t = trips.find(x => x.trip_id === currentId);
  if (!t) {
    $("detail-view").innerHTML = '<div class="empty"><h2 id="detail-title">未找到该旅行线路</h2><button class="btn primary" data-action="back">返回线路列表</button></div>';
    return;
  }
  const previous = preserve && $("travelers") ? $("travelers").value : "1";
  const previousMessage = preserve && $("booking-message") ? $("booking-message").outerHTML : '<div id="booking-message" class="booking-message" role="status" aria-live="polite"></div>';
  const n = remaining(t);
  const desc = filterDescription();
  const matches = filteredTrips().some(x => x.trip_id === t.trip_id);
  const itinerary = Array.isArray(t.itinerary) ? t.itinerary : [];
  const days = Array.from({length: t.days}, (_, i) => {
    const item = itinerary.find(x => x.day === i + 1);
    return `<li><div class="day-num">${String(i+1).padStart(2,"0")}</div>
      <div><span class="day-date">第 ${i+1} 天 · ${formatDate(addDays(t.start_date,i))}</span>
      <p>${esc(item ? item.description : "自由安排行程")}</p></div></li>`;
  }).join("");

  $("detail-view").innerHTML = `
    <div class="detail-toolbar">
      <button class="back" type="button" id="back-to-list" data-action="back">← 返回线路列表</button>
      <span id="detail-context">${desc.length ? esc(desc.join(" ｜ ")) : "全部旅行线路"} · ${filteredTrips().length} 条结果</span>
    </div>
    ${!matches ? '<p class="notice">当前线路不在已选筛选结果中。返回列表后仍保留原筛选条件。</p>' : ""}
    <article data-detail-id="${esc(t.trip_id)}">
      <div class="detail-hero">
        <div class="detail-art">${landscape(t.theme,trips.indexOf(t))}</div>
        <div class="detail-intro">
          <p class="eyebrow">${esc(t.destination)} · ${esc(t.trip_id)}</p>
          <h2 id="detail-title" tabindex="-1">${esc(t.title || t.destination + "旅行线路")}</h2>
          <dl class="facts">
            <div><dt>出发日期</dt><dd>${formatDate(t.start_date)}</dd></div>
            <div><dt>结束日期</dt><dd>${formatDate(addDays(t.start_date,t.days-1))}</dd></div>
            <div><dt>行程天数</dt><dd>${t.days} 天</dd></div>
            <div><dt>剩余名额</dt><dd><span id="detail-seats">${n}</span> / ${t.seats} 位</dd></div>
          </dl>
        </div>
      </div>
      <div class="detail-columns">
        <section class="itinerary">
          <p class="eyebrow">DAY BY DAY</p>
          <h3>每日行程</h3>
          <ol class="timeline">${days}</ol>
          <div class="included"><h3>费用说明</h3><p>每人价格包含本线路全程当地交通、体验活动及住宿（如有）。不含往返目的地的大交通和个人消费。</p></div>
        </section>
        <aside class="booking-panel">
          <p class="eyebrow">RESERVE YOUR PLACE</p>
          <h3>预订这条线路</h3>
          <div class="unit-price"><strong>${money(t.price)}</strong><span> / 人</span></div>
          <form id="booking-form" novalidate>
            <label for="travelers">出行人数</label>
            <div class="stepper">
              <button type="button" id="decrease" aria-label="减少出行人数" ${n===0?"disabled":""}>−</button>
              <input id="travelers" name="travelers" type="number" min="1" step="1" inputmode="numeric" value="${esc(previous)}" aria-describedby="traveler-help booking-message" required ${n===0?"disabled":""}>
              <button type="button" id="increase" aria-label="增加出行人数" ${n===0?"disabled":""}>+</button>
            </div>
            <p class="help" id="traveler-help">当前剩余 ${n} 位，请填写 1 至剩余名额之间的整数。</p>
            <div class="total-row"><span>预订合计</span><strong id="booking-total">—</strong></div>
            <p class="calculation" id="calculation"></p>
            <button class="btn primary submit" type="submit" id="submit-booking" ${n===0?"disabled":""}>${n===0?"该线路已满员":"提交预订"}</button>
            ${previousMessage}
          </form>
          <p class="privacy">演示预订，无需填写姓名、电话或支付信息。</p>
        </aside>
      </div>
    </article>`;
  updateTotal();
}

function updateTotal() {
  const t = trips.find(x => x.trip_id === currentId);
  const input = $("travelers");
  if (!t || !input) return;
  const raw = input.value.trim();
  const n = Number(raw);
  if (/^[0-9]+$/.test(raw) && Number.isSafeInteger(n) && n >= 1) {
    $("booking-total").textContent = money(Math.round(t.price * 100) * n / 100);
    $("calculation").textContent = money(t.price) + " × " + n + " 人";
  } else {
    $("booking-total").textContent = "—";
    $("calculation").textContent = "请输入有效的出行人数";
  }
}

function setMessage(text, kind) {
  const el = $("booking-message");
  if (!el) return;
  el.className = "booking-message " + (text ? kind : "");
  el.textContent = text;
}

function renderBookings() {
  if (!loaded) return;
  const active = bookings.filter(b => b.status === "submitted");
  $("nav-count").textContent = String(active.length);
  if (storageError) {
    $("booking-list").innerHTML = `<div class="notice error">${esc(storageError)}<button type="button" class="btn secondary clear" data-action="clear-storage">清除本地预订并恢复初始名额</button></div>`;
    return;
  }
  if (!bookings.length) {
    $("booking-list").innerHTML = '<div class="booking-empty">还没有预订。选择一条喜欢的旅行线路，开启下一段旅程。</div>';
    return;
  }
  $("booking-list").innerHTML = bookings.slice().reverse().map(b => {
    const t = trips.find(x => x.trip_id === b.trip_id);
    return `<article class="booking-record ${b.status}" data-booking-id="${esc(b.id)}">
      <div><span class="booking-id">${esc(b.id)} · ${esc(t.trip_id)}</span>
        <h3><a href="#trip/${encodeURIComponent(t.trip_id)}">${esc(t.title || t.destination)}</a></h3>
        <p>${formatDate(t.start_date)} 出发 · ${b.travelers} 人</p></div>
      <div class="record-end"><strong data-total>${money(b.total)}</strong>
        <span class="status">${b.status === "submitted" ? "已提交" : "已取消"}</span>
        ${b.status === "submitted" ? '<button type="button" class="cancel" data-cancel="' + esc(b.id) + '">取消预订</button>' : ""}
      </div>
    </article>`;
  }).join("");
}

let savedScroll = 0;
function route(initial = false) {
  if (!loaded) return;
  const hash = location.hash;
  if (hash.startsWith("#trip/")) {
    let id;
    try { id = decodeURIComponent(hash.slice(6)); } catch { id = ""; }
    if (currentId === null && !initial) savedScroll = window.scrollY;
    currentId = id;
    $("list-view").hidden = true;
    $("list-top").hidden = true;
    $("detail-view").hidden = false;
    renderDetail();
    window.scrollTo({top: 0, behavior: "instant"});
    const heading = $("detail-title");
    if (heading) heading.focus({preventScroll:true});
    document.title = ((trips.find(t => t.trip_id === id) || {}).title || "线路详情") + " · 山海拾光";
    return;
  }
  const wasDetail = currentId !== null;
  currentId = null;
  $("list-view").hidden = false;
  $("list-top").hidden = false;
  $("detail-view").hidden = true;
  document.title = "山海拾光 · 旅行线路预订";
  renderList();
  if (hash === "#back") {
    window.scrollTo({top:savedScroll,behavior:"instant"});
    $("list-title").setAttribute("tabindex","-1");
    $("list-title").focus({preventScroll:true});
  } else if (hash === "#trips" || hash === "#guide" || hash === "#bookings") {
    $(hash.slice(1)).scrollIntoView({behavior:"instant",block:"start"});
  } else if (wasDetail) {
    window.scrollTo({top:0,behavior:"instant"});
  }
}

function navigate(hash) {
  if (location.hash === hash) route();
  else location.hash = hash;
}
function back() { navigate("#back"); }

function resetFilters() {
  $("filter-form").reset();
  $("sort").value = "default";
  renderList();
}

let submitting = false;
async function submitBooking(event) {
  event.preventDefault();
  if (submitting) return;
  const t = trips.find(x => x.trip_id === currentId);
  if (!t) return;
  const input = $("travelers");
  const raw = input.value.trim();
  const badInput = input.validity.badInput;
  const validationInput = {value:raw, validity:{badInput}};
  submitting = true;
  try {
    await withBookingLock(() => {
      if (!syncBookings()) throw new Error(storageError);
      const error = travelerError(t, validationInput);
      if (error) {
        const e = new Error(error);
        e.validation = true;
        throw e;
      }
      const travelers = Number(raw);
      let seq = bookings.length + 1;
      while (bookings.some(b => b.id === "BK-" + String(seq).padStart(4,"0"))) seq++;
      const booking = {
        id:"BK-" + String(seq).padStart(4,"0"),
        trip_id:t.trip_id,
        travelers,
        unit_price:t.price,
        total:Math.round(t.price*100)*travelers/100,
        status:"submitted"
      };
      saveBookings([...bookings,booking]);
      renderBookings();
      renderList();
      if (currentId === t.trip_id) {
        renderDetail();
        setMessage("已提交 · 预订编号 " + booking.id + "，" + travelers + " 人，合计 " + money(booking.total) + "。可在“我的预订”中查看或取消。","success");
      }
    });
  } catch (e) {
    if (currentId === t.trip_id) {
      const message = e.validation || e.message === storageError ? e.message : "预订未提交：无法保存预订记录，名额未改变。请检查浏览器存储设置。";
      renderDetail(true);
      setMessage(message,"error");
      $("travelers").setAttribute("aria-invalid","true");
    }
    renderBookings();
    renderList();
  } finally {
    submitting = false;
  }
}

async function cancelBooking(id) {
  try {
    await withBookingLock(() => {
      if (!syncBookings()) throw new Error(storageError);
      const b = bookings.find(x => x.id === id);
      if (!b || b.status !== "submitted") return;
      saveBookings(bookings.map(x => x.id === id ? {...x,status:"cancelled"} : x));
      const notice = $("booking-notice");
      notice.hidden = false;
      notice.className = "notice success";
      notice.textContent = "已取消预订 " + id + "，恢复 " + b.travelers + " 个名额。";
    });
  } catch (e) {
    $("booking-notice").hidden = false;
    $("booking-notice").className = "notice error";
    $("booking-notice").textContent = "取消失败，预订和名额未改变。请检查浏览器存储设置。";
  }
  renderBookings();
  renderList();
  if (currentId !== null) renderDetail(true);
}

function bindEvents() {
  $("filter-form").addEventListener("submit", e => e.preventDefault());
  // Avoid replacing cards on blur when filters have not changed,
  // which would otherwise swallow the first click on a trip card.
  let lastFilterKey = "";
  function filterChanged() {
    const key = JSON.stringify([
      filters(),
      $("price-min").validity.badInput,
      $("price-max").validity.badInput,
      bookings
    ]);
    if (key === lastFilterKey && $("trip-grid").children.length) return;
    lastFilterKey = key;
    renderList();
  }
  $("filter-form").addEventListener("input", filterChanged);
  $("filter-form").addEventListener("change", filterChanged);
  $("reset-filters").addEventListener("click", resetFilters);
  $("sort").addEventListener("change", renderList);
  window.addEventListener("hashchange", () => route());

  document.addEventListener("click", e => {
    const nav = e.target.closest('a[href="#home"],a[href="#trips"],a[href="#guide"],a[href="#bookings"]');
    if (nav) {
      e.preventDefault();
      navigate(nav.getAttribute("href"));
      return;
    }
    const action = e.target.closest("[data-action]");
    if (action) {
      if (action.dataset.action === "back") back();
      if (action.dataset.action === "reset") resetFilters();
      if (action.dataset.action === "retry") load();
      if (action.dataset.action === "clear-storage") {
        if (window.confirm("确定清除当前浏览器中的全部演示预订记录吗？")) {
          try {
            localStorage.removeItem(STORAGE_KEY);
            syncBookings();
            renderBookings(); renderList();
            if (currentId !== null) renderDetail();
          } catch { syncBookings(); renderBookings(); }
        }
      }
    }
    const cancel = e.target.closest("[data-cancel]");
    if (cancel) cancelBooking(cancel.dataset.cancel);
    if (e.target.closest("#decrease") || e.target.closest("#increase")) {
      const input = $("travelers");
      const n = Number(input.value);
      const base = Number.isSafeInteger(n) && n >= 1 ? n : 1;
      input.value = String(e.target.closest("#decrease") ? Math.max(1,base-1) : base+1);
      input.dispatchEvent(new Event("input",{bubbles:true}));
    }
  });

  $("detail-view").addEventListener("submit", e => {
    if (e.target.id === "booking-form") submitBooking(e);
  });
  $("detail-view").addEventListener("input", e => {
    if (e.target.id === "travelers") {
      updateTotal();
      setMessage("","");
      e.target.removeAttribute("aria-invalid");
    }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && currentId !== null) back();
  });
  window.addEventListener("storage", e => {
    if (!loaded || (e.key !== STORAGE_KEY && e.key !== null)) return;
    syncBookings();
    renderBookings(); renderList();
    if (currentId !== null) renderDetail(true);
  });
}

function validateTrips(data) {
  if (!Array.isArray(data)) throw new Error("线路数据必须是数组");
  const ids = new Set();
  for (const t of data) {
    if (!t || typeof t.trip_id !== "string" || !t.trip_id || ids.has(t.trip_id) ||
        typeof t.destination !== "string" || !t.destination || !validDate(t.start_date) ||
        !Number.isSafeInteger(t.days) || t.days < 1 ||
        typeof t.price !== "number" || !Number.isFinite(t.price) || t.price < 0 ||
        Math.abs(t.price*100-Math.round(t.price*100)) > 1e-6 ||
        !Number.isSafeInteger(t.seats) || t.seats < 0) {
      throw new Error("线路数据字段不完整或格式错误");
    }
    ids.add(t.trip_id);
  }
  return data;
}

async function load() {
  loaded = false;
  currentId = null;
  $("list-view").hidden = false;
  $("detail-view").hidden = true;
  $("trip-grid").setAttribute("aria-busy","true");
  try {
    const response = await fetch("../assets/trips.json",{cache:"no-store"});
    if (!response.ok) throw new Error("HTTP " + response.status);
    trips = validateTrips(await response.json());
    const destinations = [...new Set(trips.map(t => t.destination))];
    $("destination").innerHTML = '<option value="">全部目的地</option>' +
      destinations.map(d => '<option value="'+esc(d)+'">'+esc(d)+'</option>').join("");
    loaded = true;
    syncBookings();
    renderBookings();
    renderList();
    route(true);
  } catch (e) {
    loaded = false;
    console.error("旅行线路加载失败：",e);
    $("trip-grid").innerHTML = '<div class="empty"><h3>旅行线路加载失败</h3><p>请通过本地 HTTP 服务打开网站，并确认 assets/trips.json 可读取。</p><button type="button" class="btn primary" data-action="retry">重新加载</button></div>';
  } finally {
    $("trip-grid").setAttribute("aria-busy","false");
  }
}

$("hero-art").innerHTML = landscape("island",0);
bindEvents();
load();
