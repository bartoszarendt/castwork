# Pi setup

## Install and trust

From your repository root:

```sh
npm install --save-dev github:bartoszarendt/castwork
npx castwork setup --host pi
```

`setup` does not prompt. You can instead record `{ "hosts": ["pi"] }` in
`castwork.json` and run `npx castwork update`. Naming Pi later adds it without
removing other hosts.

Start Pi in the repository, review the generated files, and run `/trust` once
to allow project resources to load. Then use `/castwork`. Pi 1.0.4 protects
project prompts, skills and extensions with project trust; an untrusted project
does not expose this prompt template. For a disposable automated check,
`--approve` trusts the project for that invocation, without changing global
instructions. Trust controls loading, not tool access or confinement.

## Install pi-subagents

Pi has no built-in subagents. For the coordinator to start the thinker, worker
and verifier, install **pi-subagents** yourself; Castwork does not
install it. Without it, the session takes each role itself and cannot
independently review its own work (see [Delegation inside Pi](#delegation-inside-pi)).

```sh
pi install npm:pi-subagents
```

Then narrow what it loads. In `~/.pi/agent/settings.json`, add `skills` and
`prompts` to the pi-subagents entry `pi install` added, and add `subagents`:

```json
{
  "packages": [
    { "source": "npm:pi-subagents", "skills": [], "prompts": [] }
  ],
  "subagents": { "disableBuiltins": true }
}
```

In `~/.pi/agent/extensions/subagent/config.json`:

```json
{ "toolDescriptionMode": "compact" }
```

Restart Pi. The extension and its `subagent` tool still load. These settings
remove what competes with Castwork:

- its `pi-subagents` skill, which tells the session to work directly unless
  delegation was requested, and which the generated roles would also see
  through `inheritSkills: true`;
- its `council-mode` skill and prompt templates such as `/review-loop` and
  `/parallel-review`, workflows that leave no task record or verifier evidence;
- its builtin agents, such as `reviewer`, `oracle` and `scout`, which the
  coordinator would otherwise start in place of Castwork's verifier and thinker;
- the tool guideline, added when `toolDescriptionMode` is unset, that says not
  to invoke subagents unless the operator asked.

These are global Pi settings and apply in every project.

## What is generated

```text
.pi/agents/coordinator.md
.pi/agents/thinker.md
.pi/agents/worker.md
.pi/agents/verifier.md
.pi/prompts/castwork.md
.pi/skills/castwork/references/<skill>.md
```

There is no Pi `SKILL.md` index, extension, runner, or `settings.json`. Roles
link their procedures by repository-relative path. Commit the generated files:
they contain no absolute paths, and `.castwork/generated.json` records which
files Castwork owns. Edit canonical settings in `castwork.json`
and run `update`, not a generated role. A locally edited projection blocks the
whole update unless explicitly named with `--force-generated`; `remove` keeps
edited files, task records and project prose.

When Codex is generated too, Pi discovers its `.agents/skills/castwork/` entry.
The Codex skill has `disable-model-invocation: true`, which Pi reads, so Pi
does not advertise it to the model. No second Pi skill index is generated. Pi
can still invoke that entry as `/skill:castwork`, but it is written for Codex:
its role files and route list are Codex's, not Pi's. In Pi, use `/castwork`.

## The coordinator and arguments

The coordinator is the session in which you invoke `/castwork`. Before its
`## Argument` section, the prompt carries the coordinator role's text, the same
as `.pi/agents/coordinator.md`, so the session has its role without a separate
read; do not start it as a subagent. Pi has no `--agent` option for starting a standalone session as a
named role.

```text
/castwork
/castwork T-004
/castwork add rate limiting
```

Bare invocation orients and proposes a next step before starting. A task id or
request supplies the work to continue, without asking for it again. The prompt
ends with an `## Argument` section containing `${ARGUMENTS:-none}`; Pi expands
it to the parsed argument, or to `none` for a bare `/castwork`, before the
model receives it.

Arguments are parsed text, not the exact typed characters. Pi 1.0.4 splits them
shell-style and joins them with single spaces: quotes are removed, repeated
spaces and line breaks outside quotes collapse, and an unmatched apostrophe in
`don't change auth` yields `dont change auth`. Use `"don't change auth"` to keep
the apostrophe. A literal `$1` supplied as user input is retained: inserted
values are not expanded again. Setup, update and validate refuse any other
dollar sign in the generated prompt, identifying its canonical source or route
setting. This prevents a route model such as `custom-$1` from becoming task
input. Other hosts keep their existing argument handling.

## Delegation inside Pi

`pi-subagents` discovers `.pi/agents/` by default (`agentScope: both`); project
roles win name collisions, and with builtins disabled none remain to collide
with. Restart Pi after installing or refreshing resources: `pi-subagents` reads a
role file when it launches that role, so a rewritten model there takes effect at
the next launch, but the running coordinator keeps the entry prompt it loaded,
with its routes and level list. The generated thinker,
worker and verifier opt into:

```yaml
systemPromptMode: append
inheritProjectContext: true
inheritGlobalContext: true
inheritSkills: true
```

These keys request Pi's normal prompt plus the role, repository instructions,
operator global instructions and the skill catalog. They are not Castwork
settings, permissions or record fields. The coordinator has none of these keys.

The upstream `examples/extensions/subagent/` bundled with Pi is a smaller
alternative. Follow its README to load the extension deliberately. It discovers
project roles only with `agentScope: "project"` or `"both"`; interactive runs
ask before using project agents unless the project is trusted. Its source
appends the role to a fresh Pi process with ordinary context and skills and
ignores the extra inheritance keys. Neither extension is shipped by Castwork.
The presets require one level of delegation; do not rely on an extension to
prevent deeper nesting for you.

Four behaviours of `pi-subagents` 0.76.1 seen in coordinated sessions:

- It finds agents from the working directory a run starts in. A role started
  in another checkout, such as a sibling repository the task edits, finds no
  `.pi/agents/` there and is refused as unknown or disabled. Start it from the
  repository that holds the roles and name the other path in the brief.
- Where the coordinator resumes a role, it calls
  `subagent({ action: "resume", id, message })` with the id the last call for
  that role returned. Each revival is a new run with its own id and async
  directory, and an earlier run's status is a snapshot of its own round. A
  `task` argument cannot be combined with an action, so a rejected call of
  that shape says nothing about whether resuming works. The reply says
  "Revived async subagent from" the old id and names the new one; the
  `[fresh]` beside it is the run's context mode, not a new conversation. As of
  pi-subagents 0.84, the current context is `tokens.window` against
  `contextLimit` for the role's step in `status.json`, in the latest run's
  async directory; `windowPeak` is its peak. A fresh agent is a new launch
  with fresh context: where `defaultSubagentContext` is set to `fork`, a launch
  that omits `context` inherits the coordinator's conversation, so pass
  `options.context: "fresh"`.
- A run stops after 30 minutes unless the call raises `options.timeoutMs` or
  the role file sets `timeoutMs`, which `timeout_ms` in `role_settings` writes.
  Size each run from how long its checks took before, and raise the limit for
  one that needs longer. A check that may still outlast it runs detached and
  writes its output and exit status under `.castwork/local/runs/<task>/`, so
  the result outlives the run that started it; nothing wakes the coordinator
  when it ends, so the brief names who collects it: a collecting role whose run
  limit covers the wait and collection, whose return wakes the coordinator, or
  otherwise the coordinator, checking the exit marker within its turn.
- An `output` path on the call appends an instruction to write the reply to
  exactly that path and to ignore every other output path in the task. A role
  that writes its task record, a findings file or a review gets no `output`;
  use one only for a read-only reply the coordinator collects.

Without an extension or another delegation capability that can start an agent,
the coordinator may take the needed role itself: announce the change, read and
follow that preset, and record its actor, such as `worker@pi`. A coordinator
started by another agent does not count as unable to delegate; it says which
roles should act next instead. The small-task switch to worker remains available
on every host even with delegation. Taking another role never creates
independence: a session that produced a candidate never accepts it under any
actor. Routes still need a delegation capability to launch a separate process;
a configured route alone cannot start anything.

A task declaring `independent_review` stays unmet until a separate reviewer
accepts it. Without delegation, start a separate Pi session yourself, invoke
`/castwork` with the task id, and ask it to verify: that session did not
produce the candidate, so it can take the verifier role and assess the exact
recorded candidate. Alternatively, route the verifier to another host with
`role_routes`, which needs a delegation capability to start it. A route to Pi
from a Pi session is omitted, because it would start no separate process.

## Model and thinking

For the model, Pi supports only `model` in Castwork role settings:

```json
{
  "hosts": ["pi"],
  "role_settings": {
    "pi": { "verifier": { "model": "provider/id:high" } }
  }
}
```

Use a provider/model your account can access. The complete string, including
the thinking suffix, passes through unchanged into the role and a route to Pi.
There is no Castwork `thinking` setting. Retired `reasoning_effort` is refused
with a hint to put thinking in the model suffix. Omit model to use host defaults;
coordinator settings are refused because it is the invoking session.

## Tools and run limit

These two settings govern a role that pi-subagents starts inside a Pi session.
`tools` writes the role's tool allowlist and `timeout_ms` writes `timeoutMs`,
its run limit in milliseconds, in place of pi-subagents' 30-minute default:

```json
{
  "role_settings": {
    "pi": {
      "worker": {
        "model": "provider/id:high",
        "tools": "read, bash, edit, write, mcp:playwright",
        "timeout_ms": "3600000"
      }
    }
  }
}
```

Which MCP tools such a role gets depends on the MCP provider. With Pi's
built-in MCP, a child gets a server's tools only through an `mcp:<server>` or
`mcp:<server>/<tool>` entry in `tools`, so a server in `~/.pi/agent/mcp.json`,
such as a browser driver, stays out of a Castwork role's reach until the
project grants it here. With pi-mcp-adapter installed, a background child that
sets no `tools` uses the adapter's configured direct tools, and one that sets
`tools` needs the `mcp:` entries as well. A server that an extension registers,
rather than `mcp.json`, needs a background child, unless the agent loads that
extension in its foreground child through `extensions` or
`subagentOnlyExtensions`. pi-subagents' agent documentation for the installed
version is the reference for these cases.

`tools` is a strict allowlist: list the built-in tools the role still needs
beside the MCP entries. `timeout_ms` is a whole number from 1 to 2147483647,
the largest delay a Node timer takes; Pi refuses a role file or launch outside
that range. Both stay in the role file: each level's variant takes them from
the role, and `.castwork/local/castwork.json` cannot set them. The entry
command lists each role's default limit under `### Run limits on this host`,
or says that none is set and the host's default applies, and a role file with
a limit gives that default under its title, so assignments are sized to the
limit in force rather than to a default recorded as fixed. A launch's own
`options.timeoutMs` comes first, so a launch that sets one names it in its
brief. A role that
finds a configured tool missing reports it as a setup gap; a grant here is the
fix, not a note that the project has no such tool.

A route to Pi does not apply either setting. It starts a separate Pi process,
not a pi-subagents child: that session keeps the MCP tools its configuration
gives a Pi session, and no child run limit applies to it, so routes do not list
`tools` or `timeout_ms`. A wait in the delegating tool does not end the
process: the delegation capability enforces any run deadline itself, and keeps
monitoring a Pi process still running when a wait returns.

## Routes and the write boundary

A route from Claude Code or Codex to Pi lists `.pi/agents/<role>.md`, the actor
`<role>@pi` and only the optional model. A separate Pi CLI process does not apply
role frontmatter itself: pass the role through `--append-system-prompt <file>`
or an explicit read-first brief and pass the model with `--model`, including the
suffix. Repeat the role instruction, model and tool restrictions on resume.
A routed role needs no project-resource discovery, so keep `--no-approve` and
read its procedure references by path. Use the delegation capability's own
readiness, monitoring and result-review procedure.

Pi has no sandbox or permission modes. Its built-in tools, shell commands and
extensions run with the user's permissions; a tool allowlist is not filesystem
confinement. Prefer Pi routes for a verifier or thinker. A verifier changes
nothing in the candidate and writes only its assessment/evidence record and
linked findings; compare the candidate before and after. For a routed worker,
take a snapshot first, allow one writer at a time, inspect its edits and reconcile
partial failure before another writer. Use a container or VM when confinement
is required. Never claim a brief or worktree enforces that boundary.

## Support limits

Checked against Pi 1.0.4, pi-subagents 0.76.1 and Codex 0.160.1. Delegation
inside Pi, the upstream example, role-taking without an extension, and routed
Pi roles have not yet been exercised in live sessions. See
[host adapters](host-adapters.md) for the shared contracts.
