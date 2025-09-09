(function () {
  const COUNTER_ELEMENT_ID = 'visitor-counter';
  const STORAGE_TOTAL_KEY = 'miki_total_visits';
  const STORAGE_SESSION_KEY = 'miki_session_visited';
  const COUNTAPI_NAMESPACE = 'miki-restaurant';
  const COUNTAPI_KEY = 'site-counter';

  function loadNumber(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      const n = parseInt(raw, 10);
      return Number.isFinite(n) ? n : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveNumber(key, value) {
    try { localStorage.setItem(key, String(value)); } catch (_) {}
  }

  function formatNumber(num) {
    try { return new Intl.NumberFormat('th-TH').format(num); } catch (_) { return String(num); }
  }

  async function tryGlobalIncrement() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    try {
      const url = `https://api.countapi.xyz/hit/${encodeURIComponent(COUNTAPI_NAMESPACE)}/${encodeURIComponent(COUNTAPI_KEY)}`;
      const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
      if (!res.ok) throw new Error('countapi error');
      const data = await res.json();
      if (typeof data.value === 'number') return data.value;
      throw new Error('invalid value');
    } finally {
      clearTimeout(timeout);
    }
  }

  function localIncrement() {
    let total = loadNumber(STORAGE_TOTAL_KEY, 0);
    const sessionVisited = loadNumber(STORAGE_SESSION_KEY, 0);
    if (!sessionVisited) {
      total += 1;
      saveNumber(STORAGE_TOTAL_KEY, total);
      saveNumber(STORAGE_SESSION_KEY, 1);
    }
    return total;
  }

  async function initVisitorCounter() {
    const el = document.getElementById(COUNTER_ELEMENT_ID);
    if (!el) return;
    el.textContent = 'กำลังนับผู้เข้าชม…';

    // Try global counter first, fallback to local
    try {
      const globalTotal = await tryGlobalIncrement();
      el.textContent = `ผู้เข้าชม: ${formatNumber(globalTotal)}`;
    } catch (_) {
      const localTotal = localIncrement();
      el.textContent = `ผู้เข้าชม: ${formatNumber(localTotal)}`;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initVisitorCounter();
  });
})();
// ดึงค่าจำนวนครั้งที่เข้าชมจาก localStorage
let count = localStorage.getItem("visits");

// ถ้ายังไม่มีค่า ให้เริ่มจาก 0
if (count === null) {
    count = 0;
} else {
    count = parseInt(count);
}

// เพิ่มจำนวนครั้ง
count++;

// บันทึกกลับไปใน localStorage
localStorage.setItem("visits", count);

// แสดงผลในหน้าเว็บ
document.getElementById("counter").innerText = 
    "ผู้เข้าชม " + count + " ครั้ง";


