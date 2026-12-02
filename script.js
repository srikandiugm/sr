document.addEventListener("DOMContentLoaded", () => {
  initActiveNavLink();
  initDropdowns();
  initSamePageSmoothScroll();
  initReadingProgress();
  initScrollSpy();
  initScrollReveals();
  initBackToTop();
  initImageFallbacks();
});

/**
 * Highlights the top-level nav link matching the current HTML filename.
 */
function initActiveNavLink() {
  const currentPage = getCurrentPageName();
  const topLinks = document.querySelectorAll(".nav-links > li > a");

  topLinks.forEach((link) => {
    const hrefPage = (link.getAttribute("href") || "").split("#")[0] || "index.html";
    link.classList.toggle("active", hrefPage === currentPage);
  });
}

/**
 * Supports tap/click toggling on smaller viewports while keeping desktop hover/click fast.
 */
function initDropdowns() {
  const dropdowns = document.querySelectorAll(".dropdown");

  dropdowns.forEach((dropdown) => {
    const toggleLink = dropdown.querySelector(":scope > a");
    const menu = dropdown.querySelector(".dropdown-menu");
    if (!toggleLink || !menu) return;

    toggleLink.setAttribute("aria-expanded", "false");

    toggleLink.addEventListener("click", (e) => {
      if (window.innerWidth > 768) return;

      const isOpen = dropdown.classList.contains("is-open");
      if (!isOpen) {
        e.preventDefault();
        closeAllDropdowns(dropdown);
        dropdown.classList.add("is-open");
        toggleLink.setAttribute("aria-expanded", "true");
      }
    });

    menu.querySelectorAll("a").forEach((subLink) => {
      subLink.addEventListener("click", () => closeAllDropdowns());
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".dropdown")) {
      closeAllDropdowns();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAllDropdowns();
    }
  });
}

function closeAllDropdowns(exceptThis = null) {
  document.querySelectorAll(".dropdown.is-open").forEach((openDropdown) => {
    if (openDropdown !== exceptThis) {
      openDropdown.classList.remove("is-open");
      const link = openDropdown.querySelector(":scope > a");
      if (link) link.setAttribute("aria-expanded", "false");
    }
  });
}

/**
 * Smoothly scrolls to same-page anchors accounting for sticky header height.
 */
function initSamePageSmoothScroll() {
  const currentPage = getCurrentPageName();
  const navbar = document.querySelector(".navbar");

  document.querySelectorAll('a[href*="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (!href || !href.includes("#")) return;

      const [rawPath, hash] = href.split("#");
      const targetPage = rawPath || currentPage;
      if (targetPage !== currentPage || !hash) return;

      const targetEl = document.getElementById(hash);
      if (!targetEl) return;

      e.preventDefault();
      const offset = (navbar ? navbar.offsetHeight : 75) + 16;
      const top = targetEl.getBoundingClientRect().top + window.scrollY - offset;

      window.scrollTo({
        top: Math.max(0, top),
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });

      history.pushState(null, "", `#${hash}`);
    });
  });
}

/**
 * Adds a subtle scroll progress line at the bottom of the navbar.
 */
function initReadingProgress() {
  const navbar = document.querySelector(".navbar");
  if (!navbar) return;

  const bar = document.createElement("div");
  bar.className = "reading-progress";
  bar.setAttribute("aria-hidden", "true");
  navbar.appendChild(bar);

  const updateProgress = () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    bar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  };

  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress, { passive: true });
  updateProgress();
}

/**
 * Highlights matching sub-links in the dropdown as sections enter view.
 */
function initScrollSpy() {
  const currentPage = getCurrentPageName();
  const subLinks = Array.from(document.querySelectorAll(".dropdown-menu a")).filter((a) => {
    const href = a.getAttribute("href") || "";
    const [page, hash] = href.split("#");
    return Boolean(hash) && (!page || page === currentPage);
  });

  if (!subLinks.length) return;

  const sections = subLinks
    .map((link) => {
      const hash = link.getAttribute("href").split("#")[1];
      const el = document.getElementById(hash);
      return el ? { el, link } : null;
    })
    .filter(Boolean);

  if (!sections.length) return;

  const onScroll = () => {
    const marker = window.scrollY + 150;
    let currentMatch = null;

    sections.forEach(({ el, link }) => {
      if (el.offsetTop <= marker) {
        currentMatch = link;
      }
    });

    subLinks.forEach((link) => link.classList.remove("active"));
    if (currentMatch) currentMatch.classList.add("active");
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/**
 * Gently fades/slides cards into view using IntersectionObserver.
 */
function initScrollReveals() {
  if (prefersReducedMotion() || !("IntersectionObserver" in window)) return;

  const targets = document.querySelectorAll(".vm-card, .about-card, .program-card");
  if (!targets.length) return;

  targets.forEach((el) => el.classList.add("js-reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -20px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

/**
 * Creates a floating back-to-top button once the reader scrolls down.
 */
function initBackToTop() {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "back-to-top";
  btn.setAttribute("aria-label", "Kembali ke atas");
  btn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
  document.body.appendChild(btn);

  const toggleVisibility = () => {
    btn.classList.toggle("is-visible", window.scrollY > 420);
  };

  btn.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  });

  window.addEventListener("scroll", toggleVisibility, { passive: true });
  toggleVisibility();
}

/**
 * Prevents ugly broken-image icons if an asset filename hasn't been added yet.
 */
function initImageFallbacks() {
  document.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = "true";
      img.style.display = "none";
      const parent = img.parentElement;
      if (parent && !parent.querySelector(".img-missing-note")) {
        const note = document.createElement("span");
        note.className = "img-missing-note";
        note.textContent = img.alt || "Gambar belum tersedia";
        note.style.cssText =
          "font-size:0.82rem;font-weight:600;color:#B83256;padding:12px;text-align:center;";
        parent.appendChild(note);
      }
    });
  });
}

function getCurrentPageName() {
  const path = window.location.pathname.split("/").pop();
  return path || "index.html";
}

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
