const USER_KEY = "savedev_user";
const THEME_KEY = "savedev_theme";
const LANG_KEY = "savedev_lang";

const authTranslations = {
  ar: {
    heroTitle: "مبرمج شاب (13–17)؟ نظّم وقتك دون إزعاج أو خلافات",
    heroDesc: "يساعدك SaveDev في اختيار أنسب الأوقات للبرمجة بعيداً عن أوقات المدرسة وتداخل اللعب مع الإخوة الصغار.",
    getStartedBtn: "ابدأ الآن / تسجيل الدخول",
    loginTitle: "تسجيل الدخول إلى SaveDev",
    ageNotice: "مخصص للمطورين الشباب من عمر 13 إلى 17 سنة",
    ageLabel: "اختر عمرك (13 - 17):",
    selectAgePlaceholder: "-- اختر العمر --",
    googleBtn: "المتابعة باستخدام حساب Google",
    orDivider: "أو بالبريد الإلكتروني",
    emailPlaceholder: "البريد الإلكتروني",
    passPlaceholder: "كلمة المرور (6 أحرف على الأقل)",
    emailSubmitBtn: "دخول إلى لوحة التحكم",
    logoutBtn: "خروج",
    ageRequiredError: "يرجى اختيار عمرك بين 13 و 17 سنة أولاً.",
    ageBadge: "سنة"
  },
  en: {
    heroTitle: "Young Developer (13–17)? Organize Your Coding Time Peacefully",
    heroDesc: "SaveDev helps you pick the best coding windows away from school hours and little siblings' playtime.",
    getStartedBtn: "Get Started / Login",
    loginTitle: "Sign in to SaveDev",
    ageNotice: "Designed for young developers aged 13 to 17",
    ageLabel: "Select your age (13 - 17):",
    selectAgePlaceholder: "-- Select Age --",
    googleBtn: "Continue with Google",
    orDivider: "Or with Email",
    emailPlaceholder: "Email Address",
    passPlaceholder: "Password (min 6 characters)",
    emailSubmitBtn: "Enter Dashboard",
    logoutBtn: "Logout",
    ageRequiredError: "Please select your age between 13 and 17 first.",
    ageBadge: "yrs"
  }
};

let currentTheme = localStorage.getItem(THEME_KEY) || "dark";
let currentLang = localStorage.getItem(LANG_KEY) || "ar";

function applyGlobalTheme(theme) {
  currentTheme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  const btn = document.getElementById("theme-toggle");
  if (btn) btn.textContent = theme === "dark" ? "☀️" : "🌙";
  localStorage.setItem(THEME_KEY, theme);
}

function applyGlobalLang(lang) {
  currentLang = lang;
  const dict = authTranslations[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

  const langBtn = document.getElementById("lang-toggle");
  if (langBtn) langBtn.textContent = lang === "ar" ? "EN" : "عربي";

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) el.textContent = dict[key];
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (dict[key]) el.placeholder = dict[key];
  });

  localStorage.setItem(LANG_KEY, lang);
  updateUserBadge();
}

function updateUserBadge() {
  const user = JSON.parse(localStorage.getItem(USER_KEY));
  const badge = document.getElementById("user-badge");
  if (user && badge) {
    const ageUnit = authTranslations[currentLang].ageBadge;
    badge.textContent = `${user.name} (${user.age} ${ageUnit})`;
  }
}

// حماية الصفحات والتوجيه التلقائي
function checkRouteAccess() {
  const user = JSON.parse(localStorage.getItem(USER_KEY));
  const path = window.location.pathname;

  if (path.endsWith("dashboard.html") && !user) {
    window.location.href = "login.html";
  } else if (path.endsWith("login.html") && user) {
    window.location.href = "dashboard.html";
  }
}

// حفظ جلسة المستخدم والانتقال للوحة التحكم
function completeLogin(userData) {
  localStorage.setItem(USER_KEY, JSON.stringify(userData));
  window.location.href = "dashboard.html";
}

// أحداث صفحة تسجيل الدخول
const googleBtn = document.getElementById("google-login-btn");
const emailForm = document.getElementById("email-login-form");
const ageSelect = document.getElementById("user-age");
const authError = document.getElementById("auth-error");

function validateAge() {
  const age = Number(ageSelect?.value);
  if (!age || age < 13 || age > 17) {
    if (authError) authError.textContent = authTranslations[currentLang].ageRequiredError;
    return null;
  }
  if (authError) authError.textContent = "";
  return age;
}

if (googleBtn) {
  googleBtn.addEventListener("click", () => {
    const age = validateAge();
    if (!age) return;

    completeLogin({
      name: "Google Dev",
      email: "young.dev@gmail.com",
      age,
      provider: "google"
    });
  });
}

if (emailForm) {
  emailForm.addEventListener("submit", e => {
    e.preventDefault();
    const age = validateAge();
    if (!age) return;

    const email = document.getElementById("user-email").value.trim();
    const name = email.split("@")[0];

    completeLogin({
      name,
      email,
      age,
      provider: "email"
    });
  });
}

// تسجيل الخروج
const logoutBtn = document.getElementById("logout-btn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem(USER_KEY);
    window.location.href = "index.html";
  });
}

// أزرار التبديل العامة
document.getElementById("theme-toggle")?.addEventListener("click", () => {
  applyGlobalTheme(currentTheme === "dark" ? "light" : "dark");
});

document.getElementById("lang-toggle")?.addEventListener("click", () => {
  applyGlobalLang(currentLang === "ar" ? "en" : "ar");
  if (typeof renderAll === "function") renderAll();
});

checkRouteAccess();
applyGlobalTheme(currentTheme);
applyGlobalLang(currentLang);
