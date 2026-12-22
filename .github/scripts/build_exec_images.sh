#!/usr/bin/env bash
# Builds the sandbox images. On failure, prints the end of the build output as an annotation
# (annotations are public on public repos; step logs need sign-in).
set -u
cd "$(dirname "$0")/../../execution-service"
status=0
for name in python java browser; do
  if ! docker build --progress=plain -t "qa-arena-exec-$name:1" -f "docker/$name.Dockerfile" docker > "/tmp/build-$name.log" 2>&1; then
    detail=$(tail -n 30 "/tmp/build-$name.log" | cut -c1-250 | sed 's/%/%25/g' | awk '{printf "%s%%0A", $0}')
    echo "::error title=Image build failed: $name::$detail"
    status=1
  fi
done
exit $status
