const KEY = "it-helpdesk-mini-v1";
const STATUSES = ["Open", "In Progress", "Waiting on User", "Resolved"];

const seed = [
  {
    id: crypto.randomUUID(),
    code: "HD-1001",
    requester: "Neha Kapoor",
    email: "neha@company.com",
    category: "Network",
    priority: "High",
    subject: "Cannot join conference room Wi‑Fi",
    description: "Laptop shows connected but no internet in Meeting Room B.",
    status: "In Progress",
    updates: [{ at: new Date().toISOString(), text: "Ticket created" }, { at: new Date().toISOString(), text: "Checking AP and DHCP lease" }],
    createdAt: new Date().toISOString(),
  },
];

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seed;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : seed;
  } catch {
    return seed;
  }
}

function save(items) {
  localStorage.setItem(KEY, JSON.stringify(items));
}

function nextCode(items) {
  const n = items.length + 1001;
  return `HD-${n}`;
}

function render() {
  const items = load();
  const q = document.getElementById("search").value.trim().toLowerCase();
  const sf = document.getElementById("statusFilter").value;
  const filtered = items.filter((t) => {
    if (sf !== "All" && t.status !== sf) return false;
    if (!q) return true;
    return [t.code, t.requester, t.subject, t.category, t.priority, t.description].join(" ").toLowerCase().includes(q);
  });

  const stats = Object.fromEntries(STATUSES.map((s) => [s, items.filter((t) => t.status === s).length]));
  document.getElementById("stats").innerHTML = STATUSES.map(
    (s) => `<article><span>${s}</span><strong>${stats[s]}</strong></article>`,
  ).join("");

  document.getElementById("tickets").innerHTML = filtered.length
    ? filtered
        .map((t) => {
          const stClass = `st-${t.status.replaceAll(" ", "")}`;
          return `<article class="ticket" data-id="${t.id}">
            <h3>${t.code}: ${t.subject}</h3>
            <div class="meta">${t.requester} · ${t.email} · ${new Date(t.createdAt).toLocaleString()}</div>
            <div class="pills">
              <span class="pill cat">${t.category}</span>
              <span class="pill pri-${t.priority}">${t.priority}</span>
              <span class="pill ${stClass}">${t.status}</span>
            </div>
            <p>${t.description}</p>
            <div class="meta"><strong>Updates</strong><br/>${t.updates.map((u) => `• ${u.text}`).join("<br/>")}</div>
            <div class="actions">
              ${STATUSES.map((s) => `<button class="ghost" data-status="${s}">${s}</button>`).join("")}
              <button class="ghost" data-note="1">Add update</button>
              <button class="danger" data-del="1">Delete</button>
            </div>
          </article>`;
        })
        .join("")
    : `<p class="meta">No tickets match.</p>`;
}

document.getElementById("ticket-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const items = load();
  const ticket = {
    id: crypto.randomUUID(),
    code: nextCode(items),
    requester: document.getElementById("requester").value.trim(),
    email: document.getElementById("email").value.trim(),
    category: document.getElementById("category").value,
    priority: document.getElementById("priority").value,
    subject: document.getElementById("subject").value.trim(),
    description: document.getElementById("description").value.trim(),
    status: "Open",
    updates: [{ at: new Date().toISOString(), text: "Ticket created" }],
    createdAt: new Date().toISOString(),
  };
  save([ticket, ...items]);
  e.target.reset();
  render();
});

document.getElementById("tickets").addEventListener("click", (e) => {
  const card = e.target.closest(".ticket");
  if (!card) return;
  const id = card.dataset.id;
  let items = load();
  const ticket = items.find((t) => t.id === id);
  if (!ticket) return;
  if (e.target.matches("[data-del]")) {
    if (!confirm("Delete ticket?")) return;
    items = items.filter((t) => t.id !== id);
    save(items);
    render();
    return;
  }
  if (e.target.matches("[data-status]")) {
    const status = e.target.dataset.status;
    ticket.status = status;
    ticket.updates.push({ at: new Date().toISOString(), text: `Status → ${status}` });
    save(items);
    render();
    return;
  }
  if (e.target.matches("[data-note]")) {
    const text = prompt("Add an update note:");
    if (!text) return;
    ticket.updates.push({ at: new Date().toISOString(), text });
    save(items);
    render();
  }
});

document.getElementById("search").addEventListener("input", render);
document.getElementById("statusFilter").addEventListener("change", render);
render();
