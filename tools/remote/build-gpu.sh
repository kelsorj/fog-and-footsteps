#!/bin/sh
set -eu
cd "$(dirname "$0")"
"${CUDA_HOME:-/usr/local/cuda}/bin/nvcc" -std=c++17 -O3 --fmad=false -arch=native -Xcompiler=-fPIC \
  -shared -I"${NODE_INCLUDE:-/usr/include/node}" project.cu -o project.node.tmp
mv project.node.tmp project.node
node -e 'if (typeof require("./project.node") !== "function") process.exit(1)'
