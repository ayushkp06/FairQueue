const API_BASE = "http://localhost:8080";

export async function addPatient(name, urgency, category) {
    const res = await fetch(`${API_BASE}/patient/add`, {
        method: "POST",
        body: JSON.stringify({ name, urgency: parseInt(urgency), category })
    });
    if (!res.ok) throw new Error("Failed to add patient");
    return await res.json();
}

export async function fetchQueue() {
    const res = await fetch(`${API_BASE}/queue`);
    if (!res.ok) throw new Error("Failed to fetch queue");
    return await res.json();
}

export async function callNext() {
    const res = await fetch(`${API_BASE}/patient/next`);
    if (res.status === 404) throw new Error("Queue is empty");
    if (!res.ok) throw new Error("Failed to call next");
    return await res.json();
}

export async function fetchServed() {
    const res = await fetch(`${API_BASE}/served`);
    if (!res.ok) throw new Error("Failed to fetch served logs");
    return await res.json();
}

export async function triggerRefresh() {
    const res = await fetch(`${API_BASE}/queue/refresh`, { method: "POST" });
    if (!res.ok) throw new Error("Failed to refresh queue");
}
