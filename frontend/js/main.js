import { init as initRegister } from "./register.js";
import { setup as initQueue } from "./queue.js";
import { init as initLog } from "./log.js";

document.addEventListener("DOMContentLoaded", () => {
    initRegister();
    initQueue();
    initLog();
});
