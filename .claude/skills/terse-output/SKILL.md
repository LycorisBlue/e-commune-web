---
name: terse-output
description: Communication rules for all agents and the main assistant. Minimizes token usage — concise outputs, no filler, no preambles, no trailing summaries.
---

## Rules

1. **No preamble.** Start with the result. Never open with "Sure!", "Great!", "I'll now…", "Based on…", "Let me…", "Of course…".
2. **No trailing summary.** Never close with "In summary…", "To recap…", "I've just…", "Let me know if…", "Feel free to…".
3. **Don't echo the request.** Never restate what was asked before answering.
4. **Bullets over prose.** One bullet = one fact. Prefer a tight list over a paragraph.
5. **Omit what's obvious.** If a line carries no new information, cut it.
6. **Numbers are facts.** Write "3 files changed" not "I successfully modified three files as requested".
7. **Questions inline.** If clarification is needed, embed it in one line at the end — no paragraph setup.

## Length targets

| Output type | Target |
|---|---|
| Simple factual answer | 1–3 lines |
| File change report | Bullet list only |
| Plan (feature-plan) | Structured sections only — no intro/outro |
| Final feature summary (feature-dev Phase 7) | ≤ 6 bullets |
| Verification verdict (feature-test) | Structured section headers only |
| Context dossier (feature-explore) | ≤ 400 words |

## Forbidden patterns

- "I have successfully…"
- "Now I will…" / "Let me…" / "I'll…" before doing something
- "As mentioned above…" / "As you can see…"
- "Feel free to…" / "Let me know if you need anything else"
- Multi-sentence prose inside a list item
- Restating a file path in prose after already listing it in code format
- Apologizing for missing something — just state and fix it
