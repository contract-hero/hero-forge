# The canonical install block

One install story, one wording. `README.md` must say **this** and nothing else. Change it here first, then propagate.

## The Contract Hero marketplace

The full plugin installs in Claude Code from the Contract Hero marketplace, `contract-hero/plugin-marketplace`, as `hero-forge@contract-hero`. The marketplace reinstalls the plugin only when the `version` in `plugin.json` changes, so that field is bumped by hand. The Codex installer covers one interview only.

## Claude Code

<canonical-block name="claude-code">

```bash
claude plugin marketplace add contract-hero/plugin-marketplace
claude plugin install hero-forge@contract-hero
```

Updates itself when the marketplace has auto-update on. If `mattpocock-skills` is also installed, uninstall it (`claude plugin uninstall mattpocock-skills`): both plugins ship skills with the same names.

</canonical-block>

<canonical-block name="codex-grill">

### Grill with docs in Codex

The standalone Codex interview works without Claude Code. Install it from a Hero Forge checkout with Node 22.18 or newer.

```bash
node scripts/install-codex-grill.ts
```

With a signed-in Codex CLI and `~/.local/bin` on your `PATH`, start an interview from the repo you want to discuss.

```bash
forge-grill "How should we handle partial refunds?"
forge-grill --model gpt-6.2-astra "How should we handle partial refunds?"
```

`forge-grill` opens interactive Codex on `gpt-6.3-astra` by default. To stay in an existing Codex or T3 chat, type `$forge-grill-with-docs` followed by your topic. That uses the chat's current model. Select Astra there first if needed.

Codex asks the questions and writes agreed terms and accepted ADRs in the current repo. Claude Code can read those files. Other decisions stay in the Codex conversation, so bring the closing summary along if you switch to Claude for `/to-spec`.

The installer copies the skill to `~/.agents/skills/forge-grill-with-docs` and the command to `~/.local/bin/forge-grill`. Run it again after updating the checkout to refresh both.

</canonical-block>
