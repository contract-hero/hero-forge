# Every skill is model-invoked

Every `SKILL.md` in this repo is a skill, and every skill is **model-invoked**. You can type its name, the agent can start it when the task fits, and another skill can start it through the Skill tool. The plugin ships for Claude Code ([ADR 0007](./adr/0007-hero-forge-is-a-hard-fork.md)).

- No `SKILL.md` sets `disable-model-invocation`.
- The `description` is **model-facing**: one quoted line that says what the skill does, then when an agent should start it ("Use when the user wants…, mentions…, asks for…"). It is the only text the agent sees before it starts the skill.
- A skill that builds or lands work (`implement-pr`, `implement-spec-stack`) names the hand-over that starts it, and says that a passing mention does not.
- `writing-for-agents` still describes user-invoked skills, because it is advice for writing skills in any repo. This repo does not use that option.

`scripts/invocation.spec.ts` checks every skill against these rules. Bucket `README.md`s and the top-level `README.md` hold one list per bucket, with no split by invocation.

## Dependencies between skills

Dependencies are expressed as an explicit instruction to **call the Skill tool** with the named skill (`Call the Skill tool with "grilling"`), not deep `../other-skill/FILE.md` cross-references, and not a bare `/skill`-style mention left for the model to interpret. Naming the tool is what gets it fired: spelling that out gets a higher hit rate than dropping a `/name` into prose and hoping it's read as a command. Shared reference docs live inside the skill that owns them; other skills reach that material by calling the Skill tool with it, not by linking across folders.

One recorded exception: the review pipeline's skills reach the helper CLI at `review-pipeline/scripts/review.ts` by path. See the Consequences of [ADR 0005](./adr/0005-review-moves-to-an-orchestrator.md). The same exception covers the two protocol files that `review-pipeline` owns for the build skills: `implement-pr`, `implement-spec-stack` and `review-pipeline` read `review-pipeline/afk-thread-step.md` by path, and `implement-pr` and `implement-spec-stack` read `review-pipeline/builder-step.md` by path. They are steps to follow inside a run, not a skill to start, and the Skill tool would start `review-pipeline` itself. One more path read follows from this: `builder-step.md` gives a **Builder** the path of `tdd/SKILL.md`, because the builder is a model outside Claude Code (a `delegate_task` child) with no Skill tool. The worker itself still calls the Skill tool with `tdd`. ADR 0005 also let `review-pipeline` read `code-review`'s prompts by path. [ADR 0007](./adr/0007-hero-forge-is-a-hard-fork.md) lifts that limit: `review-pipeline` now owns its own copy of the Standards and Spec prompts, and `code-review` keeps its own.

This is about **operative** instructions: a skill's own steps telling the agent to go run another skill right now. Router prose that just names skills for a human to pick from (`ask-forge`, bucket `README.md`s) isn't invoking anything, so it keeps `/skill`-style names as plain labels.

The Skill tool takes one skill per call. A step that needs two skills is two calls, not one call with two names: say so (`Call the Skill tool twice, for "grilling" and "domain-modeling"`), not "call it with X and Y," which reads as a single call taking both.

## The Codex interview

`scripts/install-codex-grill.ts` assembles one standalone Codex skill from `grill-with-docs/codex.md`, the bodies of `grilling` and `domain-modeling`, and the two document formats. Keep shared rules in those skills and Codex-specific adaptations in the template. The launcher selects the model for a new conversation. The skill itself runs on the model of its conversation.

## Passive vs active domain work

Merely _reading_ `GLOSSARY.md` for vocabulary is a one-line prose pointer, not the `domain-modeling` skill. Only the active build/sharpen discipline (challenge terms, edge-case scenarios, write ADRs, update `GLOSSARY.md` inline) is `domain-modeling`.
