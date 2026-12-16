---
name: forge-grill-with-docs
description: "Run a Hero Forge design interview in this repo. Use when the user asks to grill a plan with docs, refine the project glossary through questions or capture architectural decisions during an interview."
---

# Grill with docs

Run the interview and the domain work together in this Codex conversation. If the topic is missing, ask what to explore. First check the project's instructions, glossary map, relevant glossary and ADR locations. Follow the project's own paths and conventions where they differ from the defaults below.

## Interview

{{grilling}}

{{domain-modeling}}

## In Codex

- Look up facts directly when delegation is unavailable or inappropriate. Keep independent questions moving while other facts are pending.
- Use the available user-input tool for each round when it fits. Put the recommended option first and explain why. Split a large round across calls as needed. Otherwise ask the numbered questions in chat. Wait for actual answers before moving dependent decisions forward.
- The only edits during the interview are agreed glossary entries and ADRs the user accepts. Write each as it settles. If the session prevents writes, show the proposed text and destination and say what remains unsaved.
- When the frontier is empty, summarise the decisions, constraints and files changed, including decisions that did not warrant an ADR. Ask the user to confirm or correct your understanding. Reopen affected branches on correction. Leave implementation for a separate request.
