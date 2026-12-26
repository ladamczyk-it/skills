---
name: ladamczyk-skill-creator
description: The author's front door to Anthropic's skill-creator, e.g. `ladamczyk-skill-creator [what to create, change or evaluate]`. Runs the native skill-creator unchanged and adds how the author maintains evals - edit a similar eval instead of adding one, rerun only what a change affects, and keep the accepted run of every eval in a committed `runs.json`. Use instead of skill-creator whenever the user wants to create or improve a skill, add, edit, merge or run evals, asks which evals are stale or need a rerun, or wants an eval result accepted, even if they never say "eval".
argument-hint: '[what to create, change or evaluate]'
---

# ladamczyk-skill-creator

The native skill-creator does the work: drafting, running, grading, the viewer. This skill only adds what it has no notion of, which is what happens to an eval set over months. Where the two differ, this one wins.

## Start

1. Invoke the native skill with the user's request: `/skill-creator:skill-creator`, or `/anthropic-skills:skill-creator` when that is the one listed. Never work from memory of it and never copy its text here, because it changes with every update. If neither is listed, stop and give the user `/plugin install skill-creator@claude-plugins-official`.
2. Read the repo's `evals/README.md` if it has one. It holds the repo's facts (file names, fixtures, commands) and wins over the layout below.
3. Follow the native flow with these replacements:

| Native default                    | Here                                                                                  |
| --------------------------------- | ------------------------------------------------------------------------------------- |
| write 2–3 new test prompts        | look for a similar eval first, and edit it                                            |
| rerun every eval on each pass     | run the picked ones only                                                              |
| results stay in the workspace     | the accepted run also goes in `runs.json`                                             |
| "baseline" is the old skill's run | the same, and it is never recorded; later runs are compared with the **accepted run** |

## Files

For a repo with no layout of its own:

```text
evals/
├── README.md             how to prepare a run, targets, commands
├── <skill>-evals.json    skill-creator's format; `evals.json` when the repo has one skill
├── fixtures/             what the evals run against
└── runs.json             the accepted run of every eval
../<repo>-workspace/      iterations, transcripts, gradings; never committed, never inside the skill
```

Evals sit outside the skill's folder so they don't ship with it. Create only what is missing, and don't move an existing layout without asking.

`runs.json` maps skill, then eval id, then model to one entry:

```json
{
  "my-skill": {
    "12": {
      "sonnet": {
        "date": "2026-12-26",
        "ref": "2f227db2",
        "score": "12/14",
        "runs": 1,
        "failed": ["<assertion, word for word>"]
      }
    }
  }
}
```

`ref` is the commit that ran. `failed` lists the known failures; a score alone could hide one fix and one new break. `null` means nobody knows which failed. Optional: `pr`, `note`, `rerun` (why it needs a new run) and `accepted` (the user's reason for taking a drop). Only the latest accepted run is kept; git history has the rest.

## 1. Look for a similar eval

List the name and expected output of the evals for the same command or behaviour, and read the closest in full. Name the closest one or two to the user, and say which case applies:

- **Same starting situation and same expected decision:** edit that eval. Change or add an assertion, or add the case to its fixture.
- **A different starting situation or a different expected decision:** add an eval, and say what the closest one doesn't cover.

Don't stretch an eval over unrelated behaviour to avoid adding one: when it fails, nobody can tell which rule broke.

## 2. Write it

- `id` is the highest plus one, never reused, because `runs.json` is keyed by it.
- `name` starts with the command or part it tests, which is how the next search finds it.
- Its fixture exists. An eval nobody can set up can't be repeated.
- Each assertion is one claim a grader can check in the transcript or the files.

## 3. Pick what to run

Certain: evals never run, edited since their accepted run (compare with `git show <ref>:<file>`), or carrying a `rerun` reason. The repo may have a command that lists them.

After a skill change, also read its diff against the names and expected outputs of all evals, including those of other commands that read the changed file. Give the user a short list, each with the change that could affect it, and mention close calls you left out. When a picked eval won't run now, write the reason in its `rerun`.

A changed file alone is no reason: in a busy skill that would pick everything every time.

## 4. Run it

- Run on sonnet, and grade on sonnet or haiku. Ask the user before running anything above sonnet. At most 4 evals at once: more has used up a 5-hour limit in half an hour.
- Keep the eval files out of the run's reach, or the model reads its own expected output.
- Run a new or edited eval on the old skill too. If that passes as well, the eval doesn't show that the change did anything, so sharpen it. An eval that guards against overreach is exempt; say so in its `expected_output`.
- The grader copies each assertion word for word into `expectations[].text`.

## 5. Accept or reject

Commit the skill and the eval, unchanged since the run, then record the new skill's result with the repo's command, or in `runs.json` by hand when it has none.

- **First run on that model:** accept any score. It is a starting point, and its failures become the known ones.
- **No new failure:** accept it yourself.
- **An assertion fails that wasn't a known failure:** repeat the run, because one run is noisy. If it fails again, show the user the assertion and the evidence, then fix the skill or record the reason they give.

## Do NOT

- Do NOT accept a drop yourself or write its reason for the user.
- Do NOT loosen an assertion to get a pass.
- Do NOT delete or merge evals without the user's approval; removing one also removes its entry in `runs.json`.
- Do NOT edit the installed skill-creator.
