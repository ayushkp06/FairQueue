#include "QueueManager.h"
#include <algorithm>
#include <ctime>

int QueueManager::addPatient(const std::string& name, int urgency, const std::string& category) {
    std::lock_guard<std::mutex> lock(_lock);
    int id = _next_id++;
    
    Patient p;
    p.id = id;
    p.name = name;
    p.urgency = urgency;
    p.category = category;
    p.join_time = std::time(nullptr);
    p.priority_score = p.computePriority(p.join_time);
    
    _patients[id] = p;
    _heap.push({p.priority_score, p.join_time, id});
    
    return id;
}

std::optional<Patient> QueueManager::callNext() {
    std::lock_guard<std::mutex> lock(_lock);
    rebuildHeap();
    
    if (_heap.empty()) return std::nullopt;
    
    HeapEntry top = _heap.top();
    _heap.pop();
    
    Patient p = _patients[top.patient_id];
    _patients.erase(top.patient_id);
    _served_log.push_back(p);
    
    return p;
}

void QueueManager::rebuildHeap() {
    std::time_t now = std::time(nullptr);
    
    // Clear the existing heap by replacing it
    _heap = PatientHeap();
    
    for (auto& pair : _patients) {
        pair.second.priority_score = pair.second.computePriority(now);
        _heap.push({pair.second.priority_score, pair.second.join_time, pair.first});
    }
}

std::vector<Patient> QueueManager::getSortedQueue() {
    std::lock_guard<std::mutex> lock(_lock);
    rebuildHeap();
    
    std::vector<Patient> result;
    // We must return Patients sorted by priority score descending.
    PatientHeap heap_copy = _heap;
    while (!heap_copy.empty()) {
        HeapEntry top = heap_copy.top();
        heap_copy.pop();
        result.push_back(_patients[top.patient_id]);
    }
    
    return result;
}

std::vector<Patient> QueueManager::getServedLog() {
    std::lock_guard<std::mutex> lock(_lock);
    return _served_log;
}

void QueueManager::runAging() {
    std::lock_guard<std::mutex> lock(_lock);
    rebuildHeap();
}
