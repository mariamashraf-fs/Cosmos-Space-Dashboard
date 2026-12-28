const AllNavLinks = document.querySelectorAll("aside nav a");
const AllSections = document.querySelectorAll("section");
const searchInput = document.getElementById("apod-date-input");
const dateSpan = document.getElementById("apod-date-span");
const todayBtn = document.getElementById("today-apod-btn");
const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebar-toggle");

const NASA_API_KEY = "jgh78TjpKd9pDzCnb6BRcDPNK897P7HCFFfcMFgz";

const newDate = new Date().toISOString().split("T")[0];
searchInput.value = newDate;
searchInput.max = newDate;

// ========== Helpers ==========
function formatDateLong(dateStr) {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateShort(dateStr) {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatLaunchDateTime(isoString) {
  if (!isoString) return { date: "TBD", time: "TBD", daysUntil: "TBD" };
  const launchDate = new Date(isoString);
  const date = launchDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
  const time =
    launchDate.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "UTC",
    }) + " UTC";

  const diffMs = launchDate.getTime() - Date.now();
  const daysUntil = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

  return { date, time, daysUntil };
}

function getSavedList(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function toggleSavedItem(key, id) {
  const list = getSavedList(key);
  const index = list.indexOf(id);
  let added = false;
  if (index === -1) {
    list.push(id);
    added = true;
  } else {
    list.splice(index, 1);
  }
  localStorage.setItem(key, JSON.stringify(list));
  return added;
}

dateSpan.innerHTML = formatDateShort(newDate);

// ========== Mobile Sidebar Toggle ==========
if (sidebarToggle && sidebar) {
  sidebarToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");
    sidebar.classList.toggle("translate-x-0");
    sidebar.classList.toggle("-translate-x-full");
  });
}

// ========== Navigation ==========
AllNavLinks.forEach((link) => {
  link.addEventListener("click", function (e) {
    e.preventDefault();
    AllSections.forEach((sec) => {
      sec.classList.add("hidden");
    });

    const targetId = link.getAttribute("data-section");
    const targetSection = document.getElementById(targetId);
    if (targetSection) targetSection.classList.remove("hidden");

    AllNavLinks.forEach((a) => {
      a.classList.remove("bg-blue-500/10", "text-blue-400");
      a.classList.add("text-slate-300");
    });

    link.classList.add("bg-blue-500/10", "text-blue-400");
    link.classList.remove("text-slate-300");

    if (sidebar && window.innerWidth < 1024) {
      sidebar.classList.remove("open", "translate-x-0");
      sidebar.classList.add("-translate-x-full");
    }
  });
});

// ========== NASA APOD ==========
getTodaySpace(newDate);

async function getTodaySpace(date) {
  const loadingEl = document.getElementById("apod-loading");
  const imgEl = document.getElementById("apod-image");
  const explanationEl = document.getElementById("apod-explanation");

  loadingEl.classList.remove("hidden");
  imgEl.classList.add("hidden");
  explanationEl.innerHTML = "Loading...";

  fetch(
    `https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}&date=${date}`,
  )
    .then((res) => {
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      return res.json();
    })
    .then((response) => {
      const selectedDate = response.date || date;
      const formattedLong = formatDateLong(selectedDate);
      const formattedShort = formatDateShort(selectedDate);

      imgEl.setAttribute("src", response.hdurl || response.url);
      explanationEl.innerHTML = response.explanation || "";
      document.getElementById("apod-title").innerHTML = response.title || "";
      document.getElementById("apod-date-detail").innerHTML =
        `<i class="far fa-calendar mr-2"></i>${selectedDate}`;
      document.getElementById("apod-date-info").innerHTML = selectedDate;
      document.getElementById("apod-media-type").innerHTML =
        response.media_type === "video" ? "Video" : "Image";
      document.getElementById("apod-copyright").innerHTML = response.copyright
        ? `&copy; ${response.copyright}`
        : "&copy; NASA/JPL";
      document.getElementById("apod-date").innerHTML =
        `Astronomy Picture of the Day - ${formattedLong}`;
      dateSpan.innerHTML = formattedShort;
      searchInput.value = selectedDate;
    })
    .catch((error) => {
      console.error("Error fetching APOD:", error);
      explanationEl.innerHTML =
        "Unable to load data from NASA API right now. Please try again later.";
    })
    .finally(() => {
      loadingEl.classList.add("hidden");
      imgEl.classList.remove("hidden");
    });
}

searchInput.addEventListener("change", function () {
  if (searchInput.value) {
    dateSpan.innerHTML = formatDateShort(searchInput.value);
  }
});

document.getElementById("load-date-btn").addEventListener("click", function () {
  getTodaySpace(searchInput.value);
});

todayBtn.addEventListener("click", function () {
  searchInput.value = newDate;
  dateSpan.innerHTML = formatDateShort(newDate);
  getTodaySpace(newDate);
});

const viewFullResBtn = document.getElementById("view-full-res-btn");
if (viewFullResBtn) {
  viewFullResBtn.addEventListener("click", function () {
    const imgSrc = document.getElementById("apod-image").getAttribute("src");
    if (imgSrc) {
      window.open(imgSrc, "_blank");
    }
  });
}

// ========== Launch Details Modal ==========
let allLaunches = [];

function openLaunchModal(index) {
  const launch = allLaunches[index];
  if (!launch) return;

  const existing = document.getElementById("launch-modal");
  if (existing) existing.remove();

  const { date, time, daysUntil } = formatLaunchDateTime(launch.net);
  const imgUrl = launch.image?.image_url || "";
  const status = launch.status?.abbrev || "TBD";
  const provider = launch.launch_service_provider?.name || "Unknown Agency";
  const rocket = launch.rocket?.configuration?.name || "Unknown Rocket";
  const location = launch.pad?.location?.name || "Unknown Location";
  const country = launch.pad?.location?.country?.name || "Unknown";
  const desc =
    launch.mission?.description || "No mission description available.";

  const modal = document.createElement("div");
  modal.id = "launch-modal";
  modal.className =
    "fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4";
  modal.innerHTML = `
    <div class="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 relative">
      <button id="close-launch-modal" class="absolute top-4 right-4 w-9 h-9 bg-slate-800 hover:bg-slate-700 rounded-full flex items-center justify-center text-slate-300">
        <i class="fas fa-times"></i>
      </button>
      ${
        imgUrl
          ? `<img src="${imgUrl}" alt="${launch.name}" class="w-full h-56 object-cover rounded-xl mb-5" />`
          : ""
      }
      <div class="flex items-center gap-2 mb-3">
        <span class="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs font-semibold">${status}</span>
        <span class="px-3 py-1 bg-slate-800 text-slate-300 rounded-full text-xs font-semibold">${daysUntil} days left</span>
      </div>
      <h3 class="text-2xl font-bold mb-2">${launch.name}</h3>
      <p class="text-slate-400 text-sm mb-4">${provider} • ${rocket}</p>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5 text-sm">
        <div class="bg-slate-800/70 rounded-xl p-3">
          <p class="text-xs text-slate-400 mb-1">Launch Date</p>
          <p class="font-semibold">${date}</p>
        </div>
        <div class="bg-slate-800/70 rounded-xl p-3">
          <p class="text-xs text-slate-400 mb-1">Launch Time</p>
          <p class="font-semibold">${time}</p>
        </div>
        <div class="bg-slate-800/70 rounded-xl p-3">
          <p class="text-xs text-slate-400 mb-1">Location</p>
          <p class="font-semibold">${location}</p>
        </div>
        <div class="bg-slate-800/70 rounded-xl p-3">
          <p class="text-xs text-slate-400 mb-1">Country</p>
          <p class="font-semibold">${country}</p>
        </div>
      </div>
      <p class="text-slate-300 leading-relaxed text-sm">${desc}</p>
    </div>
  `;

  document.body.appendChild(modal);

  modal
    .querySelector("#close-launch-modal")
    .addEventListener("click", () => modal.remove());
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.remove();
  });
}

// ========== Upcoming Launches ==========
getLaunches();

async function getLaunches() {
  fetch("https://ll.thespacedevs.com/2.3.0/launches/upcoming/?format=json")
    .then((res) => {
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      return res.json();
    })
    .then((response) => {
      allLaunches = response.results || [];
      if (!allLaunches.length) return;

      const countEl = document.getElementById("launches-count");
      const countMobileEl = document.getElementById("launches-count-mobile");
      if (countEl) countEl.textContent = `${allLaunches.length} Launches`;
      if (countMobileEl) countMobileEl.textContent = `${allLaunches.length}`;

      displayFeaturedLaunch(allLaunches[0]);
      displayLaunches(allLaunches);
    })
    .catch((error) => {
      console.error("Error fetching launches:", error);
    });
}

function displayFeaturedLaunch(launch) {
  const { date, time, daysUntil } = formatLaunchDateTime(launch.net);
  const favs = getSavedList("fav_launches");
  const reminders = getSavedList("remind_launches");
  const isFav = favs.includes(launch.id);
  const isReminded = reminders.includes(launch.id);
  const imgUrl = launch.image?.image_url || "";
  const status = launch.status?.abbrev || "TBD";

  document.getElementById("featured-launch").innerHTML = `
    <div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">
      <div class="absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">
        <div class="flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-3 mb-4">
              <span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2">
                <i class="fas fa-star"></i>
                Featured Launch
              </span>
              <span class="px-4 py-1.5 bg-green-500/20 text-green-400 rounded-full text-sm font-semibold">
                ${status}
              </span>
            </div>
            <h3 class="text-3xl font-bold mb-3 leading-tight">${launch.name}</h3>
            <div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">
              <div class="flex items-center gap-2">
                <i class="fas fa-building"></i>
                <span>${launch.launch_service_provider?.name || "Unknown"}</span>
              </div>
              <div class="flex items-center gap-2">
                <i class="fas fa-rocket"></i>
                <span>${launch.rocket?.configuration?.name || "Unknown"}</span>
              </div>
            </div>
            <div class="inline-flex items-center gap-3 px-6 py-3 bg-linear-to-r from-blue-500/20 to-purple-500/20 rounded-xl mb-6">
              <i class="fas fa-clock text-2xl text-blue-400"></i>
              <div>
                <p class="text-2xl font-bold text-blue-400">${daysUntil}</p>
                <p class="text-xs text-slate-400">Days Until Launch</p>
              </div>
            </div>
            <div class="grid xl:grid-cols-2 gap-4 mb-6">
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-calendar"></i> Launch Date
                </p>
                <p class="font-semibold">${date}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-clock"></i> Launch Time
                </p>
                <p class="font-semibold">${time}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-map-marker-alt"></i> Location
                </p>
                <p class="font-semibold text-sm">${launch.pad?.location?.name || "TBD"}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-globe"></i> Country
                </p>
                <p class="font-semibold">${launch.pad?.location?.country?.name || "TBD"}</p>
              </div>
            </div>
            <p class="text-slate-300 leading-relaxed mb-6">
              ${launch.mission ? launch.mission.description : "No mission description available."}
            </p>
          </div>
          <div class="flex flex-col md:flex-row gap-3">
            <button onclick="openLaunchModal(0)" class="flex-1 self-start md:self-center px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2">
              <i class="fas fa-info-circle"></i>
              View Full Details
            </button>
            <div class="icons self-end md:self-center flex gap-2">
              <button onclick="toggleLaunchFav(this, '${launch.id}')" class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors" aria-label="Save launch">
                <i class="${isFav ? "fas text-red-500" : "far"} fa-heart"></i>
              </button>
              <button onclick="toggleLaunchRemind(this, '${launch.id}')" class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors" aria-label="Set reminder">
                <i class="fas fa-bell ${isReminded ? "text-yellow-400" : ""}"></i>
              </button>
            </div>
          </div>
        </div>
        <div class="relative">
          <div class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50 flex items-center justify-center">
            ${
              imgUrl
                ? `<img src="${imgUrl}" class="h-full w-full object-cover" alt="${launch.name}">`
                : `<i class="fas fa-rocket text-8xl text-slate-700"></i>`
            }
            <div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function displayLaunches(launches) {
  const favs = getSavedList("fav_launches");
  let container = "";

  for (let i = 1; i < launches.length; i++) {
    const launch = launches[i];
    const { date, time } = formatLaunchDateTime(launch.net);
    const imgUrl = launch.image?.image_url || "";
    const status = launch.status?.abbrev || "TBD";
    const isFav = favs.includes(launch.id);

    container += `
      <div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group">
        <div class="relative h-48 bg-slate-900/50 flex items-center justify-center overflow-hidden">
          ${
            imgUrl
              ? `<img src="${imgUrl}" class="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300" alt="${launch.name}">`
              : `<i class="fas fa-rocket text-5xl text-slate-700"></i>`
          }
          <div class="absolute top-3 right-3">
            <span class="px-3 py-1 bg-green-500/90 text-white backdrop-blur-sm rounded-full text-xs font-semibold">
              ${status}
            </span>
          </div>
        </div>
        <div class="p-5">
          <div class="mb-3">
            <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">
              ${launch.name}
            </h4>
            <p class="text-sm text-slate-400 flex items-center gap-2">
              <i class="fas fa-building text-xs"></i>
              ${launch.launch_service_provider?.name || "Unknown"}
            </p>
          </div>
          <div class="space-y-2 mb-4">
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-calendar text-slate-500 w-4"></i>
              <span class="text-slate-300">${date}</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-clock text-slate-500 w-4"></i>
              <span class="text-slate-300">${time}</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-rocket text-slate-500 w-4"></i>
              <span class="text-slate-300">${launch.rocket?.configuration?.name || "Unknown"}</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
              <span class="text-slate-300 line-clamp-1">${launch.pad?.location?.name || "TBD"}</span>
            </div>
          </div>
          <div class="flex items-center gap-2 pt-4 border-t border-slate-700">
            <button onclick="openLaunchModal(${i})" class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">
              Details
            </button>
            <button onclick="toggleLaunchFav(this, '${launch.id}')" class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors" aria-label="Save launch">
              <i class="${isFav ? "fas text-red-500" : "far"} fa-heart"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  document.getElementById("launches-grid").innerHTML = container;
}

function toggleLaunchFav(btn, id) {
  const added = toggleSavedItem("fav_launches", id);
  const icon = btn.querySelector("i");
  if (added) {
    icon.classList.remove("far");
    icon.classList.add("fas", "text-red-500");
  } else {
    icon.classList.remove("fas", "text-red-500");
    icon.classList.add("far");
  }
}

function toggleLaunchRemind(btn, id) {
  const added = toggleSavedItem("remind_launches", id);
  const icon = btn.querySelector("i");
  if (added) {
    icon.classList.add("text-yellow-400");
  } else {
    icon.classList.remove("text-yellow-400");
  }
}

// ========== Planets ==========
getPlanet();

let planets = [];

const planetNameMap = {
  Mercure: "Mercury",
  Vénus: "Venus",
  "La Terre": "Earth",
  Mars: "Mars",
  Jupiter: "Jupiter",
  Saturne: "Saturn",
  Uranus: "Uranus",
  Neptune: "Neptune",
};

function getEnglishPlanetName(planet) {
  return planet.englishName || planetNameMap[planet.name] || planet.name;
}

async function getPlanet() {
  fetch("https://solar-system-opendata-proxy.vercel.app/api/planets")
    .then((res) => {
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      return res.json();
    })
    .then((response) => {
      planets = response.bodies || [];
      displayPlanets(planets);
      displayPlanetsComparisonTable(planets);
    })
    .catch((error) => {
      console.error("Error fetching planets:", error);
    });
}

function displayPlanets(list) {
  let container = "";
  for (let i = 0; i < list.length; i++) {
    const p = list[i];
    const enName = getEnglishPlanetName(p);
    const au = p.semimajorAxis
      ? (p.semimajorAxis / 149597870.7).toFixed(2)
      : "—";

    container += `
      <div
        onclick="displayDetails(${i})"
        class="planet-card bg-slate-800/50 border border-slate-700 rounded-2xl p-4 transition-all cursor-pointer group"
        data-planet-id="${enName}"
        style="--planet-color: #eab308"
        onmouseover="this.style.borderColor='#eab30880'"
        onmouseout="this.style.borderColor='#334155'"
      >
        <div class="relative mb-3 h-24 flex items-center justify-center">
          <img
            class="w-20 h-20 object-contain group-hover:scale-110 transition-transform"
            src="${p.image || `./Images/${enName.toLowerCase()}.png`}"
            alt="${enName}"
          />
        </div>
        <h4 class="font-semibold text-center text-sm">${enName}</h4>
        <p class="text-xs text-slate-400 text-center">${au} AU</p>
      </div>
    `;
  }

  document.getElementById("planets-grid").innerHTML = container;
}

function displayPlanetsComparisonTable(list) {
  const tbody =
    document.getElementById("planet-comparison-tbody") ||
    document.querySelector("#planets table tbody");
  if (!tbody) return;

  const earthMassKg = 5.972e24;
  const kmPerAU = 149597870.7;

  const PLANET_COLORS = {
    Uranus: "#22d3ee",
    Neptune: "#3b82f6",
    Jupiter: "#f59e0b",
    Mars: "#ef4444",
    Mercury: "#6b7280",
    Saturn: "#facc15",
    Earth: "#3b82f6",
    Venus: "#f97316",
  };

  const TYPE_STYLES = {
    "Ice Giant":
      "background: rgba(59, 130, 246, 0.22); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.35);",
    "Gas Giant":
      "background: rgba(168, 85, 247, 0.22); color: #c084fc; border: 1px solid rgba(168, 85, 247, 0.35);",
    Terrestrial:
      "background: rgba(249, 115, 22, 0.22); color: #fb923c; border: 1px solid rgba(249, 115, 22, 0.35);",
  };

  const PLANET_TYPES = {
    Mercury: "Terrestrial",
    Venus: "Terrestrial",
    Earth: "Terrestrial",
    Mars: "Terrestrial",
    Jupiter: "Gas Giant",
    Saturn: "Gas Giant",
    Uranus: "Ice Giant",
    Neptune: "Ice Giant",
  };

  tbody.innerHTML = list
    .map((p) => {
      const enName = getEnglishPlanetName(p);
      const distanceAU = p.semimajorAxis
        ? (p.semimajorAxis / kmPerAU).toFixed(2)
        : "—";
      const diameterKm = p.meanRadius
        ? Math.round(p.meanRadius * 2).toLocaleString()
        : "—";
      const massKg = p.mass
        ? p.mass.massValue * Math.pow(10, p.mass.massExponent)
        : 0;
      const massEarth = massKg ? (massKg / earthMassKg).toFixed(3) : "—";
      const orbitalPeriod = p.sideralOrbit
        ? p.sideralOrbit >= 365
          ? `${(p.sideralOrbit / 365.25).toFixed(1)} years`
          : `${Math.round(p.sideralOrbit)} days`
        : "—";
      const moonsCount = Array.isArray(p.moons) ? p.moons.length : 0;
      const type = PLANET_TYPES[enName] || "Unknown";
      const color = PLANET_COLORS[enName] || "#94a3b8";
      const badgeStyle = TYPE_STYLES[type] || "";

      return `
        <tr style="border-bottom: 1px solid rgba(51, 65, 85, 0.6); transition: background 0.2s;" onmouseover="this.style.background='rgba(30, 41, 59, 0.5)'" onmouseout="this.style.background='transparent'">
          <td style="padding: 16px 24px; white-space: nowrap;">
            <div style="display: flex; align-items: center; gap: 14px;">
              <span style="width: 22px; height: 22px; border-radius: 50%; background: ${color}; display: inline-block; flex-shrink: 0;"></span>
              <span style="font-weight: 600; color: #f8fafc; font-size: 14px;">${enName}</span>
            </div>
          </td>
          <td style="padding: 16px 24px; white-space: nowrap; color: #cbd5e1; font-size: 14px;">${distanceAU}</td>
          <td style="padding: 16px 24px; white-space: nowrap; color: #cbd5e1; font-size: 14px;">${diameterKm}</td>
          <td style="padding: 16px 24px; white-space: nowrap; color: #cbd5e1; font-size: 14px;">${massEarth}</td>
          <td style="padding: 16px 24px; white-space: nowrap; color: #cbd5e1; font-size: 14px;">${orbitalPeriod}</td>
          <td style="padding: 16px 24px; white-space: nowrap; color: #cbd5e1; font-size: 14px;">${moonsCount}</td>
          <td style="padding: 16px 24px; white-space: nowrap;">
            <span style="padding: 5px 12px; border-radius: 6px; font-size: 12px; font-weight: 600; display: inline-block; ${badgeStyle}">
              ${type}
            </span>
          </td>
        </tr>
      `;
    })
    .join("");
}

function displayDetails(i) {
  const p = planets[i];
  if (!p) return;
  const enName = getEnglishPlanetName(p);

  document
    .getElementById("planet-detail-image")
    .setAttribute("src", p.image || `./Images/${enName.toLowerCase()}.png`);
  document.getElementById("planet-detail-name").innerHTML = enName;
  document.getElementById("planet-detail-description").innerHTML =
    p.description || "No description available.";
  document.getElementById("planet-distance").innerHTML =
    `${(p.semimajorAxis / 1000000).toFixed(1)}M km`;
  document.getElementById("planet-radius").innerHTML = `${p.meanRadius} km`;
  document.getElementById("planet-mass").innerHTML = p.mass
    ? `${p.mass.massValue} × 10^${p.mass.massExponent} kg`
    : "N/A";
  document.getElementById("planet-density").innerHTML = `${p.density} g/cm³`;
  document.getElementById("planet-orbital-period").innerHTML = p.sideralOrbit
    ? `${p.sideralOrbit.toFixed(1)} days`
    : "N/A";
  document.getElementById("planet-rotation").innerHTML = p.sideralRotation
    ? `${Math.abs(p.sideralRotation).toFixed(1)} hours`
    : "N/A";
  const moons = Array.isArray(p.moons) ? p.moons.length : 0;
  document.getElementById("planet-moons").innerHTML = moons;
  document.getElementById("planet-gravity").innerHTML = `${p.gravity} m/s²`;
  document.getElementById("planet-discoverer").textContent = p.discoveredBy
    ? p.discoveredBy
    : "Known since antiquity";
  document.getElementById("planet-discovery-date").textContent = p.discoveredBy
    ? p.discoveryDate
    : "Ancient times";
  const periM = p.perihelion / 1000000;
  document.getElementById("planet-perihelion").innerHTML =
    `${Math.round(periM * 10) / 10}M km`;
  const aphM = p.aphelion / 1000000;
  document.getElementById("planet-aphelion").innerHTML =
    `${Math.round(aphM * 10) / 10}M km`;
  document.getElementById("planet-eccentricity").innerHTML =
    `${p.eccentricity}`;
  document.getElementById("planet-inclination").innerHTML = `${p.inclination}°`;
  document.getElementById("planet-axial-tilt").innerHTML = `${p.axialTilt}°`;
  document.getElementById("planet-temp").innerHTML = `${p.avgTemp}°C`;
  const esVelo = p.escape / 1000;
  document.getElementById("planet-escape").innerHTML =
    `${Math.round(esVelo * 10) / 10} km/s`;
}
