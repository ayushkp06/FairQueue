#pragma once
#include <string>
#include <ctime>
#include <unordered_map>

inline const std::unordered_map<std::string, int> CATEGORY_WEIGHTS = {
    {"normal",   0},
    {"elderly",  2},
    {"pregnant", 2},
    {"child",    2},
    {"disabled", 3}
};

struct Patient {
    int         id;
    std::string name;
    int         urgency;      // 1–10, doctor-assigned
    std::string category;     // normal | elderly | pregnant | child | disabled
    std::time_t join_time;    // Unix timestamp at registration
    double      priority_score;

    double computePriority(std::time_t now) const;
};
