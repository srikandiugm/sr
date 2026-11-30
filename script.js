const EMISSION_FACTORS = {
  distance: 0.21,     // kg CO₂ per km
  plastic: 0.03,      // kg CO₂ per item
  electricity: 0.45   // kg CO₂ per kWh
};

const INPUT_IDS = ["distance", "plastic", "electricity"];
let toastTimeout;

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  loadSavedResult();
});

function initTheme() {
  const themeToggle = document.getElementById("themeToggle");
  if (!themeToggle) return;

  if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
  }
  updateThemeIcon(themeToggle);

  themeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.toggle("dark");
    localStorage.setItem("theme", isDark ? "dark" : "light");
    updateThemeIcon(themeToggle);
  });
}

function updateThemeIcon(btn = document.getElementById("themeToggle")) {
  if (!btn) return;
  btn.textContent = document.body.classList.contains("dark") ? "☀" : "☾";
}

function loadSavedResult() {
  const savedResult = localStorage.getItem("ecoResult");
  const savedEl = document.getElementById("savedResult");
  if (!savedEl) return;

  savedEl.textContent = savedResult
    ? `${savedResult} kg CO₂ / hari`
    : "Belum ada data";
}

function toggleMenu() {
  const nav = document.querySelector(".topbar nav");
  if (!nav) return;

  const isOpen = nav.classList.toggle("open");
  Object.assign(nav.style, {
    display: isOpen ? "flex" : "none",
    position: "absolute",
    top: "58px",
    left: "0",
    right: "0",
    background: "inherit",
    padding: "18px 7%",
    flexDirection: "column"
  });
}

function showMessage(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("show"), 2200);
}

function getNumericInput(id) {
  const val = Number(document.getElementById(id)?.value);
  return Number.isFinite(val) && val > 0 ? val : 0;
}

function buildRecommendations(distance, plastic, electricity) {
  const tips = [];

  if (distance > 10) {
    tips.push("Pertimbangkan berjalan kaki, sepeda, atau transportasi umum untuk sebagian perjalanan.");
  }
  if (plastic > 3) {
    tips.push("Kurangi barang sekali pakai dan gunakan barang yang dapat dipakai ulang.");
  }
  if (electricity > 5) {
    tips.push("Matikan perangkat yang tidak digunakan dan pertimbangkan perangkat hemat energi.");
  }
  if (!tips.length) {
    tips.push("Kebiasaanmu terlihat cukup rendah dari input sederhana ini. Pertahankan dan terus belajar!");
  }

  return tips;
}

function getImpactSummary(emission) {
  if (emission < 5) return "Impact relatif rendah dari input ini.";
  if (emission < 10) return "Impact sedang. Masih ada ruang untuk perbaikan.";
  return "Impact cukup tinggi. Coba beberapa rekomendasi di bawah.";
}

function calculateCarbon() {
  const distance = getNumericInput("distance");
  const plastic = getNumericInput("plastic");
  const electricity = getNumericInput("electricity");

  if (distance === 0 && plastic === 0 && electricity === 0) {
    showMessage("Masukkan minimal satu data terlebih dahulu.");
    return;
  }

  // Estimasi sederhana untuk kebutuhan proyek edukasi, bukan alat ukur resmi.
  const emission =
    distance * EMISSION_FACTORS.distance +
    plastic * EMISSION_FACTORS.plastic +
    electricity * EMISSION_FACTORS.electricity;

  const rounded = emission.toFixed(2);

  const resultEl = document.getElementById("result");
  const barEl = document.getElementById("progressBar");
  const scoreEl = document.getElementById("scoreText");
  const recEl = document.getElementById("recommendation");

  if (resultEl) resultEl.textContent = rounded;
  if (barEl) barEl.style.width = `${Math.min(emission * 4, 100)}%`;
  if (scoreEl) scoreEl.textContent = getImpactSummary(emission);

  if (recEl) {
    const tips = buildRecommendations(distance, plastic, electricity);
    const listItems = tips.map((tip) => `<li>${tip}</li>`).join("");
    recEl.innerHTML = `<strong>EcoTrack Recommendation</strong><ul>${listItems}</ul>`;
  }

  localStorage.setItem("ecoResult", rounded);
  loadSavedResult();
}

function clearData() {
  INPUT_IDS.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });

  const resultEl = document.getElementById("result");
  const barEl = document.getElementById("progressBar");
  const scoreEl = document.getElementById("scoreText");
  const recEl = document.getElementById("recommendation");

  if (resultEl) resultEl.textContent = "0.00";
  if (barEl) barEl.style.width = "0%";
  if (scoreEl) scoreEl.textContent = "";
  if (recEl) recEl.innerHTML = "";

  localStorage.removeItem("ecoResult");
  loadSavedResult();
  showMessage("Data berhasil dihapus.");
}
