/**
 * VALORANT Agent Explorer
 * API: https://valorant-api.com/v1/agents
 * Features: Fetch, Filter by Role, Search, Detail Modal, Animations
 */

const API_URL = "https://valorant-api.com/v1/agents?isPlayableCharacter=true";

// DOM elements
const agentGrid    = document.getElementById("agentGrid");
const loadingState = document.getElementById("loadingState");
const errorState   = document.getElementById("errorState");
const searchInput  = document.getElementById("searchInput");
const roleFilter   = document.getElementById("roleFilter");
const agentCount   = document.getElementById("agentCount");
const modal        = document.getElementById("modal");
const modalInner   = document.getElementById("modalInner");
const modalClose   = document.getElementById("modalClose");
const modalOverlay = document.getElementById("modalOverlay");

let allAgents = [];
let currentRole = "";
let currentSearch = "";

// ===== FETCH AGENTS =====
async function loadAgents() {
  loadingState.classList.remove("hidden");
  agentGrid.innerHTML = "";
  errorState.classList.add("hidden");

  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Network response was not ok");
    const json = await response.json();

    allAgents = json.data;

    // Populate role filter
    const roles = [...new Set(allAgents.map(a => a.role?.displayName).filter(Boolean))].sort();
    roles.forEach(role => {
      const opt = document.createElement("option");
      opt.value = role;
      opt.textContent = role.toUpperCase();
      roleFilter.appendChild(opt);
    });

    loadingState.classList.add("hidden");
    renderAgents();

  } catch (err) {
    console.error(err);
    loadingState.classList.add("hidden");
    errorState.classList.remove("hidden");
  }
}

// ===== RENDER AGENTS =====
function renderAgents() {
  const search = currentSearch.toLowerCase().trim();
  const role   = currentRole;

  const filtered = allAgents.filter(agent => {
    const matchSearch = agent.displayName.toLowerCase().includes(search);
    const matchRole   = role ? agent.role?.displayName === role : true;
    return matchSearch && matchRole;
  });

  agentCount.textContent = filtered.length;
  agentGrid.innerHTML = "";

  if (filtered.length === 0) {
    agentGrid.innerHTML = `
      <div class="no-results" style="grid-column: 1/-1">
        <span>⚠</span>NO AGENTS MATCH YOUR SEARCH
      </div>`;
    return;
  }

  filtered.forEach((agent, index) => {
    const card = createAgentCard(agent, index);
    agentGrid.appendChild(card);
  });
}

// ===== CREATE CARD =====
function createAgentCard(agent, index) {
  const card = document.createElement("div");
  card.className = "agent-card";
  card.style.animationDelay = `${Math.min(index * 30, 400)}ms`;

  const portrait = agent.fullPortrait || agent.displayIcon;
  const roleIcon  = agent.role?.displayIcon || "";
  const roleName  = agent.role?.displayName || "Unknown";
  const desc = agent.description || "";

  card.innerHTML = `
    <div class="card-img-wrap">
      <img class="card-img" src="${portrait}" alt="${agent.displayName}" loading="lazy" />
      <div class="card-overlay"></div>
      <div class="card-role-tag">
        ${roleIcon ? `<img class="card-role-icon" src="${roleIcon}" alt="${roleName}" />` : ""}
        <span class="card-role-text">${roleName.toUpperCase()}</span>
      </div>
    </div>
    <div class="card-info">
      <div class="card-name">${agent.displayName}</div>
      <div class="card-desc">${desc}</div>
    </div>
  `;

  card.addEventListener("click", () => openModal(agent));
  return card;
}

// ===== MODAL =====
function openModal(agent) {
  const portrait = agent.fullPortrait || agent.displayIcon;
  const roleName  = agent.role?.displayName || "Unknown";
  const roleIcon  = agent.role?.displayIcon || "";
  const realName  = agent.developerName || "";
  const origin    = agent.characterTags?.join(" · ") || "";
  const desc      = agent.description || "No description available.";

  const abilitiesHTML = (agent.abilities || []).map(ab => `
    <div class="ability-card">
      <div class="ability-top">
        ${ab.displayIcon ? `<img class="ability-icon" src="${ab.displayIcon}" alt="${ab.displayName}" />` : ""}
        <div>
          <div class="ability-slot">${ab.slot || ""}</div>
          <div class="ability-name">${ab.displayName}</div>
        </div>
      </div>
      <div class="ability-desc">${ab.description || "—"}</div>
    </div>
  `).join("");

  modalInner.innerHTML = `
    <div class="modal-hero">
      <div class="modal-img-wrap">
        <img class="modal-img" src="${portrait}" alt="${agent.displayName}" />
      </div>
      <div class="modal-header">
        <div class="modal-role-badge">
          ${roleIcon ? `<img class="modal-role-icon" src="${roleIcon}" alt="${roleName}" />` : ""}
          <span class="modal-role-name">${roleName}</span>
        </div>
        <div class="modal-name">${agent.displayName}</div>
        ${realName ? `<div class="modal-realname">// ${realName}</div>` : ""}
        ${origin   ? `<div class="modal-origin">${origin}</div>` : ""}
        <div class="modal-desc">${desc}</div>
      </div>
    </div>
    <div class="modal-abilities">
      <div class="abilities-title">ABILITIES</div>
      <div class="abilities-grid">${abilitiesHTML}</div>
    </div>
  `;

  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modal.classList.add("hidden");
  document.body.style.overflow = "";
}

// ===== EVENT LISTENERS =====
searchInput.addEventListener("input", (e) => {
  currentSearch = e.target.value;
  renderAgents();
});

roleFilter.addEventListener("change", (e) => {
  currentRole = e.target.value;
  renderAgents();
});

modalClose.addEventListener("click", closeModal);
modalOverlay.addEventListener("click", closeModal);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

// ===== INIT =====
loadAgents();
