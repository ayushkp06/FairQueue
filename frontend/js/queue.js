import { fetchQueue, callNext, triggerRefresh } from "./api.js";
import { toast, fmtWait, escHtml } from "./utils.js";
import { init as refreshLog } from "./log.js";

let interval = null;
let agingInterval = null;

const CATEGORY_WEIGHTS = { "normal": 0, "elderly": 2, "pregnant": 2, "child": 2, "disabled": 3 };

function renderList(queue) {
    const container = document.getElementById("queue-list-container");
    if (queue.length === 0) {
        container.innerHTML = `<div class="empty-state">Queue is empty.</div>`;
        return;
    }

    container.innerHTML = queue.map((p, index) => {
        const catBonus = CATEGORY_WEIGHTS[p.category];
        const isTop = index === 0;

        return `
        <div class="patient-card ${isTop ? 'top-patient' : ''}">
            <div class="patient-header">
                <h3>${index + 1}. ${escHtml(p.name)}</h3>
                <div class="time-badge">TOTAL TIME ⏱ <span class="wait-cell" data-join="${p.join_time}">...</span></div>
            </div>
            
            <div class="patient-details">
                <div class="detail-item">
                    <span class="detail-label">Service</span>
                    <span class="badge ${p.category}">${p.category}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Severity</span>
                    <span class="badge urgency">${p.urgency}/10</span>
                </div>
            </div>

            <div class="priority-section">
                <div class="formula-breakdown">
                    <div class="formula-part">
                        <span>Urgency</span>
                        <span>${p.urgency}</span>
                    </div>
                    <div class="formula-plus">+</div>
                    <div class="formula-part">
                        <span>Wait Time</span>
                        <span class="wait-mins-cell" data-join="${p.join_time}">...</span>
                    </div>
                    <div class="formula-plus">+</div>
                    <div class="formula-part">
                        <span>Category</span>
                        <span>${catBonus}</span>
                    </div>
                </div>
                
                <div class="priority-score-final">
                    <span>Algorithm Score</span>
                    <strong>${p.priority_score.toFixed(1)}</strong>
                </div>
            </div>
        </div>
    `}).join("");

    tickTimers();
}

export async function init() {
    try {
        const data = await fetchQueue();
        renderList(data.queue);
    } catch (e) {
        console.error(e);
        toast("Failed to load queue", "error");
    }
}

function tickTimers() {
    const now = Date.now() / 1000;
    document.querySelectorAll(".wait-cell").forEach(el => {
        const join = parseFloat(el.dataset.join);
        el.textContent = fmtWait(Math.round(now - join));
    });
    document.querySelectorAll(".wait-mins-cell").forEach(el => {
        const join = parseFloat(el.dataset.join);
        const mins = ((now - join) / 60).toFixed(1);
        el.textContent = mins;
    });
}

function startWaitTimer() {
    if (interval) clearInterval(interval);
    interval = setInterval(tickTimers, 1000);
}

function startAutoRefresh() {
    if (agingInterval) clearInterval(agingInterval);
    agingInterval = setInterval(() => {
        init(); // Re-fetch the API every 30s
    }, 30000);
}

const callNextBtn = document.getElementById("call-next-btn");
if (callNextBtn) {
    callNextBtn.addEventListener("click", async () => {
        try {
            callNextBtn.disabled = true;
            callNextBtn.textContent = "Calling...";
            const data = await callNext();
            toast(`Called: ${data.patient.name}`, "success");
            init();
            refreshLog();
        } catch (e) {
            toast(e.message, "error");
        } finally {
            callNextBtn.disabled = false;
            callNextBtn.textContent = "Call Next Patient";
        }
    });
}

document.getElementById("refresh-queue-btn")?.addEventListener("click", async () => {
    await triggerRefresh();
    init();
    toast("Queue algorithm refreshed manually", "info");
});

export function setup() {
    init();
    startWaitTimer();
    startAutoRefresh();
}
