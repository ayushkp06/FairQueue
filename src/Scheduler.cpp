#include "Scheduler.h"
#include <thread>
#include <chrono>

void startScheduler(QueueManager& qm) {
    std::thread([&qm]() {
        while (true) {
            std::this_thread::sleep_for(std::chrono::seconds(30));
            qm.runAging();
        }
    }).detach();
}
