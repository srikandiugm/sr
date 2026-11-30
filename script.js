document.addEventListener("DOMContentLoaded", () => {
  initActiveNavLink();
  initDropdowns();
  initSamePageSmoothScroll();
});

/**
 * Highlights the top-level nav link matching the current HTML filename.
 */
function initActiveNavLink() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const topLinks = document.querySelectorAll(".nav-links > li > a");

  topLinks.forEach((link) => {
    const hrefPage = (link.getAttribute("href") || "").split("#")[0];
    link.classList.toggle("active", hrefPage === currentPage);
  });
}

/**
 * Improves dropdown usability on click, touch, and keyboard without blocking navigation.
 */
function initDropdowns() {
  const dropdowns = document.querySelectorAll(".dropdown");

  dropdowns.forEach((dropdown) => {
    const toggleLink = dropdown.querySelector(":scope > a");
    const menu = dropdown.querySelector(".dropdown-menu");
    if (!toggleLink || !menu) return;

    // On touch/mobile viewports or when clicking the chevron/parent link with no submenu click yet,
    // allow normal navigation on desktop while supporting tap toggle on smaller screens.
    toggleLink.addEventListener("click", (e) => {
      const isMobile = window.innerWidth <= 900;
      if (!isMobile) return;

      const isOpen = dropdown.classList.contains("is-open");
      if (!isOpen) {
        e.preventDefault();
        closeAllDropdowns(dropdown);
        dropdown.classList.add("is-open");
        toggleLink.setAttribute("aria-expanded", "true");
      }
    });

    // Close dropdown after selecting an item inside it
    menu.querySelectorAll("a").forEach((subLink) => {
      subLink.addEventListener("click", () => {
        closeAllDropdowns();
      });
    });
  });

  // Close open dropdowns when clicking outside
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".dropdown")) {
      closeAllDropdowns();
    }
  });

  // Close open dropdowns on Escape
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
 * Ensures same-page anchor links scroll smoothly with sticky header offset.
 */
function initSamePageSmoothScroll() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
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
      const navHeight = navbar ? navbar.offsetHeight + 16 : 90;
      const top = targetEl.getBoundingClientRect().top + window.scrollY - navHeight;

      window.scrollTo({
        top: Math.max(0, top),
        behavior: "smooth",
      });

      history.pushState(null, "", `#${hash}`);
    });
  });
}
