// Target departure: 11 January 2027, 8:25 PM IST (UTC+05:30)
const TARGET_ISO = "2027-01-11T20:25:00+05:30";
const PREP_START_ISO = "2026-12-23T00:00:00+05:30";

const targetTime = new Date(TARGET_ISO).getTime();
const prepStartTime = new Date(PREP_START_ISO).getTime();

const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const statusTextEl = document.getElementById("status-text");
const progressFillEl = document.getElementById("progress-fill");
const progressPercentEl = document.getElementById("progress-percent");
const progressBarEl = document.getElementById("progress-bar");

function pad(value) {
  return String(value).padStart(2, "0");
}

function getStatusMessage(diffMs) {
  if (diffMs <= 0) {
    return "All aboard! Departing Howrah for Mussoorie — Bon Voyage!";
  }
  const totalHours = diffMs / (1000 * 60 * 60);
  if (totalHours <= 1) {
    return "Final hour! Head to the platform at Howrah Junction.";
  }
  if (totalHours <= 24) {
    return "Less than 24 hours left — double-check tickets, IDs, and thermals!";
  }
  const daysLeft = Math.ceil(totalHours / 24);
  if (daysLeft <= 3) {
    return "Almost time! Finish packing your winter layers.";
  }
  if (daysLeft <= 7) {
    return "One week to go until the hills call!";
  }
  return "Counting down to boarding at Howrah Junction…";
}

function updateCountdown() {
  const now = Date.now();
  const diff = Math.max(0, targetTime - now);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  daysEl.textContent = pad(days);
  hoursEl.textContent = pad(hours);
  minutesEl.textContent = pad(minutes);
  secondsEl.textContent = pad(seconds);

  statusTextEl.textContent = getStatusMessage(diff);

  const totalWindow = Math.max(1, targetTime - prepStartTime);
  const elapsed = Math.min(totalWindow, Math.max(0, now - prepStartTime));
  const pct = Math.round((elapsed / totalWindow) * 100);
  progressFillEl.style.width = `${pct}%`;
  progressPercentEl.textContent = `${pct}%`;
  progressBarEl.setAttribute("aria-valuenow", String(pct));
}

// Packing checklist persisted in localStorage
const STORAGE_KEY = "mussoorie_trip_checklist_v1";
const checkboxes = Array.from(document.querySelectorAll('#checklist input[type="checkbox"]'));
const checklistCountEl = document.getElementById("checklist-count");

function loadChecklist() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    checkboxes.forEach((box) => {
      box.checked = Boolean(saved[box.dataset.item]);
    });
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
  updateChecklistCount();
}

function saveChecklist() {
  const state = {};
  checkboxes.forEach((box) => {
    state[box.dataset.item] = box.checked;
  });
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
  updateChecklistCount();
}

function updateChecklistCount() {
  const done = checkboxes.filter((b) => b.checked).length;
  checklistCountEl.textContent = `${done}/${checkboxes.length}`;
}

checkboxes.forEach((box) => box.addEventListener("change", saveChecklist));

// Download .ics calendar event
document.getElementById("calendar-btn").addEventListener("click", () => {
  // 2027-01-11 20:25 IST = 2027-01-11 14:55 UTC
  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Mussoorie Countdown//EN",
    "BEGIN:VEVENT",
    "UID:howrah-mussoorie-20270111@countdown",
    "DTSTAMP:20261223T050000Z",
    "DTSTART:20270111T145500Z",
    "DTEND:20270111T155500Z",
    "SUMMARY:Mussoorie Trip Departure from Howrah",
    "DESCRIPTION:Boarding from Howrah Junction at 8:25 PM IST for Mussoorie!",
    "LOCATION:Howrah Junction Railway Station",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "mussoorie-trip-howrah.ics";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
});

// Copy share link
const shareBtn = document.getElementById("share-btn");
shareBtn.addEventListener("click", async () => {
  const original = shareBtn.textContent;
  try {
    await navigator.clipboard.writeText(window.location.href);
    shareBtn.textContent = "Link Copied!";
  } catch {
    shareBtn.textContent = "Copy URL from address bar";
  }
  setTimeout(() => {
    shareBtn.textContent = original;
  }, 2000);
});

// Subtle drifting snowfall animation
const canvas = document.getElementById("snow-canvas");
const ctx = canvas.getContext("2d");
const snowToggleBtn = document.getElementById("snow-toggle");
let snowEnabled = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let flakes = [];
let animId = null;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const count = Math.min(90, Math.floor(window.innerWidth / 16));
  flakes = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: 1 + Math.random() * 2.4,
    vy: 0.4 + Math.random() * 0.9,
    vx: (Math.random() - 0.5) * 0.4,
    alpha: 0.2 + Math.random() * 0.55
  }));
}

function drawSnow() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!snowEnabled) return;

  for (const f of flakes) {
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(235, 246, 250, ${f.alpha})`;
    ctx.fill();

    f.y += f.vy;
    f.x += f.vx;

    if (f.y > canvas.height + 5) {
      f.y = -5;
      f.x = Math.random() * canvas.width;
    }
    if (f.x > canvas.width + 5) f.x = -5;
    if (f.x < -5) f.x = canvas.width + 5;
  }

  animId = requestAnimationFrame(drawSnow);
}

function syncSnowButton() {
  snowToggleBtn.textContent = snowEnabled ? "Snowfall: On" : "Snowfall: Off";
  snowToggleBtn.setAttribute("aria-pressed", String(snowEnabled));
}

snowToggleBtn.addEventListener("click", () => {
  snowEnabled = !snowEnabled;
  syncSnowButton();
  if (snowEnabled) {
    drawSnow();
  } else {
    cancelAnimationFrame(animId);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
});

window.addEventListener("resize", resizeCanvas);

// Initialize
loadChecklist();
updateCountdown();
setInterval(updateCountdown, 1000);
resizeCanvas();
syncSnowButton();
if (snowEnabled) {
  drawSnow();
}
