# HOST-INPUT-01 — owner release 01

Recorded 2026-12-13 by the owner's Claude Code desktop session (`claude-opus-5-5`), which drafted
[brief 01](brief-01.md). The owner chose option B on 2026-12-12 after the planning session compared it
with a Kernel-issued caller handle (option C). The owner's words, verbatim:

```text
agree. Let's take B.
```

```text
got accept. and the quota reset. Now we can switch back to opus implement, gemini auxiliary + GPT6 review. The clean up can be done by GPT6.3
```

```text
clean up and receipt is done. Let's release new packet, I'll merged, and we can move on
```

```text
B is good for me. so getter and a proxy are refused. Unless they are super useful (I'm not familiar with javascript, so I don't know if normal user would like to use these two, so banned them is fine for me. ) So a frozen literal is safe to accept. This is my understanding, what do you think?
```

The planning session agreed, and added that an unfrozen literal and a class instance whose fields are
assigned in its constructor are plain data too, so they are accepted; an inherited member is refused.
Brief 01 criterion HI-3 states all six shapes.

## Decisions

1. **Released:** HOST-INPUT-01, with brief 01 as its brief, from main after this record merges.
2. **Mechanism:** copy every host input once at entry (option B); accept plain data only and refuse
   accessors, inherited members and Proxies. DEC-8's host-member rule is narrowed for callers and requests.
3. **Deferred:** a Kernel-issued caller handle (option C), recorded in 017 with its trigger.
4. **Roles:**
   - **Implementer:** a fresh Claude Code session (Claude Opus 5.5).
   - **Facts pass before each review:** Gemini 4 in Antigravity, recording its own model. It is a
     supplement, not a review.
   - **Design check and independent review:** Codex GPT-6 sessions, neither the implementer.
   - **Cleanup:** GPT-6.3.
5. **Prerequisite:** K2.2b, accepted and integrated (`d4eabf78`, PR #83; receipt PR #84).
6. **Order:** HOST-INPUT-01 precedes K2.3. **Not released:** K2.3 and later packets.
