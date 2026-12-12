#!/bin/sh
set -eu
root=$(git rev-parse --show-toplevel)
cd "$root"
git submodule update --init -- .vendor/ui-ux-pro-max-skill
actual=$(git -C .vendor/ui-ux-pro-max-skill rev-parse HEAD)
test "$actual" = "24355cfcc5296872bd9ebda9fe523f8b92230075"
source="$root/.vendor/ui-ux-pro-max-skill/.claude/skills/ui-ux-pro-max"
test -f "$source/SKILL.md"
test -f "$source/scripts/search.py"
# Install separately for Codex and Claude without overwriting local edits.
for dir in .agents/skills .claude/skills; do
 mkdir -p "$dir"
 target="$dir/ui-ux-pro-max"
 if [ -e "$target" ] || [ -L "$target" ]; then
  printf '%s\n' "Keeping existing $target; review it against the pinned source."
 else
  cp -RL "$source" "$target"
  printf '%s\n' "Installed $target"
 fi
done
printf '%s\n' "Run: python3 .agents/skills/ui-ux-pro-max/scripts/search.py 'retail operations accessible motion' --domain ux"
