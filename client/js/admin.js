const API_BASE = "/api";
const SESSION_KEY = "oct_admin";

const loginSection = document.getElementById("login-section");
const dashboardSection = document.getElementById("dashboard-section");
const loginForm = document.getElementById("login-form");
const loginAlert = document.getElementById("login-alert");
const dashboardAlert = document.getElementById("dashboard-alert");
const adminNameEl = document.getElementById("admin-name");

let volunteersList = [];
let registrationsList = [];
let autoRefreshTimer = null;
const AUTO_REFRESH_MS = 15000;

function hasPendingPhotoSelection() {
  return Array.from(document.querySelectorAll(".plant-photo-input")).some(
    (input) => input.files?.length
  );
}

function startAutoRefresh() {
  stopAutoRefresh();
  autoRefreshTimer = setInterval(() => {
    if (!dashboardSection.classList.contains("hidden") && !hasPendingPhotoSelection()) {
      loadDashboard({ silent: true });
    }
  }, AUTO_REFRESH_MS);
}

function stopAutoRefresh() {
  if (autoRefreshTimer) {
    clearInterval(autoRefreshTimer);
    autoRefreshTimer = null;
  }
}

function refreshAfterChange(message, type = "success") {
  if (message) showDashboardAlert(message, type);
  return loadDashboard();
}

function getSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

function setSession(admin) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(admin));
}

function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

function showLoginAlert(msg) {
  loginAlert.textContent = msg;
  loginAlert.className = "alert alert-error show";
}

function showDashboardAlert(msg, type = "error") {
  dashboardAlert.textContent = msg;
  dashboardAlert.className = `alert alert-${type} show`;
  setTimeout(() => {
    dashboardAlert.className = "alert";
  }, 4000);
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function statusClass(status) {
  if (!status) return "";
  return status.toLowerCase().replace(/\s+/g, "-");
}

function statusLabel(status) {
  return status || "—";
}

function switchToTab(tabName) {
  document.querySelectorAll(".tab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === tabName);
  });
  document.querySelectorAll(".panel").forEach((p) => {
    p.classList.toggle("active", p.id === `panel-${tabName}`);
  });
}

function openTracking(btn) {
  const regId = btn.dataset.regId;
  switchToTab("trees");
  const tbody = document.getElementById("table-trees");
  const row = Array.from(tbody.querySelectorAll("tr")).find(
    (tr) => tr.cells[1]?.textContent === String(regId)
  );
  if (row) {
    row.scrollIntoView({ behavior: "smooth", block: "center" });
    row.classList.add("highlight-row");
    setTimeout(() => row.classList.remove("highlight-row"), 3000);
  }
  showDashboardAlert(`Track tree for registration #${regId}`, "success");
}

function emptyRow(cols, msg = "No data found") {
  return `<tr><td colspan="${cols}" class="empty">${msg}</td></tr>`;
}

async function apiFetch(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`Failed to load ${path}`);
  return res.json();
}

function renderHospitals(rows) {
  const tbody = document.getElementById("table-hospitals");
  if (!rows.length) {
    tbody.innerHTML = emptyRow(6);
    return;
  }
  tbody.innerHTML = rows
    .map(
      (h) => `<tr>
        <td>${h.hospital_id}</td>
        <td>${h.hospital_name}</td>
        <td>${h.city || "—"}</td>
        <td>${h.state || "—"}</td>
        <td>${h.phone || "—"}</td>
        <td>${h.address || "—"}</td>
      </tr>`
    )
    .join("");
}

async function loadRegistrationQrPreview() {
  const img = document.getElementById("registration-qr-image");
  if (!img) return;

  try {
    const data = await apiFetch("/qr/registration");
    img.src = data.qrCodePath;
  } catch {
    img.alt = "QR unavailable";
  }
}

function volunteerOptions(selectedId) {
  const options = ['<option value="">Select volunteer</option>'];
  volunteersList.forEach((v) => {
    const selected = String(v.volunteer_id) === String(selectedId) ? "selected" : "";
    options.push(
      `<option value="${v.volunteer_id}" ${selected}>${v.full_name}</option>`
    );
  });
  return options.join("");
}

function photoCell(url) {
  if (!url) return "—";
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">
    <img src="${url}" alt="Planting photo" class="photo-thumb" />
  </a>`;
}

function renderRegistrations(rows) {
  const tbody = document.getElementById("table-registrations");
  if (!rows.length) {
    tbody.innerHTML = emptyRow(9);
    return;
  }
  tbody.innerHTML = rows
    .map((r) => {
      const isPending = r.status === "Pending";
      const isAssigned = r.status === "Assigned";
      const isSendMessage = r.status === "Send Message";
      const isTreePlanted = r.status === "Tree Planted";
      const volunteerCell = isPending
        ? `<select class="volunteer-select" data-id="${r.registration_id}" aria-label="Assign volunteer">
            ${volunteerOptions(r.assigned_volunteer_id)}
           </select>`
        : r.volunteer_name || "—";

      let actionCell = "—";
      if (isPending) {
        actionCell = `<button class="btn btn-primary btn-sm approve-btn" data-id="${r.registration_id}">
             Assign Volunteer
           </button>`;
      } else if (isAssigned && r.tree_id && !r.tree_photo_url) {
        actionCell = `<div class="mark-planted-actions">
            <input type="file" class="plant-photo-input" accept="image/*" aria-label="Upload planting photo" />
            <button type="button" class="btn btn-primary btn-sm upload-photo-btn" data-tree-id="${r.tree_id}" data-reg-id="${r.registration_id}" disabled>
              Upload Photo
            </button>
          </div>`;
      } else if ((isTreePlanted || isSendMessage) && r.tree_id) {
        if (r.whatsapp_sent_at) {
          actionCell = `<button type="button" class="btn btn-secondary btn-sm tracking-btn" data-reg-id="${r.registration_id}" data-tree-id="${r.tree_id}">
              Track
            </button>`;
        } else {
          actionCell = `<button type="button" class="btn btn-primary btn-sm send-message-btn" data-tree-id="${r.tree_id}" data-reg-id="${r.registration_id}">
              Send Message
            </button>`;
        }
      }

      return `<tr>
        <td>${r.registration_id}</td>
        <td>${r.parent_name}</td>
        <td>${r.phone}</td>
        <td>${r.selected_tree_species}</td>
        <td>${r.city || "—"}</td>
        <td><span class="status-badge ${statusClass(r.status)}">${statusLabel(r.status)}</span></td>
        <td>${volunteerCell}</td>
        <td>${photoCell(r.tree_photo_url)}</td>
        <td>${actionCell}</td>
      </tr>`;
    })
    .join("");

  tbody.querySelectorAll(".approve-btn").forEach((btn) => {
    btn.addEventListener("click", () => approveRegistration(btn));
  });
  tbody.querySelectorAll(".upload-photo-btn").forEach((btn) => {
    btn.addEventListener("click", () => uploadPlantingPhoto(btn));
  });
  tbody.querySelectorAll(".send-message-btn").forEach((btn) => {
    btn.addEventListener("click", () => sendPlantingMessage(btn));
  });
  tbody.querySelectorAll(".tracking-btn").forEach((btn) => {
    btn.addEventListener("click", () => openTracking(btn));
  });
  tbody.querySelectorAll(".plant-photo-input").forEach((input) => {
    input.addEventListener("change", () => {
      const btn = input.closest(".mark-planted-actions")?.querySelector(".upload-photo-btn");
      if (btn) btn.disabled = !input.files?.length;
    });
  });
}

async function uploadPlantingPhoto(btn) {
  const treeId = btn.dataset.treeId;
  const row = btn.closest("tr");
  const fileInput = row?.querySelector(".plant-photo-input");

  if (!fileInput?.files?.length) {
    showDashboardAlert("Please select a planting photo to upload");
    return;
  }

  btn.disabled = true;
  btn.textContent = "Uploading…";

  const formData = new FormData();
  formData.append("photo", fileInput.files[0]);

  try {
    const res = await fetch(`${API_BASE}/trees/${treeId}/photo`, {
      method: "PUT",
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to upload photo");

    showDashboardAlert(data.message, "success");
    await refreshAfterChange();
  } catch (err) {
    showDashboardAlert(err.message);
    btn.disabled = !fileInput.files?.length;
    btn.textContent = "Upload Photo";
  }
}

function renderTrees(rows) {
  const tbody = document.getElementById("table-trees");
  if (!rows.length) {
    tbody.innerHTML = emptyRow(8);
    return;
  }
  tbody.innerHTML = rows
    .map(
      (t) => `<tr>
        <td>${t.tree_id}</td>
        <td>${t.registration_id}</td>
        <td>${t.parent_name || "—"}</td>
        <td>${t.tree_species}</td>
        <td>${t.location_name}</td>
        <td><span class="status-badge">${t.tree_status}</span></td>
        <td>${formatDate(t.planted_date)}</td>
        <td>${photoCell(t.photo_url)}</td>
      </tr>`
    )
    .join("");
}

function renderTreeSpecies(rows) {
  const tbody = document.getElementById("table-tree-species");
  if (!rows.length) {
    tbody.innerHTML = emptyRow(4, "No tree species found");
    return;
  }
  tbody.innerHTML = rows
    .map(
      (s) => `<tr>
        <td>${s.species_id}</td>
        <td><strong>${s.species_name}</strong></td>
        <td>${s.description || "—"}</td>
        <td>${s.is_active ? "Yes" : "No"}</td>
      </tr>`
    )
    .join("");
}

function renderPayments(rows) {
  const tbody = document.getElementById("table-payments");
  if (!rows.length) {
    tbody.innerHTML = emptyRow(6);
    return;
  }
  tbody.innerHTML = rows
    .map(
      (p) => `<tr>
        <td>${p.payment_id}</td>
        <td>${p.registration_id}</td>
        <td>₹${Number(p.amount).toFixed(2)}</td>
        <td>${p.payment_method}</td>
        <td>${p.transaction_id}</td>
        <td><span class="status-badge ${statusClass(p.payment_status)}">${p.payment_status}</span></td>
      </tr>`
    )
    .join("");
}

function renderVolunteers(rows) {
  const tbody = document.getElementById("table-volunteers");
  if (!rows.length) {
    tbody.innerHTML = emptyRow(5, "No volunteers found");
    return;
  }
  tbody.innerHTML = rows
    .map(
      (v) => `<tr>
        <td>${v.volunteer_id}</td>
        <td><strong>${v.full_name}</strong></td>
        <td>${v.phone || "—"}</td>
        <td>${v.is_active ? "Yes" : "No"}</td>
        <td>${formatDate(v.created_at)}</td>
      </tr>`
    )
    .join("");
}

async function sendPlantingMessage(btn) {
  const treeId = btn.dataset.treeId;
  const regId = btn.dataset.regId;
  const row = btn.closest("tr");

  btn.disabled = true;
  btn.textContent = "Sending…";

  try {
    const res = await fetch(`${API_BASE}/trees/${treeId}/send-message`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to send message");

    if (row) {
      const actionCell = row.cells[row.cells.length - 1];
      actionCell.innerHTML = `<button type="button" class="btn btn-secondary btn-sm tracking-btn" data-reg-id="${regId}" data-tree-id="${treeId}">
          Track
        </button>`;
      actionCell.querySelector(".tracking-btn").addEventListener("click", () => {
        openTracking(actionCell.querySelector(".tracking-btn"));
      });
    }

    showDashboardAlert(
      data.message || `WhatsApp sent to ${data.notification?.phone || "parent"}`,
      "success"
    );
    await loadDashboard({ silent: true });
  } catch (err) {
    showDashboardAlert(err.message);
    btn.disabled = false;
    btn.textContent = "Send Message";
  }
}

async function approveRegistration(btn) {
  const id = btn.dataset.id;
  const row = btn.closest("tr");
  const volunteerSelect = row.querySelector(".volunteer-select");
  const volunteerId = volunteerSelect?.value;

  if (!volunteerId) {
    showDashboardAlert("Please select a volunteer before approving");
    return;
  }

  btn.disabled = true;
  btn.textContent = "Approving…";

  try {
    const res = await fetch(`${API_BASE}/registrations/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "Assigned",
        assigned_volunteer_id: Number(volunteerId),
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Approval failed");
    showDashboardAlert(`Registration #${id} assigned to volunteer`, "success");
    await refreshAfterChange();
  } catch (err) {
    showDashboardAlert(err.message);
    await loadDashboard({ silent: true });
    btn.disabled = false;
    btn.textContent = "Assign Volunteer";
  }
}

async function loadDashboard(options = {}) {
  const { silent = false } = options;
  try {
    const [hospitals, registrations, trees, treeSpecies, payments, volunteers, allVolunteers] =
      await Promise.all([
      apiFetch("/hospitals"),
      apiFetch("/registrations"),
      apiFetch("/trees"),
      apiFetch("/tree-species/all"),
      apiFetch("/payments"),
      apiFetch("/volunteers"),
      apiFetch("/volunteers/all"),
    ]);

    volunteersList = volunteers;
    registrationsList = registrations;

    document.getElementById("stat-hospitals").textContent = hospitals.length;
    document.getElementById("stat-registrations").textContent = registrations.length;
    document.getElementById("stat-trees").textContent = trees.length;
    document.getElementById("stat-species").textContent = treeSpecies.length;
    document.getElementById("stat-payments").textContent = payments.length;
    document.getElementById("stat-volunteers").textContent = allVolunteers.length;

    renderHospitals(hospitals);
    loadRegistrationQrPreview();
    renderRegistrations(registrations);
    renderTrees(trees);
    renderTreeSpecies(treeSpecies);
    renderPayments(payments);
    renderVolunteers(allVolunteers);

    const lastUpdated = document.getElementById("last-updated");
    if (lastUpdated) {
      lastUpdated.textContent = `Updated ${new Date().toLocaleTimeString("en-IN")}`;
    }
  } catch (err) {
    if (!silent) showDashboardAlert(err.message);
  }
}

function showDashboard(admin) {
  loginSection.classList.add("hidden");
  dashboardSection.classList.remove("hidden");
  adminNameEl.textContent = admin.full_name || admin.email;
  loadDashboard();
  startAutoRefresh();
}

function showLogin() {
  stopAutoRefresh();
  dashboardSection.classList.add("hidden");
  loginSection.classList.remove("hidden");
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginAlert.className = "alert";
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const btn = document.getElementById("login-btn");
  btn.disabled = true;
  btn.textContent = "Signing in…";

  try {
    const res = await fetch(`${API_BASE}/admins/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Login failed");
    setSession(data.admin);
    showDashboard(data.admin);
  } catch (err) {
    showLoginAlert(err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = "Sign In";
  }
});

document.getElementById("logout-btn").addEventListener("click", () => {
  clearSession();
  showLogin();
  loginForm.reset();
});

document.getElementById("refresh-btn").addEventListener("click", loadDashboard);

document.getElementById("add-volunteer-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const payload = {
    full_name: form.full_name.value.trim(),
    phone: form.phone.value.trim() || null,
  };
  try {
    const res = await fetch(`${API_BASE}/volunteers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to add volunteer");
    showDashboardAlert(`Volunteer "${data.full_name}" added`, "success");
    form.reset();
    await refreshAfterChange();
  } catch (err) {
    showDashboardAlert(err.message);
  }
});

document.getElementById("regenerate-qr-btn")?.addEventListener("click", async () => {
  const btn = document.getElementById("regenerate-qr-btn");
  btn.disabled = true;
  btn.textContent = "Regenerating…";

  try {
    const res = await fetch(`${API_BASE}/qr/registration/regenerate`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to regenerate QR code");
    showDashboardAlert("Registration QR code regenerated", "success");
    await loadRegistrationQrPreview();
  } catch (err) {
    showDashboardAlert(err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = "Regenerate";
  }
});

document.getElementById("add-hospital-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const payload = {
    hospital_name: form.hospital_name.value.trim(),
    address: form.address.value.trim() || null,
    city: form.city.value.trim() || null,
    state: form.state.value.trim() || null,
    phone: form.phone.value.trim() || null,
  };
  if (!payload.hospital_name) {
    showDashboardAlert("Hospital name is required");
    return;
  }
  try {
    const res = await fetch(`${API_BASE}/hospitals`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to add hospital");
    showDashboardAlert(`Hospital "${data.hospital_name}" added`, "success");
    form.reset();
    await refreshAfterChange();
  } catch (err) {
    showDashboardAlert(err.message);
  }
});

document.getElementById("add-tree-species-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const payload = {
    species_name: form.species_name.value.trim(),
    description: form.description.value.trim() || null,
    is_active: form.is_active.checked,
  };

  if (!payload.species_name) {
    showDashboardAlert("Species name is required");
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/tree-species`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to add tree species");
    showDashboardAlert(`Tree species "${data.species_name}" added`, "success");
    form.reset();
    form.is_active.checked = true;
    await refreshAfterChange();
  } catch (err) {
    showDashboardAlert(err.message);
  }
});

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`panel-${btn.dataset.tab}`).classList.add("active");
    loadDashboard({ silent: true });
  });
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && !dashboardSection.classList.contains("hidden")) {
    loadDashboard({ silent: true });
  }
});

const session = getSession();
if (session) {
  showDashboard(session);
}
