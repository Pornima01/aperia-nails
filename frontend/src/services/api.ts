const BASE = 'http://localhost:8080/api';

const headers = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('token') ?? ''}`,
});

export const api = {
  login: (email: string, password: string) =>
    fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }).then(r => r.json()),

  getDashboard: () =>
    fetch(`${BASE}/dashboard`, { headers: headers() }).then(r => r.json()),

  // ── Appointments ───────────────────────────────────────
  getAppointments: (date?: string) =>
    fetch(`${BASE}/appointments${date ? `?date=${date}` : ''}`, {
      headers: headers(),
    }).then(r => r.json()),

  getDeletedAppointments: () =>
    fetch(`${BASE}/appointments/deleted`, { headers: headers() }).then(r => r.json()),

  createAppointment: (data: object) =>
    fetch(`${BASE}/appointments`, {
      method: 'POST', headers: headers(),
      body: JSON.stringify(data),
    }).then(r => r.json()),

  updateAppointment: (id: string, data: object) =>
    fetch(`${BASE}/appointments/${id}`, {
      method: 'PATCH', headers: headers(),
      body: JSON.stringify(data),
    }).then(r => r.json()),

  updateAppointmentStatus: (id: string, status: string, reason?: string) =>
    fetch(`${BASE}/appointments/${id}/status`, {
      method: 'PATCH', headers: headers(),
      body: JSON.stringify({ status, reason }),
    }).then(r => r.json()),

  deleteAppointment: (id: string, reason: string) =>
    fetch(`${BASE}/appointments/${id}`, {
      method: 'DELETE', headers: headers(),
      body: JSON.stringify({ reason }),
    }).then(r => r.json()),

  permanentDeleteAppointment: (id: string) =>
    fetch(`${BASE}/appointments/${id}/permanent`, {
      method: 'DELETE', headers: headers(),
    }).then(r => r.json()),

  // ── Clients ────────────────────────────────────────────
  getClients: () =>
    fetch(`${BASE}/clients`, { headers: headers() }).then(r => r.json()),

  createClient: (data: object) =>
    fetch(`${BASE}/clients`, {
      method: 'POST', headers: headers(),
      body: JSON.stringify(data),
    }).then(r => r.json()),

  // ── Services ───────────────────────────────────────────
  getServices: () =>
    fetch(`${BASE}/services`).then(r => r.json()),

  // ── Inventory ──────────────────────────────────────────
  getInventory: () =>
    fetch(`${BASE}/inventory`, { headers: headers() }).then(r => r.json()),

  updateInventory: (id: string, quantity: number) =>
    fetch(`${BASE}/inventory/${id}`, {
      method: 'PATCH', headers: headers(),
      body: JSON.stringify({ quantity }),
    }).then(r => r.json()),

  // ── Public booking ────────────────────────────────────
  bookPublic: (data: object) =>
    fetch(`${BASE}/public/book`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(r => r.json()),
};