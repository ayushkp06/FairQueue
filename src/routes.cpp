#include "httplib.h"
#include "json.hpp"
#include "QueueManager.h"

using json = nlohmann::json;

json patientToJson(const Patient& p) {
    return {
        {"id", p.id},
        {"name", p.name},
        {"urgency", p.urgency},
        {"category", p.category},
        {"join_time", p.join_time},
        {"priority_score", p.priority_score}
    };
}

void setupRoutes(httplib::Server& svr, QueueManager& qm) {
    svr.Post("/patient/add", [&qm](const httplib::Request& req, httplib::Response& res) {
        try {
            auto j = json::parse(req.body);
            std::string name = j.value("name", "");
            int urgency = j.value("urgency", 0);
            std::string category = j.value("category", "");
            
            if (name.empty() || urgency < 1 || urgency > 10 || CATEGORY_WEIGHTS.find(category) == CATEGORY_WEIGHTS.end()) {
                res.status = 400;
                res.set_content(json{{"error", "Invalid inputs"}}.dump(), "application/json");
                return;
            }
            
            int id = qm.addPatient(name, urgency, category);
            
            // Re-fetch to return patient properly constructed
            auto q = qm.getSortedQueue();
            for (auto& p : q) {
                if (p.id == id) {
                    json resp = {{"patient", patientToJson(p)}};
                    res.status = 201;
                    res.set_content(resp.dump(), "application/json");
                    return;
                }
            }
        } catch (...) {
            res.status = 400;
            res.set_content(json{{"error", "Bad request format"}}.dump(), "application/json");
        }
    });

    svr.Get("/patient/next", [&qm](const httplib::Request& req, httplib::Response& res) {
        auto opt_p = qm.callNext();
        if (opt_p) {
            json resp = {{"patient", patientToJson(*opt_p)}};
            res.set_content(resp.dump(), "application/json");
        } else {
            res.status = 404;
            res.set_content(json{{"error", "Queue is empty"}}.dump(), "application/json");
        }
    });

    svr.Get("/queue", [&qm](const httplib::Request& req, httplib::Response& res) {
        auto q = qm.getSortedQueue();
        json arr = json::array();
        for (const auto& p : q) arr.push_back(patientToJson(p));
        
        json resp = {{"queue", arr}};
        res.set_content(resp.dump(), "application/json");
    });

    svr.Post("/queue/refresh", [&qm](const httplib::Request& req, httplib::Response& res) {
        qm.runAging();
        res.set_content(json{{"status", "ok"}}.dump(), "application/json");
    });

    svr.Get("/served", [&qm](const httplib::Request& req, httplib::Response& res) {
        auto s = qm.getServedLog();
        json arr = json::array();
        for (const auto& p : s) arr.push_back(patientToJson(p));
        
        json resp = {{"served", arr}};
        res.set_content(resp.dump(), "application/json");
    });
}
