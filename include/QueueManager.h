#pragma once
#include "Patient.h"
#include <unordered_map>
#include <vector>
#include <mutex>
#include <optional>
#include <queue>

struct HeapEntry {
    double      score;
    std::time_t join_time;
    int         patient_id;
};

struct HeapComparator {
    bool operator()(const HeapEntry& a, const HeapEntry& b) const {
        if (a.score != b.score)
            return a.score < b.score;       // higher score = higher priority
        return a.join_time > b.join_time;   // earlier join_time wins ties
    }
};

using PatientHeap = std::priority_queue<HeapEntry, std::vector<HeapEntry>, HeapComparator>;

class QueueManager {
public:
    int    addPatient(const std::string& name, int urgency, const std::string& category);
    std::optional<Patient> callNext();
    std::vector<Patient>   getSortedQueue();
    std::vector<Patient>   getServedLog();
    void   runAging();

private:
    void   rebuildHeap();

    std::unordered_map<int, Patient> _patients;   // id → Patient
    PatientHeap                      _heap;
    std::vector<Patient>             _served_log;
    std::mutex                       _lock;
    int                              _next_id = 1;
};
