/* ==========================================================
   Pharmafolio: interactions (vanilla JavaScript)
   ========================================================== */

/* ---------- EDIT YOUR DETAILS HERE ----------
   Leave a value as "" until you have it.                    */
const PROFILE = {
  name: "",        // e.g. "Priya Sharma"
  email: "",       // e.g. "you@example.com"  (this will be public)
  linkedin: "",    // full address, starting with https://
  github: "",      // full address, starting with https://
  resumeFile: ""   // e.g. "resume.pdf" after uploading it next to index.html
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Toast message ---------- */
let toastTimer;
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3500);
}

/* ---------- Fill in profile details ---------- */
if (PROFILE.name) $$("[data-name]").forEach(el => (el.textContent = PROFILE.name));
if (PROFILE.email) $$("[data-email]").forEach(el => { el.textContent = PROFILE.email; el.classList.remove("ph"); });

$$("[data-link]").forEach(link => {
  const key = link.dataset.link;
  const value = PROFILE[key];
  if (value) {
    link.href = key === "email" ? `mailto:${value}` : value;
    if (key !== "email") { link.target = "_blank"; link.rel = "noopener"; }
  } else {
    link.addEventListener("click", event => {
      event.preventDefault();
      showToast(`Add your ${link.textContent} address in script.js to turn on this link.`);
    });
  }
});

if (PROFILE.resumeFile) {
  const download = $("#resumeDownload");
  download.href = PROFILE.resumeFile;
  download.hidden = false;
}
$("#printResume").addEventListener("click", () => window.print());
$("#year").textContent = new Date().getFullYear();

/* ---------- Dark / light theme ---------- */
const root = document.documentElement;
const themeToggle = $("#themeToggle");

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  themeToggle.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
  $('meta[name="theme-color"]').content = theme === "dark" ? "#080b1f" : "#f4f5ff";
}
applyTheme(root.getAttribute("data-theme") || "dark");

themeToggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem("pharmafolio-theme", next); } catch (e) { /* storage blocked */ }
});

/* ---------- Mobile navigation ---------- */
const menuToggle = $("#menuToggle");
const navLinks = $("#navLinks");

function setMenu(open) {
  navLinks.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuToggle.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
navLinks.addEventListener("click", event => { if (event.target.closest("a")) setMenu(false); });
document.addEventListener("click", event => { if (!event.target.closest("#header")) setMenu(false); });
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && navLinks.classList.contains("open")) { setMenu(false); menuToggle.focus(); }
});

/* ---------- Scroll progress and active menu item ---------- */
const sections = $$("main > section");
const menuAnchors = $$("a", navLinks);
let ticking = false;

function onScroll() {
  const max = root.scrollHeight - window.innerHeight;
  $("#progressBar").style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;

  // The active section is the last one whose top has passed 35% of the screen
  let current = sections[0];
  sections.forEach(section => {
    if (section.getBoundingClientRect().top <= window.innerHeight * 0.35) current = section;
  });
  if (max > 0 && window.scrollY >= max - 4) current = sections[sections.length - 1];

  menuAnchors.forEach(a => {
    const active = a.getAttribute("href") === `#${current.id}`;
    a.classList.toggle("active", active);
    if (active) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
  ticking = false;
}
window.addEventListener("scroll", () => {
  if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
}, { passive: true });
window.addEventListener("resize", onScroll);
onScroll();

/* ---------- Reveal on scroll ---------- */
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.08 });
  $$(".reveal").forEach(el => observer.observe(el));
} else {
  $$(".reveal").forEach(el => el.classList.add("visible"));
}

/* ---------- Pointer glow on cards ---------- */
$$(".card").forEach(card => {
  card.addEventListener("pointermove", event => {
    const box = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${event.clientX - box.left}px`);
    card.style.setProperty("--my", `${event.clientY - box.top}px`);
  });
});

/* ---------- Hero capsule ---------- */
const capsule = $("#capsule");
const capsuleInfo = $("#capsuleInfo");

// Create the granules and give each a scatter position
for (let i = 0; i < 14; i++) {
  const dot = document.createElement("i");
  dot.style.setProperty("--x", `${Math.round(Math.sin(i * 2.4) * 58)}px`);
  dot.style.setProperty("--y", `${Math.round(Math.cos(i * 1.7) * 30)}px`);
  if (!reduceMotion) dot.style.transitionDelay = `${i * 20}ms`;
  $("#granules").appendChild(dot);
}
capsule.addEventListener("click", () => {
  const open = capsule.classList.toggle("open");
  capsule.setAttribute("aria-expanded", String(open));
  capsule.setAttribute("aria-label", open ? "Close the capsule" : "Open the capsule");
  capsuleInfo.textContent = open
    ? "Inside: curiosity, careful lab work and patient safety."
    : "Tap the capsule";
});

/* ---------- Year tabs (click and arrow keys) ---------- */
const tabs = $$('[role="tab"]');

function selectTab(tab) {
  tabs.forEach(t => {
    const selected = t === tab;
    t.setAttribute("aria-selected", String(selected));
    t.tabIndex = selected ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !selected;
  });
}
tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", event => {
    const moves = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const next = tabs[(moves[event.key] + tabs.length) % tabs.length];
    selectTab(next);
    next.focus();
  });
});
selectTab(tabs[0]);

/* ---------- Project filters ---------- */
const filterButtons = $$("[data-filter]");
filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    filterButtons.forEach(b => b.setAttribute("aria-pressed", String(b === button)));
    $$(".project").forEach(card => {
      card.hidden = button.dataset.filter !== "all" && card.dataset.category !== button.dataset.filter;
      card.classList.add("visible");
    });
  });
});

/* ---------- Project pop-up ----------
   data-dialog holds the lines, separated by "|"             */
const dialog = $("#projectDialog");
$$("[data-dialog]").forEach(button => {
  button.addEventListener("click", () => {
    $("#dialogTitle").textContent = $("h3", button.closest(".project")).textContent;
    $("#dialogBody").replaceChildren(...button.dataset.dialog.split("|").map(line => {
      const item = document.createElement("li");
      item.textContent = line;
      return item;
    }));
    dialog.showModal();
  });
});
$("#dialogClose").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });

/* ---------- Skill level meters ---------- */
const LEVELS = ["Learning", "Practising", "Confident"];
$$(".skill-list li").forEach(item => {
  const level = Math.min(3, Math.max(1, Number(item.dataset.level) || 1));
  const label = document.createElement("span");
  label.className = "level";
  label.textContent = LEVELS[level - 1];

  const meter = document.createElement("span");
  meter.className = "meter";
  meter.setAttribute("aria-hidden", "true");
  for (let i = 1; i <= 3; i++) {
    const bar = document.createElement("i");
    if (i <= level) bar.className = "on";
    meter.appendChild(bar);
  }
  item.append(label, meter);
});

/* ---------- Contact form ----------
   GitHub Pages has no server, so the form hands the message
   to the visitor's own email app, or copies it.             */
const form = $("#contactForm");
const statusText = $("#formStatus");

function getMessage() {
  let firstInvalid = null;
  $$("input, textarea", form).forEach(field => {
    const valid = field.value.trim() !== "" && field.checkValidity();
    field.setAttribute("aria-invalid", String(!valid));
    if (!valid && !firstInvalid) firstInvalid = field;
  });
  if (firstInvalid) {
    statusText.textContent = "Fill in all three fields with a valid email address.";
    firstInvalid.focus();
    return null;
  }
  const data = new FormData(form);
  return {
    subject: `Pharmafolio message from ${data.get("name").trim()}`,
    body: `${data.get("message").trim()}\n\nFrom: ${data.get("name").trim()} (${data.get("email").trim()})`
  };
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const message = getMessage();
  if (!message) return;
  if (!PROFILE.email) {
    statusText.textContent = "The site owner has not added an email address yet. Use Copy message instead.";
    return;
  }
  window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(message.subject)}&body=${encodeURIComponent(message.body)}`;
  statusText.textContent = "Press send in your email app to finish. If nothing opened, use Copy message.";
});

$("#copyMsg").addEventListener("click", async () => {
  const message = getMessage();
  if (!message) return;
  try {
    await navigator.clipboard.writeText(`${message.subject}\n\n${message.body}`);
    statusText.textContent = "Message copied.";
  } catch (e) {
    statusText.textContent = "Copying is blocked in this browser. Select the message text and copy it.";
  }
});

/* ---------- Rotating interest line (edit the list) ---------- */
const TOPICS = ["pharmacognosy", "analytical chemistry", "anatomy and physiology", "dosage forms"];
const rotator = $("#rotator");
let topic = 0;
if (!reduceMotion) {
  setInterval(() => {
    rotator.classList.add("out");
    setTimeout(() => {
      topic = (topic + 1) % TOPICS.length;
      rotator.textContent = TOPICS[topic];
      rotator.classList.remove("out");
    }, 350);
  }, 2800);
}

/* ---------- Background parallax and photo tilt ---------- */
if (!reduceMotion) {
  window.addEventListener("scroll", () => {
    const max = root.scrollHeight - window.innerHeight;
    $("#labBg").style.setProperty("--shift", `${(0.5 - window.scrollY / max) * 100}px`);
  }, { passive: true });

  $$(".tilt").forEach(photo => {
    photo.addEventListener("pointermove", event => {
      const box = photo.getBoundingClientRect();
      photo.style.setProperty("--ry", `${((event.clientX - box.left) / box.width - 0.5) * 10}deg`);
      photo.style.setProperty("--rx", `${(0.5 - (event.clientY - box.top) / box.height) * 10}deg`);
    });
    photo.addEventListener("pointerleave", () => photo.removeAttribute("style"));
  });
}
