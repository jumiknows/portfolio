/* Lets the browser step Simulation one cycle at a time. simulation.cpp and
   dependency_checker.cpp are the files from the project, unchanged. advance() is private
   there, so this is compiled with -fno-access-control instead of editing the class. */
#include "simulation.h"

#include <cstdint>
#include <cstdlib>
#include <deque>
#include <string>

namespace {
char input[4096];
std::uint8_t cells[64 * 512];  // [instruction][cycle] = stage, 0 when not in flight

int mark(const std::deque<Instruction>& stage, int value, int count, int cycle) {
    for (const auto& instruction : stage) {
        // The page numbers instructions by address: 1, 2, 3 and so on
        const int row = static_cast<int>(instruction.address) - 1;
        if (row >= 0 && row < count) cells[row * 512 + cycle] = static_cast<std::uint8_t>(value);
    }
    return 0;
}
}  // namespace

extern "C" {
char* input_buffer() { return input; }
std::uint8_t* cell_buffer() { return cells; }

/* Reads trace lines from input, returns how many cycles they took. */
int simulate(int count, int width) {
    for (auto& cell : cells) cell = 0;
    Simulation simulation("", 1, static_cast<std::size_t>(count), static_cast<std::size_t>(width));
    PipelineManager pipeline;
    std::deque<Instruction> pending;
    const std::string text(input);
    std::size_t at = 0;
    int loaded = 0;
    int cycle = 0;
    while ((loaded < count || !pending.empty() || !pipeline.empty()) && cycle < 512) {
        while (pending.size() < 4 && loaded < count) {
            const auto end = text.find('\n', at);
            pending.push_back(Simulation::parseInstruction(text.substr(at, end - at)));
            at = end + 1;
            ++loaded;
        }
        simulation.advance(pipeline, pending);
        mark(pipeline.fetch, 1, count, cycle);
        mark(pipeline.decode, 2, count, cycle);
        mark(pipeline.execute, 3, count, cycle);
        mark(pipeline.memory, 4, count, cycle);
        mark(pipeline.writeback, 5, count, cycle);
        ++cycle;
    }
    return cycle;
}

// Bad input stops the module. The page only sends traces it built itself.
void* __cxa_allocate_exception(std::size_t size) noexcept { return std::malloc(size); }
void __cxa_throw(void*, void*, void (*)(void*)) { __builtin_trap(); }
}
