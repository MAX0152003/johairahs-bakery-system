# Spec Kit workflow — Johairah's Bakery
Official upstream: https://github.com/github/spec-kit/tree/v1.5.0
Existing-project guide: https://github.com/github/spec-kit/blob/v1.5.0/docs/how-to/existing-projects.md

## ChatGPT / repository-tool mode
This repository has the original Spec Kit templates and raw command guidance, plus a project-specific constitution and agent workflow. ChatGPT connector sessions do not execute the Specify CLI or register native slash commands. Instead, read the constitution and latest feedback, open relevant upstream command guidance, and maintain the same artifacts manually via repository tools. Use one bounded spec folder per feature. Before code, write the requirements and plan; when a request is already sufficiently clear, do not block on a needless question. Report an assumption explicitly if needed. After implementation, update tasks and evidence only for work actually verified. Use converge to identify gaps, not to relabel incomplete work as done.

## Optional native CLI setup (local clean checkout)
Requires Git, uv, and the selected coding agent. On a review branch, from the repository root:
```sh
git status --short
git switch -c chore/spec-kit-native
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git@v1.5.0
specify init --here --force --integration codex
git diff
git status --short
```
Use a different branch name if it already exists. Review generated files before committing; retain the project constitution, design contract and feedback ledger. Native CLI setup is optional and has not been executed in this connector-only adoption. For Claude Code, select integration claude instead; follow upstream multi-install guidance if using multiple agents. Codex skills use $speckit-specify and related commands, not shell commands. No runtime or Vercel dependency is needed.

## Release evidence
Each feature has spec.md, plan.md, tasks.md and evidence.md. Evidence includes baseline, changed files, exact test commands and results, screenshot/device coverage, commit, deployment status, data impact, rollback and unresolved acceptance. Tests and owner approval are distinct. A production build can be Ready without proving subjective visual quality.
