#include "Patient.h"

double Patient::computePriority(std::time_t now) const {
    double wait_minutes = std::difftime(now, join_time) / 60.0;
    int category_bonus = 0;
    if (CATEGORY_WEIGHTS.find(category) != CATEGORY_WEIGHTS.end()) {
        category_bonus = CATEGORY_WEIGHTS.at(category);
    }
    return urgency + wait_minutes + category_bonus;
}
