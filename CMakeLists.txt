cmake_minimum_required(VERSION 3.16)
project(FairQueue)

set(CMAKE_CXX_STANDARD 17)

include_directories(include third_party)

add_executable(fairqueue
    src/main.cpp
    src/Patient.cpp
    src/QueueManager.cpp
    src/Scheduler.cpp
    src/routes.cpp
)

target_link_libraries(fairqueue pthread)
