const STORAGE_KEY = "savedev_schedule";

const dashTranslations = {
  ar: {
    startTimer: "بدء جلسة برمجة",
    resetTimer: "إعادة ضبط",
    suggestedTitle: "أفضل أوقات البرمجة المتاحة اليوم",
    addScheduleTitle: "أضف أوقات الانشغال أو الإخوة الصغار",
    activityPlaceholder: "النشاط (مثلاً: وقت الإخوة الصغار)",
    typeSiblings: "وقت الإخوة الصغار",
    typeSchool: "المدرسة / الواجبات",
    typeSleep: "النوم / الراحة",
    fromLabel: "من:",
    toLabel: "إلى:",
    addBtn: "إضافة للجدول",
    deleteBtn: "حذف",
    busyBadge: "وقت غير مناسب للبرمجة",
    busyTitle: "الآن:",
    busyDesc: "يفضل تأجيل البرمجة حتى الساعة {end} لتجنب المقاطعات.",
    safeBadge: "وقت مثالي للبرمجة",
    safeTitle: "الأجواء هادئة ومناسبة الآن",
    safeDesc: "يمكنك بدء جلسة برمجة مركّزة الآن دون تعارض مع جدولك.",
    suggestedSlot: "فترة برمجة مقترحة",
    noSlots: "لا توجد فترات خالية كافية اليوم، جرّب تعديل جدولك.",
    invalidTime: "وقت النهاية يجب أن يكون بعد وقت البداية.",
    timerDone: "انتهت جلسة البرمجة! خذ استراحة قصيرة."
  },
  en: {
    startTimer: "Start Coding Session",
    resetTimer: "Reset",
    suggestedTitle: "Best Coding Slots Available Today",
    addScheduleTitle: "Add Busy Times or Little Siblings Time",
    activityPlaceholder: "Activity (e.g., Little siblings time)",
    typeSiblings: "Little Siblings Time",
    typeSchool: "School / Homework",
    typeSleep: "Sleep / Rest",
    fromLabel: "From:",
    toLabel: "To:",
    addBtn: "Add to Schedule",
    deleteBtn: "Delete",
    busyBadge: "Not Ideal for Coding",
    busyTitle: "Now:",
    busyDesc: "Better to wait until {end} to avoid interruptions.",
    safeBadge: "Ideal Time to Code",
    safeTitle: "Quiet & Ready Right Now",
    safeDesc: "You can start a focused coding session with zero conflicts.",
    suggestedSlot: "Suggested Coding Slot",
    noSlots: "No free coding slots found today. Try adjusting your schedule.",
    invalidTime: "End time must be after start time.",
    timerDone: "Coding session finished! Take a short break."
  }
};

let schedule = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
  { id: 1, title: "المدرسة / School", start: "08:00", end: "14:00", type: "school" },
  { id: 2, title: "وقت الإخوة / Siblings", start: "16:30", end: "18:30", type: "siblings" }
];

function getLang() {
  return localStorage.getItem("savedev_lang") || "ar";
}

function applyDashTexts() {
  const dict = dashTranslations[getLang()];
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) el.textContent = dict[key];
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (dict[key]) el.placeholder = dict[key];
  });
}

function saveSchedule() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(schedule));
  renderAll();
}

function timeToMinutes(timeStr) {
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
}

function minutesToTime(mins) {
  const h = String(Math.floor(mins / 60)).padStart(2, "0");
  const m = String(mins % 60).padStart(2, "0");
  return `${h}:${m}`;
}

function updateCurrentStatus() {
  const dict = dashTranslations[getLang()];
  const now = new Date();
  const currentMins = now.getHours() * 60 + now.getMinutes();
  const clockEl = document.getElementById("live-clock");
  if (clockEl) clockEl.textContent = minutesToTime(currentMins);

  const statusCard = document.getElementById("status-card");
  const statusBadge = document.getElementById("status-badge");
  const statusTitle = document.getElementById("status-title");
  const statusDesc = document.getElementById("status-desc");
  if (!statusCard) return;

  const conflict = schedule.find(item => {
    const start = timeToMinutes(item.start);
    const end = timeToMinutes(item.end);
    return currentMins >= start && currentMins < end;
  });

  if (conflict) {
    statusCard.classList.add("busy");
    statusBadge.textContent = dict.busyBadge;
    statusTitle.textContent = `${dict.busyTitle} ${conflict.title}`;
    statusDesc.textContent = dict.busyDesc.replace("{end}", conflict.end);
  } else {
    statusCard.classList.remove("busy");
    statusBadge.textContent = dict.safeBadge;
    statusTitle.textContent = dict.safeTitle;
    statusDesc.textContent = dict.safeDesc;
  }
}

function renderSchedule() {
  const scheduleList = document.getElementById("schedule-list");
  if (!scheduleList) return;
  const dict = dashTranslations[getLang()];
  scheduleList.innerHTML = "";

  const sorted = [...schedule].sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));
  sorted.forEach(item => {
    const li = document.createElement("li");
    li.className = "schedule-item";
    li.innerHTML = `
      <div>
        <strong>${item.title}</strong>
        <span style="color: var(--muted); font-size: 0.85rem;"> (${item.start} - ${item.end})</span>
      </div>
      <button class="delete-btn" onclick="deleteItem(${item.id})">${dict.deleteBtn}</button>
    `;
    scheduleList.appendChild(li);
  });
}

// حساب الفترات المتاحة محلياً بين 08:00 و 22:00
function renderSuggestions() {
  const suggestionsList = document.getElementById("suggestions-list");
  if (!suggestionsList) return;
  const dict = dashTranslations[getLang()];

  const dayStart = 8 * 60;
  const dayEnd = 22 * 60;

  const busy = schedule
    .map(item => ({ start: timeToMinutes(item.start), end: timeToMinutes(item.end) }))
    .sort((a, b) => a.start - b.start);

  const slots = [];
  let cursor = dayStart;

  for (const block of busy) {
    if (block.start > cursor && block.start - cursor >= 30) {
      slots.push({ start: minutesToTime(cursor), end: minutesToTime(Math.min(block.start, dayEnd)) });
    }
    cursor = Math.max(cursor, block.end);
  }

  if (dayEnd - cursor >= 30) {
    slots.push({ start: minutesToTime(cursor), end: minutesToTime(dayEnd) });
  }

  if (slots.length === 0) {
    suggestionsList.innerHTML = `<div class="suggestion-item">${dict.noSlots}</div>`;
    return;
  }

  suggestionsList.innerHTML = slots
    .map(slot => `<div class="suggestion-item"><span>${dict.suggestedSlot}</span><strong>${slot.start} - ${slot.end}</strong></div>`)
    .join("");
}

window.deleteItem = function (id) {
  schedule = schedule.filter(item => item.id !== id);
  saveSchedule();
};

const scheduleForm = document.getElementById("schedule-form");
if (scheduleForm) {
  scheduleForm.addEventListener("submit", e => {
    e.preventDefault();
    const dict = dashTranslations[getLang()];
    const title = document.getElementById("event-title").value.trim();
    const type = document.getElementById("event-type").value;
    const start = document.getElementById("start-time").value;
    const end = document.getElementById("end-time").value;

    if (timeToMinutes(end) <= timeToMinutes(start)) {
      alert(dict.invalidTime);
      return;
    }

    schedule.push({ id: Date.now(), title, type, start, end });
    scheduleForm.reset();
    saveSchedule();
  });
}

// مؤقت 25 دقيقة
let timerSeconds = 25 * 60;
let timerInterval = null;

function updateTimerDisplay() {
  const timerEl = document.getElementById("timer-display");
  if (!timerEl) return;
  const m = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
  const s = String(timerSeconds % 60).padStart(2, "0");
  timerEl.textContent = `${m}:${s}`;
}

document.getElementById("start-timer-btn")?.addEventListener("click", () => {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    if (timerSeconds > 0) {
      timerSeconds--;
      updateTimerDisplay();
    } else {
      clearInterval(timerInterval);
      timerInterval = null;
      alert(dashTranslations[getLang()].timerDone);
    }
  }, 1000);
});

document.getElementById("reset-timer-btn")?.addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
  timerSeconds = 25 * 60;
  updateTimerDisplay();
});

function renderAll() {
  applyDashTexts();
  updateCurrentStatus();
  renderSchedule();
  renderSuggestions();
}

renderAll();
setInterval(updateCurrentStatus, 30000);
