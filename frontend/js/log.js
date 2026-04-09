import { fetchServed } from "./api.js";
import { escHtml } from "./utils.js";

export async function init() {
    try {
        const data = await fetchServed();
        const container = document.getElementById("log-list-container");
        if (!container) return;

        if (data.served.length === 0) {
            container.innerHTML = `<div class="empty-state">No patients served yet.</div>`;
            return;
        }

        const list = data.served.reverse();

        container.innerHTML = list.map(p => `
            <div class="patient-card" style="padding: 1.25rem;">
                <div class="patient-header" style="display: flex; align-items: center; margin-bottom: 0.75rem;">
                    <div style="display: flex; align-items: center; gap: 0.8rem;">
                        <div style="width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, var(--primary), var(--primary-hover)); color: white; display: flex; align-items: center; justify-content: center; font-size: 0.85rem; font-weight: 700; box-shadow: 0 2px 8px rgba(79,70,229,0.3);">
                            ${p.id}
                        </div>
                        <h3 style="font-size:1.1rem; color:var(--text-main); margin:0;">${escHtml(p.name)}</h3>
                    </div>
                    <div style="text-align: right; margin-left: auto;">
                        <span style="display:block; font-size:0.65rem; color:var(--text-muted); text-transform:uppercase; font-weight:600;">Final Score</span>
                        <div style="font-size:1.4rem; font-weight:700; color:var(--primary); line-height: 1;">${p.priority_score.toFixed(1)}</div>
                    </div>
                </div>
                <div class="patient-details" style="margin:0;">
                    <span class="badge ${p.category}">${p.category}</span>
                    <span class="badge urgency" style="margin-left:auto;">Urgency ${p.urgency}</span>
                </div>
            </div>
        `).join("");
    } catch (e) {
        console.error(e);
    }
}
