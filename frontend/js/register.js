import { addPatient } from "./api.js";
import { toast } from "./utils.js";
import { init as refreshQueue } from "./queue.js";

export function init() {
    const form = document.getElementById("register-form");
    if (!form) return;

    const urgencyBtns = document.querySelectorAll('.urgency-btn');
    const urgencyInput = document.getElementById('urgency');

    urgencyBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            urgencyBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            urgencyInput.value = btn.dataset.val;
        });
    });

    document.querySelector('.urgency-btn[data-val="5"]')?.click();

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = document.getElementById("name").value.trim();
        const urgency = document.getElementById("urgency").value;
        const category = document.getElementById("category").value;
        const btn = form.querySelector("button[type=submit]");

        try {
            btn.disabled = true;
            btn.textContent = "Adding...";
            await addPatient(name, urgency, category);
            toast("Patient successfully added to the queue", "success");
            form.reset();
            document.querySelector('.urgency-btn[data-val="5"]')?.click();
            refreshQueue();
        } catch (err) {
            console.error(err);
            toast("Failed to add patient", "error");
        } finally {
            btn.disabled = false;
            btn.textContent = "Add to Queue";
        }
    });
}
