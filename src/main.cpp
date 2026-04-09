#include "httplib.h"
#include "QueueManager.h"
#include "Scheduler.h"
#include <iostream>

void setupRoutes(httplib::Server& svr, QueueManager& qm);

int main() {
    QueueManager qm;
    startScheduler(qm);

    httplib::Server svr;

    svr.set_default_headers({
        {"Access-Control-Allow-Origin",  "*"},
        {"Access-Control-Allow-Methods", "GET, POST, OPTIONS"},
        {"Access-Control-Allow-Headers", "Content-Type"}
    });

    setupRoutes(svr, qm);

    std::cout << "Starting FairQueue server on http://0.0.0.0:8080" << std::endl;
    svr.listen("0.0.0.0", 8080);

    return 0;
}
