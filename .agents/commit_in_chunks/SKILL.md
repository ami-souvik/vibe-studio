---
name: commit-in-chunks
description: A command/skill to group, validate, and execute git commits in small meaningful chunks adhering to AGENTS.md conventional commit rules and product overview synchronization.
---

# Commit in Chunks Skill

Use this workflow whenever committing repository changes or when the user asks to commit in small meaningful chunks.

## 1. Commit Message Convention

All commit messages MUST start with one of the following exact types:

| Type          | Purpose                                   | Product Overview Required?                          |
| ------------- | ----------------------------------------- | --------------------------------------------------- |
| `feat:`       | New product capability or feature         | **Yes** (must update `/docs/product-overview.yaml`) |
| `fix:`        | Bug fix or issue resolution               | No                                                  |
| `improve:`    | UX, styling, or performance improvement   | **Yes** (if user-facing behavior changed)           |
| `seo:`        | SEO metadata, structured data, or content | **Yes** (if represents ongoing capability)          |
| `experiment:` | Growth experiment or A/B test             | **Yes**                                             |
| `docs:`       | Documentation update                      | **Yes** (if canonical product behavior changes)     |
| `chore:`      | Technical debt, tooling, dependencies     | No                                                  |

## 2. Chunking Heuristics

Group files into small, self-contained atomic units:

1. **Never combine unrelated changes**: A feature addition, a bug fix, and a styling adjustment must be separate commits.
2. **Include tests with implementation**: Always group unit tests together with the code they verify.
3. **Include documentation/YAML**: For `feat:`, `improve:`, `seo:`, `experiment:`, and `docs:`, verify that `/docs/product-overview.yaml` is reviewed and included in the commit.
4. **Tooling & dependencies**: Scripts, package.json, and configuration belong to `chore:`.

## 3. Pre-Commit Quality Guardrails

Before running git commits:

- Run `npm run format:check` (or `npx prettier --write <files>`)
- Run `npm run lint`
- Run `npm test`
- **NEVER** use `git commit --no-verify` (Lefthook pre-commit hooks must run and pass).
- **NEVER** commit without explicit user instruction (AGENTS.md Rule 9).

## 4. Execution Workflow

When committing in chunks:

1. **Inspect status**: Run `git status` to see all staged, modified, and untracked files.
2. **Partition into atomic sets**: Group files by domain (feature, fix, improve, chore, docs).
3. **Stage chunk files**:
   ```bash
   git add <file1> <file2> ...
   ```
4. **Pre-format**: Run `npx prettier --write <staged-files>` to ensure pre-commit formatting check passes.
5. **Commit with conventional prefix**:
   ```bash
   git commit -m "<type>: <description>"
   ```
6. **Repeat** for each subsequent chunk until `git status` is clean.
