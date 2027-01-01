#!/bin/zsh
# sh build.sh: pen.c to pen.wasm and pen-plain.wasm (for browsers without relaxed SIMD)
cd "$(dirname "$0")"; C=/opt/homebrew/opt/llvm@22/bin/clang; LD=(~/.rustup/toolchains/*/lib/rustlib/*/bin/rust-lld(N[1]))
for v in "pen pen -mrelaxed-simd" "pen pen-plain -msimd128" "big big -mrelaxed-simd" "big big-plain -msimd128"; do set -- ${=v}; s=$1; shift
  $C --target=wasm32 -O3 -ffast-math -fno-builtin-memset -fno-builtin-memcpy -msimd128 $2 -mbulk-memory -ffreestanding -fvisibility=hidden -c $s.c -o $1.o && $LD -flavor wasm --no-entry --export-dynamic --import-memory --export=__heap_base --stack-first -z stack-size=262144 --initial-memory=1048576 --max-memory=1073741824 $1.o -o $1.wasm && rm $1.o; ls -la $1.wasm | awk '{print $5,$9}'; done
