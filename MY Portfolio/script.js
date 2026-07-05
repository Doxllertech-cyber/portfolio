/* ===================================================
   ST DOXLLERTECH ACADEMY — MAIN SCRIPT
   =================================================== */

const WA_NUMBER = "263715751099";

/* ====================================================
   FIREBASE SETUP
   ----------------------------------------------------
   STEP 1 — Go to https://console.firebase.google.com
   STEP 2 — Click "Add project", give it a name, create it
   STEP 3 — Click "Realtime Database" → Create database
             → Start in TEST mode → Done
   STEP 4 — Click the ⚙️ gear → Project settings
             → Scroll to "Your apps" → click </> (Web)
             → Register app → copy the firebaseConfig object
   STEP 5 — Paste your values below (replace the placeholders)
   ==================================================== */
const firebaseConfig = {
  apiKey:            "AIzaSyAuF3HiM_E2VBsbm4fRWACJmMktyfnEQKg",
  authDomain:        "st-doxllertech-academy.firebaseapp.com",
  databaseURL:       "https://st-doxllertech-academy-default-rtdb.firebaseio.com",
  projectId:         "st-doxllertech-academy",
  storageBucket:     "st-doxllertech-academy.firebasestorage.app",
  messagingSenderId: "207973964366",
  appId:             "1:207973964366:web:d3bbc2042e2cbbf1dd411f",
  measurementId:     "G-66XER5FS1X",
};

/* Firebase is fully configured */
const FIREBASE_READY = true;

let db = null;
if (FIREBASE_READY) {
  try {
    firebase.initializeApp(firebaseConfig);
    db = firebase.database();
  } catch (err) {
    console.warn("Firebase init failed, using local mode.", err);
  }
}

/* ====================================================
   PRE-SEEDED REVIEWS
   Shown immediately so the page never looks empty.
   These also act as the fallback when Firebase is not
   yet configured.
   ==================================================== */
const SEEDED_REVIEWS = [
  {
    id: "seed-1",
    name: "Tatenda M.",
    location: "Harare",
    rating: 5,
    text: "The cellphone repair masterclass was life-changing. I now run my own shop and earn twice what I made before. The micro-soldering section alone was worth every cent.",
    date: "Jun 2026",
    seeded: true,
  },
  {
    id: "seed-2",
    name: "Farai K.",
    location: "Bulawayo",
    rating: 5,
    text: "Zero coding experience before joining. After the Python course I built my first web app and landed a freelance client within a month. Very beginner-friendly teaching style!",
    date: "May 2026",
    seeded: true,
  },
  {
    id: "seed-3",
    name: "Simba N.",
    location: "Mutare",
    rating: 5,
    text: "Used the Tech Hub for an FRP bypass on a client's Samsung. The team guided me through the whole process remotely — super professional and fast response time.",
    date: "Apr 2026",
    seeded: true,
  },
];

/* ---- DOM refs ---- */
const revealItems   = document.querySelectorAll(".reveal");
const year          = document.querySelector("#year");
const menuToggle    = document.querySelector("#menu-toggle");
const reviewsList   = document.getElementById("reviews-list");
const reviewsLoading = document.getElementById("reviews-loading");
const avgScoreEl    = document.getElementById("avg-score");
const avgStarsEl    = document.getElementById("avg-stars");
const reviewCountEl = document.getElementById("review-count");
const reviewFields  = document.getElementById("review-fields");
const reviewStarBtns = document.querySelectorAll("#review-stars .star");

/* ---- Dynamic year ---- */
if (year) year.textContent = new Date().getFullYear();

/* ====================================================
   SCROLL REVEAL
   ==================================================== */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("show");
    });
  },
  { threshold: 0.12 }
);
revealItems.forEach((item) => revealObserver.observe(item));

/* ====================================================
   MOBILE MENU
   ==================================================== */
document.querySelectorAll('.nav a[href^="#"]').forEach((link) => {
  link.addEventListener("click", () => {
    if (menuToggle) menuToggle.checked = false;
  });
});

/* ====================================================
   TOAST NOTIFICATION
   ==================================================== */
function showToast(message, isError) {
  const toast = document.getElementById("toast");
  const icon  = document.getElementById("toast-icon");
  const msg   = document.getElementById("toast-msg");

  icon.className = isError
    ? "fa-solid fa-circle-exclamation"
    : "fa-solid fa-check-circle";

  toast.style.background = isError
    ? "linear-gradient(120deg,#c0392b,#922b21)"
    : "linear-gradient(120deg,var(--primary),#5b43de)";

  msg.textContent = message;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("show"), 4000);
}

/* ====================================================
   WHATSAPP HELPER
   ==================================================== */
function sendToWhatsApp(text) {
  window.open(
    "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text),
    "_blank",
    "noopener,noreferrer"
  );
}

function val(form, name) {
  const el = form.querySelector("[name='" + name + "']");
  return el ? el.value.trim() : "";
}

function checkedValues(form, name) {
  return Array.from(form.querySelectorAll("[name='" + name + "']:checked"))
    .map((el) => el.value)
    .join(", ");
}

/* ====================================================
   STAR HELPERS
   ==================================================== */
function starsHTML(rating) {
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}

function highlightStars(btns, value) {
  btns.forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.value) <= value);
  });
}

/* ====================================================
   REVIEW RENDERING
   ==================================================== */
let allReviews = []; /* combined seeded + live reviews */

function formatDate(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  return d.toLocaleString("en-GB", { month: "short", year: "numeric" });
}

function avatarColor(name) {
  const colors = [
    "rgba(124,92,255,0.9)",
    "rgba(0,212,255,0.85)",
    "rgba(34,197,94,0.85)",
    "rgba(255,140,0,0.85)",
    "rgba(236,72,153,0.85)",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

function buildReviewCard(review) {
  const initials = (review.name || "?")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const dateLabel = review.date || formatDate(review.timestamp) || "";
  const location  = review.location ? " · " + review.location : "";
  const isNew     = !review.seeded && Date.now() - (review.timestamp || 0) < 86400000 * 3;

  const card = document.createElement("div");
  card.className = "review-card";
  card.dataset.id = review.id;
  card.innerHTML = `
    <div class="review-card-stars">${starsHTML(review.rating)}</div>
    <blockquote>"${review.text}"</blockquote>
    <div class="review-card-author">
      <div class="review-avatar" style="background:${avatarColor(review.name || "?")}">
        ${initials}
      </div>
      <div>
        <cite>${review.name || "Anonymous"}</cite>
        <small>${dateLabel}${location}</small>
      </div>
      ${isNew ? '<span class="review-new-badge"><i class="fa-solid fa-circle" style="font-size:0.4rem"></i>New</span>' : ""}
    </div>
  `;
  return card;
}

function recalcSummary() {
  if (!allReviews.length) return;
  const total = allReviews.reduce((s, r) => s + r.rating, 0);
  const avg   = (total / allReviews.length).toFixed(1);
  const full  = Math.round(avg);

  if (avgScoreEl)  avgScoreEl.textContent  = avg;
  if (avgStarsEl)  avgStarsEl.textContent  = starsHTML(full);
  if (reviewCountEl) {
    const n = allReviews.length;
    reviewCountEl.textContent = "Based on " + n + " review" + (n !== 1 ? "s" : "");
  }
}

function renderReviews(reviews) {
  if (!reviewsList) return;
  reviewsList.innerHTML = "";

  if (!reviews.length) {
    reviewsList.innerHTML = '<p class="reviews-loading">No reviews yet — be the first!</p>';
    return;
  }

  reviews
    .slice()
    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
    .forEach((r) => reviewsList.appendChild(buildReviewCard(r)));
}

/* ====================================================
   LOAD REVIEWS
   Firebase if configured, otherwise seeded only
   ==================================================== */
function loadReviews() {
  if (reviewsLoading) reviewsLoading.remove();

  if (db) {
    /* Real-time listener — updates whenever anyone posts */
    db.ref("reviews")
      .orderByChild("timestamp")
      .on("value", (snapshot) => {
        const live = [];
        snapshot.forEach((child) => {
          live.push({ id: child.key, ...child.val() });
        });
        allReviews = [...SEEDED_REVIEWS, ...live];
        recalcSummary();
        renderReviews(allReviews);
      });
  } else {
    /* No Firebase — use localStorage + seeded */
    const stored = JSON.parse(localStorage.getItem("doxllertech_reviews") || "[]");
    allReviews = [...SEEDED_REVIEWS, ...stored];
    recalcSummary();
    renderReviews(allReviews);
  }
}

loadReviews();

/* ====================================================
   INTERACTIVE STAR RATING (review form)
   ==================================================== */
let selectedRating = 0;

reviewStarBtns.forEach((btn) => {
  /* Hover preview */
  btn.addEventListener("mouseenter", () => {
    highlightStars(reviewStarBtns, Number(btn.dataset.value));
  });

  btn.addEventListener("mouseleave", () => {
    highlightStars(reviewStarBtns, selectedRating);
  });

  /* Click to select */
  btn.addEventListener("click", () => {
    selectedRating = Number(btn.dataset.value);
    highlightStars(reviewStarBtns, selectedRating);

    /* Show the form fields on first star click */
    if (reviewFields) reviewFields.classList.add("visible");

    const hint = document.querySelector(".review-form-hint");
    if (hint) hint.textContent = "You selected " + selectedRating + " star" + (selectedRating !== 1 ? "s" : "") + " — tell us more below!";
  });
});

/* ====================================================
   SUBMIT REVIEW
   ==================================================== */
const submitReviewBtn = document.getElementById("submit-review");
if (submitReviewBtn) {
  submitReviewBtn.addEventListener("click", () => {
    const nameVal     = (document.getElementById("review-name")?.value || "").trim();
    const locationVal = (document.getElementById("review-location")?.value || "").trim();
    const textVal     = (document.getElementById("review-text")?.value || "").trim();

    if (!selectedRating) {
      showToast("Please click a star to rate first.", true);
      return;
    }
    if (!nameVal) {
      showToast("Please enter your name.", true);
      return;
    }
    if (!textVal) {
      showToast("Please write a short review before posting.", true);
      return;
    }

    const review = {
      name:      nameVal,
      location:  locationVal,
      rating:    selectedRating,
      text:      textVal,
      timestamp: Date.now(),
    };

    /* Save to Firebase or localStorage */
    if (db) {
      db.ref("reviews").push(review)
        .then(() => showToast("Review posted! Thank you, " + nameVal + " 🙏", false))
        .catch(() => showToast("Could not save review. Please try again.", true));
    } else {
      review.id = "local-" + Date.now();
      const stored = JSON.parse(localStorage.getItem("doxllertech_reviews") || "[]");
      stored.push(review);
      localStorage.setItem("doxllertech_reviews", JSON.stringify(stored));
      allReviews.push(review);
      recalcSummary();
      renderReviews(allReviews);
      showToast("Review posted! Thank you, " + nameVal + " 🙏", false);
    }

    /* Also notify owner on WhatsApp */
    const waMsg = [
      "⭐ *New Review — St Doxllertech Academy*",
      "",
      "👤 *Name:* " + nameVal,
      locationVal ? "📍 *Location:* " + locationVal : "",
      "⭐ *Rating:* " + selectedRating + "/5",
      "💬 *Review:*\n" + textVal,
    ].filter(Boolean).join("\n");

    setTimeout(() => sendToWhatsApp(waMsg), 600);

    /* Reset form */
    selectedRating = 0;
    highlightStars(reviewStarBtns, 0);
    if (document.getElementById("review-name"))     document.getElementById("review-name").value = "";
    if (document.getElementById("review-location")) document.getElementById("review-location").value = "";
    if (document.getElementById("review-text"))     document.getElementById("review-text").value = "";
    if (reviewFields) reviewFields.classList.remove("visible");
    const hint = document.querySelector(".review-form-hint");
    if (hint) hint.textContent = "Click a star to get started";
  });
}

/* ====================================================
   TECHNICIAN HUB FORM → WHATSAPP
   ==================================================== */
const hubForm = document.getElementById("hub-form");
if (hubForm) {
  hubForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const model    = val(hubForm, "model");
    const imei     = val(hubForm, "imei");
    const brand    = val(hubForm, "brand");
    const services = checkedValues(hubForm, "service");
    const problem  = val(hubForm, "problem");

    if (!model) { showToast("Please enter the device model number.", true); return; }

    const lines = [
      "🔧 *New Tech Hub Case — St Doxllertech Academy*",
      "",
      "📱 *Device Model:* " + model,
      imei     ? "🔢 *IMEI/Serial:* " + imei          : "",
      brand    ? "🏷️ *Brand:* " + brand                : "",
      services ? "⚙️ *Services Needed:* " + services   : "",
      problem  ? "📝 *Problem Description:*\n" + problem : "",
    ].filter(Boolean).join("\n");

    showToast("Opening WhatsApp with your case details…", false);
    setTimeout(() => { sendToWhatsApp(lines); hubForm.reset(); }, 600);
  });
}

/* ====================================================
   ENROLLMENT TABS
   ==================================================== */
const tabBtns   = document.querySelectorAll(".enroll-tab-btn");
const tabPanels = document.querySelectorAll(".enroll-tab-panel");

tabBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.tab;
    tabBtns.forEach((b) => { b.classList.remove("active"); b.setAttribute("aria-selected", "false"); });
    tabPanels.forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");
    const panel = document.getElementById("tab-" + target);
    if (panel) panel.classList.add("active");
  });
});

/* ====================================================
   STUDENT ENROLLMENT FORM → WHATSAPP
   ==================================================== */
const studentForm = document.getElementById("student-form");
if (studentForm) {
  studentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name    = val(studentForm, "name");
    const phone   = val(studentForm, "phone");
    const email   = val(studentForm, "email");
    const course  = val(studentForm, "course");
    const message = val(studentForm, "message");

    if (!name) { showToast("Please enter your name to continue.", true); return; }

    const lines = [
      "🎓 *Student Enrollment — St Doxllertech Academy*",
      "",
      "👤 *Full Name:* " + name,
      phone   ? "📞 *Phone/WhatsApp:* " + phone    : "",
      email   ? "📧 *Email:* " + email              : "",
      course  ? "📚 *Course of Interest:* " + course : "",
      message ? "💬 *Questions/Notes:*\n" + message  : "",
    ].filter(Boolean).join("\n");

    showToast("Opening WhatsApp — sending your enrollment details…", false);
    setTimeout(() => { sendToWhatsApp(lines); studentForm.reset(); }, 600);
  });
}

/* ====================================================
   TECHNICIAN ENROLLMENT FORM → WHATSAPP
   ==================================================== */
const techEnrollForm = document.getElementById("tech-enroll-form");
if (techEnrollForm) {
  techEnrollForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name   = val(techEnrollForm, "name");
    const phone  = val(techEnrollForm, "phone");
    const device = val(techEnrollForm, "device");
    const issue  = val(techEnrollForm, "issue");

    if (!name) { showToast("Please enter your name to continue.", true); return; }

    const lines = [
      "🛠️ *Technician Support Request — St Doxllertech Academy*",
      "",
      "👤 *Name:* " + name,
      phone  ? "📞 *WhatsApp:* " + phone            : "",
      device ? "📱 *Device:* " + device              : "",
      issue  ? "🔍 *Problem Description:*\n" + issue : "",
    ].filter(Boolean).join("\n");

    showToast("Opening WhatsApp — sending your support request…", false);
    setTimeout(() => { sendToWhatsApp(lines); techEnrollForm.reset(); }, 600);
  });
}

/* ====================================================
   CLIENT QUOTE FORM → WHATSAPP
   ==================================================== */
const clientForm = document.getElementById("client-form");
if (clientForm) {
  clientForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name    = val(clientForm, "name");
    const phone   = val(clientForm, "phone");
    const service = val(clientForm, "service");
    const detail  = val(clientForm, "detail");

    if (!name) { showToast("Please enter your name to continue.", true); return; }

    const lines = [
      "📋 *Client Repair/Quote Request — St Doxllertech Academy*",
      "",
      "👤 *Name:* " + name,
      phone   ? "📞 *Phone/WhatsApp:* " + phone   : "",
      service ? "🔧 *Service Needed:* " + service  : "",
      detail  ? "📝 *Details:*\n" + detail          : "",
    ].filter(Boolean).join("\n");

    showToast("Opening WhatsApp — sending your request…", false);
    setTimeout(() => { sendToWhatsApp(lines); clientForm.reset(); }, 600);
  });
}
