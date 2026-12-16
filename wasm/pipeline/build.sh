#!/usr/bin/env bash
# Rebuilds public/wasm/pipeline.wasm. Needs Zig for its C++ compiler: pip install ziglang==0.17.1
set -euo pipefail
cd "$(dirname "$0")"
python3 -m ziglang c++ -target wasm32-wasi -std=c++17 -Oz -fno-access-control -fexceptions \
  -mexec-model=reactor -U_LIBCPP_HAS_FILESYSTEM -D_LIBCPP_HAS_FILESYSTEM=1 \
  -Wl,--export=simulate,--export=input_buffer,--export=cell_buffer,--strip-all,--gc-sections \
  bridge.cpp simulation.cpp dependency_checker.cpp -o ../../public/wasm/pipeline.wasm
