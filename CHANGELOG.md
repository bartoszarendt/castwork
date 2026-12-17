# Changelog

## 0.9.20

This patch updates how roles coordinate work, recover interrupted reviews
and verify results. The task record format is unchanged. After upgrading,
run `npx castwork update` and start a fresh session to load the new guidance.

- Before waiting for a role or reporting it as running, the coordinator
  confirms the host accepted its launch. Progress updates lead with what
  people can use, the evidence and remaining blockers. Independent work
  can continue without competing for the same resources.
- When every proposed option sacrifices a requested outcome, the coordinator
  and thinker first look for a route from the original goal, unless the user
  limited the choice. The thinker checks for proof that depends on later
  work. The thinker and worker aim to exercise one complete behaviour
  through its real entry point early.

- The coordinator assigns long checks at task completion, after reviews that
  could change their inputs. A worker flags a conflicting brief and names
  deferred checks. Explicit timing requirements and checks that alone can
  decide the next step still take precedence.
- After a failed or cancelled assignment the coordinator checks even ignored
  findings and run outputs before replacement. Unresolved findings go to the
  next reviewer to assess.
- Retrospectives trace consequential failures through the actual assignments
  and relevant user corrections, within permitted access. The coordinator
  keeps the review's proposal IDs when asking for and recording decisions.
  The thinker proposes a permanent pointer only when it helps people find
  the review or preserves a project requirement.

- A detached check is assigned with its collection decided first: before it
  starts, the coordinator decides who watches for its end and who collects
  it. A check a returned role left running wakes no one, like a long check of
  the coordinator's own or another CLI. Where its result is needed, the
  coordinator either starts a collecting role whose run limit covers the
  expected end, so that role's return wakes it, or stays in the turn and checks
  the exit marker in short, timed waits. A run that ends without a marker or
  goes past its estimate is checked and resolved or reported. Where only the
  user can unblock the next step, the coordinator says what is still running,
  when it should end and who collects it. `docs/pi-setup.md` says the same.
- `verification-evidence` has three new rules, and the worker and verifier
  refer to it:
  - Before a costly check starts, its required inputs must be available and
    usable where it will run, keeping any absence the check is meant to
    exercise. A missing input is supplied within scope, or the check is
    recorded as unrun.
  - A check left running after a round is returned with its run identifier,
    log and exit-marker paths, estimated finish and who collects it, and its
    result is reported as pending.
  - A case's status in JUnit, JSON or a similar result is read with a parser
    for that format, or left unverified. The coordinator follows the same rule
    before relaying a role's finding.
- A brief for a role in another checkout names what that checkout lacks: the
  required environment variables and where they come from, never their values,
  the setup facts and the CLI launcher. `.env` joins the ignored files that do
  not pass between checkouts. The coordinator, worker and verifier search
  `.castwork/local/setup.md` for the check, checkout and required inputs. A
  setup fact for a requirement already recorded updates that entry instead of
  adding a second one.
- The coordinator sets an explicit timeout on every shell call whose tool takes
  one, a few minutes for a read, because a command that never returns blocks
  every role's return.
- A step back covers the phase, not only the task at hand, when the stall's
  signs span the phase's tasks, when a task has already had a step back on the
  same obstacle, or when the user asks why the work as a whole stalls or how to
  move it on. A question the user asks about one task keeps that task's scope
  unless one of the other signs calls for the phase. A request the user made is
  the thinker's question, quoted whole, at the scope they gave it and never
  narrower. The user's question about a stall starts a step back on its own,
  even before any sign has recurred. The coordinator role states the same, and a phase's step-back
  brief names the phase rather than a task id. The brief adds the stall signs the
  coordinator saw and where, and never tells the thinker not to revisit an
  earlier route.
  Stepping back from a phase, the thinker reads every open record in it and
  names:
  - what each task waits on, and whether it needs that result or only follows
    an order the agents chose;
  - any step no task owns, such as a branch several tasks must join;
  - the user's calls the rest of the work will need that nobody has asked;
  - work that can start now.

  Its route then sets which tasks run next, and the coordinator follows that
  order until the work departs from it. Among the costliest obligations it
  weighs, the thinker now counts the process around the work: the form an
  approval takes, rehearsals, review rounds and repeated long checks.
- Work that reads input from outside the project, such as fetched pages or
  files, is accepted on a named set of representative inputs it must read
  correctly. Anything it cannot read with confidence it refuses. When a review
  builds a case the work reads wrongly, that case is closed by refusing it,
  unless the representative inputs, a criterion or the product's documented
  contract need it read. Refusing an input the user committed to having read
  narrows that commitment: it is recorded as a limit and brought to the user as
  their call. The verifier says
  when a finding comes from an input it built, and whether the work reads that
  input wrongly or refuses it. Once a round has fixed one such finding, the
  next finding of that kind, or one on a path the product does not take in use,
  goes to the thinker first: whether the work must handle the case, or whether
  refusing it or a named limit is enough.
- When the thinker combines its own view with a second reviewer's, it chooses
  between them instead of adding both sets of conditions. A precondition stays
  only where the route without it would risk what the user committed to, and
  the thinker names what it dropped.
- A rehearsal before a capped or one-shot live action is weighed against what a
  failure of that action would cost and what the project's procedure already
  controls. A rehearsal the user declined is recommended again only after a
  failure on the target has shown it is needed. When the user gives the go for
  a step that the agents' own preparation still holds back, the coordinator
  asks the thinker whether that preparation is still needed.
- Before the coordinator asks the user to approve a costly or one-shot action,
  it runs any cheap check a role or reviewer named that could show the action
  would not achieve its purpose. Reporting the check as not run is no
  substitute.
- A user's instruction covers what the records' plan puts under its words.
  Where the coordinator reads it more narrowly, it says in its reply what that
  leaves out.
- Before output that can hold credentials, such as a container's environment,
  reaches the session, the coordinator selects only the non-secret fields the
  step needs. Where the question is whether a credential is set, it reports only
  that it is, because a value printed in a session is exposed.
- Before closing a record, the coordinator does what the user asked in this
  session to happen first, such as a review, on records opened since as well,
  and names the review that covered the candidate.
- The coordinator reports a role's model as the host reports that run, and
  otherwise from the role file as it stood when the role started, named as
  configured. Where the report, the file and its loaded list differ, it traces
  why. An `update` since the session began, such as for
  `.castwork/local/castwork.json`, explains a stale list and calls for no rerun
  unless the user asks. A run that differs from the file or route it started
  with is a finding where it bears on the work.
- The entry command, `docs/host-adapters.md` and `docs/pi-setup.md` now say
  that Pi's `pi-subagents`, like Claude Code, reads a role file again for each
  role it starts natively, while the running coordinator keeps the routes and
  level list it loaded until a new session. `update`'s closing messages say the
  same, instead of saying that running sessions keep their model settings or
  that every later role uses the new ones.
- The coordinator's rule against a separate reply path now names a launch's
  `output` file, and covers a role whose deliverable is a review or findings
  file. On Pi, `pi-subagents` tells a role given an `output` path to ignore
  every other output path, the brief's included, so a thinker writing a
  retrospective or a findings file wrote it into the run output instead.
- A reused check is recorded by a worker or the verifier under its own actor,
  citing the original run where `verification-evidence` and the working policy
  allow, never by the coordinator itself. Before ordering a run only to fill a
  missing evidence entry, the coordinator reuses an eligible earlier result.
- The word limits change to 5632 for the coordinator, 4956 for the thinker,
  2398 for the worker, 2421 for the verifier and 4168 for the entry command,
  the measured length of these rules. The worker figure and the first
  coordinator and verifier raises come from two field cases. In the first, a
  coordinator sat idle for 2 h 24 min after a detached lane had finished. Its
  own brief had left collection to "a later verifier", and the lane had only
  been rerun because its first run lacked an environment variable that a long
  setup note recorded further down than the role read. In the second, a
  coordinator's shell call with no timeout blocked its session for 9 h 35 min
  while a finished role waited.

  The rest come from two projects that ran for a week without reaching their
  phase goal, each moving quickly once someone outside asked about the whole
  phase:
  - About nineteen step backs were each scoped to one task by their briefs.
  - A parser took 84 rounds on inputs the reviews themselves built.
  - A demo reset grew into about 26 rehearsal VM boots after the user had
    dropped the rehearsal.
  - A cheap coverage screen was named four times and disclosed as not run
    instead of being run before a live approval.
  - One task, ready for a day, never started because an instruction was read
    more narrowly than the plan.

  The last coordinator and entry command raises come from three more cases. A
  coordinator printed a held database password while inspecting a container.
  Two correction records closed without the review the user had asked for
  before every close in that session. In the third, the user changed one
  machine's models mid-session: roles ran on the new models while the
  coordinator's loaded list still named the old ones, so it offered reruns
  "at the intended model" and a later review called the change drift.

  The coordinator's final raise comes from one project's closeout. Its
  coordinator set an output path on all nine launches of one session, so two
  thinkers wrote their review and findings into run output and the coordinator
  copied them over. Across two sessions it also recorded twelve citation
  entries itself, none with an actor, some while only updating a record.

  Whether agents now follow these rules is shown only by later sessions.

## 0.9.19

- What work creates outside its candidate is named after its task, and goes
  when nothing needs it. A worktree, branch, copy, database, container, volume
  or image carries the task id in its path or name, or without a task a key for
  the run, and outside the checkout the project's name too, chosen before the
  step that creates it. Where a tool assigns the name, the role records the
  exact identity it assigned. A container or volume the role creates gets the
  labels `castwork.project` and `castwork.task`, the latter set to the task id
  or the run key, and no volume is anonymous.
  Before a role returns, it removes what it created that no later step needs,
  and names what it keeps, with its identity, purpose and when it can go. A
  thing that outlives its round gets that line in
  `.castwork/local/runs/<task or run key>/kept.md` too. Copies that a candidate reference
  recreates, such as archives, extracted trees and checkouts, and dependencies
  the lockfile installs again are scratch, not run output, kept only until
  their planned use ends. The worker, verifier and thinker say so, with the
  detail in `verification-evidence` and `docs/record-format.md`.
- The coordinator cleans up at the occasions for a review of how the work went,
  and when asked, once any review has read what it needs. It reads the handoff
  and every `kept.md` first, and lists by kind, with sizes, the project's
  ignored and scratch folders, worktrees, branches, databases, containers,
  volumes and images. It removes unasked what the project's work
  left in any session, on this machine and on another only where the user or
  the working policy names it, where a record, a return or a kept note shows
  the work created it (a name or label alone does not), its task is finished,
  the exact target is resolved, nothing running uses it, and it can be rebuilt.
  Before a recursive delete it resolves the real path, confirms it lies in the
  area it meant, and removes each link or junction inside it first. It lists
  again to confirm the removal, asks once, with sizes, about the rest,
  such as cited evidence, data that cannot be rebuilt, a dirty worktree, or
  what other projects share, and prunes nothing machine-wide. Its report says
  what was removed and what stays, why and until when. A handoff names what
  was kept for the work and when it can go. In field sessions over 16 days,
  users asked for cleanup 19 times across seven projects, usually with the
  retrospective, and leftovers from earlier sessions stayed because each
  session treated only its own as removable.
- A worktree, container, volume, database, image or large copy that could
  outlive a round cut short is written in its `kept.md` before it is created,
  with its planned identity and purpose, then its actual identity, and struck
  once its removal is confirmed, so a round the host stops still leaves the
  work's claim on it. In a shared temporary directory a unique suffix follows
  the project and task prefix. The coordinator's cleanup treats a worktree as
  rebuildable only where a branch or tag holds its commits, never because a
  record names them, leaves one a host or tool manages to that tool, deletes
  recursively only below the area it meant, never the area itself, and keeps
  a target it cannot resolve rather than choosing a broader one.
- To fit those rules, the word limits rise: coordinator to 5,043, thinker to
  4,718, worker to 2,391 and verifier to 2,372.

- The verifier reviews before the long checks, whatever order its brief lists
  them in: it reads, probes and runs the short checks first, and starts a
  declared check of more than about five minutes only once nothing it found
  blocks the candidate, or where the result could settle a finding. Where
  something blocks, it finishes the review, records the verdict naming the
  checks not run, stops a run it started, and ends the round instead of waiting
  for a run the verdict does not rest on. An accept still needs every declared
  check shown. In field sessions, most verifier rounds that ran a long check
  started it within three minutes, and several had found or even recorded
  their blocking finding minutes into rounds that lasted up to two hours more.
- A long declared check runs once, after every review or probe that could
  change what it runs, the verifier's own included: in the verifier's run
  where one will assess, otherwise last in the worker's. It never runs while a
  focused failure or planned edit remains, and earlier only where its result
  could change what gets built and nothing narrower shows it. The working
  policy can set another cadence. The thinker, worker, coordinator and
  `verification-evidence` say so; the coordinator orders no long check before
  the review, in a brief or a round of its own. This reverses the earlier rule
  that the assessment follows the gate it rests on: only its accept does. In
  one field task, ten check rounds in a row passed, and each was followed by a
  blocking review. The rule that a check reading what changed runs again is
  unchanged: in the same sessions, two full runs found real failures.
- The thinker and `task-record-contract` declare no check that another
  declared check contains, unless the working policy asks for both or its own
  mode protects a named risk. A declared four-file selection had run serially
  for 30 to 48 minutes in the same rounds as the full run that contained it.
  Existing records are not changed, and a declared check still runs with its
  own flags and selection; one a larger declared check runs unchanged as a
  stage still takes its entry from that run.
- A long check a producer passed on the same candidate, with the declared
  invocation, may stand in the verifier and the assessment skill where the
  verifier read its whole output, named as the producer's run; the verifier
  reads this beside its instruction to run the declared checks. Not having run
  it is then a limit to name, which blocks only where a criterion, a declared
  requirement, the working policy or a finding calls for an independent run.
  A producer's run on an earlier candidate still cannot be cited. Verifiers
  had blocked candidates with no defect found solely because no assessor had
  run a check, reading the rule about earlier candidates as covering this one.
- The word limits go from 4700 to 4765 for the coordinator, 4640 to 4701 for
  the thinker, 2305 to 2355 for the worker and 2250 to 2335 for the verifier,
  for these rules.

- The thinker sizes the work, its proof and its tests to the project's
  expected use: who uses it, at what scale, for how long, and what a failure
  costs. The verifier and the assessment skill judge risk, scale and what is
  consequential against the same use. Where neither `project.md` nor the plan
  says, they state the use they assumed. "Consequential" had no anchor, so a
  model that assumes production scale treated every failure as consequential.
  The `project.md` scaffold's opening lines now ask for that use under
  `## What this project is`. The section's own placeholder is unchanged, so
  `doctor` still flags it in projects that never filled it in.
- The same opening lines ask, where it affects the work, for the project's
  development stage and what already carries commitments, such as users,
  interfaces or stored data, naming any part that differs and what would end a
  stage that has none, such as the first release. The thinker needs
  compatibility, migration or kept data only where the user or the project's
  documents say so, and nothing in `project.md` asked for that answer, so it
  fell to the user task by task.
- A limit the candidate names, such as a size, a load or a case it leaves out,
  is a choice, not an oversight, in the verifier and the assessment skill: it
  is a finding only where it fails a criterion, a declared requirement or what
  the user committed to, such as safety or data integrity, or the expected use
  already reaches it. The worker already named such limits, but nothing told
  the verifier what that changes.
- When a request leaves its scope open, the thinker's shaping and
  `task-record-contract` give it the smallest version that does its core job,
  and list what that leaves out under Out of scope, so the user can ask for it.
  The worker builds the smallest result that meets the criteria, so its rule
  cannot shrink criteria the shaping made too wide. In a field task, the agents
  had written a selection signal into a task that its consumer did not need,
  and it was caught only when it blocked an assessment.
- The thinker's word limit goes from 4555 to 4640 for these two lines.

- The verifier's proportionality lens and the assessment skill add that a
  test, check or option the candidate added for a mechanism shows what the
  mechanism does, not that the work needs it: the need is judged from the
  record and the mechanism's users. A change's own scaffolding had been
  readable as the evidence that justified it.
- When a delegated round for a recorded task leaves no readable copy of its
  brief, the coordinator saves the exact brief sent in
  `.castwork/local/runs/<task>/`, with the role and round in the filename, so
  a later review can read what the role was told. A Codex subagent launch is
  one such round: Codex stores the brief only in encrypted form, so reviews of
  its sessions had to infer a brief from what the role did, while brief
  lapses, such as write limits that left out files the record's Scope
  required, are a recurring cause in reviews of other hosts. A routed CLI run
  already keeps its brief in its own run directory. The entry command's rule
  for routed briefs now leaves no copy in the repository outside that run
  output. The coordinator's word limit goes from 4660 to 4700 for this line.
- `validate`'s warning for a role preset or the entry command over its word
  limit now says to remove repetition or move conditional mechanics into a
  procedure skill first, and to raise the limit just enough, saying so in the
  changelog, for an agreed rule that still does not fit. It used to say "a
  new rule replaces one", which invited cutting rules nobody had re-examined
  to meet a number.
- The host adapter guide shows how to trace a role that ran on an unexpected
  model: the route and level in effect, the settings from `castwork.json` and
  the local override as written into the generated role file, the command that
  launched a routed role, and the model the host reports for the run. It says
  that `validate`, `doctor` and `update --check` show the files on disk, while
  only the launch and the host's record of the run show what ran.
- Before routing a blocking finding on a consequential criterion, one that
  shapes the design or its cost, the coordinator names where that criterion
  came from: the user's words or decision, a project document, or the agents;
  the record that holds it is not a source. One the agents added or tightened,
  which the user never confirmed, goes to a fresh thinker even when the same
  assessment holds plain defects, which go to the worker meanwhile unless the
  thinker's answer could change them. It is asked whether the work needs that
  criterion and the cheapest observation that would show it does not. In a
  field task, an assessment blocked on two plain defects and on a selection
  signal the agents had written into the task, which its consumer did not
  need. The coordinator sent all three to the worker as "the record's
  criterion" and told the next verifier to hold the criteria as facts. When the
  signal alone blocked, its brief called the remedy bounded and launched a
  round it designed itself. The old rule, loaded both times, already applied to
  each finding resting only on such a criterion; the mixed assessment showed how
  easily that was missed when nothing asked where the criterion came from.
- The actor rule in the thinker, worker and verifier, the assessment skill and
  the record format now reads: two reviewers whose verdicts on one candidate
  must both stand never share an actor. The verifier and the assessment skill
  add that assessing again a candidate your actor already assessed, from
  whichever session, continues that assessment and replaces its verdict: once a
  change to the criteria, scope or evidence it judged bears on its findings,
  starting from those findings and naming as a limit any change it cannot see,
  never as a second try, so an unrelated edit to the record justifies none. A
  finding answered by correcting the task record alone asks for no new
  candidate: the record says what the correction changed and when, with no
  evidence entry, since nothing ran. The coordinator may also resume a verifier
  on the same candidate after only its record changed. After
  a correction to a task record left the candidate unchanged, as a snapshot
  leaves task records out, a fresh verifier agreed with the work but refused to
  record a verdict, reading the old sentence as forbidding it, although the
  checks and the thinker already let the same actor replace its own verdict.
- The verifier treats a verdict its brief names, or a finding or criterion the
  brief puts beyond question, as background: the verdict and findings are its
  own. After the coordinator rule against such briefs shipped, briefs in field
  sessions still told a verifier to hold the record's criteria as facts, not to
  reopen, and to record `accept` if its finding was resolved.
- The thinker runs the declared checks on the final candidate after a planned
  review or probe that could change what they run and does not rest on them;
  the assessment that rests on those checks still follows them. In field phases a full gate passed before an already commissioned review
  found that its tests lacked required assertions, and a task re-ran its full
  gate while a design question that would change it stayed open.
- The coordinator's word limit rises from 4600 to 4660, the thinker's from 4550
  to 4555 and the worker's from 2300 to 2305, to fit the agreed rules above; the coordinator's duplicate
  "give each parallel lens its own actor" is gone, since choosing the shape
  already says so.

- `task lint` notes `assessment.none_on_current` when a record has
  assessments and none is of the current candidate, naming the latest one's
  actor, verdict and candidate, and `report <id>` says the same under the
  current candidate. Neither changes an outcome. The coordinator reads lint
  before it asks the user to accept a candidate as well as before it says
  where one stands, and cites a verdict by its actor from that candidate's own
  assessments. In a field phase, an acceptance request said a closeout's
  independent review had accepted after one revision round: its only
  assessment was `needs_revision` on an earlier candidate, the accepted
  re-review belonged to another task, and the coordinator had read lint, which
  showed nothing about assessments, a minute before asking.
- The thinker splits a plan into tasks where its parts finish and are checked
  on their own, never by size alone, as the coordinator already proposed
  them; its sizing by one sitting is gone.

- The Pi entry command lists each role's default run limit under `### Run
  limits on this host`, from its `timeout_ms`, or says that no role sets one
  and the host's own default applies, and the generated coordinator closes
  with the same list. A role file with a limit, a level's variant included,
  gives that default under its title. Pi takes a launch's own limit first, so
  a launch that sets one names it in its brief, and the role takes the brief's
  limit. A routed role is left out, since it runs as a separate process. In
  field phases, coordinators sized every assignment to
  pi-subagents' default, which their setup notes recorded as a fixed bound:
  none of 48 launches in one session raised it, nor any of 53 in another, and
  no project set `timeout_ms`, which reached only the role file's frontmatter.
- A comparison that turns on which version ran shows it only where that
  version executed. `verification-evidence` says a checkout, directory,
  version header or recorded commit names what was meant, while an installed
  or linked package, a path setting, or a counterpart copied in can run other
  code, child processes included, and asks how the run's identity is known;
  the thinker checks that a baseline ran the code it names. In field phases,
  baseline worktrees imported the main checkout's code through an editable
  install, and their failures were brought to the owner twice as
  pre-existing until a run on the baseline's own source reversed the result;
  another phase's released-pair results ran a counterpart carrying phase code
  under the released version header.
- The coordinator asks an assessor for its verdict and names none, nor a
  finding it may not raise; only a step that needs its acceptance waits on it,
  and a record still closes on its declared requirements. In field phases, a confirmation brief told the verifier
  to record an `accept` with no blocking findings, and another told it to
  treat a narrowing as decided and spend no time on the failing cases.
- A line on who runs what, or how work is split, sized or briefed, is a
  `## Working policy` line the coordinator brings to the user, even where a
  measurement on this machine prompted it; the measurement stays in
  `.castwork/local/setup.md`. In a field project, a coordinator wrote "run it
  as a coordinator lane" into its setup file unasked, and later coordinators
  kept running declared checks under their own actor, which the coordinator
  role forbids whatever a setup fact says.

- A step back ends in changed records and a first construction assignment,
  not a document. The thinker names the assignment that builds what its route
  still lacks and, where its brief lets it write, applies what lies within
  authority in the records the route changes: their plans, `depends_on` and
  the agents' criteria, with the route and the user's calls under
  `## Blockers and decisions`. The coordinator applies what the thinker could
  not and launches that assignment next, not another round of what the route
  replaces; a pause records a route not yet applied, with its calls, as written
  or by path. In field phases, a step back that recommended removing the
  agents' own recovery mechanisms, with one owner call, was reduced at a pause
  to "split into six tasks", and the split carried every mechanism; another
  step back titled "finish the product" was applied as additions only and was
  followed by more price measurement.
- Evidence that could change the design runs early; proof that only qualifies
  the finished result for release runs once, on the final candidate, in the
  verifier's run where one will assess, and holds back no building. Using the
  assembled result on a disposable instance behind a development-only switch
  is a probe, not the activation a gate forbids, and a phase's use step runs
  first on its thinnest path and again at its end. A worker may leave a costly
  declared set the plan assigns to the verifier. A stall sign now names the
  phase's use of its result, not only an acceptance check, never running.
- A step back's brief lists the user's commitments in their own words, apart
  from the options the agents drafted that the user chose, which bind what they
  deliver, not how. The thinker keeps the mark between the user's words and
  the agents' proposals on text it carries into another record. In field
  phases, one-word approvals of drafted options were briefed as "the user's
  commitments that bound any route", and contracts labelled as the agents'
  proposals lost the label when copied into a task's scope.
- Compatibility, migration, keeping old data or behaviour, and parity where the
  release does not ship are needed only where the user or the project's
  documents say so, otherwise a call for the user with its cost; a criterion's
  reach, such as every supported path, comes from what ships and its runbooks.
  A design question from a running role goes to the thinker asked whether the
  outcome needs it before how to build it, and the coordinator designs none.
  In field phases, half of one task was parity for a script the release never
  shipped, and an owner dropped a legacy-history scope in one answer.
- Pi roles take `tools` and `timeout_ms` role settings, written as `tools` and
  `timeoutMs`, so a project can grant a role pi-subagents starts an MCP server,
  such as a browser driver, and a run limit beyond pi-subagents' 30 minutes.
  Like `permission_mode`, both stay in the role file: a level's variant takes
  them from the role, and `.castwork/local/castwork.json` refuses them. Routes
  do not list them, since a route to Pi starts a separate Pi session, which
  keeps its configured MCP tools and has no child run limit: the delegation
  capability enforces any deadline itself and keeps monitoring a Pi process
  still running when a wait returns. A
  `timeout_ms` outside 1 to 2147483647 milliseconds, the largest delay a Node
  timer takes, is refused, as Pi would refuse the role file or the launch. Pi
  setup now says how MCP exposure differs between Pi's built-in MCP and
  pi-mcp-adapter. A worker or verifier that lacks a tool the setup could supply
  reports a setup gap, not a fact about the project. In field phases, no Castwork role on Pi could reach
  the configured browser server, which a decision recorded as "no browser
  control exists here", and runs were sized to 25 minutes.
- How alternatives are recorded and which requirement keys exist now live in
  `task-record-contract`, which the thinker loads, rather than in the thinker
  file. The coordinator's word limit is 4,600, the thinker's 4,550, the
  worker's 2,300 and the entry command's 4,100, so these rules fit without
  dropping others.
- A declared check that a larger command ran unchanged as a stage, such as a
  full gate that runs `check` first, takes its evidence entry from that run
  where the output shows the stage finished: the larger command, with an
  `exit_code` only where the whole command passed. The worker, the verifier,
  `verification-evidence`, `assessment` and the record format say so. The
  citation example now includes a test tool only another check runs, as when
  only browser instruments changed and the unit and server suites never load
  them. Before ordering a run only for a missing evidence entry, the
  coordinator has it cited where `verification-evidence` allows. A correction
  is limited by file or kind, never to the lines or folder a finding cites. In
  field phases, a worker reran a four-minute check only so an entry bore its
  name, though the passing full gate had just run it, and a coordinator judged
  citing unchanged checks dishonest and reran a whole matrix after changes to
  browser instruments alone, about an hour more. A correction searched for
  one stale assertion only within one instrument folder, so another consumer
  surfaced only after another long aggregate run.
- A worker records the candidate and the checks and decisive observations
  already complete before optional proof, such as more measurements or
  captures, leaves time to record and clean up, and starts no step its run
  cannot finish unless the brief arranges for a later round to collect it,
  such as a detached long check with its log and exit marker. It captures a
  check's whole output in `.castwork/local/runs/<task>/`, not only a tail, and
  keeps a failing run's before it summarizes or reruns it; a passing run's
  need not be kept. In field phases, workers hit a host's 30-minute run limit
  21 times in three projects; two were killed with finished work unrecorded,
  one while extending measurements, one after launching its gate with no time
  left, and two projects lost a failure's output to a filtered tail.
- A stop the thinker sets names what would show the approach wrong, such as a
  case it misses, a contract it breaks or a cost beyond its resources, not
  another instance it already covers. The user's own stops and caps bind as
  before. In a field phase, a step back's stop on finding "another" defect of
  one kind fired on an instance its proposed design already covered, and cost
  a second step back to authorize the same design.
- The coordinator passes no separate reply path to a role writing repository
  files, since a host may tell the role to write its result only there. In
  two field projects every launch set Pi's `output`, and reviews
  and findings landed in the host's artifact folders instead of the checkout;
  one brief cited a findings file that never reached it.
- The coordinator runs no role's checks even where a setup fact or a plan
  says to, and corrects that line. What it already ran stays under its own
  actor, and nothing is run again only so that another actor ran it. Where the
  host limits a run's length, a check that cannot fit beside the other work
  gets a run of its own, with its limit raised where launches allow (on Pi,
  `options.timeoutMs`, as the Pi setup guide says), or a detached start that a
  later round collects. The thinker's plans give
  checks to the worker or the verifier however long they run. In a field
  phase, a host's 30-minute role limit led a machine fact and two plans to say
  the coordinator runs the long checks, and no launch raised the limit. The
  user corrected the coordinator for running them; the next day it ran the
  whole closing gate campaign itself, and wrote the citations a verifier
  rejected. In between, it had four groups of checks run again only to put
  them under the worker's name.
- An instrument's total, such as findings reaching zero, becomes a target only
  once its extraction, selection, exclusion and matching limits are read and a
  real example of each failure kind has gone through the producer that owns
  it, and the plan says what reaching the total would and would not show. In a
  field phase,
  several repair rounds aimed at zero findings before a step back showed that
  the audit left out some evidence, capped what it selected and matched
  literal text, so wording edits could not get there.
- `verification-evidence` checks a figure or class built from another
  producer's output against that producer before an entry or finding rests on
  it: the join matches the cardinality it intends and keeps each source's
  identity, totals reconcile over the stated population, real examples try to
  falsify each materially different class, and ambiguous or unmatched cases are
  named; a configured limit is not the usage it allowed. In a field
  phase, a classifier joined entries by path alone, one tier's entry replaced
  another's, and a false cause was recorded for 35 findings.
- The thinker's word budget is kept by dropping an explanatory sentence after
  its rule that a risk keeps its conditions, an opening sentence its
  Boundaries repeat, and its own account of a failure under an arranged
  condition, which `verification-evidence` gives. The `--offline` note in every role no longer describes
  npm's lookup, and the coordinator drops sentences that other rules or its
  `blocked-state` procedure already state. This repository's Codex roles are
  regenerated.

## 0.9.18

- A review of how work went may read the parts of session transcripts that
  show why guidance covering a failure did not hold, where the host keeps
  them, without the request naming them. A brief that calls them unavailable
  is a claim to check. In a field phase, a coordinator told the reviewing
  thinker that the session history was unavailable while the session and
  every delegate's transcript were on disk. The review then could not say
  whether the workers had read the guidance it found missed.
- A step back can question the premise of what it was asked. The thinker
  reads the plan, intended outcome and acceptance conditions of the work the
  question belongs to, such as a phase and its gate, and the records that
  depend on it, where they exist, whatever its brief asks or lists; it answers
  a narrower question last, widens to that work within authority where the
  evidence shows the problem exceeds the question, and asks what ties the
  result to its costliest proof, such as where it runs, on what, or with
  which tool, and whether the result can be shown without it. Its one answer
  is the conclusion it recommends after weighing the alternatives, those
  needing the user included. A step back's or a second reviewer's brief gives
  the outcome and the user's commitments; options it names are context, not
  the conclusions allowed, unless the user bounded the question. A stop,
  deferral or reordering the thinker recommends says what it permits and
  prevents next, through to finishing the work it belongs to, with a credible
  continuation or a plain statement that it halts the work. Before a capped
  or one-shot live action, the thinker plans to exercise the smallest
  assembled part of its runbook or packet that could show a consequential
  failure, on disposable resources where cheapest and authorized, reusing
  evidence that already covers a step and saying what stays unexercised; a
  verifier names consequential steps read but never run as unexercised, and
  blocks only where that leaves a criterion unshown. Before sending work that
  relies on a recorded decision, the coordinator updates what it contradicts,
  or gives that work the decision as controlling and names who updates the
  rest. In a field phase, a step back asked only for a proof campaign's
  minimum row set, with continue-or-stop options, answered inside that frame;
  the route that let the phase close, showing the result where the costly
  proof was not needed, came from outside Castwork, and the recommended stop
  would have left no phase able to start. Two live attempts were spent on
  defects one local run would have shown, and a reviewed packet held a step
  that could never have run.
- `snapshot` lists the working changes in `.castwork/tasks/`, `findings/`
  and `reviews/` that it leaves out, holding those as the base commit has
  them, and `--json` gives them as `left_out`. The record format now says that
  a change to what a snapshot keeps from the base, such as committing records,
  can give another `tree:` sha for the same result files, and that `task
  lint`'s drift, not a new snapshot's sha, says whether the work still matches
  a candidate. In the field, a candidate rebuilt on another host from a patch
  carrying records did not match, and a review stopped on a record that the
  snapshot had never held.
- A coordinator's brief no longer works against the task it assigns. A
  limit on what a role may run or start, such as a server or an install, is
  checked against the record's Scope and criteria and the plan's probes and
  checks, like a write limit, and none is added that blocks a required step.
  How often a check runs is capped only where the user supplied or approved
  the cap; after a correction the proof it affects is renewed within existing
  authorization, and where a cap stops required verification, that is
  reported unmet. Implementation advice the plan does not give is a
  suggestion to check, never a limit; a partial assignment is named as
  partial, with what remains and who has it, and the next round continues
  from the boundary the last returned, rechecking facts that changed or are
  uncertain rather than repeating completed discovery. A worker whose run will end first keeps the authorized changes
  that hold and returns them as partial, with its focused checks and the
  next edit, instead of discarding them or reverting an authorized amendment
  because the rest is unfinished. In a field milestone, one brief forbade
  starting servers where the task's plan required a probe in a running dev
  build, others capped the gate at one or two runs so a correction went
  ungated, stated "no consumer change" as fact, and asked
  for a "complete slice", which led a worker to delete its own draft.
- The role presets' word budgets are raised: 4500 for the coordinator and
  the thinker, 2250 for the worker and the verifier.
- A recommendation brought to the user carries a labelled confidence. The
  thinker gives each recommended option a `Confidence: high`, `medium` or
  `low` line, a level per part where parts differ, with why (a clear winner,
  close options, or something unestablished) and what would change it. The
  coordinator brings that level per part and never firmer, with its why and
  what would change it, writes `Confidence: not stated` where the thinker gave
  none, and asks the thinker for it when it asks for calls; `blocked-state` labels its recommendations the same way.
  In field sessions the earlier wording reached the user with about one call
  in five: thinkers often left it out, coordinators dropped it, and one relay
  turned "high on the engineering, medium on the trade-off" into "high".
- A host can be installed with its roles alone. The optional
  `host_profiles` map in `castwork.json` gives a listed host the `roles`
  profile: it gets the thinker, worker, and verifier and their level
  variants, and no coordinator, entry command, skill index, invocation policy,
  or procedure files. Their procedure links point at the copies the first full
  host generates, so a recorded task routed to them still reaches them, and
  with no full host they have none. Its sessions start the roles as ordinary
  subagents, while another host keeps the full method, such as Pi or OpenCode
  in full beside Codex and Claude Code with roles only. A host the map leaves
  out is `full`, so an existing `castwork.json` generates what it did.
  `setup --roles <host>` adds a host with the profile; switching a listed host
  is an edit to `host_profiles` and a `setup`, which removes or adds only
  the files that change and seeds the records a newly full host needs. When every host is `roles`, setup creates no record
  directories or `project.md`, and the thinker, worker, and verifier now read
  `project.md` and the machine's setup facts where they exist. A route to a
  `roles` host works as before. `.castwork/local/castwork.json` cannot set a
  profile.
- The thinker, worker, and verifier take ordinary work as a host's subagents.
  When a brief neither assigns a task record nor asks for records, a role
  looks for none and makes none: the brief is the work, guidance in the role
  or a procedure that needs a record does not apply, and what it would have
  recorded, a blocker included, comes back in the reply or a file the brief
  names. A brief asking for records to be made, such as a plan to turn into
  tasks, works with records as before. The role still reads
  `.castwork/project.md` and the machine's setup facts, and keeps its
  boundaries. The thinker writes its plan, findings or report and changes
  nothing else; on a task record, a deliverable synthesis stays the worker's.
  The worker reports what it changed and how each asked-for outcome was shown.
  The verifier assesses what the brief names, such as files, a diff or a
  document, says which version it read and whether it was uncommitted, and
  changes nothing. The worker's and verifier's descriptions now
  name ordinary work, so a host can choose them for it. A brief that assigns a
  task record works as before. To keep each preset within its word limit,
  wording elsewhere in the three presets is tighter, and a few sentences that
  repeated another rule are gone.
- A skill is loaded, never started. The coordinator starts a role by name,
  never a copy of a skill's document that a host lists as an agent, and the
  entry command says such a copy is neither a role nor a delegation
  capability, whatever it is named. Reading the coordinator cannot do well
  itself goes to the host's read-only helpers, and where the host has none, to
  a thinker. A brief names a skill when the assignment is what that skill
  describes, such as an investigation. In field work a host listed copies of
  skills beside the roles, and coordinators started them: a scoping
  investigation ran for eighty minutes on the coordinator's own model before a
  thinker planned from it.
- Work in another CLI that no route covers, such as research, a diagnosis or a
  second reviewer, is run by the role responsible for its result, the thinker
  where that is a judgement or a synthesis. Its brief assigns the run, with
  its limits, and names the capability; the role follows that capability's
  procedure until the run ends, reviews the result and returns it, and its
  return wakes the coordinator. This is the one exception to a started role
  starting no agents, and the coordinator, the three role presets and
  `docs/host-adapters.md` now state it the same way. For a second reviewer the
  thinker forms its own view before reading the report and keeps the report
  unchanged in a file it cites. Routed roles start as before. The coordinator
  no longer runs a second reviewer through the host's delegation or in its own
  shell.
- Fan-out, then synthesize now says when and how: when a question splits into
  parts answerable apart, start a reader for each in one turn, the host's
  helper or a thinker, each with one question; the thinker then combines the
  findings. Coordinators had sent every investigation to one agent, one part
  after another.
- To stay within their word limits, the coordinator and thinker presets say a
  few things more briefly; no other rule changed.

- Reusing a check's earlier run now has one rule on both ends.
  - When it runs: a costly run that may be cited for a later candidate
    records what it read outside Git that could change, such as the launcher
    and tool versions it resolved, the installed dependencies its result
    rests on, and the database, service or image it ran against, with whether
    the run created and removed it. Versions and identities are recorded as
    they are; an environment setting by its name and whether it was set, or
    the file or setup it came from, never its value or a secret; no dump of
    the whole environment.
  - When it is cited: only an input someone can name, which could have
    changed in a way that could affect the result, blocks the citation. State
    the run created and removed for itself carries nothing between
    candidates, a newer write time alone changes nothing, and lacking a full
    record of the machine is not by itself an unknown. An input the result
    depends on that nothing recorded, and that may have changed, is a gap to
    name, never an unchanged input.
  - A citation gives the cited entry's command as recorded, adding no value
    the record must not hold.
  - `verification-evidence` holds the rule; the worker, the verifier, the
    `assessment` skill and `docs/record-format.md` say it briefly. In field
    work it failed both ways. Long runs whose outside inputs nobody recorded
    could be cited only as a named gap the user had to accept. Elsewhere,
    verifiers kept asking for proof that a machine had not changed after a
    change only to a document no check reads.
- A coordinator's correction brief limits what the worker may write by file
  or kind, never to the lines a finding cites, so the worker can fix each
  finding's kind as its preset says. Briefs that said "touch nothing else"
  had cost a task four review rounds, each finding one more sentence of the
  same wrong kind.
- A round that returns with neither its work nor a stated blocker is now a
  sign of a stall: find why it stopped before sending the same assignment
  again.
- The thinker accepts a tool given its own task, such as a grader, only once
  its output on one real, representative input serves what the tool is for,
  and puts any grant that input needs among the calls its plan foresees. A grader had passed over a
  hundred fixture tests and then refused every real answer, because the small
  grant that would have produced one real answer was never asked for.
- The coordinator starts each round fresh, without inherited conversation.
  Where the host's tool for starting a role would otherwise pass the
  conversation on, as Codex's does, the entry command names the option:
  `fork_turns: "none"`. `docs/host-adapters.md` said a Codex subagent always
  starts with a fork of its parent's conversation; that is only the default.
  On Codex 0.167.0 a child started with `"none"` did not have its parent's
  turns and one started with `"all"` did, in a run that used no role files.
  The option excludes the parent's turns only: the host's own instructions and
  configuration still reach the child.
  Whether a role started by name behaves the same, and whether a role file's
  `model` applies to a full-history fork, are not yet checked in a live
  session. The presets still treat an inherited conversation as background.
- `assessment`: a disagreement with a finding cites something the assessor
  could have read, such as a file and symbol, a criterion, or a recorded
  decision. Where the reason is written nowhere, the gap is in the record, and
  it goes to the thinker or to you to settle and write down. A dispute settled
  earlier does not hold against new evidence.
- A recommendation on one of your calls now says how confident the thinker is
  in it and why: whether one option clearly wins, the options are close, or it
  rests on something not yet established, and what would change it. The
  coordinator words it as it likes, on one scale per request, never firmer
  than the thinker put it. A clear recommendation that still commits you to
  something costly or hard to undo says so, since confidence is not stakes.
  Confidence changes how a call is brought, not whether it is asked. The
  `blocked-state` skill asks the same when used alone. Recommendations had
  read alike, so a choice a word settles looked like one that needed thought.
- Engineering decisions the thinker made without you, and is not sure of, are
  marked in the record and in its answer, with what would reopen each.
- A snapshot's record copy is now described the same way everywhere a role
  meets it. A snapshot holds `.castwork/tasks/`, `findings/` and `reviews/` as
  the base commit has them, so its copy of a task record can differ from the
  live one. The live record is the contract, and a difference there is not
  drift. The verifier, the assessment skill and the coordinator's verifier
  brief now say so, and `verification-evidence` no longer says task records
  are left out of a snapshot. In a field phase, a coordinator's brief told a
  verifier to block unless the task record was byte-identical to the snapshot,
  which it never is once evidence is added. The verifier blocked. The next
  verifier overturned that finding, but on the reasoning that records are
  excluded from snapshots, which is also wrong.
- When `task lint` finds the working tree differs from the current snapshot,
  it now says to assess the snapshot with git rather than the files in front
  of you, and to take a new snapshot only for a change to this work. Before,
  it always said to take a new one and record a new candidate. A verifier
  never records candidates, and other tasks' edits in a shared tree had
  prompted new candidates for unchanged work.
- A brief that limits what a role may write is checked against the record's
  Scope and acceptance criteria, files the role must create included, and the
  input paths it names must exist. A file the task requires that the limit
  leaves out is named in the brief, with who writes it. In the same phase, two-file limits left out a task's required
  scripts and an index entry. Each worker reported it, and each cost a review
  round.
- `decision-capture`: a decision that contradicts a document or record still
  in use, such as a plan, a report's conclusion or the next phase's
  instructions, updates it in the same change, or names it under
  Consequences with who updates it. Earlier measurements and assessments stay
  as history. Decisions there had reached one place while current plans still
  instructed the opposite, and three assessments of one task found the
  mismatches one at a time.

## 0.9.17

- `report` shows where the lines went. A `Changes` line under Movement counts
  the lines changed inside `.castwork/` and everywhere else by the commits of
  that same recorded week, then the lines uncommitted now and the untracked
  files, from local Git. The commits are those on the checked-out branch's
  first-parent line dated in the week, found past any older-dated commit
  between them, and a merge counts what it brought onto the branch; paths Git
  would quote, such as non-ASCII names, are read as written. It needs Git 2.37
  or later, and only the project view reads it. Everywhere else is product,
  tests, documents and tooling alike, so it is a sign, not progress: in three
  projects whose work stalled, records outweighed everything else by up to a
  hundred to one for days before anyone counted, though the coordinator's rule
  against bookkeeping becoming the work was loaded in every session. The
  coordinator and the entry command now point at it. JSON has it as `changes`.
- `## Blockers and decisions` holds what blocks the work now and the decisions
  still in force. An entry is rewritten or removed once its blocker clears or
  its decision is superseded; where nothing committed keeps reasoning that
  surviving evidence, assessments or decisions rest on, it moves to a findings
  file the record cites first, and nothing is committed just for this.
  Observations are evidence and assessments, and what they mean next is Current
  state. A
  worker reports a costly step's result to the coordinator, or in Current state
  when it works alone, never as a new entry per run, and a pause says where the
  work stands in Current state. Before, the section was written "as it
  happens" and never pruned: it was 829 KB of one 1.27 MB record, and archiving
  moves no body prose.
- A verifier may cite a declared check's run on an earlier candidate that an
  assessing actor recorded, its own or another session's, under the same
  conditions as before, never the producer's: independence is its judgement of
  the evidence, not a repeat of every command. It runs again what would settle
  an uncertainty that matters. Before, a fresh verifier re-ran every declared
  check after a change to documents alone.
- A finding recorded as not blocking beside an `accept` asks for no new
  candidate (`assessment`, "Being assessed"): a new candidate and fresh
  evidence follow `needs_revision`, `reject`, or a follow-up someone chose.
- `task add` refuses list brackets in `producers` and `actor`, and lint notes an
  existing one as `identity.bracketed`. `producers=[worker@pi]` stored the name
  `[worker@pi]`, which no assessment by `worker@pi` matches, so the
  independence check compared the wrong names; 274 candidates in three
  projects carried such names, none accepted by its own producer.
- A step back names the few obligations that cost the most, each with where it
  comes from: the user's own words, an option the agents drafted that the user
  chose, or the agents' choice alone; a change to what the user approved, an
  outcome, a guarantee or a limit, is their call whichever words carried it.
  Where the outcome itself is uncertain or needs reconsidering, it closes with
  one open question for the user in product terms, about what the work lets
  someone do now and what they want next, which the coordinator brings with the
  calls; where the outcome is settled and the simpler route lies within
  authority, the work carries on and nothing waits on the user. A failure
  recorded on an earlier candidate is measured again on the current one before
  another round is built on it only where it is uncertain the failure still
  applies, such as after changes it could reach, or a freshness requirement
  says so; otherwise its diagnosis is reused.
- Calls stay numbered so a word answers them, and an option says who a risk
  could reach in use now; the recommended option is the one judged best, not
  the strictest by default; where the user's decisions keep arriving on one
  gate, one option accepts where the work stands and stops. Choosing an option
  the agents drafted binds what it delivers, not the agents' method, and
  `decision-capture` records the option's text as the agents' wording beside
  the user's answer.
- The coordinator hands reading it cannot do well itself, such as several
  large records, long documents or unfamiliar code, to whatever read-only
  exploration the host or its skills offer, several at once where the parts are
  independent. Their raw answers go in no record; a fact or decision taken from
  them is recorded with the source it rests on, and they are not roles.
- The coordinator and thinker presets say each rule once, in lines a reader can
  follow, and `validate` counts each preset's and the entry command's words
  against a limit, with lines kept within 160 characters, where it counted
  lines: the limit on lines had let one coordinator line reach 1,521
  characters. A new rule replaces one rather than raising a limit.
- A role starts each round fresh unless a resume is shown to be safe. The
  coordinator starts a fresh agent, given the task id where there is one, and
  resumes one only when the round continues that agent's own last round on the
  same task and it read, before resuming, that the agent's current context, as
  the host reports it for its latest round, is under about half of its model's
  window. A figure not read, an earlier round's, or one the host does not
  report, means a fresh agent. Before, the preset opened with "resume the
  same agent" and left the context check to be remembered; in one Pi session
  the coordinator resumed 115 times against 35 fresh starts, 47 of them past
  half, without once reading the figure. The Pi setup guide says a resume
  takes the id the last call returned, since each revival is a new run and an
  earlier run's status is a snapshot; where pi-subagents keeps the figure; that
  its `[fresh]` label on a revived run is the context mode, not a new
  conversation; and that a fresh launch passes `options.context: "fresh"`
  where `defaultSubagentContext` is `fork`.
- A declared check may be cited for a new candidate when the difference touches
  nothing it reads. Its entry for the new candidate keeps the earlier run's
  result and command, has no `exit_code`, and has an `output` beginning
  `cited from <earlier ref>:` that names the changed paths and why the check
  reads none of them; a check that reads any of them, or whose inputs cannot be
  told, runs again (`verification-evidence`, the worker). Inputs outside Git
  count too, such as installed dependencies, environment settings or a
  database's state: only the same invocation is cited, where none of those has
  changed, never a check whose purpose or the working policy needs a fresh
  observation, and the citation names the entry that ran, never another
  citation. The verifier and `assessment` confirm the difference with
  `git diff` and treat a citation they cannot confirm as unshown, including
  where Git or a candidate's objects are unavailable; a verifier may cite a run
  an assessing actor recorded, its own or another session's, never the
  producer's. Lint does not tell a cited entry from a run.
  Before, the rule that a new candidate reruns "the declared checks and the
  earlier observations the change could affect" was meant to cover only
  observations, but it read either way: projects recorded unrun checks as
  `pass` after changes to a plan document alone, against the rule that an
  unrun check has no entry, or paid about an hour of reruns for each.
- `npx --no` is no longer said to keep npx to the installed copy. It stops
  installation, but in a checkout with no installed copy, such as a worktree,
  npx still asks the registry. Every role and the entry command now run the
  CLI with the launcher a brief or `.castwork/local/setup.md` names, if any,
  and otherwise add `--offline` where the network is not allowed. `--offline`
  stops npm's network lookup but may still run a global or cached copy, not
  the project's, so where the copy matters, as in a checkout with no install,
  a named launcher such as `node_modules/castwork/bin/castwork.js` in a
  checkout that has it identifies the copy.
- Snapshot exclusions are described as they work. A snapshot holds
  `.castwork/tasks/`, `findings/` and `reviews/` as the base commit has them:
  a file committed there is in it, and one added or changed since is not, even
  when staged; anything a deliverable needs belongs where the snapshot covers
  it. Before, the documents said those folders were left out, and one listed
  only `tasks/` and `local/`.
- A brief for a role in another checkout names the checkout whose task record
  is the one written, where the candidate is, and the setup facts and CLI
  launcher that checkout lacks, and a copy of the record elsewhere points to
  that one: uncommitted changes, to records, decisions and findings included,
  and ignored files do not pass between checkouts. Before, a brief left that
  unsaid, and two copies of one task advanced apart.
- An assignment is sized to the host's run limit with its setup, reading,
  checks and recording together, not from the checks' time alone. Before, a
  round ran checks that took 28 of its 30 minutes and was cut before it could
  record them.
- Evidence says what decided its result. Where a result claims a particular
  guard or behaviour, the worker and `verification-evidence` keep the inputs
  it does not test valid and name the cases or assertions that decided it,
  since a pass or refusal another check or the test's own condition produced
  does not show it; a declared check's invocation includes its environment,
  for the verifier too; and the thinker plans an observation of a behaviour to
  reject what a run that never performs it would give, such as a refusal,
  empty data, or calls made one after another. Before, verifiers repeatedly
  found tests passing on a different condition than the one claimed.
- The worker runs the checks of whatever uses a shared helper, fixture or data
  shape it changed, not only the tests of the files it edited. Before, only the
  thinker and the verifier said so.
- Current state is also rewritten when a decision or stop of the user's
  changes what is authorized or what comes next, and `decision-capture` says
  so. Before, the coordinator rewrote it from the roles' reports, and records
  went on asking for what the user had already approved.

## 0.9.16

- A plan that is failing is questioned by a thinker that does not hold it. The
  coordinator starts a fresh thinker, at any context, to re-plan after a round
  that failed or did not move the task, to diagnose a stall, or to step back,
  and resumes one only for a small follow-up to its own plan, such as answering
  its question or writing that plan into records. The brief gives the task id,
  the user's words that bear on the question, the question itself, and, as
  facts, which criteria the blocking findings since the plan cite and in which
  assessments, not the coordinator's account of the problem; it asks the
  thinker to judge from `report <id>` whether the rounds since the plan moved
  the task. A step back is also due when a stall's signs recur across the
  rounds of one task, not only across a phase's tasks, and a thinker asked to
  step back from a plan it wrote in the same session says so and recommends a
  fresh one. Before, the coordinator resumed the thinker that planned the work
  for its re-plans, and the one that planned the phase for its step back, so
  the agent asked to question a plan was the one holding it; and a stall inside
  one long task returned only for its next re-plan.
- A harm has a cause and a risk its conditions. A criterion that guards
  against a harm, such as lost or corrupted data, a leak, or a wrong result
  someone relies on, names what could bring it about in use, by accident or on
  purpose, and what that would take (the thinker, `task-record-contract`). A
  cause that ordinary use, concurrent use included, would not produce by
  accident, and that someone could produce on purpose only with access that
  already lets them do the harm directly, lies outside the criterion unless the
  user, a decision or the project's documents put it in; a boundary nothing
  written settles is among the user's calls the plan foresees. A failure shown
  only under a condition the run itself arranged, such as an input built for
  the test, a state set up by hand, or a timing the test imposed, is recorded
  with that condition and how, if at all, it arises in use
  (`verification-evidence`, the thinker): whether it matters turns on what the
  criterion covers, not on the condition being arranged. The verifier and
  `assessment` block on it only where the criterion, or what the user
  committed to, covers that cause, and say when the verdict turns on a
  boundary nothing written settles. A risk brought to the user, in the
  coordinator, the thinker and `blocked-state`, keeps what must hold for it to
  happen in use and whether it was seen in use or only made to happen in a
  test, and `decision-capture` records the user's answer with those
  conditions. Before, a failure produced by arranging its condition read as a
  demonstrated defect, the user could be asked to accept a "demonstrated" loss
  stated without its conditions, and a refusal of it bound later work to
  defending against causes ordinary use never brings about.
- A second reviewer's call of the user's reaches the user. When the reviewer
  names a call the thinker's answer leaves out, and the thinker, asked for it,
  still leaves it out, the coordinator brings it to the user with both views,
  a line each, the thinker's first; the thinker keeps such a call a call rather
  than settling it, and the rule that whether the user needs asking is the
  thinker's to answer no longer covers such a call. Before, the thinker decided
  where the two differed, so the reviewer brought in to counter a held view
  could be overruled without the user hearing of it.
- A criterion says where it comes from. `task-record-contract` asks whether a
  consequential criterion is the user's words, a decision, or the agents'
  proposal. One an agent adds or tightens once the work is under way, such as
  a clarification after a finding, stays the agents' proposal, marked so where
  it stands, until the user confirms it, and a later re-plan or step back may
  narrow or drop it, saying why, where nothing the user committed to needs it.
  The verifier says when a blocking finding rests only on such a criterion,
  and the coordinator sends that finding to a fresh thinker before the worker,
  to decide whether the work needs the criterion; the user's words, decisions
  and declared requirements bind as before. Before, a clarification written
  into the record read to later roles as part of the contract, and each one
  that failed became another round of correction, so criteria could only
  tighten without the user.
- A bare continue is not an answer to an open call. An answer that names no
  option while one of the user's calls is open, such as "proceed" or
  "continue", selects none: the coordinator asks which in one line before it
  records a decision, and carries on meanwhile with what does not turn on it
  (`decision-capture`, the entry command). Before, such an answer could be
  recorded as the option the agents thought the user meant.
- Where a role runs in another checkout than the coordinator's, such as a
  worktree, the coordinator runs `update --check` there with its own copy
  before the role's first round, says so where it lists changes, and updates
  that checkout with its own copy once the user agrees. The copy that checkout
  installs compares its files only with what that copy generates, and reports
  an older copy's output as current; a matching `source_digest` in the two
  manifests shows only that one build wrote them, while generated files Git
  does not track can lag behind theirs. Before, roles in a worktree set up
  earlier could run older presets than the session that started them,
  unnoticed, while both checkouts reported the same version.
- A record holds one current plan. A re-plan rewrites the plan in place, like
  Current state, replacing every earlier plan still in the record, with what
  changed and why under `## Blockers and decisions`, and a superseded plan's
  reasoning stays in the findings it cites; `task-record-contract` gains a Plan
  entry. Before, re-plans were added above earlier ones, and a fresh role read
  a stack of superseded plans as guidance.
- A session can end without a pause, such as at a quota limit, a crash or a
  closed terminal, and then no handoff covers its last work. Before anyone
  writes, the coordinator now checks the working tree against the candidates
  the open records name: drift `task lint` reports from a snapshot, and changes
  no record accounts for, may be an interrupted run's or the user's own. It
  reconciles them with the records before anyone writes to those files, asking
  whose they are where nothing written says, and neither discards them nor
  builds on them unexamined. Before, orienting relied on a handoff such a
  session never wrote.
- The worker adds a mechanism, such as an option, a layer or configuration,
  only where the current outcome or an established contract needs it, not for
  a need nobody has yet, and prefers what the project, the platform or an
  installed dependency already provides. It inspects existing coverage before
  adding tests, and adds or extends them only for a consequential failure
  existing checks would miss, with the fewest cases that cover materially
  different risks: an acceptance criterion does not by itself call for a new
  test. Explicit test requirements still apply, and fewer new tests never
  excuses skipping a declared check. The thinker chooses the simplest approach
  that meets the full outcome and plans a new test only for such a gap, and
  `task-record-contract` says a criterion can be seen through an existing
  check, a run or an inspection. The verifier gains a fourth lens,
  proportionate, which `assessment` shares: a finding about complexity names
  the concrete burden and a simpler alternative that keeps the contract, and a
  missing test is a finding only with the failure it would catch; whether a
  finding blocks still follows the existing rule. Before, the worker had one
  line asking for the smallest result, and nothing said when a test was
  warranted.
- A review the thinker's plan names runs. The thinker names a review that
  would help but is not required in the plan, and decides rather than leaving
  it optional; the coordinator's default is one worker and a verifier where
  the requirements or the plan name one. Dropping a review the plan names
  stays the coordinator's call, told to the user with its risk. Before, the
  thinker's preset said such a review "can happen anyway" and the coordinator
  started a verifier only where requirements wanted one, so a review the plan
  called optional never ran, and tasks closed on the worker's own evidence.
- The coordinator resumes a role for its next round only while the role's
  context is under about half of its model's window, since a resumed agent
  starts its round holding everything it held before; past that, it starts a
  fresh one with the task id. It reads the role's current context, its latest
  turn's against its model's window, wherever the host reports it, such as a
  run's status or a state file beside its output, never its peak or a count of
  tokens spent, and notes where in `.castwork/local/setup.md`. Where the host
  reports no current figure, it starts a fresh one for anything beyond a small
  follow-up and says the figure was unavailable. Before, it started a fresh one
  "when its context is spent", which it could not observe, so resumed rounds
  began close to the window's limit and the host compacted them mid-round.
  This prevents risky resumptions; it does not watch a round under way, so a
  fresh agent on a long round can still approach the limit.

## 0.9.15

- A step back names the simplest route even when it changes a gate, a
  sequence or a coverage the user approved. That route becomes the user's call,
  brought with what it saves and risks, instead of an alternative the thinker
  sets aside; a cheaper version of the same campaign says why it beats changing
  the gate. A path that converges only at a cost out of proportion to what it
  protects counts, like one that stops converging, as a reason to recommend
  the user's way out. Before, a thinker could agree the proof was out of
  proportion and still keep it, because the cheaper route needed the user.
- The step whose result could change the design runs early, such as the real
  operation under its failure conditions, rather than after the instruments
  around it are qualified. A probe that ships and enables nothing is
  investigation, so a sequence that orders building the step does not hold it
  back; it still stays within existing authorization, approved decisions and
  the working policy, on resources isolated from shared ones, and a probe
  outside those is the amendment the thinker recommends. When a gate keeps
  blocking, the thinker asks what it protects and has that property checked in
  the product under the condition the gate excludes, before investigating
  further what the gate measures. Within its authorization, the thinker may
  investigate with a probe in a scratch copy outside the repository that
  touches no shared resource.
- After a change, the new candidate reruns its declared checks and the earlier
  observations the change could affect, through the product code an
  observation ran or the part of its observer, oracle, classifier or fixture
  that produced or judged it, even when the product is unchanged: a fix to a
  shared false-pass condition affects every result it judged, a change to a
  branch only another case uses need not. An observation the change could not
  affect can still show its criterion, cited with its candidate and why it
  still stands. The verifier, and the `assessment` skill, check that reason.
  By default an expensive set of runs, such as every supported platform and
  version, runs once on the final candidate, with development on one
  representative configuration; a configuration is checked earlier where it
  differs materially, the change is sensitive to compatibility, the working
  policy sets a cadence, or an earlier result could change what gets built or
  catch a costly regression. Before, any change reran every observation.
- A brief for a second reviewer of the approach names the outcome it serves,
  points at the code and its tests as well as the records, allows a probe in a
  scratch copy, within existing authorization and on isolated resources, where
  the answer turns on how the product behaves, and rules out no conclusion. When a second reviewer names a call of the user's that the
  thinker's answer leaves out, the coordinator asks the thinker for it before
  carrying on.
- The thinker sizes a grant of actions, such as changes on a host or live runs,
  to the route the plan foresees, by kinds of action, caps and stops, and
  proposes a one-shot limit only where a repeat could do harm.
- The coordinator's reports at a stop and at the end say which usable outcome
  the work moved, or that none did.
- A file copied into `.castwork/findings/` holds the part a failure, acceptance
  or reproduction rests on, not copied sources, archives or a whole run's
  output the entry already states.
- The proof is not weakened to pass. A worker changes a test, fixture,
  threshold or script that a declared check runs only where the work needs it,
  and says why in the record. The verifier, and the `assessment` skill,
  inspect the candidate's changes to the tests, fixtures, thresholds and
  scripts that declared checks use: a case a criterion relies on that was
  removed, skipped or loosened, for no reason the work gives, leaves that
  criterion unshown. Before, only the requirements in
  the record were protected, and a check could pass because the test behind it
  had been cut.
- A piped check is recorded by its own exit status. `verification-evidence`
  says that in Bash and other POSIX shells a pipeline reports its last
  command's status, so `npm test | tail -50` gives `tail`'s exit code, not the
  check's, and that `pipefail` reports a failure from any stage without saying
  which. Record the check's own status, such as `${PIPESTATUS[0]}` in Bash,
  read before running another command, or run the check without the pipe.
- The thinker reads code as what the system does today, not what the user
  requires. A convention the result depends on that is set outside the
  repository, such as which time zone defines a reporting day, the format a
  consumer expects, or a retention or quota policy, is a fact only the user
  holds when nothing the work can read or find out settles it. The thinker
  names it among the user's calls the plan foresees, with a recommendation, so
  it is asked once when the plan is agreed rather than guessed from the data.
- After a conversation is compacted or resumed, `/castwork` orients again from
  the records, and treats an invocation or request it sees only in a summary as
  history: before creating a record or repeating a write, it checks
  `task list` and the record for its effect, so a resumed session does not
  repeat the last request and duplicate its records.
- "Pre-existing" joins environmental, flaky, known and busy as a category that
  establishes no cause.
- For maintainers: a test keeps the version alike in the package, its
  lockfile, the plugin and marketplace manifests, the status lines and the
  changelog, and `AGENTS.md` names `claude plugin validate . --strict` for
  manifest changes and releases.

## 0.9.14

- The thinker steps back from a phase that stopped converging. When the signs
  of a stall recur across a phase's tasks, or the work goes to its proof rather
  than its result, such as rounds on an instrument, a harness, a fixture or a
  permission packet while the result it checks stays the same, or the user's
  decisions keep arriving on one gate, the coordinator asks the thinker to step
  back rather than to diagnose the next blocker. It asks the question the user
  would: what is this phase for, what stands between here and a result someone
  can use, and what is the simplest credible route there. The thinker starts
  from what the phase is for, separates what the user committed to from the
  method, gates and evidence the agents chose, says what to cancel, reorder, cut
  to a slice that delivers, or prove another way, keeps every criterion not met
  recorded as not met, and brings the user's calls together, each with its
  recommendation. A step back runs at `complex` where levels exist, and the
  coordinator resumes the thinker that planned the work for its re-plans.
  Before, each stall was diagnosed at its blocker, and the work moved only once
  the user asked the phase-level question themselves.
- Any role may say the question is wrong. When what it finds shows that the
  question it was given, or the step it serves, stands between the work and its
  outcome, it says so first, with the question it would ask instead. That is a
  finding, and it widens nothing the role may do.
- The thinker sizes the proof to the work: a behaviour is proved on the
  platform and configuration it runs on in production, with the project's
  ordinary suites, preferring fixtures made fresh for each run and thrown away
  to repairing a long-lived one or proving it unchanged. A new instrument is
  built only when those cannot show what the user committed to, and its cost is
  weighed against the change it checks.
- A finding blocks, as `needs_revision` or `reject`, only where it fails an
  acceptance criterion, a declared requirement, or what the user committed to,
  such as safety or data integrity. Other findings are recorded as not
  blocking, beside an `accept` when nothing else blocks. The coordinator names
  them in the record's closing state and brings them to the thinker when it
  next plans, instead of starting another round. Whoever is assessed treats a
  finding as an example of its kind and fixes the same defect wherever the
  candidate has it within the task's scope, in the same round, naming any
  occurrence outside that scope as a proposal.
- When a phase delivers something people use, the thinker's plan ends with a
  step that uses the assembled result as they would, against what the phase is
  for. What it finds is new work, not a reason to reopen accepted tasks.
- `report` shows a `Movement` line: for the seven calendar days ending on the
  latest recorded day, the decisions, candidates and assessments recorded, how
  many assessments were blocking, how many tasks they touched, and how many of
  those are done now. JSON has it as `movement`. The window comes from recorded
  dates, never the clock. Orientation reads it when recent rounds and
  decisions may not have moved the work's finish.
- A review counts a cause an earlier review inferred as recurring only where
  the work it covers shows it. Being named again, including by work planned
  around that review, does not confirm it. Before, the thinker was asked which
  causes recur across earlier reviews, and a cause could look confirmed because
  the plans that followed its review were built around it.
- Before asking the user anything, the coordinator checks, in order: is it one
  of their calls, does a record, decision, the working policy or the plan
  already answer it, can an agent find it out or do it within the work's access
  and authorization, where it needs judgement is the thinker's recommendation in
  hand, and what carries on meanwhile. It relays the thinker's recommendation in
  its wording, never a menu of its own; a fact or permission only the user can
  give needs no thinker. Calls are numbered, with options, the recommended one
  first and any precedent of the user's beside it, so a word answers them; no
  engineering item is brought for approval. At a stop with calls for the user,
  and at the end, what was decided without them is kept apart from what needs
  them, and what lies within existing authorization carries on.
- A call is the user's where it changes something they committed to or
  approved, such as an outcome, a scope, a budget, a cap, a coverage
  requirement, a stop on failure, or a risk they accepted, and a role relying
  on such a restriction cites where they did. A term the agents wrote that the
  user never approved or supplied, such as a number of attempts or a one-shot
  dispatch in an agents' review, a sequence, or a frozen design, is
  engineering. A stopped assignment does not by itself revoke the user's
  grant: work continues within all the limits and conditions they approved or
  supplied, after reconciling usage and uncertainty, an explicit stop or
  attempt limit is honoured even when no request was charged, and an unchanged
  budget cancels no other limit. A rule the agents wrote that escalates
  after failed attempts or on a stall returns the work to the thinker, and the
  agents write no such rule that sends work to the user; a limit or stop the
  user set or supplied, such as in a brief they gave, binds as written.
- When the user approves several recommendations in one answer, decision
  capture records as theirs the parts that were their calls and every limit they
  approved, and the methods that came with them as the agents' choices, citing
  the approval. This applies to what is recorded from now on: a restriction an
  existing decision records as approved stays binding until the user changes it.
- When the user authorizes work to proceed, such as a phase to implement, the
  coordinator records what they authorized, where they said it, and its scope
  and limits. Agreeing a plan is not that authority unless they say so, and a
  plan's commit is a reference for what was agreed, not a freeze on engineering
  changes. Orientation reads the authorization, and what it covers needs no
  asking again; the calls a plan foresees are a forecast, so an unforeseen call
  of the user's still reaches them. The thinker marks which consequential
  requirements, rules and thresholds are the user's words and which are the
  agents' proposals, and gives each open question with its recommendation.
- Before asking the user to do work, supply data, or contact anyone outside the
  project, the thinker names the route an agent could take, such as research,
  the project's documents, a delegated agent with a browser, or an observation
  within the agreed caps, or why there is none. A route still needs the
  authorization the action needs. A plan names any substantial involvement it
  needs from the user, with its purpose and the alternatives.
- In a step back the thinker asks which usable outcome advanced, answering from
  the records, their acceptance criteria and a focused comparison of what the
  rounds changed, not from how many rounds ran or lines changed.
- An instruction the user scoped to the session, such as one that begins "in
  this session", is no longer proposed for `## Working policy`, nor is a line
  they declined before; a decline goes in the next handoff. Where the working
  policy says nothing on committing, or on pushing, the coordinator proposes a
  line for each once, with a request that needs the user anyway: a rule for
  commits grants none for pushing. The `project.md` scaffold asks for both, and
  for what must reach the user before it happens. `doctor` compares
  `project.md` with the current scaffold, so a `## Working policy` still as an
  earlier `setup` wrote it is no longer reported as unwritten: if yours is, write
  it.
- A second reviewer the working policy names is started so that its finish
  reaches the coordinator: through the host's delegation where that wakes it,
  otherwise in the foreground within the shell's time limit, polled with bounded
  waits within the same turn when it cannot finish in one call. Before, a
  coordinator could start it in the background and end its turn, and nothing
  woke it.
- When no roles are coordinated, a question a record or plan sends to the
  thinker is settled by the session doing the work, as the thinker file says,
  unless it is the user's call; that changes no other boundary, and the session
  still never accepts what it produced.

## 0.9.13

- What runs produce, such as logs, exit and pid files, dumps, captures, and
  one-off probe scripts, goes in `.castwork/local/runs/<task>/`, which Git
  ignores and snapshots leave out, and an evidence entry says what the run
  showed so it reads without the file. `.castwork/findings/` keeps notes and
  the files a record links because a failure, an acceptance or a reproduction
  rests on them, copied in when they are linked. Before, every supporting file
  went to findings, which grew to thousands of files and hundreds of megabytes
  in some projects, broke links where Git ignored part of it, and drowned what
  was worth reading.
- Reviews of how work went, such as retrospectives and audits, have their own
  tracked folder, `.castwork/reviews/`, named for their date and occasion, such
  as `2026-10-20-phase-51.md`. A review opens with what it covers, a "Read
  when" line, a short conclusion, and a table of its proposals with each one's
  place, approval, and status. The thinker reads the earlier reviews before
  planning a phase or writing a new review, says which causes recur, covers a
  whole phase, names whose each fix is, and lists every source it read. The
  coordinator links a review from the closing record, the closing decision and
  the handoff, names it in the commit that applies its proposals, relays them in
  the review's own wording rather than a second reviewer's, those for outside
  the project included, and records their status once the user answers. A
  review is also offered when rounds that did not converge end in a pause.
  `setup` creates the folder, `remove` never touches it, and snapshots leave it
  out.
- When a record closes, the coordinator rewrites its Current state to the
  closing state, archives it when earlier rounds make it hard to work with, and
  reads `report <id>` before reporting it closed. It applies verified setup
  facts without asking.
- The thinker plans the cheapest observation that could show an approach or
  its proof wrong, such as an instrument, a fixture's lifecycle, a time budget,
  or every consumer of a changed shape, before the work that rests on it, and
  says whether each threshold is the user's requirement or the agents' choice.
- The coordinator brings the user the thinker's recommendation citing where
  the thinker gave it, and asks the thinker first when there is none. It sizes
  each assignment to the host's limit for one run, gives a check that cannot fit
  a run of its own, never asks for a verdict before the checks it rests on
  finish, names no reply file for a role that writes to the repository, and
  never ends its turn waiting on a process it started in the background. The
  verifier records its verdict once its checks have finished.
- `task lint` marks a linked file that Git ignores, since only this machine has
  it, and notes an evidence command that names a script in a folder snapshots
  leave out, such as `.castwork/findings/`, since a script a check runs belongs
  in the candidate. `doctor` warns when Git ignores files in
  `.castwork/findings/` or `.castwork/reviews/`, and when findings grow past
  20 MB, and checks neither folder when it is a link. The `record.large` note
  now points run output to `.castwork/local/runs/` instead of to linked files.

## 0.9.12

- The thinker also reviews completed work, such as a finished phase or an
  abandoned attempt. It starts from `report`, the records, their findings and
  the decisions they cite, and reads session transcripts only when the request
  names them. It separates observations from inferred causes, states material
  evidence gaps, says what helped as well as what caused avoidable rework, and
  proposes only changes the evidence supports, each with how later work would
  show whether it helped. The report goes in `.castwork/findings/`. Reviewing
  an active blocker stays diagnosis.
- The coordinator offers such a review in one line at the end when a phase
  reached its acceptance, work was cancelled or stopped after rounds that did
  not converge, or a shape or level had its first deliberate trial in the
  project. It starts the review without asking where the working policy says
  to, and never offers one after ordinary tasks or during a pause.
- A plan for later work cites an earlier review's findings when they bear on
  it, with the changes to use and how the work will show whether they helped.
- Castwork never assumes a skill outside its own exists. Its guidance
  describes what a step needs, not which skill provides it: a role uses a
  skill its host exposes when its description fits, and works from Castwork's
  guidance alone when none does.
- At the end or a stop, the coordinator checks each open proposal for where a
  fact is kept against its source, keeping a cause that is not established
  worded as unresolved, and applies those for `.castwork/local/setup.md`, for
  `## Setup facts` in `project.md`, and for a `## Checks` line naming a new
  check itself, correcting a line rather than adding a second one, and says
  what it added. Proposals for `## Working policy`, and those that change what
  a named check runs, still wait for the user's approval, since the second
  changes what every task requiring that check accepts. Those for a place
  outside the project, such as the repository a role's guidance comes from,
  are the user's to take there. Before, every proposal waited for the user.
- A cause in how a Castwork command behaves is proposed for the Castwork
  repository, like a cause in a role's or a skill's guidance, and a workaround
  kept in the project meanwhile says whose defect it works around.
- A user's decision binds what they committed to, such as an outcome, a
  guarantee, a risk they accepted, or a scope, and a method only where they
  chose it themselves or a declared requirement or the working policy demands
  it. Approving a decision that names the agents' method does not make that
  method the user's. The thinker frames the user's calls at the commitment,
  decision-capture records the commitment apart from the method and whose
  choice the method was. A method the agents chose, which no declared
  requirement or working policy demands, may change when the replacement keeps
  or tightens the commitment within existing authorization: an engineering
  call, recorded citing theirs, in the task when it settles only that task and
  otherwise in a decision record. One that weakens the commitment still goes to the user. Before, a check or proof named
  in an approved decision could only be changed by asking the user again.
- `.castwork/local/castwork.json` can also hold `role_routes`, so one machine
  can run the thinker, worker, or verifier in another host's CLI, such as
  `"role_routes": { "thinker": "claude" }`, without changing `castwork.json`.
  A local route replaces the project's route for that role, and `null` drops
  it. The project need not route anything first, but the route's host must be
  one `castwork.json` lists in `hosts`; another is refused, since a host is
  generated files every clone carries, and `setup --host` adds it to the
  project. A local route changes only the routing
  host's entry command and coordinator, adds no file, and is handled like a
  local model: `update`, then a new host session, with nothing to commit, and
  `update --shared` leaves it out. Messages about the local file now say
  "this machine's models and routes".
- When a working-policy line names a host or model for a role, the
  coordinator offers to move it to `castwork.json` or, for one person's own
  preference, to `.castwork/local/castwork.json`.

## 0.9.11

- The user is brought only their calls, and the guidance now says which those
  are: what the work delivers, such as its scope, acceptance or product
  direction, including dropping or deferring a requirement; what cannot be
  undone or leaves the project, such as changing real data, deleting what the
  work did not create, or pushing, publishing or releasing, unless the working
  policy allows it; spending or access beyond what is agreed; what only the
  user knows or holds; and whatever the working policy reserves. Everything
  else is engineering: the approach, a compatibility correction, a fix to an
  instrument or a test, another round within the work's scope, how to read a
  condition. The thinker decides it, the coordinator carries it out and says
  what was decided, and a proposal is no longer read as needing the user for
  a fix or another run within the work's scope.
- Where the working policy names a second reviewer for such calls, such as
  another host's agent, the coordinator asks it as well as the thinker; the
  thinker combines both views and decides where they differ.
- A stop a plan sets returns the work to the thinker to re-plan, and reaches
  the user only where what follows is their call. The thinker's plan names the
  user's calls it foresees, each with one recommendation, so the user is asked
  once, when the plan is agreed; when the path stops converging and the way
  out is the user's, such as deferring a requirement, it recommends that then.
  `decision-capture` says the same of a condition written into a decision;
  used without a coordinator, such a stop returns the work to the agent doing
  it.
- A choice that changes future work is recorded where it lasts, as a decision
  record when it outlives the task; how long it lasts decides where it goes,
  not who makes it. Only the user's calls go to them.
- A routed delegate's open questions are answered as the coordinator's
  `Who answers a question` says, instead of being relayed to the user, and a
  plan that must outlive the session goes in the task record body unless the
  working policy names another place, instead of asking the user where.
- A question reaches the user in their terms: what changes for them, the risk
  and cost, and what proceeds after their answer. The technical terms stay in
  the record, and the answer adopts them.
- An instruction on how the user wants to be consulted outlives the session
  only once it is written down: the coordinator proposes it for
  `## Working policy` in `.castwork/project.md`, in the user's words, in the
  reply where it is given, and says that until the user approves the line it
  holds for that session only. The work carries on under it meanwhile and
  never waits on that answer. `project.md` still changes only with the user's
  say-so, so a user can keep such an instruction to one session.
- After a bare `/castwork`, the user saying to continue carries on with the
  proposed step and what the records and plan name after it. The
  coordinator's own bookkeeping, such as Current state, statuses and
  reconciling the records with the workspace, needs no permission.
- A running role's question about whether a stop rule applies goes to the
  thinker, like any other condition read one way.

To pick up the guidance, move the Castwork pin and lockfile to this version, or
run a local checkout as `node <checkout>/bin/castwork.js` in place of
`npx castwork`; `update` regenerates from the copy you run and never upgrades
it. Then run `update`, commit the generated files, and start a new session.
Projects whose working policy or decisions require the user's approval for
each run keep that requirement until the user narrows it.

## 0.9.10

- `.castwork/local/castwork.json`, gitignored with the rest of
  `.castwork/local/`, chooses the models this machine's roles run on without
  changing the project's configuration. It is the user's: `update` and
  `remove` never write or delete it. It holds `role_settings` and `role_levels` only,
  set over the project's key by key and checked the same way; `null` clears a
  setting the project pins. Hosts, routes, permissions, and new levels stay
  the project's and are refused.
- `update` writes this machine's models into the generated files while
  `.castwork/generated.json` keeps the project's digests, so the tracked
  manifest is the same on every machine. `.castwork/local/generated.json`
  records what this machine wrote, so `update`, `remove`, and `doctor` still
  treat those files as generated. `update`, `update --check`, and `doctor`
  list them. Applying, switching, or dropping this machine's models is never
  advice to commit. Where the host folders are gitignored, Git sees nothing;
  a listed file Git does not ignore is marked to be left out of commits.
- Whether anything is left to commit is judged against the last commit,
  not the manifest on disk: a role file whose model the project adopted from
  this machine is named to commit with the manifest, and dropping local
  models over an uncommitted project change still says to commit.
- `update --shared` writes the project's output alone, never reading
  `.castwork/local/castwork.json`, so a stale override cannot stop it. Where
  generated files are tracked and the project's output changes under a file
  carrying this machine's models, `update` and `doctor` name it: run
  `update --shared`, commit, then `update`, so the committed manifest and
  files agree and a clone does not refuse to update.
- `doctor` asks Git whether `.castwork/local/castwork.json` is ignored and
  untracked, so a `.gitignore` that no longer covers `.castwork/local/`, or a
  file committed earlier, is reported.
- To adopt: write `.castwork/local/castwork.json` and run `update`. `setup`
  already gitignores `.castwork/local/`, so nothing else changes; without the
  file, nothing changes at all.

## 0.9.9

- A choice put to the user carries the thinker's recommendation, not the
  coordinator's own. Who decides is still the user's; which option to
  recommend, and whether the user needs asking at all, are the thinker's to
  answer first. A permission with no alternative, such as a command only the
  user can run, and a fact only the user holds still go straight to the user.
- A stop that leaves a choice the thinker's plan does not already settle, such
  as between ways forward or whether to accept a shortfall, goes to the thinker
  before the user. A branch the plan settles proceeds as planned, and an
  explicit stop is honoured as before. When the thinker's
  path stays within current authority, the coordinator takes it and says so,
  without asking whether to proceed; only what lies beyond comes to the user,
  once.
- A running role's question is routed the same way: the coordinator answers
  what is written and grants within the role's scope, and sends a limitation
  to accept, a condition to read one way, or a design to choose to the thinker
  before replying. A role that cannot wait stops its round cleanly and resumes
  with the answer.
- The coordinator looks for authorization in the decisions and records before
  asking for it. A brief of its own that contradicts a recorded decision the
  user has not narrowed since is corrected with a new brief rather than taken
  to the user again; a newer restriction from the user still holds.
- The thinker says whether its path needs the user: each decision with one
  recommended answer and wording to bring as it is, or plainly that none is
  needed. `blocked-state` says the same for coordinated work.
- The role preset line limit is 150 for all four roles, up from 125.

To pick up the guidance, move the Castwork pin and lockfile to this version, or
run a local checkout as `node <checkout>/bin/castwork.js` in place of
`npx castwork`; `update` regenerates from the copy you run and never upgrades
it. Then run `update`, commit the generated files, and start a new session.

## 0.9.8

- `role_levels` in `castwork.json` can give the thinker, worker, or verifier a
  `simple` or `complex` variant beside the role itself, which is `standard`:
  the same role with other model settings, for assignments that need a cheaper
  or a stronger model. A repository without it gets no variants or level
  lists; the new guidance below reaches every entry command and role.
  - A level is a complete setting set under the host's own names: it must name
    its `model`, and nothing of the role's own model settings is carried into
    it. `permission_mode` stays with the role. A `standard` or `coordinator`
    entry, an unknown level, and a level without a model are refused with a
    hint. `validate` warns when a level leaves an effort setting to the host,
    which can pair the model with an effort chosen for another.
  - Each level is generated as `<role>_<level>` beside the role, such as
    `.claude/agents/worker_complex.md`, with the role's body and one line:
    an agent launched as it, or a fresh routed process given the file and its
    listed settings, runs at that level and records `level`; its actor names
    its role, never the variant; and reading the file in a session already
    running establishes no level. The entry command lists the levels after
    the routes, the generated coordinator closes with them, and a route lists
    each level's role file and settings for the routed role.
  - The thinker's plan names a level per role with a reason. Without a plan the
    coordinator may choose `complex` itself when the difficulty is evident,
    never `simple`. The verifier's level follows how hard the candidate is to
    verify, not the worker's level. A level is raised only with a stated reason,
    and a level the user names comes first. An agent is resumed only at its
    own level; changing level starts the chosen variant under the same actor,
    unless the host has been seen to apply every setting of the new level to
    the running agent, which is then told its level. The procedure is the entry
    command's new `## Levels` section; the coordinator's "Do not assign a
    model" is replaced by a pointer to it.
  - A level changes which model runs and nothing else: requirements,
    independence and permissions are as they were.
- Candidates, evidence and assessments take an optional `level`, written by an
  agent whose role file names one. `task add` accepts `simple`, `standard`, or
  `complex`. An omitted level means unrecorded, never `standard`.
- `report` counts entries by kind and recorded level in `quality.levels`, with
  unrecorded and unrecognized values apart, and project text shows a Levels
  line once any entry records one. Round and rework counts are unchanged.

To use levels, add `role_levels` to `castwork.json`, run `update`, commit the
generated files, and start a new session.

## 0.9.7

- A fact that outlives its task is kept where it holds, with no new record
  kind. The thinker and worker propose the place in the task record:
  - a line in `project.md` for this repository, pointing to the project's own
    documents for detail and saying what they hold and when to read them;
  - `.castwork/local/setup.md` for this machine only, never `project.md`;
  - the host's user-level instructions or a user skill for a quirk beyond the
    project, which Castwork does not keep;
  - the repository a role's or skill's guidance comes from, when that guidance
    caused it, never the generated copy.

  A choice that changes future work is a decision, and a finding about one
  candidate stays in its assessment. `docs/record-format.md` has the table.
- The coordinator brings the open proposals once, at the end of the work or
  at a stop, and applies those the user approves. Before, they stayed in the
  records they were written in.
- `.castwork/findings/` sits beside `tasks/` and `decisions/` for what is
  written about the work and linked from records, such as review notes,
  findings, run logs, and reports of how the work went. Each file is named after
  its task, such as `T-012-review.md`.
  - `setup` creates the folder, `remove` never touches it, and nothing parses
    it. `setup` refuses, writing nothing, when a file stands where it or any
    other state directory belongs.
  - A snapshot leaves it out, as it leaves out `tasks/`, so a verifier writing
    its findings after the candidate exists does not change it.
  - For the same reason it never holds the work. A file the task delivers, or
    a script a declared check runs, is part of the candidate, so a reviewer who
    extracts the candidate has it.
  - Support never goes in ignored scratch or `.castwork/tasks/`.

  Three projects had each improvised such a place: `.castwork/reports/`,
  `.castwork/findings/`, and links into a gitignored `tmp/`. A review of how
  the work went is a task whose result is findings, and its report goes in this
  folder.
- `/castwork` and every role read `.castwork/local/setup.md` when it exists. A
  handoff points to it rather than repeating facts about the machine that will
  still hold next time. The `project.md` scaffold asks for one line per setup
  fact and names that file for local facts.
- `## Current state` opens with what holds now, and attribution goes after it,
  since the project `report` shows its first paragraph.
- `doctor` warns when a written `project.md` grows past 12 KB, since every role
  reads it.
- Before saying where a candidate stands, the coordinator reads `task lint`.
  `report` refreshes what was recorded, not whether the files in front of it
  are still that candidate.
- The project `report` reads in the order a person needs:
  - Attention, where each row names its title and shows the first paragraph of
    its `## Current state`, falling back to the Blockers excerpt;
  - Recent, one line per record and day with its title;
  - Decisions;
  - Rework and Record quality condensed to their totals.

  JSON gains `title`, `current_state` and `current_state_pointer` on Attention
  rows and otherwise keeps every field and entry. The most failed declared
  checks are ranked by count, also when check names look like integers.
- `docs/cli.md` says what a fresh report establishes, how large the JSON gets
  on a large project, and how to take only the fields you need.
- A Markdown file without frontmatter among the records now says that a file
  that is not a record, such as findings or a log, belongs outside the records
  directory.

## 0.9.6

- `main(argv, { cwd })`, exported from the package root, takes an optional
  project root, as `run` already did; without it the command still reads the
  working directory.
- `task-record-contract` covers criteria that something stays unchanged: the
  five questions such a criterion settles when it is written, an example, and
  what a missed capture step means. Most tasks need none.
- A coordinator's brief that limits what a role may write names each kind of
  write it allows, and asks for every file written, scratch included, in the
  return.
- The thinker plans a check of a changed candidate against a runtime or
  real-data target it can move before the final declared checks.
- A running role is no reason for the coordinator to end its turn: a new
  `## While roles run` section says what it does meanwhile without waiting on
  the role's result or touching its candidate, files, or the environment its
  checks use, and that it lets the host wake it, or follows the delegation
  capability's monitoring procedure where the host cannot.
- Orientation judges where things stand from where the work is meant to
  finish, such as a phase's acceptance, and a bare `/castwork` says when records
  keep moving and that finish does not, proposing what would move it.
- The coordinator treats rounds spent around an acceptance check that never
  runs as a stall, has a costly failure reproduced cheaply where practical
  before paying for another run, settles the cause before asking, and asks for the remaining path
  in one request rather than a decision per failure.
- The coordinator resumes the same worker or verifier for its next round where
  the host can, starting a fresh one when its context is spent or a fresh view
  is the point.
- The verifier tries to break a candidate with inputs its evidence does not
  cover where the risk warrants and authorization allows, and confirms in an
  extracted copy that a test offered as evidence of a fix fails without it, or
  names that as a limit.
- The generated entry command carries the coordinator role's text, one
  heading level down, after its routes. A coordinator started from `/castwork`
  was told to read its role file, and some never did. The Claude Code plugin
  still installs `commands/start.md` as written and reads the role file.
- `commands/start.md` no longer repeats the coordinator role: role-taking,
  delegation, when to ask the thinker, diagnosis boundaries, statuses, actors
  and boundaries come from the coordinator text, and the entry keeps
  orientation, continuing, CLI use, updates, pausing and role routes. The
  plugin's `castwork:thinker` prefix moved into the coordinator. A generated
  Pi prompt is about 29,000 characters rather than 36,000.
- A new `## Who answers a question` section in the coordinator: traffic is the
  coordinator's, and so is a question it can answer by pointing at something
  written or settle with a quick read-only look. Delegating now refers to this
  section instead of keeping its own rule for when to ask the thinker. A
  question that needs an argument about the work goes to the
  thinker, gathered into one request. Only what needs the user goes to them,
  with one recommendation and never "ask the thinker" as their option. The
  thinker's answer covers the steps it names, and asking it hands over that
  question, not the coordination. A role's finding that would change what is
  asked of the user, such as a cost, is checked once before it is relayed.
- The coordinator asks for the remaining path when it proposes the work, from
  the thinker's plan where there is one, and does not ask the same question
  again. It reads `task lint` or `report` before saying where a candidate
  stands. Its end report says who accepted what, what was not assessed, and
  how the work departed from the request.
- The user's current instructions come before the task record for the
  coordinator. For the thinker, worker, and verifier, limits from a brief or the
  user, such as what they may write, run, or spend, bind even where the record
  describes more; the rest of a prompt stays background. An instruction narrows
  only what it names: the coordinator may drop a planned review or check that no
  requirement or working policy demands, telling the user the risk, and a
  required one stays until the user changes it. When the user's instructions
  exclude delegation, the coordinator takes the roles itself whatever the
  task's size. Running a declared check, or writing an entry under another
  role's actor, is changing roles.
- A failing check the user accepts changes the requirement to exactly what
  they accepted, citing their decision and keeping the failed evidence: a
  waived check is removed, and accepted known failures become a narrower check
  under its own name that still runs and passes, so a new failure still shows.
  No substitute check passes by restating the disposition. Closing a task whose
  last assessment was blocking, with no assessment of the current candidate,
  is said to the user with its risk.
- An owner's choice that settles only one task's next step is recorded in that
  task, quoted and dated; a decision record is for what outlives the task.
  `decision-capture` keeps the owner's words apart from reasons or conditions
  an agent adds, and treats a condition that returns the work to the owner as a
  scheduled stop.
- The thinker's plan says which checks each step needs and where the user's
  permission will be needed along the path. When fixes keep exposing nearby
  defects, it names the rule they share and frames one correction. Its answer
  settles the steps that follow where the evidence allows.
- Fewer findings each round is no sign of convergence while each fix brings a
  defect next to it, and an intermittent failure that passes in isolation is
  not explained by that pass. A snapshot does not identify work kept in ignored
  paths.
- The verifier gets its own copy when a writer shares the checkout, rather
  than limits on what it runs; a brief carries the checks the thinker's plan
  names for a step.
- A working-policy line naming a model or host for a role is not a route; the
  coordinator says so and offers to move it to `castwork.json`.
- `castwork task --help` and `castwork decision --help` print the command list
  instead of refusing the group's name.
- All four role presets share a 125-line guidance limit.
- `docs/pi-setup.md` notes three `pi-subagents` behaviours: agents are found
  from the run's working directory, a next round resumes with
  `subagent({ action: "resume", id, message })`, and a run stops after 30
  minutes unless `options.timeoutMs` raises it.

## 0.9.5

**Record integrity**

- `task set` no longer damages records. It matched the field name as a pattern,
  so `a.` replaced an unrelated `ab:` line; it read the value as a replacement
  template, so `$&` or `` $` `` copied other text in, and `` $` `` could leave
  the record unreadable; it cut a block-scalar value or a list in half; and it
  added a field with a bare LF to a CRLF file. It now matches the key literally,
  replaces a value's whole span, keeps the file's line endings, refuses a field
  that is not a plain name or that holds a list or mapping, and checks the new
  text in memory before writing: unless only that field changed, nothing is
  written. A record with structural errors stays editable. `task new` and
  `decision new` insert titles literally too.
- A candidate's `ref` and an entry's `candidate` keep the text written. An
  all-digit commit id such as `0123456` was read as the number `123456`, so it
  named nothing and its evidence stopped matching; a long one lost precision.
  Every other integer is still a number.
- A record whose body starts with the archive pointer, read without its
  archive, has the structural error `archive.missing`, so lint fails and `done`
  refuses instead of earlier entries dropping out in silence.
- Actors are trimmed when choosing the effective assessment, as they already
  were when comparing independence.

**Interpretation and guidance**

- `independent_review` is `unknown`, reason
  `assessment.blocking_without_actor`, when an effective `reject` or
  `needs_revision` has no `actor`: it may have come from an independent
  reviewer. As the effective-entry rules have it, only a later assessment by
  the same role, also without an actor, replaces it; a new candidate starts
  afresh.
- Lint notes `candidate.producers_changed` when an accepting actor is listed as
  a producer by an earlier entry for the same ref but not by the current one.
  Evaluation is unchanged.
- Lint without an id no longer compares the working tree with the snapshots of
  done or cancelled tasks, which differ from today's tree as a matter of
  course; it says how many it left uncompared. Their references and structure
  are still checked, and `task lint <id>` still compares one.
- Current state stays the coordinator's when roles are coordinated, and it may
  now assign the update to one role, never two at once. A coordinator's brief
  adds only what the record does not say: no status but `blocked` or
  `needs_context`, no Current state update it did not assign, and no check
  broader than the working policy's cadence for that step.
- Archiving is no longer a step for every record over 100 KB; the presets use
  it when the entry lists make a record hard to work with.
- A snapshot handed to another clone travels as
  `git diff --binary --no-textconv <base> <sha>`, so binary changes survive.
- Claude Code: `.claude/commands/castwork.md` is no longer generated, since
  the `castwork` skill of the same name takes precedence; `update` removes the
  old file unless you edited it. The entry command now says that Claude Code
  reloads role files during a session. `allowed_paths` is documented as
  checked for shape, not enforced.

**Measured conveniences**

- Added `task add <id> candidate|evidence|assessment key=value...`. It appends
  one entry with the fields the record format defines, typed and checked,
  keeping the list's indentation and the file's line endings. An evidence or
  assessment `candidate` must be a recorded ref. It fills in nothing that was
  not given; `at=now` is the CLI's clock. Editing by hand stays equally valid.
- `task set`, `task add` and `task archive` hold a lock beside the record while
  they read and replace it, and replace it in one rename, so simultaneous
  writers, such as parallel verifier lenses, all land. An edit by hand made
  meanwhile is not covered.
- `task archive` moves list entries only: the body is never moved, and the
  archive gains an `Entries moved YYYY-MM-DD` part. Verification now exempts
  exactly the two changes writing the pair makes to the selected record, its
  uncommitted state and its size note, and the Blockers pointer, a line
  number, in attention rows. On copies of the five projects using Castwork, it
  archived 28 of the 29 records over 100 KB, which had all been refused, with
  every lint outcome unchanged; 21 stay over 100 KB because their size is prose.
- Regenerate projections with `update`, then start a new host session.

## 0.9.4

- Added explicit `task archive [<id>] [--check] [--json]`: raw earlier-round
  proposals, paired archives read by all task evaluators, strict in-memory
  comparison and staged writes with change detection and archive restoration.
  A move that changes report content is refused by name and writes nothing;
  `--check` distinguishes proposed sizes from unchanged refused files.
- Optional `## Current state` stays in place with one writer. Task reports
  add Contract pointers, bounded Current state, latest section ranges and
  Archive counts; current candidate facts and requirements stay uncut.
- Lint text folds earlier-candidate undeclared-check and lint-as-evidence notes,
  retaining mixed current groups and every credential note. JSON stays complete.
- Roles write short observations and bounded findings, link durable support
  before snapshots, and refresh Current state from both files when resuming
  archived work. Regenerate projections with `update`, then start a new host
  session.

## 0.9.3

- A stop is not the end of the work. A failed check, a blocking verdict, and a
  stopped workflow no longer read as "no authorized next step remains": the
  coordinator considers permitted diagnosis or independent work, records genuine
  external blockers promptly, honors explicit stops, and honors owner budgets
  rather than inventing a retry count as the reason to stop. A workflow's
  termination returns the problem to the agent that wrote it, like a role's
  return.
- A cause must be established, not labeled. "Environmental", "flaky", "known",
  or "busy" and an owner's disposition name no mechanism: when progress depends
  on a cause not established, the coordinator investigates it, reuses a
  documented diagnosis whose evidence applies here, reaches for the thinker when
  deeper investigation or another perspective would help, and gives an
  established answer directly. An unclear criterion still needs a clarified
  record, not a retry.
- A proposal grants no authority to implement it. Diagnosis using information
  and resources already authorized for the task needs no further approval; fixes,
  access, spending, and additional runs keep their existing boundaries. The
  thinker traces a consequential stop claim to the contract and the permitted
  evidence, distinguishes a contradictory requirement from an unavailable
  prerequisite or an action not currently authorized, and looks for repeated
  repairs rather than candidate counts.
- At a stop, the coordinator reports verified state, the obstacle and its cause
  or remaining uncertainty, what can proceed, and only decisions the user owns,
  with a recommended answer and concrete approval wording carrying scope, cost,
  stop conditions, and what proceeds after approval.
- Checks run as declared. The verifier and the verification-evidence skill
  resolve a declared check to the project's actual invocation — working
  directory, paths, flags, and selection — and name the gap when it is unclear
  or cannot be run, since a scoped variant is a different check. Baseline or
  batch comparison is reused where its evidence applies, and matching baseline
  failures establish non-introduction, not the cause.
- Regenerate projections with `update`, then start a new host session.

## 0.9.2

- The thinker is no longer only a first step. Its description and preset now
  cover examining the problem and the approach during the work as well as
  before it: critiquing and replanning when a worker returns `blocked` or
  `needs_context`, diagnosing a stall or a dispute over a criterion, and
  auditing the work against the project's documents. It revises unstarted
  records only within what was asked and proposes anything more to the user;
  clarifying a criterion supersedes no assessment. Judging the approach is the
  thinker's; assessing a candidate stays the verifier's.
- The coordinator hands questions about the work or its approach to the
  thinker and candidate assessments to the verifier. A blocking finding that
  questions the work is a sign of a stall the first time; the coordinator
  resolves what the evidence answers, asks the thinker when that would help,
  and asks the user what only they can decide. A plain defect goes back to the
  worker. Nothing requires a thinker step.
- Regenerate projections with `update`, then start a new host session.

## 0.9.1

- Added read-only `report [<id>] [--json]`: project state and rework with named
  counting bases, bounded task history and recorded-prose excerpts, and decision
  views with descriptive mentions. JSON preserves omitted material and reports
  derivation coverage and problems, even on errors. Local Git is optional.
- Corrected report/lint reference and current-mapping parity, canonical section
  selection, nested logical excerpts and sub-millisecond date comparisons.
  Attention retains all blocked/context tasks beyond its ordinary-row bound;
  findings references and Blockers-cited decision mentions stay visible. Report
  reads reuse validated directories while checking every leaf and real destination.
  Report ids use the same key as `task show` and lint, so an array id and its
  scalar twin are one ambiguous id; a literal trailing `#` stays in a heading's
  title; a heading indented into a list item stays with that item.
- Documented optional candidate `host`, exact reported `model`, and recorded-at
  `at`; omit unknown models and mixed-producer attributes. No validation change.
- Roles keep `task list` for finding work and use reports for project context or
  earlier rounds; the task contract and current-candidate assessment still apply.
  Regenerate projections with `update`, then start a new host session.

## 0.9.0

**Added**

- Pi as a fourth host: four `.pi/agents/` role presets, the `/castwork` prompt
  template, and procedure references by path, with no Pi skill index, extension,
  runner, or settings file. Pi accepts `model` only, preserving
  `provider/id:thinking` suffixes in roles and routes.
- Pi's thinker, worker and verifier opt into appended prompts, project and
  global instructions, and skills under `pi-subagents`; the coordinator is the
  `/castwork` session and carries no child-inheritance keys.
- Optional adapter command `arguments`: argument-hint propagation and a closing
  Argument section. Pi uses `${ARGUMENTS:-none}`. Setup, update and validate
  refuse every other dollar sign in that command, naming its source, before
  writes. Existing hosts without this field retain their rendering contract.

**Changed**

- The coordinator preset and the entry command now say when the coordinator may
  take a role itself: the existing small-task switch to worker, and any role
  where no subagent or delegation capability can start an agent. Being started
  by another agent does not qualify. Role changes are announced, and a session
  that produced a candidate never accepts it under any actor. The verifier
  preset says the same.
- Codex's generated entry skill also carries `disable-model-invocation: true`,
  keeping it out of Pi's implicit skill catalog when both hosts are generated.
  The Codex invocation policy remains.
- `validate` reports a generation refusal with its hint, as `setup` prints it.

Run `update` and start a new host session for the new shared prose and Codex
marker. See [Pi setup](docs/pi-setup.md) for trust, optional delegation,
argument parsing, write limits, and what has not yet been checked live.

## 0.8.0

Role settings use each host's own effort control, and the generated OpenCode
files work in both OpenCode v1 and v2.

**Breaking: what to do.** The unified `reasoning_effort` setting is gone, with
no alias and no automatic conversion: a `castwork.json` that still sets it is
refused, and the refusal names the replacement for that host. Edit
`role_settings` before running `update`, then start a new host session.

- **Codex:** rename `reasoning_effort` to `model_reasoning_effort`.
- **Claude Code:** rename `reasoning_effort` to `effort`.
- **OpenCode:** remove `reasoning_effort` and choose a `variant` the model
  supports, beside an explicit `model`. A variant is a provider-defined bundle,
  not an effort level, so a same-named one need not have the same effect.

**Changed**

- Routes list every setting the route's host declares, under that host's
  names, except `permission_mode`.

**Fixed**

- OpenCode's delegated roles explicitly set `mode: all`, preserving direct and
  subagent use across v1 and v2. The entry skill sets
  `disable-model-invocation: true` for v2; v1 keeps its description guidance and
  the delegated roles' skill deny. Run `update` and start a new host session.
- OpenCode model bindings containing an inline `#variant` are refused before
  generation, with a hint to use separate `model` and `variant` settings.
- An OpenCode `variant` without a `model` is refused before generation: v2
  drops a variant whose agent names no model.
- A setting a host does not accept is reported with its place in
  `castwork.json`, and a retired `reasoning_effort` says what replaces it on
  that host.

## 0.7.1

A fix for Windows checkouts. Run `update`; nothing else changes.

**Fixed**

- **Generated files checked out with CRLF line endings no longer block
  `update`.** With `core.autocrlf=true`, Git checks tracked generated files out
  with CRLF, so a fresh clone or a branch switch made every one of them look
  modified: `update` refused, `remove` kept them, and `doctor` and `validate`
  reported them as changed by hand. Line endings are now ignored when a file on
  disk is compared with the manifest; any other change still counts as an edit.

## 0.7.0

Agentic Loop is now Castwork. Every name changes with it: the package and
command, the state directory, the configuration file, the generated skill and
entry command, and the repository. Nothing else changes.

**Breaking: what to do.** There is no alias for any old name, and nothing
recognises an installation under the old names.

- **Rename the state and configuration** — `.agenticloop/` to `.castwork/` and
  `agenticloop.json` to `castwork.json` — then run `npx castwork setup`. It
  regenerates the host files under the new names, deletes the old ones it still
  owns, and adds `.castwork/local/` to `.gitignore`. Delete the
  `.agenticloop/local/` line there yourself.
- **Replace the remaining mentions in files you own:** `project.md`, task and
  decision records, scripts, and an `agenticloop` dependency in
  `package.json`. `setup` and `update` never rewrite them.
- **The entry command is `/castwork`** (`$castwork` in Codex). Start new host
  sessions after the update.
- **The 0.4.x refusal is gone.** It looked for 0.4.x state under the old
  names, which no Castwork installation has, so `setup`, `update`, and
  `doctor` no longer check for it.

## 0.6.0

Uncommitted candidates get a checkable reference, lint says more about records
that are well formed but unlikely to mean what they say, the CLI refuses a
mistyped command before it writes, and the role presets name themselves
honestly, work alone as well as under a coordinator, and delegate one level.
Generated role, skill, and entry files change: run `update`, commit what it
lists, and start new host sessions.

**Breaking: what to do.** There is no compatibility mode or alias for the old
behaviour; each change below says what to edit.

- **A requirement key outside `requirements:` is a structural error,**
  `requirement.misplaced`. `checks`, `independent_review`, or
  `assessment_roles` at the top level of the frontmatter used to be accepted
  as an unrecognized field, and the requirement silently stopped counting.
  Such a record now fails `task lint`, and `task set <id> status done` refuses
  it. Indent the key under `requirements:`; nothing else changes.
- **Usage errors exit 2.** An unknown command, an unknown or misplaced flag, a
  switch given a value (`--check=yes`), a flag missing its value, a stray
  argument, and `task show` without an id exit 2 instead of 1. A script that treated exit 1 as "typed
  wrong" checks for 2; `update --check` still exits 1 when the installation is
  not current.
- **Unknown flags and stray arguments are refused** before anything is read or
  written. Each command takes only the flags `help` lists for it, and a
  single-dash option is refused. A flag that takes a value no longer takes the
  next flag as it: `setup --host --json` is refused rather than naming a host
  `--json`. Remove the flag or argument; an argument that starts with a dash
  goes after `--`, as in `task new -- "-x title"`, and a value that starts
  with a dash goes after `=`, as in `--force-generated=-x`.
- **`role_settings.<host>.coordinator` is refused.** The coordinator is the
  session Agentic Loop is invoked in, which runs on the host's own settings,
  so a coordinator entry configured only a generated agent file the entry
  command never runs in. Delete the entry; set the session's model and effort
  in the host. Settings for the `thinker`, `worker`, and `verifier` are
  unchanged.

**Added**

- `snapshot` names the working tree as a candidate reference, `tree:<sha>`,
  without a commit: a git tree object built in a temporary index under the
  repository's own ignore and line-ending rules, leaving out
  `.agenticloop/tasks/` and `.agenticloop/local/`. It runs from the project
  root, prints the reference, the base commit, and the paths that differ
  (`--json` too), writes no record, and writes nothing into `.git` but the
  tree's objects. A snapshot exists only in the clone that took it; to review
  it elsewhere, send the base commit and `git diff`, and the reviewer's own
  snapshot of the result has the same sha. The reference is the first line,
  and a reader that keeps only it, as `snapshot | head -1` does, ends the
  command quietly: any command whose reader closes early keeps its own exit
  code, with no stack trace.
- `task lint` resolves a `tree:<sha>`, reports whether the working tree still
  matches the current snapshot (or in which paths it differs; not checked in a
  sparse checkout, and a dirty submodule is not a difference), and says when a
  later commit has the same tree as an earlier snapshot. References are looked
  up with one git process per run. It prints the current candidate in full and
  the earlier ones as one summary line; `--json` keeps every reference.
- Informational lint notes, none of which changes an outcome, each listed with
  what to do in `docs/record-format.md`: `candidate.moving_ref` (the current
  candidate is `HEAD`, a branch, or a label, not an object id),
  `entries.in_body`, `evidence.undeclared_check` (once per check name, with a
  count), `evidence.lint_as_evidence`, `evidence.credential_like`, and
  `record.large`.
- `task list` marks a structurally valid record that declares at least one
  requirement, all satisfied, and that is not `done` or `cancelled`, as
  `ready to close`.
  `--json` rows carry `requirements_satisfied`: requirement evaluation alone,
  `null` when none are declared.
- `decision list [--json]` lists decision records with their ids, statuses as
  recorded, dates, and titles, superseded ones included, and lists a record
  whose frontmatter cannot be read with the reason. It validates nothing. The
  entry command uses it to find decisions no document cites, and
  `decision-capture` checks it before a new decision, marking a replaced one
  `status: superseded`.
- When an actor replaces its own blocking verdict with an `accept`, the
  satisfied requirement says so as a supporting fact.
- `.agenticloop/generated.json` records `source_digest`, a sha256 over the
  files that shape generated output, so builds that share a version can be told
  apart; `docs/cli.md` lists them. A manifest written by a newer version makes
  `setup` and `update` refuse and write nothing, and `doctor` then says to run
  that newer copy. `doctor` and `update --check` print the running copy's
  version, location, and digest; `doctor` also warns about a hand-edited
  generated file and a `project.md` that is missing, empty, or has
  sections still as `setup` wrote them; the entry command and the
  coordinator offer a thinker draft for it.
- `help` lists each command's flags.
- Each role names the procedure skills it uses in a closing line of its
  canonical file, so a Claude Code plugin role, which reads that file as
  written, finds them among the plugin's skills. In a generated role file the
  line becomes a `## Procedures` section linking each one at the path its
  host's adapter generates. On OpenCode, the thinker, worker, and verifier are
  denied the entry skill.
- `docs/host-adapters.md` compares the hosts: how a subagent starts, how deep
  each lets subagents nest, and how each refuses implicit entry-skill use.

**Changed**

- Role presets. Every role treats the task record as authoritative and an
  inherited conversation as background. An actor is `<name>@<host id>`: the
  role, or the specialist name the agent was started as, and two reviewers of
  one candidate never share one; a verifier lens gets its own name, and no
  name is chosen to avoid matching a producer. When a coordinator runs the
  roles, statuses are its own and a role records only `blocked` or
  `needs_context`; working alone, a role sets its own status, and `done` once
  lint shows the requirements met, with or without a verdict. A role started
  by another agent starts no agents. The thinker, worker, and verifier consult
  the host's skills as part of their responsibility. The worker follows
  written evidence rules and snapshots uncommitted work; the verifier writes
  only in the record, runs checks on the candidate itself, and asks for a
  commit id or a snapshot when given a moving name; the coordinator states
  when each shape of work is worth it and treats repeated revisions as a stall
  to diagnose.
- Entry command: roles started by name do not load it; orientation is
  proportional and happens once; a `## Pausing` section; changes to roles,
  models, and skills reach only new sessions; routed roles get their actor in
  the brief, one writer at a time, and a snapshot before a routed write.
- A review is compulsory only where a task requires one. The `thinker`
  declares `independent_review` or `assessment_roles` where the task must not
  be done without that review; a review that would help needs no requirement
  and can happen anyway. The `coordinator` hands the verifier any judgement
  the work needs rather than every result, and the entry command says work
  that went straight through needs no verifier unless the requirements, the
  working policy, or the user ask for one. In field use nearly every task
  record declared a review, which made a verifier compulsory before `done`.
- Skills: `task-record-contract`, `verification-evidence`, `assessment`,
  `blocked-state`, and `decision-capture` say the same as the presets. The
  snapshot extraction recipe runs both git commands against an absolute
  temporary index, so the repository's own index is never overwritten.
- Record scanning, used by every `task` and `decision` command, checks each
  entry as it checks the directory: a record that is a symbolic link or
  junction is refused rather than read from wherever it points, and a
  directory named like a record is passed over instead of failing the command
  with `EISDIR`.

## 0.5.0

Breaking reset. There is no migration path from 0.4.x and no compatibility mode,
alias, or deprecated command. Existing records under `.agenticloop/tasks/` and
`.agenticloop/decisions/` are left untouched; `setup` refuses a 0.4.x layout and
prints the manual steps.

Agentic Loop is now a small, portable vocabulary for agent work: Markdown task
records carrying work, candidates, evidence, and assessments; four role presets;
five reusable skills; thin adapters for three hosts; and a few pure checks.
Agents choose the workflow. Hosts execute it.

The host ids are `codex`, `claude`, and `opencode` — each host's own command
name. The bundled skills are `task-record-contract`, `verification-evidence`,
`assessment`, `decision-capture`, and `blocked-state`.

If a pre-release build wrote `claude-code` into your `agenticloop.json`, change
that value to `claude` before running `setup` or `update`. Both read the file
before applying `--host`, so an unknown host id is refused first and the error
lists the known ids. Likewise, move any `models` map to
`role_settings.<host>.<role>.model`. There is no alias: 0.5.0 is the first
release, so there is nothing to stay compatible with.

The role ids are `coordinator`, `thinker`, `worker`, and `verifier`. The
pre-release ids `orchestrator`, `maintainer`, `engineer`, and `auditor` are
unknown roles, with no alias: an assessment `role` or an `assessment_roles`
entry naming one is a structural error, and `role_settings` naming one is
refused. A pre-release record or `agenticloop.json` that uses them is edited by
hand. `update` removes an unmodified old role file it generated; a modified
one makes it write nothing until you merge and delete the file, or name it with
`--force-generated` to have it deleted.

**Added**

- Generated skills are invoked, not inferred. The entry command carries a
  `skill_description` — separate from its command `description`, with no
  fallback between them — that says when to use Agentic Loop and when not to.
  Codex additionally gets `.agents/skills/agenticloop/agents/openai.yaml` with
  `policy.allow_implicit_invocation: false`, and Claude Code gets
  `disable-model-invocation: true` in its skill index. Explicit invocation
  (`$agenticloop`, `/agenticloop`) is unaffected. Adapters can now declare a
  `literal` file and `skill_frontmatter`, so this stayed a descriptor change.
- Work described after the entry command is the request. `/agenticloop <text>`
  (`$agenticloop <text>` on Codex) no longer asks whether the work needs a
  record: a single task is done, with a record when it spans sittings or needs
  review; a plan or task list is turned into records with `depends_on` by the
  `thinker`, and each record starts once its dependencies are done. The agent
  asks only when the description is ambiguous, would be exceeded, or touches
  something irreversible.
- Orientation reaches the project's own plan. The entry command reads the
  documents `project.md` points to (a plan, a spec, a roadmap). When they do
  not say what comes next, it looks for pointers in `AGENTS.md`, `CLAUDE.md`,
  or the README, without searching the repository for plans. It also reads the
  decisions those documents or the open records cite. The report says where
  the documents put the work, and records that are all done no longer read as
  a finished project. With no argument, the coordinator proposes the next step
  and asks before starting it, instead of asking what to work on: first a
  record that can move now (not `done`, `cancelled`, `blocked`, or
  `needs_context`, with its `depends_on` done), otherwise the next work the
  documents name. Orienting is the coordinator's job: it names the document
  and the part the work comes from when it delegates, and the `thinker` cites
  that part in the record. Sessions had reported every record done and asked
  what to do next while the project's plan named the next items. `setup`
  never rewrites an existing `project.md`, so a project set up earlier adds
  its pointers under `## Documents` by hand.
- The presets name shapes of work besides one worker followed by one verifier.
  The `coordinator` preset describes independent tasks running in parallel,
  with a separate working copy per worker where the host offers one; discovery
  before a plan is settled; and several verifiers on one candidate. The
  `thinker` plans which steps can run in parallel, investigates what the plan
  turns on before planning on a guess, and declares `depends_on` only where a
  task truly needs another. Sessions had delegated one role at a time almost
  without exception, and nothing in the presets said otherwise was an option.
- Three more shapes are named, chosen because agents rarely take them
  unprompted: fan-out then synthesize, competing alternatives, and adversarial
  challenge. Critique and revise is not named, since the roles already produce
  it. The `thinker` says how the shapes are written with existing records:
  one task per alternative plus a comparison task that depends on them and
  records the choice, never several alternatives as candidates of one task,
  because the checks read only the last candidate. An alternative that
  delivered is `done` whether or not it was chosen; an abandoned one is
  `cancelled` and leaves the comparison's `depends_on`. The thinker combines a
  fan-out's findings into the plan; a synthesis that is itself a deliverable
  is a worker's task. The `verifier` records a blocking verdict from a
  challenge only for a concrete failure against the recorded work, proposes a
  change to the work for anything else, and a challenge that finds nothing is
  not an `accept`. `AGENTIC_LOOP.md` places requirement, actor, dependency,
  decision, and execution context around the four concepts.
- The coordinator says what it is doing. Before each batch of roles it starts,
  it gives one sentence on what moves next, which role or shape, and why now,
  with parallel work grouped in it; at the end, what is done and what is
  blocked. Sessions had chained subagents with no word to the user between
  them. The coordinator also sets a status with
  `npx --no agenticloop task set` itself instead of starting a role for it,
  spelled in full because a preset may be read without the entry command.
  Sessions had spent a whole worker subagent on
  marking a task `done`, which the CLI refuses unless its requirements are
  satisfied anyway.
- Records name the agent host, not the computer. The `worker` and `verifier`
  presets showed `worker@<host>` and `host: <host>` without saying what a host
  is, and subagents filled in the machine's name, the way `user@hostname`
  reads. Records then carried computer names, and the same host looked like a
  different one on each device. Generated roles now have the host's own id
  written in (`worker@claude`), and the presets, the task record template, and
  the record format say the host is `claude`, `codex`, or `opencode`, never
  the machine's name.
- The session names its role. When the entry command's session adopts the
  coordinator role, its first message starts with **Coordinator —**, once.
  The host keeps showing its own agent name, such as OpenCode's `Build`, so
  nothing else told the user which role the session had taken.
- Delegation reaches the role. The entry command names where this host's role
  files live and tells the coordinator to start the subagent named after the
  role (`agenticloop:thinker` under a plugin install), not a general-purpose
  subagent told which role it plays, which never sees the role's instructions.
  Where a host cannot start a subagent by name, the subagent is told to read its
  role file first. The `coordinator` preset says the same.
- Agents run the CLI as `npx --no agenticloop`. The entry command and the
  `decision-capture` skill spelled it as a bare `agenticloop`, which is not on
  the PATH in a project that installs the package locally, so agents got
  `command not found`. `--no` keeps npx to the installed copy rather than
  downloading a package of that name, and where the CLI is unavailable the
  agent says so and edits the record by hand.
- A recurring stall becomes a policy proposal, not a policy change. The
  `thinker` names the cause, not only the symptom, and when the cause is likely
  to affect other tasks it writes a proposed edit to the matching `project.md`
  section (`## Working policy`, `## Checks`, or `## Setup facts`) in the task
  record. It does not edit `project.md` unless asked. The scaffold asks for a
  short policy that evolves from what recurs, preferring to replace or remove a
  stale sentence over adding another.
- Roles consider skills. Each role preset, the coordinator's included, says to
  use a skill when it fits the step at hand, to read it first, and to look
  again when the work changes: one the host exposes, or one the user or the
  working policy points to by path, never found by searching or installed. A
  skill named to a role but missing from its host is reported; the role
  carries on with what does not depend on it and leaves the rest open, as
  `needs_context` for a worker or an unassessed point for a verifier. The
  coordinator names a fitting skill, with its purpose, when delegating. A skill
  supplies practice, not permission: the deliverable goes where the task asks,
  plans, decisions, evidence, and verdicts where the record conventions say,
  and a verifier using a review skill still fixes nothing. The `project.md`
  scaffold's policy example asks for a security skill without naming one.
  Nothing about skills is registered, generated, or recorded.
- Roles can run in another host. `role_routes` in `agenticloop.json` names,
  for the `thinker`, `worker`, or `verifier`, a preferred host:
  `"worker": "codex"`. When that host cannot run the role, it runs where the
  coordinator works, and the coordinator says so; there is no fallback to
  configure. The coordinator is never routed. The route's host must be
  generated, so the delegate has its role file; a route to another host is
  refused until `setup --host` adds it. Model and reasoning for a routed role
  are its `role_settings` under the route's host, and a route written as a map
  is refused with that hint. Each host's entry command lists the routes from
  it, with the role file to read first and the model and reasoning settings to
  pass; the generated coordinator lists them too, with the path of that entry
  file, so a coordinator started directly still sees them. The new
  `## Role routes` section says how to use them: start the role in that host's
  CLI through a delegation capability the host exposes or the policy points
  to, recognized by its description rather than its name; run the role here
  only when nothing can have changed, reconciling a writing run that failed
  partway instead; let a host the user names override the route; and leave
  open work that a record or the policy says requires the other host. A routed
  role writes only where it writes anyway: the worker its scope and task
  record, the thinker task records and decisions, the verifier its task record
  and any findings file. Other role files, records, and checks are unchanged:
  the actor string records where the role actually ran.
- A documented record format with a `schema` field, a nine-value status
  vocabulary, and three requirement kinds: `checks`, `independent_review`, and
  `assessment_roles`.
- `docs/background.md`: the role model's basis in *TRINITY: An Evolved LLM
  Coordinator* (arXiv:2512.04695), what the paper found and what those figures
  do not show, how the project applies it, and what it does not adopt. The
  roles are based on the TRINITY role model; this is not an implementation of
  TRINITY and there is no learned coordinator.
- Block scalars in record frontmatter: `|` and `>` with strip, clip, and keep
  chomping, so a long `findings` or `note` no longer makes the record
  unparseable. Folding preserves the breaks around more-indented content, and
  malformed mapping or tab indentation is refused rather than reinterpreted.
- Pure checks, exported from the package, reporting three separate outputs:
  structural validity, reference availability, and requirement evaluation. Each
  supporting fact is reported as `checked` or `asserted`.
- `.agenticloop/generated.json`, a tracked ownership manifest. `remove` deletes
  only entries whose digest still matches.
- `update` checks for conflicts before writing, and says what it wrote. It
  plans every generated file first and writes nothing while a generated file is
  modified locally or a file of yours stands where one is generated, naming
  each one, unless `--force-generated` names it; `setup` refuses the same way.
  It used to skip such a file, write the rest, and exit 0, leaving a
  half-updated installation that an agent could not tell apart from a current
  one. It now names every path it writes, as `changed`, `added`, or `removed`,
  `.agenticloop/generated.json` included, since committing the files without
  it leaves digests that make the next update refuse them; `--json` carries
  the manifest as `manifest`. It leaves the manifest alone when nothing
  changed, and adopts a file that already holds exactly what would be
  generated, so a write that fails partway is finished by running `update`
  again. After a change it says to commit the listed files together with what
  caused them and to start a new host session, since a running one keeps the
  instructions it started with. `--force-generated` accepts `./` and backslash
  spellings and refuses a path that names nothing generated or recorded, which
  it used to ignore. `setup --json` reports the hosts it added as
  `added_hosts`.
- `update --check` runs the same plan and writes nothing. It lists what would
  change, prints the toolkit version and location it ran from, and exits 1
  unless the installation is current — which the package version could not
  say, since unreleased builds share it. `doctor` uses the same plan and
  reports the generated files as `current`, `behind`, or `blocked`, including
  a manifest that no longer matches files that do; for a lost manifest it now
  says to run `update`, which rebuilds it, rather than `setup`. When asked to
  update Agentic Loop, the entry command first runs `update --check`, reports
  which copy it ran, uses the copy the user names, commits the listed files
  only where the user or the working policy says to, and does not force a
  refusal.
  `docs/downstream-adoption.md` gives the recipes: a clean upgrade, an upgrade
  in the middle of work, and personal versus project-pinned models.

**Changed**

- 13 command paths, down from 110.
- The examples now show the optional `host`, `model`, and `at` attributes on an
  evidence entry and an assessment, and `docs/record-format.md` states the YAML
  subset the frontmatter parser accepts and refuses.
- A colon inside a flow collection is part of the word unless a space, a flow
  indicator, or the end follows it, as in YAML. `checks: [test:api, lint:api]`
  used to make the whole frontmatter unparseable, and `{k:v}` read as `k: v`
  where YAML reads a key `k:v`; the first now parses and the second is refused.
  Unparseable frontmatter now reports its parse error alone instead of also
  listing every required field as missing.
- YAML anchors, aliases and tags are refused explicitly; they are never read as
  literal strings with a different meaning from a full YAML parser.
- `independent_review` and `assessment_roles` are distinguished where they are
  declared: the first asks for an accept from anyone who is not a recorded
  producer, the second for an accept from a specific role.
- Configuration lives only in `agenticloop.json` at the target root, and it
  describes the repository rather than the machine: `hosts` are the hosts the
  project supports, not the one a contributor happens to run, and role settings
  are the project's deliberate choices. Omit a setting to let the host's own
  configuration decide it. `project.md` is prose, including the project's
  working policy, and `.agenticloop/local/` is machine-local state rather than
  a configuration layer.
- `setup --host` adds a host to the recorded set instead of replacing it.
  Previously `setup --host claude` in a repository already generating for Codex
  left `hosts` as `["claude"]`, and the ownership pass then deleted the Codex
  projections it still owned. Dropping a host is now a deliberate edit to
  `agenticloop.json` followed by `update`.
- The four roles are responsibilities and do not vary by project. A specialist
  is an `actor` under a canonical role, carrying a skill, chosen by the prose
  policy — not a fifth role and not something the toolkit derives.
- Per-host `role_settings` in `agenticloop.json`. Each host's adapter declares
  which settings it accepts and what it calls them: reasoning effort is
  `effort` for Claude Code, `model_reasoning_effort` for Codex, and
  `reasoningEffort` for OpenCode, which also takes a `variant`. A setting's
  value is a string passed to the host as written, or `null` to leave it unset.
  A setting a host cannot express, and a value it could not carry, are each
  refused with a hint rather than written into a file the host ignores or
  stringified into nonsense.
- A model binding is one of those settings, written at
  `role_settings.<host>.<role>.model`. There is no separate `models` map: a
  model id is host-specific, so one string per role could not serve two hosts
  at once. A leftover `models` key is refused with the setting that replaces
  it.
- Evidence and assessments bind to an explicit candidate reference an agent
  records, never to the repository's moving HEAD.
- Roles are concise, domain-neutral responsibility and boundary presets with no
  mandatory delegation sequence, based on the TRINITY role model. The
  `coordinator` decides which roles act next and keeps the user informed. The
  `thinker` turns a request into work, plans the approach, breaks it down,
  and critiques; it replaces the maintainer's shaping and adds planning. The
  `worker` produces the candidate and its evidence, as the engineer did. The
  `verifier` assesses the exact candidate and records a verdict, covering the
  auditor and the maintainer's assessing. The record mechanism is unchanged;
  only the role ids are new. In the shipped defaults, `thinker` and `worker`
  carry `permission_mode: acceptEdits` for Claude Code, and `verifier` has no
  default.
- `independent_review` and `assessment_roles: [verifier]` are evaluated
  separately and together do not guarantee an independent verifier. This is a
  documented limitation in `docs/record-format.md`, not a change in behaviour.
- snake_case for every machine field and enum value; kebab-case for command
  names.
- `config.json` carries per-host role settings and nothing else. Role ids,
  descriptions and bodies come from `agents/*.md`, and every bundled skill is
  projected to every selected host.

**Removed**

Activation and the activation store, grants, revocation, host trust, receipts
and signatures, hardened mode, event logging, dispatch packets, handoff
preflight, readiness, prepare and verify return, execution attempts, repair and
remediation protocols, the transition contract and refusal catalogue, the
semantic evaluator, audit records, certificates, gates, overrides and waivers,
closeout, workflow evidence commits, parallel scan and lane state, worktree
guards, the GitHub backend and its projection, improvement capture, guidance
blocks, hydrate, setup certificates, layout migration, retry and review budgets,
and the Copilot and Cursor adapters.

Also removed: the shipped root `manifest.json` and `agenticloop.template.json`,
neither of which 0.5.0 installs or reads; the unread `config.json` keys,
including the role-to-skill lists; and four generic skills — `ponytail`,
`frontend-design-quality`, `tdd-implementation`, and `debugging-before-fixes` —
whose content is engineering practice rather than how to use these records.

Agentic Loop reports what was recorded and who asserted it. It does not prove
who wrote a record.

---

Release history for 0.4.7 and earlier is in Git history, last present at commit
`2d8cd99`.
