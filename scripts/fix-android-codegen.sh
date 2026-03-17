#!/bin/bash

# Define directories and targets
DIRS=(
  "node_modules/@react-native-async-storage/async-storage/android/build/generated/source/codegen/jni/"
  "node_modules/react-native-gesture-handler/android/build/generated/source/codegen/jni/"
  "node_modules/react-native-reanimated/android/build/generated/source/codegen/jni/"
  "node_modules/react-native-worklets/android/build/generated/source/codegen/jni/"
)

TARGETS=(
  "react_codegen_rnasyncstorage"
  "react_codegen_rngesturehandler_codegen"
  "react_codegen_rnreanimated"
  "react_codegen_rnworklets"
)

# Create directories, dummy source files, and CMakeLists.txt
for i in "${!DIRS[@]}"; do
  mkdir -p "${DIRS[$i]}"
  # Create a dummy C++ file with a symbol
  echo "void dummy_${TARGETS[$i]}() {}" > "${DIRS[$i]}dummy.cpp"
  # Define a STATIC library
  echo "add_library(${TARGETS[$i]} STATIC dummy.cpp)" > "${DIRS[$i]}CMakeLists.txt"
  echo "Created STATIC stub for ${TARGETS[$i]} in ${DIRS[$i]}"
done
