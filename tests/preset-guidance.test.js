/**
 * Role preset and entry-command guidance: how a role reads its record, names
 * itself, sets or leaves statuses, delegates, and pauses, whether it was
 * started by a coordinator or works alone. Each phrase pins behaviour the
 * presets promise. A unit test pins only the words; the behaviour itself is
 * re-checked on the hosts.
 */

import assert from 'node:assert/strict';
import test from 'node:test';

import { generateHost, readCommand, readSkills } from '../src/adapter-generation.js';
import { HOSTS } from '../src/layout.js';

/** A phrase as a pattern that tolerates any line wrapping. @param {string} text */
function phrase(text) {
  return new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+'));
}

/** @param {string} host @param {string} role */
function role(host, role) {
  const file = generateHost(host).find((entry) => new RegExp(`/agents/${role}\\.(md|toml)$`).test(entry.path));
  assert.ok(file, `${host} generates ${role}`);
  return file.content;
}

/** @param {string} host */
function entry(host) {
  const file = generateHost(host).find((candidate) => /castwork(\.md|\/SKILL\.md)$/.test(candidate.path) && candidate.content.includes('## Then continue'));
  assert.ok(file, `${host} generates the entry procedure`);
  return file.content;
}

/** @param {string} id */
function skill(id) {
  const found = readSkills().find((candidate) => candidate.id === id);
  assert.ok(found, `skill ${id} exists`);
  return found.body;
}

/** @param {string} content @param {string[]} texts @param {string} [label] */
function all(content, texts, label = '') {
  for (const text of texts) assert.match(content, phrase(text), `${label} ${text}`);
}

const ROLES = ['coordinator', 'thinker', 'worker', 'verifier'];

for (const host of HOSTS) {
  test(`${host} roles treat the record as authoritative over an inherited conversation`, () => {
    for (const id of ['thinker', 'worker', 'verifier']) {
      assert.match(role(host, id), phrase('The task record is authoritative for the work. Limits from your brief or the user, such as what you may write, run or spend, bind you even where the record describes more; the rest of a prompt, or a conversation you inherited from the agent that started you, is background.'), id);
    }
    assert.match(role(host, 'coordinator'), phrase("The task record is authoritative, and the user's current instructions come before it; a brief, or a conversation you inherited from the agent that started you, is background."));
    assert.match(role(host, 'verifier'), phrase('So is a verdict your brief names, or a finding or criterion it puts beyond question: the verdict and findings are yours.'));
  });

  test(`${host} roles work from the brief when it assigns no task record`, () => {
    for (const id of ['thinker', 'worker', 'verifier']) {
      all(role(host, id), [
        '**Without a task record.** Unless your brief assigns a record or asks for records, seek and make none:',
        'the brief is the work, what here or in a procedure needs a record does not apply, and what you would record, a blocker included, goes in your reply or a file it names.',
      ], id);
    }
    all(role(host, 'thinker'), ['That holds your plan, findings or report; change nothing else.'], 'thinker');
    all(role(host, 'worker'), ['Report what you changed and, for each outcome asked for, whether it was shown and by what.'], 'worker');
    all(role(host, 'verifier'), [
      'Assess what it names (files, a diff or a document) against what it asks or, lacking criteria, what the result claims,',
      'name the version read: a commit or paths, saying when uncommitted.',
    ], 'verifier');
  });

  test(`${host} producing and assessing roles consult the host's skills as part of their responsibility`, () => {
    for (const id of ['thinker', 'worker', 'verifier']) {
      const content = role(host, id);
      const responsibility = content.slice(content.indexOf('## Responsibility'), content.indexOf('## Boundaries'));
      all(responsibility, [
        'Before substantive work, look at the skill descriptions this host exposes',
        "Consulting the host's catalogue is expected; do not search other locations or install skills.",
        'Applying a skill matters, not loading it.',
      ], id);
      all(content, ['practice, not permission', 'If a skill named to you is missing, say so'], id);
    }
    assert.match(role(host, 'worker'), phrase('Look again when the work changes, for example a build turning into debugging.'));
  });

  test(`${host} roles each record under an actor of their own, never one chosen to dodge a producer`, () => {
    for (const id of ['thinker', 'worker', 'verifier']) {
      const content = role(host, id);
      all(content, [
        `\`<name>@${host}\`: the id of the agent host you run in`,
        'and your role, or the specialist name you were started as',
        `(for example \`security-reviewer@${host}\`)`,
        'Two reviewers whose verdicts on one candidate must both stand never share an actor.',
        'Never choose a name to avoid matching a producer.',
      ], id);
      assert.doesNotMatch(content, /actor is fixed/, `${id} no longer fixes the actor per host`);
    }
    assert.match(role(host, 'verifier'), phrase('Assessing again a candidate your actor already assessed continues that assessment and replaces its verdict: do it once a change to the criteria, scope or evidence it judged bears on its findings, starting from those findings and naming as a limit any change you cannot see, never as a second try.'));
    for (const id of ['worker', 'verifier']) {
      assert.match(role(host, id), phrase('Record `model` only when the host reports it; otherwise leave it out.'), id);
    }
    assert.match(role(host, 'thinker'), phrase('Give the model only when the host reports it, and the level only when this file names the one you run at.'));
    assert.match(role(host, 'worker'), phrase('`host`, `model`, `level` and `at` are optional.'));
    all(role(host, 'verifier'), [
      'If yours is among the producers, you are not independent.',
      'A session that produced a candidate never accepts it under any actor; taking this role creates no independence.',
    ]);
    all(role(host, 'coordinator'), [
      "Never rename an actor to make a review independent.",
      "**Levels and models.** Where the host lists levels for a role, start the one the work calls for, as the entry command's `## Levels` says; choose no model otherwise.",
    ]);
    assert.doesNotMatch(role(host, 'coordinator'), /do not assign an actor/);
  });

  test(`${host} role-taking keeps both conditions explicit without manufacturing independence`, () => {
    all(role(host, 'coordinator'), [
      'For a small task where delegation would not help, you may switch to worker.',
      'Where nothing can start an agent, you may take any role yourself; being started by another agent is not such a case.',
      'Announce either change first, follow its preset, and record its actor',
      'Taking a role creates no independence: a session never accepts a candidate it produced, under any actor.',
      'the accepting actor must not be a recorded producer',
    ]);
    // The entry carries the coordinator's own wording rather than a second copy.
    all(entry(host), [
      'For a small task where delegation would not help, you may switch to worker.',
      'Where nothing can start an agent, you may take any role yourself; being started by another agent is not such a case.',
      'Announce either change first, follow its preset, and record its actor',
      'Taking a role creates no independence: a session never accepts a candidate it produced, under any actor.',
      'the accepting actor must not be a recorded producer',
    ]);
    assert.doesNotMatch(entry(host), phrase('you may switch to the `worker` role.'), 'no second copy of role-taking');
  });

  test(`${host} coordinator offers a draft of an unwritten project.md when started directly`, () => {
    all(role(host, 'coordinator'), ['offer a thinker draft of whatever is still unwritten'], 'coordinator');
  });

  test(`${host} a role started by another agent starts no agents, and the thinker alone may search`, () => {
    for (const id of ROLES) {
      all(role(host, id), [
        'If another agent started you, start no agents',
        'what you delegate would be invisible to it and recorded under the wrong actor',
      ], id);
    }
    const thinker = role(host, 'thinker');
    assert.match(thinker, phrase("Working alone, you may use the host's search helpers."));
    assert.doesNotMatch(thinker, /\*\*Start no agents/, 'no absolute ban on agents');
    const worker = role(host, 'worker');
    assert.match(worker, phrase('You need no authorization step, delegation, or prior command to begin.'));
    assert.doesNotMatch(worker, /no delegation/, 'what the worker does not need is not a ban on delegating');
    assert.match(role(host, 'coordinator'), phrase("Workers sharing one checkout collide, and disjoint files do not isolate whole-tree checks: give each writer its own copy, such as a git worktree, or run broad checks once they settle."));
  });

  test(`${host} statuses belong to whoever runs the roles, and a role working alone closes its own task`, () => {
    all(role(host, 'worker'), [
      'If a coordinator started you, record only `blocked` or `needs_context`, and leave other statuses to it.',
      'Working alone, set status yourself with `npx --no castwork task set`, and `done` only after lint shows the requirements met.',
    ], 'worker');
    all(role(host, 'coordinator'), [
      "Propose separate tasks linked by `depends_on` for independently finishable parts, never a split by size alone.",
      "**Statuses** are yours when you run the roles: a role records only `blocked` or `needs_context`; set the rest with `npx --no castwork task set`, and `done` when lint shows the requirements met.",
    ], 'coordinator');
    assert.doesNotMatch(role(host, 'coordinator'), /After a satisfying verdict/, 'done is not verdict-gated');
    assert.match(role(host, 'verifier'), phrase('You record a verdict, not a status'));
    assert.match(role(host, 'thinker'), phrase('Alternatives worth a record get a task each, as `task-record-contract` says, never candidates of one task.'));
  });

  test(`${host} worker reports criterion by criterion and follows the evidence rules`, () => {
    all(role(host, 'worker'), [
      'Append, by hand or with `npx --no castwork task add <id> candidate|evidence key=value ...`; never rewrite another entry',
      'go through the acceptance criteria one by one: shown or not shown, with the observation',
      'A partial showing is not shown: it goes under `## Blockers and decisions`, never as `pass`.',
      'one command per entry',
      '`exit_code` only for a single command you ran and saw',
      '`task lint` is not evidence about the candidate',
      'environment variable names, never their values',
      "a subset of a check under its own name, never the declared check's",
      'in UTC with `Z` or with an explicit offset',
      'run `npx --no castwork snapshot` after your last change and before your final evidence',
      'If you change anything afterwards, take a new snapshot',
      'If the CLI is not available, say so and record the candidate as a mutable label; never invent a reference.',
      'An authorization covers only the named action.',
      'A prerequisite that changes shared state or widens the scope is a new request: record `needs_context`',
      'After a step that costs minutes, say in a few lines what was seen, what it means and what is next: in your report to the coordinator, or in `## Current state` when you work alone, never as a new entry or section per run.',
      'A routine successful probe is a sentence in the body, or nothing',
      'an observation supporting acceptance or a finding stays candidate-bound evidence',
      "it is the coordinator's, and you update it only when the coordinator assigns that to you",
      "propose where it is kept, in the record under `## Blockers and decisions`: a `## Setup facts` line for `.castwork/project.md` when it holds for this repository,",
      "a line for `.castwork/local/setup.md` when it holds only on this machine; or the host's user-level instructions or a user skill when it holds beyond this project.",
      'Edit none of them unless the user asks.',
      'Read `.castwork/project.md` for the policy and `.castwork/local/setup.md` for facts about this machine, where they exist, searching it for the check, checkout and required inputs before running a check.',
    ], 'worker');
  });

  test(`${host} verifier writes only in the record, runs checks on the candidate, and assesses no moving name`, () => {
    const verifier = role(host, 'verifier');
    all(verifier, [
      "You write only in the task record (your assessment and the evidence of your own check runs), any findings file it links, and your runs' output in `.castwork/local/runs/`.",
      'Never write `candidates`.** If no candidate is recorded, say so and stop.',
      'a `tree:<sha>` snapshot, whose object exists here',
      "Assess a snapshot's contents, read with git, not the current working tree.",
      'A name such as `HEAD` or a branch is not the candidate',
      'ask for the commit id or a snapshot',
      "Run the declared checks yourself where the files in front of you are the candidate (lint reports no drift) or in an extracted copy, and record each run as evidence under your actor, failures included; confirm a long one's required inputs first, and return one that outlasts your round as `verification-evidence` says.",
      "Keep the project's declared working directory, paths, flags, environment and selection; a scoped variant is a different check and leaves the declared one unmet.",
      'Name an unclear or unavailable invocation.',
      "A run of a declared check an assessing actor recorded on an earlier candidate of this task, yours or another session's, you may cite the same way, never a producer's: independence is your judgement of the evidence, not a repeat of every command.",
    "the invocation is the same, and nothing outside Git it reads, such as installed dependencies, environment settings or a database's state, has changed, and neither its purpose nor the working policy needs a fresh observation; a citation you cannot confirm, where Git or a candidate's objects are unavailable included, leaves it unshown.",
      'When the change alters something other parts rely on, check those parts, or name that gap as a limit.',
      'Try to break it with inputs and conditions its evidence does not cover, such as malformed, hostile, or real data, where the risk warrants and authorization allows.',
      'When a test is the evidence that a defect is fixed, confirm in an extracted copy that it fails without the fix, such as on the previous candidate, or name that as a limit.',
    ], 'verifier');
    assert.doesNotMatch(verifier, /not registered/);
    assert.doesNotMatch(verifier, /signature changed/, 'the core criterion stays domain-neutral');
    assert.doesNotMatch(verifier, /Read-only on the result\.\*\* Change nothing/);
  });

  test(`${host} thinker returns findings, plans to the depth the work needs, and gives each phase a task`, () => {
    all(role(host, 'thinker'), [
      'Findings you return to the agent that started you are not a result.',
      'Decide whether a request fits your role before starting; if you decline part way, return what you already found.',
      'Declare requirements only where you mean them, under `requirements:`, as `task-record-contract` describes.',
      'A review that would help but is not required needs no requirement: name it in the plan and the coordinator starts it; decide, rather than leaving it optional.',
      'Say what would unblock the work, which role should act next and at which level, a higher level being a remedy only for a cause in the difficulty itself, what can proceed independently, and the precise owner decision, if any.',
      'A small task needs no written plan; a plan longer than its work is bookkeeping.',
      'if the plan has phases, give each phase its own task.',
      'The plan says how tasks fit together; each record, its part.',
    ], 'thinker');
  });

  test(`${host} coordinator delegates because it helps, names what a role needs, and diagnoses a stall`, () => {
    const coordinator = role(host, 'coordinator');
    all(coordinator, [
      'Delegate because it helps, not because a protocol asks.',
      'Delegation is one level: a role you start starts no agents, except a run in another CLI its brief assigns.',
      'turns a request into work, plans it, breaks it down,',
      'One started by name has its role already; only where the host cannot start one by name, tell it to read its role file first.',
      "When a delegate that may have written files fails or is cancelled, inspect and reconcile what it changed before anyone else writes.",
      "**The verifier.** Do not restate the worker's claims to it or restrict what it re-runs: where a writer shares its checkout, give it its own copy.",
      'When the work comes from a document, name it and the part.',
      "Name a skill, with what it is for, when the working policy asks for one or says the role's model does not pick skills, or the assignment is what it describes, such as an investigation; otherwise the role chooses.",
      'It can assess only a candidate that resolves, as `task lint` shows.',
      "At the end or a stop: verified state, which usable outcome the work moved or that none did, what is done and who accepted it, what was not assessed, how the work departed from the request, what is blocked on what and why, what proceeds within existing authorization, and only the user's calls; keep what you or the thinker decided without them apart from what needs them, with where each is recorded: they may overrule the first afterwards, and only the second waits on them.",
      "**Record a decision where it will be found again:** one that outlives the task in a decision record (`npx --no castwork decision new`), cited by the records it governs; one that settles only this task's next step under its `## Blockers and decisions`.",
      "Do not just retry, a `needs_context` included.",
      'A plain defect goes back to the worker.',
      "Report a role's model, effort, or variant as the host reports that run; without a report, from the generated agent file as it stood when you started the role, named as configured.",
      "Where the report, that file or the list you loaded differ, trace it: an `update` since this session began, such as for this machine's `.castwork/local/castwork.json`, explains a stale list and calls for no rerun unless the user asks; a run that differs from the file or route it was started with is a finding where it bears on the work. ## While roles run A running role is no reason to end your turn.",
      'which role or shape, its level where the host lists levels, the host a routed role goes to, and why now',
      "Uncommitted records and ignored files, such as `.env`, `.castwork/local/setup.md` and an installed CLI, do not pass between checkouts: the brief names the checkout whose task record is the one written, where the candidate is, and what that checkout lacks: required environment variables and their source, never values, setup facts searched for in `.castwork/local/setup.md`, and the CLI launcher; a copy of the record elsewhere points to that one rather than advancing on its own.",
      "**Fresh or resumed.** Start each round fresh, without inherited conversation, given the task id.",
      "Resume one only when the round continues its own last round on the same task, the worker with findings on the candidate it built, the verifier with the next candidate of that task, or the same one after only its record changed, the thinker answering its own question or writing its plan into records, and you read, before resuming, that its context is under about half of its model's window.",
      'Resume one only when the round continues its own last round on the same task',
      "Read its latest turn's context against that window where the host reports it for its latest round, such as that run's status or a state file beside its output, never its peak, an earlier round's figure or a count of tokens spent, and note where in `.castwork/local/setup.md`; a figure you did not read, or one the host does not report, means a fresh agent.",
      '## While roles run',
      'A running role is no reason to end your turn. Meanwhile do what neither waits on its result nor touches its candidate, files, or the environment its checks use:',
      "Meanwhile do what neither waits on its result nor touches its candidate, files, or the environment its checks use: update records from returned roles, prepare the next step, diagnose open failures, start independent work, gather the user's open decisions into one request.",
      "When nothing remains, end the turn and let the host wake you; where it cannot, follow the delegation capability's monitoring procedure rather than busy polling.",
    ], 'coordinator');
    assert.doesNotMatch(coordinator, /known not to pick/, 'no guessing from model names');
    assert.doesNotMatch(coordinator, phrase('Resume the same agent for its next round'), 'a fresh agent is the default, a resume the exception');
    assert.doesNotMatch(coordinator, /context is spent/, 'how full a context is gets read where the host reports it');
    assert.doesNotMatch(coordinator, /do not poll/i, 'a routed run without completion notification is still collected');
  });

  test(`${host} coordinator states when each shape is worth it, not only its name`, () => {
    all(role(host, 'coordinator'), [
      "A limit or stop the user set or supplied binds as written, whoever drafted it.",
      "**Straight through.** The default: one worker, and a verifier where its requirements or the thinker's plan name one.",
      "**Parallel independent work.** Tasks with no `depends_on` between them start together.",
      'Workers sharing one checkout collide, and disjoint files do not isolate whole-tree checks',
      'When the plan turns on an unknown, find out before committing',
      'each with one question; the thinker combines the findings into the plan.',
      "A larger unknown becomes a task whose result is findings.",
      "**Fan-out, then synthesize.** When a question splits into parts answerable apart, start a reader for each in one turn, the host's helper or a thinker, each with one question; the thinker combines the findings into the plan.",
      "**Competing alternatives.** When trying two approaches costs less than choosing wrong, try each against the same acceptance criteria, then choose once.",
      "**Multiple verifier lenses.** Correctness, security, or other lenses on one candidate run as verifiers in parallel, each under its own actor.",
      "**Adversarial challenge.** When a wrong assumption would be costly, ask a thinker or verifier for one bounded attempt to break it.",
      'each under its own actor',
      'When a wrong assumption would be costly, ask a thinker or verifier for one bounded attempt to break it. Not for routine work.',
      "The default: one worker, and a verifier where its requirements or the thinker's plan name one.",
      'Hand the work to the worker, a question about the work or its approach to the thinker, and an assessment of the candidate to the verifier.',
    ], 'coordinator');
  });

  test(`${host} the thinker is asked whenever the work comes into question, not only before it starts`, () => {
    const thinker = role(host, 'thinker');
    all(thinker, [
      'before it starts and whenever that comes into question: is this the right problem, and is the approach sound?',
      'When the plan, or work already under way, turns on something not yet known, find out first',
      'When a worker returns `blocked` or `needs_context`, a blocking finding questions the work rather than the candidate, or a plan is half done,',
      "Revise unstarted records a finding changes, saying why; changing what was asked is for the user.",
      "try once to break the approach, even of work that passed, and say if it held; breaking the candidate is the verifier's.",
      "For `needs_context`, answer what the repository and documents can, and narrow the rest to the user's decision.",
      'Conflicting verdicts alone do not establish an ambiguous criterion: compare candidates, evidence and findings first; where a worker and a verifier read a criterion differently, say where they diverge and clarify the record.',
      'Never rewrite an assessment: clarifying a criterion supersedes none, for one candidate only a later assessment by the same actor replaces it, and a new candidate needs its own.',
      'Asked for an audit, or a review of how completed work went, such as a phase or an abandoned attempt, review the work, not a candidate',
      'Answer with the question, the evidence, your conclusion or what is uncertain, and the next step.',
      '**Diagnosing a stall or a dispute.** Trace consequential stop claims to the contract, decisions and permitted evidence, separating observations from summaries and inferred restrictions, and say what current authority permits and what only the user can decide.',
      'When an uncertain cause changes the next action, inspect the implementation or procedure, compare outliers and baseline evidence, checking that a baseline ran the code it names, and choose a cheap, authorized probe whose outcomes tell the explanations apart; reuse established evidence, and do not investigate a clear blocker merely to complete a checklist.',
      'do not investigate a clear blocker merely to complete a checklist',
      'Distinguish a contradictory requirement from an unavailable prerequisite or an action not currently authorized',
      'Count actual recorded attempts, not candidates.',
      'Conflicting verdicts alone do not establish an ambiguous criterion',
      'Say what would unblock the work, which role should act next and at which level, a higher level being a remedy only for a cause in the difficulty itself, what can proceed independently, and the precise owner decision, if any.',
      "Judging the approach is yours; assessing the candidate is the verifier's.",
    ], 'thinker');
    assert.doesNotMatch(thinker, phrase('or judge it'), 'judging the approach is not forbidden');
    all(role(host, 'coordinator'), [
      "Signs of a stall: a blocking finding that questions the work rather than the candidate, such as a criterion read two ways, the first time it appears; repeated `needs_revision` on one criterion; a fix that brings a new defect of the same kind or next to it, even as findings shrink; a round returning neither work nor a named blocker; an intermittent failure several roles have seen, which a pass in isolation does not explain; a cause explained only by a category such as environmental, flaky, known, pre-existing, or busy; and work that moves while what it should reach does not, such as rounds spent around an acceptance check, or the phase's use of its result, that never runs.",
      'with its own fresh context and model',
      'Investigate a cause progress depends on',
      "Investigate a cause progress depends on; a category or an owner's disposition establishes no mechanism.",
      'A workflow you write returns unresolved causes and changed approaches to your judgement; its end returns the problem to you, not a decision to end the work.',
      'Do not invent a retry count as the reason to stop.',
      'Run that check once it can tell you something and authorization allows, and reproduce a costly failure cheaply where practical before paying for another run.',
    ], 'coordinator');
    assert.doesNotMatch(role(host, 'coordinator'), phrase('with the thinker or the user rather than retrying'), 'the coordinator may resolve a stall itself');
    assert.doesNotMatch(role(host, 'coordinator'), phrase('rather than thinking alone'), 'one rule for when the thinker is asked');
    const start = entry(host);
    all(start, [
      "So is a question you can answer by pointing at something written, such as a record, a decision, the working policy, the thinker's plan, or lint output, or settle with a quick read-only look; give that answer directly unless the user or working policy asks for another perspective.",
      "A plain defect goes back to the worker.",
      "Before routing a blocking finding on a consequential criterion, one that shapes the design or its cost, name where that criterion came from: the user's words or decision, a project document, or the agents; the record that holds it is not a source. One the agents added or tightened, which the user never confirmed, goes to a fresh thinker before the worker, even beside plain defects: whether the work needs that criterion, and the cheapest observation that would show it does not, come first. The plain defects go to the worker meanwhile, unless that answer could change them.",
      "A finding the verifier records as not blocking is follow-up work, not another round: name it in the closing state and bring it to the thinker when it next plans.",
      "A question that needs an argument goes to the thinker, gathered into one request: a cause not established, a criterion read two ways, a choice between approaches with different consequences, a finding that changes later steps, a scope question the request may already settle.",
      "Investigate a cause progress depends on; a category or an owner's disposition establishes no mechanism.",
      'A workflow you write returns unresolved causes and changed approaches to your judgement; its end returns the problem to you, not a decision to end the work.',
    ], 'entry');
    assert.doesNotMatch(start, phrase('consider the thinker when deeper investigation'), 'the entry no longer keeps an older copy of when to ask the thinker');
    for (const content of [role(host, 'coordinator'), start]) {
      all(content, [
        "Diagnosis with information and resources already authorized needs no approval.",
        "A proposal grants nothing; a fix or another run within scope is an engineering call, and access and spending keep their boundaries.",
        "Honor explicit stops; an instruction narrows only what it names, and covers what the records' plan puts under its words: where you read it more narrowly, say in your reply what that leaves out.",
        "So is a question you can answer by pointing at something written, such as a record, a decision, the working policy, the thinker's plan, or lint output, or settle with a quick read-only look; give that answer directly unless the user or working policy asks for another perspective.",
        "A plain defect goes back to the worker.",
        "Before routing a blocking finding on a consequential criterion, one that shapes the design or its cost, name where that criterion came from: the user's words or decision, a project document, or the agents; the record that holds it is not a source. One the agents added or tightened, which the user never confirmed, goes to a fresh thinker before the worker, even beside plain defects: whether the work needs that criterion, and the cheapest observation that would show it does not, come first. The plain defects go to the worker meanwhile, unless that answer could change them.",
        "A finding the verifier records as not blocking is follow-up work, not another round: name it in the closing state and bring it to the thinker when it next plans.",
        "A question that needs an argument goes to the thinker, gathered into one request: a cause not established, a criterion read two ways, a choice between approaches with different consequences, a finding that changes later steps, a scope question the request may already settle.",
        'A failed check, blocking verdict, or stopped workflow does not mean no authorized next step remains: consider permitted diagnosis or independent work.',
      ], 'diagnosis boundaries');
    }
    assert.doesNotMatch(start, phrase('before another round'), 'the thinker is an option, not a required step');
    all(role(host, 'coordinator'), [
      "At the end or a stop: verified state, which usable outcome the work moved or that none did, what is done and who accepted it, what was not assessed, how the work departed from the request, what is blocked on what and why, what proceeds within existing authorization, and only the user's calls; keep what you or the thinker decided without them apart from what needs them, with where each is recorded: they may overrule the first afterwards, and only the second waits on them.",
      "**Record a decision where it will be found again:** one that outlives the task in a decision record (`npx --no castwork decision new`), cited by the records it governs; one that settles only this task's next step under its `## Blockers and decisions`.",
      "A stop that leaves a choice the plan does not settle, such as between ways forward or whether to accept a shortfall, goes to the thinker first, for the path, where current authority ends, and a recommendation beyond it.",
      'A path within authority you take, telling the user; do not ask whether to proceed.',
      "In their terms, say what changes for them, the risk and cost, and what proceeds after their answer; the technical terms stay in the record.",
      'Settle the cause the evidence allows, then ask for the path, not the step: one request for what remains, up front from the plan where there is one.',
      'A stop the plan sets returns to the thinker.',
    ], 'stop report');
  });

  test(`${host} the coordinator answers what is written, sends arguments to the thinker, and asks the user once for permission`, () => {
    const coordinator = role(host, 'coordinator');
    all(coordinator, [
      '## Who answers a question',
      'Traffic is yours: who acts next, in what shape, on which record and when, statuses from lint, and what reaches the user.',
      "So is a question you can answer by pointing at something written, such as a record, a decision, the working policy, the thinker's plan, or lint output, or settle with a quick read-only look; give that answer directly unless the user or working policy asks for another perspective.",
      "A plain defect goes back to the worker.",
      "Before routing a blocking finding on a consequential criterion, one that shapes the design or its cost, name where that criterion came from: the user's words or decision, a project document, or the agents; the record that holds it is not a source. One the agents added or tightened, which the user never confirmed, goes to a fresh thinker before the worker, even beside plain defects: whether the work needs that criterion, and the cheapest observation that would show it does not, come first. The plain defects go to the worker meanwhile, unless that answer could change them.",
      "A finding the verifier records as not blocking is follow-up work, not another round: name it in the closing state and bring it to the thinker when it next plans.",
      "A question that needs an argument goes to the thinker, gathered into one request: a cause not established, a criterion read two ways, a choice between approaches with different consequences, a finding that changes later steps, a scope question the request may already settle.",
      'Its answer covers the steps it names; return when the work departs from it.',
      'Asking the thinker hands over that question, not the coordination.',
      'Which option to recommend, and whether the user needs asking at all, are the thinker\'s to answer before you ask them',
      "Which option to recommend, and whether the user needs asking at all, are the thinker's to answer before you ask them, except for a call a second reviewer names.",
      "A running role's question is routed the same way: answer what is written and grants within its scope yourself; a limitation to accept, a condition to read one way, or a design to choose goes to the thinker first, asked whether the outcome needs it before how to build it, and never designed by you; where the role cannot wait, have it stop its round cleanly and resume it with the answer.",
      "Bring one recommendation, the thinker's, citing where it gave it, never a menu of your own and never asking the thinker as their option",
      'a permission with no alternative, or a fact only they hold, needs no thinker.',
      "Look for it in the decisions and records before asking: a brief of yours that contradicts a recorded decision is yours to correct.",
      "Check a role's finding against its source once before relaying one that would change what you ask; take a case's status in JUnit, JSON or similar from a parser for that format, or leave it unverified.",
      "one request for what remains, up front from the plan where there is one. A question asked stays asked.",
      'Before you say where a candidate stands or ask the user to accept it, read it fresh with `task lint`, name it, and correct an earlier claim you find wrong.',
      'At the end or a stop, check each unapplied proposal for where a fact is kept against its source; a cause not established stays worded as unresolved.',
      'Apply those for `.castwork/local/setup.md`, `## Setup facts`, or a `## Checks` line for a check not yet named, yourself, updating the entry for the same requirement rather than adding another, and say what changed.',
      "Bring once, with place and wording, those for `## Working policy`, including any line on who runs what or how work is split, sized or briefed, even one a measurement prompted, and those that change what a named check runs; those for a place outside this project, such as the repository a role's guidance comes from, are the user's to take there.",
      "**Reviews of how the work went.** When a phase reached its acceptance, work was cancelled, stopped or paused after rounds that did not converge, or a shape or level had its first deliberate trial here, offer in one line a thinker review, naming the occasion; start it unasked only where the working policy says to, never after ordinary tasks or pauses.",
      "Dropping a planned review or check no requirement or working policy demands is your choice, told with its risk; a required one stays until the user changes it.",
      "**What a user's decision binds:** what they committed to, such as an outcome, a guarantee, a risk they accepted, or a scope, and every limit they approved or supplied, such as a cap, a coverage requirement or a stop on failure, cited where they set it; a method only where they chose it or a declared requirement or the working policy demands it.",
      "the thinker file says when such a method may change, and the thinker answers where that is unclear.",
      '`.castwork/local/setup.md` if it exists',
      "At the end or a stop: verified state, which usable outcome the work moved or that none did, what is done and who accepted it, what was not assessed, how the work departed from the request, what is blocked on what and why, what proceeds within existing authorization, and only the user's calls; keep what you or the thinker decided without them apart from what needs them, with where each is recorded: they may overrule the first afterwards, and only the second waits on them.",
      "**Record a decision where it will be found again:** one that outlives the task in a decision record (`npx --no castwork decision new`), cited by the records it governs; one that settles only this task's next step under its `## Blockers and decisions`.",
      "Cite a verdict by its actor from that candidate's own assessments; where it has none, say so, with the risk if the last was blocking.",
      'When the user accepts a failing check, change the requirement to exactly what they accepted, citing their decision and keeping the failed evidence: a disposition is a decision, not a check that passes.',
      "If you find yourself changing the result, running its declared checks, or writing an entry under another role's actor, you have changed roles without saying so, even where a setup fact or plan says to: correct it, and keep what you ran under your own actor, rerunning none just for another.",
      "When the user's instructions exclude delegation, take the roles yourself whatever the task's size, and say how you read such an instruction before you start any agent.",
      'check the name resolves.',
      "and the checks the thinker's plan names for it.",
      "When a delegate that may have written files fails or is cancelled, inspect and reconcile what it changed before anyone else writes.",
      "**The verifier.** Do not restate the worker's claims to it or restrict what it re-runs: where a writer shares its checkout, give it its own copy.",
      "Signs of a stall: a blocking finding that questions the work rather than the candidate, such as a criterion read two ways, the first time it appears; repeated `needs_revision` on one criterion; a fix that brings a new defect of the same kind or next to it, even as findings shrink; a round returning neither work nor a named blocker; an intermittent failure several roles have seen, which a pass in isolation does not explain; a cause explained only by a category such as environmental, flaky, known, pre-existing, or busy; and work that moves while what it should reach does not, such as rounds spent around an acceptance check, or the phase's use of its result, that never runs.",
      'which a pass in isolation does not explain',
    ], 'coordinator');
    assert.doesNotMatch(coordinator, phrase("the thinker's where judgement went into it"), 'the coordinator does not decide for itself whether a recommendation needed the thinker');
    assert.doesNotMatch(coordinator, phrase('Recommend an answer for each'), 'at a stop the recommendation is the thinker\'s, not the coordinator\'s own');
    all(role(host, 'thinker'), [
      "When a change can move a runtime or real-data target, check the changed candidate against that target before the final declared checks.",
      "**Checks per step.** Focused checks while a correction is under way, where the working policy allows; the declared ones on the final candidate.",
      "Name the user's calls the plan foresees, as defined below, and the questions it leaves open, each with one recommendation, so the user is asked once, when the plan is agreed; settle the rest yourself as the work unfolds.",
      'A stop you set names what would show the approach wrong, such as a case it misses, a contract it breaks or a cost beyond its resources, not another instance it covers; it returns the work to you to re-plan, and goes to the user only where what follows is their call.',
      "When the path stops converging, or converges only at a cost out of proportion to what it protects, step back, as below, rather than planning another round around it.",
      'When fixes keep exposing defects next to the last one, name the rule they share and frame one correction that covers it.',
      'Where the evidence allows, settle the steps that follow too.',
      'Say whether the path needs the user.',
      "Where that reviewer names a call of the user's that you would not bring, keep it a call rather than settling it: give your recommendation and its view side by side, for the coordinator to bring.",
      "**Each call that remains** gets its options with one recommended answer first, in the user's terms: the commitment it changes, what changes for them and the risk and cost, and what proceeds meanwhile, which the coordinator can bring as it is, keeping the technical terms in the record.",
    ], 'thinker');
    all(entry(host), [
      "When the user's instructions exclude delegation, take the roles yourself whatever the task's size",
      "When that work will need the user's calls along the way, ask for the whole path in the same request: what is already authorized and the calls it will need, from the thinker's plan where there is one.",
      'The coordinator role says how to delegate, when to take a role yourself, and who answers which question; this command says how to orient, continue, pause, and route a role to another host.',
      "Where this host's tool for starting a role passes on your conversation unless told otherwise, as Codex's `fork_turns` does, start each fresh role with none of it: the record and your brief are the handoff.",
      'Date it from the clock',
      'Check what it says about a candidate against `task lint` before you write it.',
      'A working-policy line naming a model or host for a role is not a route: `castwork.json` sets those, through `role_routes`, `role_settings` and `role_levels`, and `.castwork/local/castwork.json` sets one person\'s own. Say so, and offer to move it to the one that fits.',
      'The route is the project\'s, or this machine\'s, standing request for that separate process; it authorizes nothing else.',
    ], 'entry');
  });

  test(`${host} the user is brought only their calls, and the thinker decides the engineering ones`, () => {
    for (const content of [role(host, 'coordinator'), entry(host)]) {
      all(content, [
        "**Bring the user only their calls.** These are the user's: what the work delivers, such as its scope, acceptance or product direction, including dropping or deferring a requirement;",
        'what cannot be undone or leaves the project, such as changing real data, deleting what the work did not create, or pushing, publishing or releasing, unless the working policy allows it;',
        'spending or access beyond what is agreed; what only they know or hold; and whatever the working policy reserves.',
        "Everything else is engineering: the approach, a compatibility correction, a fix to an instrument or a test, another round within the work's scope, how to read a condition.",
        'The thinker decides what needs an argument; carry out its decision and tell the user what was decided.',
        "**A second reviewer.** Where the working policy names one for such calls, ask it as well as the thinker; the thinker combines both views, choosing where they differ rather than adding both views' conditions.",
        'An instruction on how the user wants to be consulted outlives the session only once written down: propose it for `## Working policy`, in their words, in the reply where they give it, and carry on under it meanwhile, for this session only until they approve.',
      ], 'coordinator');
      assert.doesNotMatch(content, phrase('Ask the user when the work goes beyond what they asked for'), 'the user is asked for their calls, not for anything not named');
    }
    all(role(host, 'thinker'), [
      "**The user's calls** are what the work delivers, such as its scope, acceptance or product direction, including dropping or deferring a requirement;",
      'what cannot be undone or leaves the project; spending or access beyond what is agreed; what only they know or hold; and what the working policy reserves.',
      'Everything else is engineering, and yours to decide: decide it rather than turning it into a question,',
      "and weigh a second reviewer's view when you are given one, saying where you differ and why.",
      "A choice that changes future work is recorded, as a decision record when it outlives the task.",
    ], 'thinker');
    assert.doesNotMatch(role(host, 'thinker'), phrase('A choice that changes future work is a decision for the user'), 'a durable engineering choice is not the user\'s for being durable');
    assert.doesNotMatch(entry(host), phrase('relay its open questions to the user'), "a delegate's questions are routed like any other");
    assert.doesNotMatch(entry(host), phrase('ask the user where it lives'), 'a lasting plan has a default home');
    all(entry(host), [
      'Ask only for the user\'s calls, as the coordinator role lists them, such as a description that leaves open what the work delivers, or a step that cannot be undone.',
      'When the user says to continue, carry on with the step you proposed and what the records and the plan name after it; ask again only for their calls.',
      'Your own bookkeeping, such as Current state, statuses, and reconciling the records with the workspace, needs no permission.',
    ], 'entry');
  });

  test(`${host} entry command carries the coordinator role, so a coordinator started from it needs no separate read`, () => {
    const text = entry(host);
    all(text, ['Read `coordinator`, unless this command carries its text under `## Coordinator`'], 'entry');
    const start = text.indexOf('\n## Coordinator\n');
    assert.ok(start > text.indexOf('### Routes from this host'), 'the coordinator follows the routes');
    const section = text.slice(start);
    all(section, [
      'You keep the work moving and the user informed.',
      '### Who answers a question',
      '### While roles run',
      '### Procedures',
      '`decision-capture`',
    ], 'entry coordinator');
    assert.doesNotMatch(section, /^# /m, 'the role sits under the command, one heading level down');
    assert.doesNotMatch(section, /^Procedure skills:/m, 'the procedure line is replaced by the linked list');
    assert.ok(!section.includes('<host>'), 'the host id is written in');
    if (text.includes('## Argument')) assert.ok(text.indexOf('## Argument') > start, 'the argument still closes the command');
  });

  test(`${host} roles choose a shape before work starts, where the choice is made`, () => {
    const coordinator = role(host, 'coordinator');
    all(coordinator, [
      "When the user accepts a failing check, change the requirement to exactly what they accepted, citing their decision and keeping the failed evidence: a disposition is a decision, not a check that passes.",
      "**Decide what happens next**, which role does it, in what shape, and on which host: your judgement, in no prescribed order; invoke one role, several at once, or none.",
      '`report`\'s Changes line shows it: many lines in `.castwork/`, few elsewhere, tests and documents included. Have a worker or the verifier record a reused check under its own actor, citing the original run where `verification-evidence` and the working policy allow; before ordering a run only for a missing evidence entry, reuse an eligible one, such as an unaffected earlier run or a larger run\'s stage. ## Choosing the shape Choose a shape before each batch; shapes combine, and none is a loop to repeat.',
    ], 'coordinator');
    const shapes = coordinator.indexOf('## Choosing the shape');
    const delegating = coordinator.indexOf('## Delegating');
    assert.ok(shapes >= 0 && delegating >= 0, 'both sections are generated');
    assert.ok(shapes < delegating, 'shapes come before delegating');
    all(role(host, 'thinker'), [
      '**Planning.** Decide how to approach the work before anyone starts on it: the order of the steps, what depends on what, which steps can proceed in parallel, alternatives worth trying, the risks and open questions, and what to try first so a wrong assumption surfaces early.',
    ], 'thinker');
    all(entry(host), [
      'Before anything starts, choose its shape from the `coordinator` role file.',
      'Straight through is the default for small, clear work.',
      'Name the shape when you announce what starts.',
    ], 'entry');
  });

  test(`${host} entry command stays out of named roles, orients once, and knows how to pause`, () => {
    all(entry(host), [
      'You already have this text; do not load the `castwork` skill again.',
      'Orient in proportion to the request, and only once',
      "Judge it from where the work is meant to finish, such as a phase's acceptance: what still stands between here and there, what the rest waits on, and whether recent rounds and decisions moved that or only the work around it.",
      "When records keep moving and the work's finish does not, say so and propose what would move it, such as running the acceptance check, a thinker step back from the phase, or asking the user to close a task whose further rounds would not.",
      'A running role is no reason to end your turn.',
      'enough to locate the work, not the whole document',
      'If it is missing, empty, or still the scaffold `setup` wrote, in whole or in part, say so and offer to have the `thinker` draft it',
      "what is written there changes only with the user's say-so",
      'ask only when the gap affects the work',
      'One started by name has its role already; only where the host cannot start one by name, tell it to read its role file first.',
      "Name a skill, with what it is for, when the working policy asks for one or says the role's model does not pick skills, or the assignment is what it describes, such as an investigation; otherwise the role chooses.",
      'Delegation is one level: a role you start starts no agents, except a run in another CLI its brief assigns.',
      "Propose separate tasks linked by `depends_on` for independently finishable parts, never a split by size alone.",
      "**Statuses** are yours when you run the roles: a role records only `blocked` or `needs_context`; set the rest with `npx --no castwork task set`, and `done` when lint shows the requirements met.",
      'a task can go straight from a worker to done when its requirements allow',
      "Never rename an actor to make a review independent.",
      "**Levels and models.** Where the host lists levels for a role, start the one the work calls for, as the entry command's `## Levels` says; choose no model otherwise.",
      'count on them only in a new session',
      'Claude Code reloads role files in an existing `.claude/agents/` for the next role it starts',
      "and Pi's `pi-subagents` reads `.pi/agents/` at each native role launch; this session's own instructions stay as they were, its routes and its list of levels and models included, until a new session.",
      'Add only what the record does not say: no status but `blocked` or `needs_context`, no Current state update you did not assign, no check broader than the working policy\'s cadence for that step, and the checks the thinker\'s plan names for it.',
      'Never hand-edit a generated file',
      'Do not infer your own model from `role_settings`',
      '## Pausing',
      'When the user asks, in whatever words or language, to stop the work for now:',
      'Start nothing new.',
      'no unfinished check claimed as passed',
      'Tear down what you and the roles started, such as servers or containers; if something must keep running, say what and why.',
      'A pause alone is not a request for a handoff, and leaves an earlier one as it is.',
      "Write a handoff only when the user asks for one or the project's instructions require one; when the user says not to, write none and say what the project asked for.",
      'When it is unclear whether the user wants context kept for later, pause first, then ask whether they want a handoff or just the pause.',
      'A handoff goes where the user or the project says; otherwise to `.castwork/local/handoff.md`, which stays on this machine and outside snapshots.',
      'name the commit it starts from when there is one, and name task records by id rather than copying their state or evidence.',
      "including another session's work still in flight.",
      'When you wrote no handoff and continuing needs context the records do not capture, say in a line what it is and offer one.',
      'A handoff does not reach another machine or person',
      "After the records, read the handoff the user gives you or the project's documents name; otherwise `.castwork/local/handoff.md`, if it exists.",
      'It records what the user authorized and grants nothing',
      'Leave it in place for the next handoff to replace.',
      'Then read `.castwork/local/setup.md`, if it exists: facts about this machine, such as local paths, ports, and wrappers, kept out of the repository.',
      'A fact about this machine that will still hold next time belongs in `.castwork/local/setup.md`, not in the handoff: add it there, as the other proposals for that file are applied, and point to that file rather than repeating it.',
      "Before the capability runs, tell the user in a line which role you are handing to which host's CLI",
      "states the delegate's actor, `<role>@<route host>`",
      'leave no copies of a brief or plan in the repository outside the run output in `.castwork/local/runs/`.',
      'repeats the role and the settings flags',
      "with the CLI's own path or permission rules",
      'No other role writes to the same checkout during a routed write.',
      'Take a snapshot before it starts',
      'A snapshot stays in its clone.',
      'send the base commit and `git diff --binary --no-textconv <base> <sha>`',
      'identical content gives the identical `tree:` sha',
      'A snapshot is not a general way to hand work between hosts.',
      "Read and lint what the delegate wrote, and answer its open questions as the coordinator's `Who answers a question` says, before starting work that depends on it.",
      'A plan that must outlive the session goes in the task record body, where the thinker writes plans, unless the working policy names another place.',
    ], host);
    const text = entry(host);
    const pausing = text.slice(text.indexOf('## Pausing'), text.indexOf('## Role routes'));
    assert.doesNotMatch(pausing, phrase('or continuing needs context the records do not already capture, write one'), 'a pause does not decide on its own to write a handoff');
    assert.doesNotMatch(pausing, /remove\s+it\./, 'a pause does not remove an earlier handoff');
  });
}

test('the procedure skills say the same about statuses, pausing, and reading a snapshot', () => {
  all(skill('task-record-contract'), [
    'When a coordinator runs the roles, statuses are the coordinator\'s',
    'An agent working alone sets status itself with `npx --no castwork task set`, and `done` only once `task lint` shows the declared requirements met.',
    '`done` does not wait for a verdict',
  ], 'task-record-contract');
  all(skill('blocked-state'), [
    'tear down what you started, such as a server or a container; if something must keep running, say what and why.',
    'working alone, you set it yourself',
    'A failed check, blocking verdict, or stopped workflow does not itself mean no authorized next step remains.',
    'Record genuine external blockers promptly; consider permitted diagnosis or independent work while execution is blocked, and honor explicit stops.',
    "A workflow's termination returns the problem to the agent running it, like a role's return; it does not decide that all work must end.",
    'pursue diagnosis within existing authority',
    'Diagnosis using information and resources already authorized for the task needs no further approval.',
    "A proposal grants no authority of its own: a fix or another run within the work's scope is an engineering call, and access and spending keep their existing boundaries.",
    'Honor explicit owner budgets; do not invent a retry count as the reason to stop.',
    'only the calls that are theirs: what the work delivers, what cannot be undone or leaves the project, spending or access beyond what is agreed, what only they know or hold, and what the working policy reserves.',
    'Everything else is an engineering call, settled without them.',
    'Give a recommended answer for each of their calls in their terms, what changes for them and the risk and cost, and keep the technical terms in the record.',
    "When a coordinator runs the roles, a choice reaches the user with the thinker's recommendation, and a path the thinker finds within current authority is taken, not asked about.",
    'Prepare what existing authority permits before asking',
    'Keep temporary proposals in the task body; use a separate decision record only when the choice outlives the task, and distinguish a proposal from an accepted owner decision.',
  ], 'blocked-state');
  const assessment = skill('assessment');
  all(assessment, [
    'Two reviewers whose verdicts on one candidate must both stand never share an actor',
    'assessing again a candidate your actor already assessed, whichever session records it, continues that assessment and replaces its verdict: do it once a change to the criteria, scope or evidence it judged bears on its findings',
    'A finding answered by correcting the task record alone, which snapshots leave out, asks for no new candidate: say in the record what the correction changed and when',
    'A name such as `HEAD` or a branch is not the candidate',
    'The path must be absolute',
    'A snapshot exists only in the clone that took it.',
  ], 'assessment');
  assert.match(assessment, /GIT_INDEX_FILE=<tmp>\/index git read-tree <sha>/);
  assert.match(assessment, /GIT_INDEX_FILE=<tmp>\/index git --work-tree=<tmp>\/tree checkout-index -a/);
  assert.doesNotMatch(assessment, /\(`read-tree`, then/, 'no recipe that writes the real index');
  all(skill('verification-evidence'), [
    'A snapshot exists only in the clone that took it',
    '`candidate.moving_ref`',
    "Resolve a declared check to the project's actual invocation: working directory, paths, flags, environment and selection.",
    'Where an entry claims a particular guard or behaviour, keep the inputs it does not test valid, and say which cases or assertions decided the result and that they ran.',
    "A pass or a refusal that something else could have produced, such as another check refusing first or the test's own condition, does not show it.",
    'a narrower or modified command is a different check and leaves the declared one unmet.',
    'Matching baseline failures may establish non-introduction; they do not establish the cause.',
    'Do not require a fresh baseline run for every check or silently spend another run allowance.',
    'A pass in isolation shows a failure did not reproduce; it does not explain it either.',
    'it does not identify work kept in ignored paths',
  ], 'verification-evidence');
  all(skill('decision-capture'), [
    "An owner's choice that settles only this task's next step, such as whether to try again, goes in the task, quoted and dated.",
    "**Whose decision it is.** Quote the owner's words and date them.",
    'A reason, condition, or alternative you add is yours: say so.',
    "A condition that returns the work to the owner is a stop you schedule; add one only where what follows is the owner's call, and let any other stop return the work to the agent doing it, or to the thinker when a coordinator runs the roles.",
    'Record what the owner committed to, such as an outcome, a guarantee, a risk they accepted, or a scope, apart from the method, check, or proof chosen to meet it, and say whose choice the method was.',
    "Their decision binds the commitment, and a method only where they chose it themselves or a declared requirement or the working policy demands it; approving a decision that names the agents' method does not make it theirs.",
    'A method the agents chose, which no declared requirement or working policy demands, may change when the replacement keeps or tightens the commitment within existing authorization: an engineering call, recorded citing theirs, in the task when it settles only that task and otherwise in a decision record.',
    'One that weakens the commitment goes back to them.',
    "An owner's instruction on how they want to be consulted belongs in the working policy in `.castwork/project.md`, in their words, rather than in one record: propose the line, and it lasts beyond the session once they approve it.",
    'If their answer could select more than one option, ask before you record it.',
  ], 'decision-capture');
  all(skill('task-record-contract'), [
    'When the owner accepts a check that fails, change the requirement deliberately to exactly what they accepted. When they waive the whole check, remove it.',
    'When they accept known failures within it, replace it with a narrower check under its own name that excludes exactly those and still has to run and pass on the candidate, so a new failure still shows.',
    'Cite their decision under `## Blockers and decisions` and keep the failed evidence. A disposition is a decision, not evidence: declare no check that passes by restating it.',
  ], 'task-record-contract');
});

test('generated guidance keeps archives explicit, Current state with the coordinator and findings bounded', () => {
  for (const host of HOSTS) {
    for (const content of [entry(host), role(host, 'coordinator')]) all(content, [
      "`task archive <id>` moves earlier candidates' entries out when those lists make a record hard to work with; after archiving, or resuming an archived task, refresh Current state against both.",
      'after archiving, or resuming an archived task, refresh Current state against both.',
      "Propose separate tasks linked by `depends_on` for independently finishable parts, never a split by size alone.",
      "**Statuses** are yours when you run the roles: a role records only `blocked` or `needs_context`; set the rest with `npx --no castwork task set`, and `done` when lint shows the requirements met.",
    ]);
    all(role(host, 'verifier'), ['the contract item, observation and location, and why it blocks or accepts', 'not every file read or a restatement of earlier rounds']);
    all(role(host, 'coordinator'), ['Current state is yours', "from the roles' reports", 'or assign its update to one role, never two at once', 'It grants nothing.', 'Add only what the record does not say: no status but `blocked` or `needs_context`, no Current state update you did not assign, no check broader than the working policy\'s cadence for that step, and the checks the thinker\'s plan names for it.', "no check broader than the working policy's cadence for that step"]);
    for (const content of [entry(host), role(host, 'coordinator')]) assert.ok(!phrase('for a task you will work on over 100 KB run').test(content), `${host} still asks to archive every large record`);
  }
  all(skill('assessment'), ['the contract item, observation and location', 'Not a walk through every file read or a restatement of earlier rounds']);
  all(skill('verification-evidence'), [
    'Before starting a costly check, confirm its required inputs are available and usable where it will run,',
    'keeping any absence the check is meant to exercise; supply a missing one within scope, or record the check as unrun.',
    'is returned with its run identifier, log and exit-marker paths, estimated finish and who collects it, its result reported as pending.',
    'with a parser for its format, finding the exact case; one you cannot parse stays unverified.',
  ]);
  all(skill('verification-evidence'), ['A routine successful probe is a sentence in the body, or nothing', 'A snapshot holds that folder as the base commit has it, without what was written there since, so writing there never changes a candidate.']);
  all(skill('task-record-contract'), ["written from the roles' reports or assigned to one role at a time", '`task archive [<id>] [--check]`', 'A snapshot holds that folder, as it holds the records, as the base commit has it, without what was written there since']);
  all(skill('decision-capture'), ["Where it changes what a task may do or does next, that task's `## Current state` says so once the decision is recorded."]);
});

test('the skill description keeps a role started by name from loading the entry skill', () => {
  assert.match(readCommand().skill_description, /Not for a thinker, worker, or verifier that was started by name\./);
});

test('a routed role is listed with the actor it records', () => {
  const [routed] = generateHost('claude', {
    routes: [{ role: 'thinker', host: 'codex', label: 'Codex', role_file: '.codex/agents/thinker.toml', settings: {} }],
  }).filter((file) => file.path === '.claude/skills/castwork/SKILL.md');
  assert.match(routed.content, /`thinker` runs in Codex \(`codex`\)\. Role file: `\.codex\/agents\/thinker\.toml`\. Actor: `thinker@codex`\./);
});

test('report-first guidance prevents loading large entry lists just to discover record size', () => {
  for (const host of HOSTS) {
    for (const id of ROLES) {
      const content = role(host, id);
      assert.match(content, phrase('file size without loading its contents'), `${host} ${id}`);
      assert.match(content, phrase('before reading the task record'), `${host} ${id}`);
      assert.match(content, phrase('section-only reads on large files'), `${host} ${id}`);
    }
    assert.match(entry(host), phrase('file size without loading its contents'));
    assert.match(entry(host), phrase('before reading the task record'));
    assert.match(entry(host), phrase('section-only reads on large files'));
  }
});

test('no preset or entry command phrases a stall or a retry as a count', () => {
  const counters = [
    /\b(retry budget|at most \d+|after \d+ (attempts|tries|retries)|(two|three) (honest )?attempts)\b/i,
    /\b(second|third|twice|two)\b[\s\S]{0,40}(needs_revision|attempt|retr)/i,
  ];
  for (const host of HOSTS) {
    for (const content of [...ROLES.map((id) => role(host, id)), entry(host)]) {
      for (const counter of counters) assert.doesNotMatch(content, counter, host);
    }
  }
  // The widened check catches ordinal wording such as the stall rule used to have.
  assert.match('A second `needs_revision` on the same criterion', counters[1]);
});

for (const host of HOSTS) {
  test(`${host} every role finds this machine's setup facts, and support goes in .castwork/findings/`, () => {
    for (const id of ['thinker', 'worker', 'verifier']) {
      assert.match(role(host, id), phrase('`.castwork/local/setup.md` for facts about this machine'), id);
    }
    assert.match(role(host, 'verifier'), phrase('Read `.castwork/project.md` for the policy and the commands its checks name'));
    for (const id of ['worker', 'verifier']) {
      assert.match(role(host, id), phrase('searching it for the check, checkout and required inputs before running a check.'), id);
    }
    assert.match(role(host, 'verifier'), phrase("confirm a long one's required inputs first, and return one that outlasts your round as `verification-evidence` says."));
    for (const id of ['worker', 'verifier']) {
      const content = role(host, id);
      assert.match(content, phrase('not ignored scratch or `.castwork/tasks/`'), id);
      assert.match(content, phrase('in `.castwork/findings/`, named after the task'), id);
    }
    assert.match(role(host, 'worker'), phrase('A file the task delivers, or a script a declared check runs, is part of the candidate: never there.'));
    all(role(host, 'worker'), [
      "pointing to the project's own documents when it needs more than a line and saying what they hold and when to read them",
      "the host's user-level instructions or a user skill when it holds beyond this project",
      "When the cause is a role's or a skill's own guidance, or how a Castwork command behaves, propose the change for the repository it comes from, never as an edit to its generated copy, and say in a workaround kept here meanwhile whose defect it works around.",
    ], 'worker');
    all(role(host, 'thinker'), [
      "A cause in a role's or a skill's own guidance, or in a Castwork command, is proposed for the repository it comes from, never as an edit to its generated copy",
      'Frame a call at what the user commits to, such as the outcome, a guarantee, or the risk they accept, not at the method that meets it.',
      "**Grants** of actions, such as changes on a host or live runs, are sized to the route the plan foresees, by the kinds of action, their caps and stops, not to the next single action, which returns the step after it to them; propose a one-shot limit only where a repeat could do harm.",
      "**What a decision binds.** The user's decision binds that commitment and every limit they approved or supplied, such as a cap, a coverage requirement or a stop on failure, cited where they set it, and a method only where they chose it themselves or a declared requirement or the working policy demands it, not because they approved a decision naming it or chose an option the agents drafted: a term the agents wrote that the user never approved or supplied, such as a number of attempts, a one-shot dispatch, a sequence, a frozen design, or a rule escalating after failed attempts, is yours to change however a record words it.",
      'A method the agents chose, which no declared requirement or working policy demands, may change when the replacement keeps or tightens the commitment within existing authorization: that is yours to decide, and a change that weakens the commitment goes back to them.',
      'Asked for an audit, or a review of how completed work went, such as a phase or an abandoned attempt, review the work, not a candidate',
      'The report goes in `.castwork/reviews/`, named for its date and occasion, such as `2026-10-20-phase-51.md`, opening with what it covers, a "Read when" line, the conclusion in a few lines, and a table of your proposals in the wording to apply, each with its place, whose approval it needs, and its status. ## Answering If what you find shows that the question you were given, or the step it serves, stands between the work and its outcome, such as a gate whose cost outweighs what it protects, or a proof run where the behaviour never runs, say so first, in a line, with the question you would ask instead: a finding, which widens nothing you may do.',
    ], 'thinker');
    assert.match(role(host, 'coordinator'), phrase("Their raw answers go in no record; a fact or decision you take from them is recorded with the source it rests on. They are not roles and need no actor."));
  });
}

for (const host of HOSTS) {
  test(`${host} a review of how completed work went is offered at its occasions and carried into the next plan`, () => {
    all(role(host, 'thinker'), [
      'before, during, or after the work',
      'reviews how completed work went',
      "read session transcripts only when the request names them, or, where the host keeps them, the parts that show why guidance covering a failure did not hold: a brief's word that they are unavailable is a claim to check.",
      'Distinguish observations from inferred causes, state material evidence gaps, and say what helped as well as what caused avoidable rework.',
      'say what helped as well as what caused avoidable rework.',
      "An earlier review's cause recurs only where this work's own evidence shows it.",
      "The verifier's level follows how hard the candidate is to assess and what a wrong acceptance would cost, not the worker's level.",
      "**Earlier reviews.** Before planning a phase, list `.castwork/reviews/` and read the reviews whose occasion or \"Read when\" fits; cite each that bears on this work in the plan, with the changes this work should use and how it will show whether they helped.",
      'reviewing an active blocker is diagnosis, not this.',
      'Before planning a phase, list `.castwork/reviews/` and read the reviews whose occasion or "Read when" fits; cite each that bears on this work in the plan',
      'A review of a phase covers the whole phase;',
      "naming whose it is to make and how later work would show whether it helped",
      'propose a `project.md` line naming the review to read before it. List every source you read.',
      'The report goes in `.castwork/reviews/`, named for its date and occasion, such as `2026-10-20-phase-51.md`, opening with what it covers, a "Read when" line, the conclusion in a few lines, and a table of your proposals in the wording to apply, each with its place, whose approval it needs, and its status. ## Answering If what you find shows that the question you were given, or the step it serves, stands between the work and its outcome, such as a gate whose cost outweighs what it protects, or a proof run where the behaviour never runs, say so first, in a line, with the question you would ask instead: a finding, which widens nothing you may do.',
    ], 'thinker');
    all(role(host, 'coordinator'), [
      "Bring once, with place and wording, those for `## Working policy`, including any line on who runs what or how work is split, sized or briefed, even one a measurement prompted, and those that change what a named check runs; those for a place outside this project, such as the repository a role's guidance comes from, are the user's to take there.",
      "**Reviews of how the work went.** When a phase reached its acceptance, work was cancelled, stopped or paused after rounds that did not converge, or a shape or level had its first deliberate trial here, offer in one line a thinker review, naming the occasion; start it unasked only where the working policy says to, never after ordinary tasks or pauses.",
      "Link it from the closing record's Current state, the decision that closed the work, and the handoff, and name it in the commit that applies its proposals.",
      "Bring its proposals in its own wording, never a second reviewer's in their place, and record each one's status in its table once the user answers. - **Cleanup.**",
      "**Produce nothing and assess nothing.** If you find yourself changing the result, running its declared checks, or writing an entry under another role's actor, you have changed roles without saying so, even where a setup fact or plan says to: correct it, and keep what you ran under your own actor, rerunning none just for another.",
    ], 'coordinator');
  });
}

for (const host of HOSTS) {
  test(`${host} run output stays on the machine, records close with a fresh state, and briefs fit the host`, () => {
    all(role(host, 'coordinator'), [
      'Closing a record, rewrite its Current state to the closing state, archive it if earlier rounds make it hard to work with, and read `report <id>` before you report it closed.',
      "Use one yourself where it fits your step.",
      "**A step back's or a second reviewer's brief** names the outcome it serves and the user's commitments in their own words, with the documents holding them, apart from options the agents drafted that the user chose, which bind what they deliver, not how; options it names are context, not the conclusions allowed, unless the user bounded the question. It points at the code and its tests as well as the records, allows a probe in a scratch copy within existing authorization and on isolated resources where the answer turns on how the product behaves, and rules out no conclusion: one that would change something the user approved comes back marked as their call.",
      "**Time and writes.** Where the host limits a run's length, size each assignment to fit, its setup, reading, checks and recording together, and give a check that cannot fit a run of its own, raising the limit where launches allow, or a detached start, deciding before it starts who watches for its end and who collects it. Never ask for a verdict before the checks it rests on finish.",
      'required environment variables and their source, never values,',
      "**Fresh or resumed.** Start each round fresh, without inherited conversation, given the task id.",
      "Their raw answers go in no record; a fact or decision you take from them is recorded with the source it rests on. They are not roles and need no actor.",
      "**Keep records current.** When roles are coordinated, Current state is yours: rewrite it in place, about fifteen lines, from the roles' reports and from the user's decisions and stops where they change what is authorized or what comes next, what holds now first and attribution after, citing restrictions by decision id and source pointer; or assign its update to one role, never two at once.",
      'Never ask for a verdict before the checks it rests on finish.',
      'the candidate, the task record, a findings file, run output in `.castwork/local/runs/<task>/`, scratch;',
      'Ask for a linked file only where a failure, an acceptance or a reproduction rests on it.',
      "Pass no separate reply path, such as a launch's `output` file, to a role writing repository files, a review or findings included: the host may tell it to write its result only there.",
      "A process started outside the host's delegation, such as a detached check a returned role left running, a long check or another CLI, wakes no one: never end your turn waiting on one.",
      "Where its result is needed, start a collecting role whose limit covers its expected end, so its return wakes you, or stay in the turn checking its exit marker in short, timed waits; one ending without a marker or past its estimate, check and resolve or report.",
      "Where only the user can unblock the next step, say what is still running, when it should end and who collects it.",
      "Set an explicit timeout on every shell call whose tool takes one, a few minutes for a read: one that never returns blocks every role's return.",
      "Before output that can hold credentials, such as a container's environment, reaches the session, select only the non-secret fields the step needs, and where the question is whether a credential is set, report only that it is: a value printed in a session is exposed.",
      'Before a close, do what the user asked in this session to happen first, on records opened since as well, naming the review that covered the candidate where they asked for one.',
      "take a case's status in JUnit, JSON or similar from a parser for that format, or leave it unverified.",
    ], 'coordinator');
    all(role(host, 'thinker'), [
      "Choose the simplest approach that meets the full outcome, and explain a new mechanism where its cost or alternatives materially affect the decision.",
      "**Probe the proof and the design first.** Before work that rests on how it will be proven, such as an instrument, a fixture's lifecycle, a time budget, or every consumer of a changed shape, have the cheapest observation that could show that approach or proof wrong run first.",
      "Say whether each threshold is the user's requirement or the agents' choice.",
      'An observation planned to show a behaviour names what a run that never performs it would give, such as a refusal, empty data, or calls made one after another, and accepts none of them.',
    ], 'thinker');
    all(role(host, 'worker'), [
      "Where a result claims a particular guard or behaviour, say which cases or assertions decided it and that they ran: a pass or refusal that something else could have produced, such as another check refusing first or the test's own condition, does not show it.",
      'When you change something other code uses, such as a shared helper, fixture or data shape, find its users and run their checks among your focused ones, not only the tests of the files you edited; name any you could not run.',
      'a snapshot holds that folder as the base commit has it, without what was written there since.',
    ], 'worker');
    all(entry(host), [
      '`--no` stops npx installing anything',
      'It does not keep npx off the network: in a checkout with no installed copy, such as a worktree, npx still asks the registry.',
      "Where the network is not allowed, add `--offline`, as in `npx --no --offline castwork report`, which may still run a copy installed globally or cached by an earlier npx.",
      'Where the copy matters, use the launcher a brief or `.castwork/local/setup.md` names, such as `node node_modules/castwork/bin/castwork.js`.',
    ], 'entry');
    assert.doesNotMatch(entry(host), phrase('it runs an installed copy and otherwise fails without a request'), '--offline does not guarantee the project\'s copy');
    const launcher = "otherwise run `npx --no castwork`, adding `--offline` where the network is not allowed, which may still run a global or cached copy rather than this project's.";
    for (const id of ['thinker', 'worker', 'verifier']) all(role(host, id), ['Run the CLI with the launcher your brief or that file names, if any; ' + launcher], id);
    all(role(host, 'coordinator'), ['Run the CLI with the launcher that file names, if any; ' + launcher], 'coordinator');
    assert.doesNotMatch(entry(host), phrase('`--no` keeps npx to the installed copy'), 'npx --no does not keep npx off the registry');
    all(role(host, 'worker'), [
      'What your runs produce, such as logs, exit and pid files, dumps, captures and one-off probe scripts, goes in `.castwork/local/runs/<task>/`, which Git ignores and snapshots leave out; an entry says what the run showed, so it reads without the file.',
      'where a failure, an acceptance or a reproduction rests on one, copy it in `.castwork/findings/`',
    ], 'worker');
    all(role(host, 'verifier'), [
      'Record it once the checks it rests on have finished; a checkpoint before that is a note in the body.',
      "Your runs' output goes in `.castwork/local/runs/<task>/`.",
      "copying a run's output there only where a finding rests on it.",
    ], 'verifier');
  });
}

for (const host of HOSTS) {
  test(`${host} a stall across a phase gets a step back, proof is sized to the work, and only the contract blocks`, () => {
    const wrongQuestion = 'If what you find shows that the question you were given, or the step it serves, stands between the work and its outcome, such as a gate whose cost outweighs what it protects, or a proof run where the behaviour never runs, say so first, in a line, with the question you would ask instead: a finding, which widens nothing you may do.';
    for (const id of ['thinker', 'worker', 'verifier']) all(role(host, id), [wrongQuestion], id);
    all(role(host, 'thinker'), [
      "**Stepping back.** Asked to step back, or when a stall's signs recur across a phase's tasks or across the rounds of one task, diagnose the phase or that task, not its next blocker.",
      "Start from what it is for, in the project's documents and the user's commitments, not from the current gate or proof; the documents can be part of the problem, so read them as what was planned, not as what must stand.",
      'Separate what the user committed to from the method, gates and evidence the agents chose: a dependency the result does not need is a choice, not a commitment, and so is a criterion the agents added or tightened that the user never confirmed, however the record words it.',
      'what to cancel, reorder, cut to a slice that delivers, or prove another way; what was spent is no reason to keep a path.',
      'Keep every criterion not met recorded as not met: nothing is relabelled as passed.',
      "Where the outcome itself is uncertain or needs reconsidering, close with one open question for the user in product terms, such as what someone can do with the work now and whether that is what they want next, which the coordinator brings with the calls; where it is settled and the simpler route lies within authority, say so, and the work carries on.",
      "A probe that ships and enables nothing is investigation, which a sequence that orders the building does not hold back, such as using the assembled result on a disposable instance behind a development-only switch; it stays within existing authorization, approved decisions and the working policy, on isolated resources, or it is the amendment to recommend.",
      "preferring fixtures made fresh for each run and thrown away to repairing a long-lived one or proving it unchanged, unless the behaviour needs representative existing state, such as an upgrade or a recovery, or the project requires otherwise;",
      "When a phase delivers something people use, plan a step that uses the assembled result as they would, the running product rather than each task's evidence, against what the phase is for, first on the thinnest path that can run and again at the end;",
      'what that finds is new work for you to plan, not a reason to reopen accepted tasks.',
    ], 'thinker');
    all(role(host, 'worker'), [
      'Treat a finding as an example of its kind: fix the same defect wherever the candidate has it, within the scope, in the same round, and say where you looked; name an occurrence outside the scope as a proposal rather than fixing it.',
    ], 'worker');
    all(role(host, 'verifier'), [
      'A finding blocks, as `needs_revision` or `reject`, only where it fails an acceptance criterion, a declared requirement, or what the user committed to, such as safety or data integrity; record any other as not blocking, beside an `accept` when nothing else blocks, as a proposal for follow-up work.',
    ], 'verifier');
    all(role(host, 'coordinator'), [
      "When the signs recur across a phase's tasks or across the rounds of one task, or the user asks why the work stalls or how to move it on, have a fresh thinker step back, as the entry command's `## Stepping back` says: from the phase where the signs span its tasks, a task already had a step back on the same obstacle, or the user's question is about the work as a whole; otherwise from the task, a question about one task included.",
      "So is a question you can answer by pointing at something written, such as a record, a decision, the working policy, the thinker's plan, or lint output, or settle with a quick read-only look; give that answer directly unless the user or working policy asks for another perspective.",
      "A plain defect goes back to the worker.",
      "Before routing a blocking finding on a consequential criterion, one that shapes the design or its cost, name where that criterion came from: the user's words or decision, a project document, or the agents; the record that holds it is not a source. One the agents added or tightened, which the user never confirmed, goes to a fresh thinker before the worker, even beside plain defects: whether the work needs that criterion, and the cheapest observation that would show it does not, come first. The plain defects go to the worker meanwhile, unless that answer could change them.",
      "A finding the verifier records as not blocking is follow-up work, not another round: name it in the closing state and bring it to the thinker when it next plans.",
      "A question that needs an argument goes to the thinker, gathered into one request: a cause not established, a criterion read two ways, a choice between approaches with different consequences, a finding that changes later steps, a scope question the request may already settle.",
      '**Do not let bookkeeping or proof become the work.** If records, or what was built to prove the result, outweigh the result, stop and say so, and have the thinker step back.',
    ], 'coordinator');
    all(entry(host), [
      '## Stepping back',
      "When they recur across a phase's tasks or across the rounds of one task, or the work goes to its proof rather than its result, such as rounds on an instrument, harness, fixture or permission packet while the result it checks stays the same, many lines in `.castwork/` against few elsewhere in `report`'s Changes, or the user's decisions keep arriving on one gate, ask the thinker to step back rather than to diagnose the next blocker:",
      "Ask the question as the user would: what is this phase or task for, what stands between here and a result someone can use, and what is the simplest credible route there, giving it the outcome and the user's commitments; options named are context, not limits.",
      'Where the host lists levels, it runs at `complex`. Start a fresh thinker for it, never one that planned the phase or its last re-plan, which questions that plan least.',
      "Its answer is one recommended route, applied in the records it changes. Take what stays within authority: apply what the thinker could not, and launch the route's first assignment next, not another round of what it replaces; a phase's route sets which tasks run next until the work departs from it. Bring the user's calls it names together, in one request, with its recommendations and, where it closes with one, its open question about what the work lets someone do now and what they want next. Where it finds the outcome settled and its route within authority, take it and say so; nothing waits on the user.",
      "and its `Changes` line shows how many lines went into `.castwork/` against everything else.",
      'a thinker diagnosing a difficult stall, or stepping back from a phase or task, is worth `complex`.',
    ], 'entry');
  });
}

for (const host of HOSTS) {
  test(`${host} a new test answers a gap existing checks miss, and a complexity finding names its burden`, () => {
    all(role(host, 'worker'), [
      'Inspect existing coverage before adding tests, and add or extend them only for a consequential failure existing checks would miss, with the fewest cases that cover materially different risks; an acceptance criterion does not by itself call for a new test, and some changes need none.',
    ], 'worker');
    all(role(host, 'verifier'), [
      'A finding names the concrete burden, such as a concept, option, layer or test a reader must carry, and a simpler alternative that keeps the contract; that an abstraction exists, or has one implementation, is not a finding.',
      "A test, check or option the candidate added for a mechanism shows what the mechanism does, not that the work needs it: judge that need from the record and the mechanism's users.",
    ], 'verifier');
    all(skill('assessment'), [
      "A test, check or option the candidate added for a mechanism shows what the mechanism does, not that the work needs it: judge that need from the record and the mechanism's users.",
    ], 'assessment');
  });

  test(`${host} work is sized to the project's expected use, a named limit is a choice, and open scope gets the smallest version`, () => {
    all(role(host, 'thinker'), [
      'Where the request leaves its scope open, shape the smallest version that does its core job, and list what that leaves out, such as features or options nobody asked for, under Out of scope, so the user can ask for it.',
      "Size the work, its proof and its tests to the project's expected use, as `project.md` describes it: who uses it, at what scale, for how long, and what a failure costs; where nothing says, state the use you assumed in the plan.",
    ], 'thinker');
    all(role(host, 'verifier'), [
      "Judge risk, scale and what is consequential against the project's expected use, as `project.md` or the plan states it; where neither does, say which use you assumed.",
      'A limit the candidate names, such as a size, a load or a case it leaves out, is a choice, not an oversight: it is a finding only where it fails a criterion, a declared requirement or what the user committed to, such as safety or data integrity, or the expected use already reaches it.',
    ], 'verifier');
    all(skill('assessment'), [
      'A limit the candidate names, such as a size, a load or a case it leaves out, is a choice, not an oversight: it is a finding only where it fails a criterion, a declared requirement or what the user committed to, such as safety or data integrity, or the expected use already reaches it.',
    ], 'assessment');
    all(skill('task-record-contract'), [
      'Where the request leaves its scope open, the criteria describe the smallest version that does its core job, and what that leaves out, such as features or options nobody asked for, is listed here, so the user can ask for it.',
    ], 'task-record-contract');
  });
}

test('the assessment skill blocks only on the contract and fixes a finding wherever its kind appears', () => {
  all(skill('assessment'), [
    'A finding blocks, as `needs_revision` or `reject`, only where it fails an acceptance criterion, a declared requirement, or what the user committed to, such as safety or data integrity.',
    'Record any other finding as not blocking, beside an `accept` when nothing else blocks, as a proposal for follow-up work rather than another round.',
    'Treat each finding as an example of its kind: fix the same defect wherever the candidate has it within the scope of the work, and say where you looked; name an occurrence outside that scope as a proposal rather than fixing it.',
    'A disagreement cites something the assessor could have read, such as a file and symbol, a criterion, or a recorded decision; that a choice was intended is not that.',
    'Where the reason is written nowhere, the gap is in the record: say so, for the thinker or the user to settle and write down, rather than arguing the finding.',
  ], 'assessment');
});

test('the procedure skills keep run output in .castwork/local/runs/ and reviews in .castwork/reviews/', () => {
  all(skill('verification-evidence'), [
    'What a run produces, such as logs, exit and pid files, dumps, captures, and the scripts of one-off probes, goes in `.castwork/local/runs/<task>/`, which Git ignores and snapshots leave out; the entry says what the run showed, so it reads without the file.',
  ], 'verification-evidence');
  all(skill('task-record-contract'), [
    'Run output stays out of the record: a record past 100 KB is reported as `record.large`.',
    "copy a run's output there only where a failure, an acceptance or a reproduction rests on it, and only the part it rests on, not copied sources, archives or a whole run's output the entry already states.",
    'A review of how work went goes in `.castwork/reviews/`.',
  ], 'task-record-contract');
  all(skill('assessment'), [
    'The output of your own runs goes in `.castwork/local/runs/<task>/`, and is copied into findings only where a finding rests on it.',
    'Record the verdict once the checks it rests on have finished.',
  ], 'assessment');
});

test('the procedure skills send supporting files to .castwork/findings/ and open Current state with what holds now', () => {
  for (const id of ['assessment', 'task-record-contract', 'verification-evidence']) {
    const body = skill(id);
    assert.match(body, phrase('not ignored scratch or `.castwork/tasks/`'), id);
    assert.match(body, phrase('write it in `.castwork/findings/`, named after the task'), id);
  }
  assert.match(skill('task-record-contract'), phrase('Open with what holds now; who wrote it and when go after, since the first paragraph is what `report` shows.'));
  assert.match(skill('task-record-contract'), phrase('a file the task delivers, or a script a declared check runs, never goes there: it is part of the candidate.'));
  assert.match(skill('verification-evidence'), phrase('A script a declared check runs is part of the candidate, never there: a reviewer extracting the candidate must have it.'));
});

for (const host of HOSTS) {
  test(`${host} the user is asked only their calls, with the thinker's recommendation, and what was decided kept apart`, () => {
    const coordinator = role(host, 'coordinator');
    all(coordinator, [
      "At the end or a stop: verified state, which usable outcome the work moved or that none did, what is done and who accepted it, what was not assessed, how the work departed from the request, what is blocked on what and why, what proceeds within existing authorization, and only the user's calls; keep what you or the thinker decided without them apart from what needs them, with where each is recorded: they may overrule the first afterwards, and only the second waits on them.",
      "**Record a decision where it will be found again:** one that outlives the task in a decision record (`npx --no castwork decision new`), cited by the records it governs; one that settles only this task's next step under its `## Blockers and decisions`.",
      "A question asked stays asked.",
      "**How to bring a call.** Number the calls, each with its options, the recommended one first and any precedent of theirs beside it, so that a word answers them, such as \"1A, 2B\"; name an engineering item as decided rather than bring it.",
      "A route still needs the authorization its action needs.",
      "**Before you ask the user anything,** check, in order: is it one of their calls; does a record, a decision, the working policy or the thinker's plan already answer it; can an agent find it out or do it within the work's access and authorization; where it needs judgement, is the thinker's recommendation in hand; and what carries on meanwhile.",
      '**Before you ask the user anything,** check, in order: is it one of their calls',
      "Bring one recommendation, the thinker's, citing where it gave it, never a menu of your own and never asking the thinker as their option",
      "Dropping a planned review or check no requirement or working policy demands is your choice, told with its risk; a required one stays until the user changes it.",
      "**What a user's decision binds:** what they committed to, such as an outcome, a guarantee, a risk they accepted, or a scope, and every limit they approved or supplied, such as a cap, a coverage requirement or a stop on failure, cited where they set it; a method only where they chose it or a declared requirement or the working policy demands it.",
      "Choosing an option the agents drafted commits them to what it delivers, not to the agents' terms for how",
      "A stopped assignment does not revoke a grant: continue within every limit and condition they set, and honour an explicit stop or attempt limit even when nothing was charged.",
      "What only they know or hold is what no agent can find out or do within the work's access and authorization: before asking them for work, data, or contact outside the project, have the thinker name an agent route, such as research, a delegated agent with a browser, or an observation within agreed caps, or say why there is none.",
      'or say why there is none. A route still needs the authorization its action needs.',
      'Work in another CLI outside a route, such as a second reviewer, goes to the role responsible for its result; its return wakes you.',
      'An escalation rule the agents wrote, such as one after failed attempts or on a stall, returns the work to the thinker, and reaches the user only where what follows is their call; write none that sends work to them.',
      'A limit or stop the user set or supplied binds as written, whoever drafted it.',
      'Propose none for an instruction they scoped to the session, such as one beginning "in this session", or for a line they declined before; a decline goes in the next handoff.',
      "Where the working policy is silent on commits, or on pushes, propose a line for each once, with a request that needs them anyway: a rule for commits grants none for pushing.",
      "**Where facts are kept.** At the end or a stop, check each unapplied proposal for where a fact is kept against its source; a cause not established stays worded as unresolved.",
      'Record execution they authorize, such as a phase to implement, in a decision in their words, with its scope and limits; what it covers needs no asking again.',
      'Agreeing a plan is not that authority unless they say so; its commit is a reference, not a freeze, and the calls it foresees are a forecast.',
    ], 'coordinator');
    assert.doesNotMatch(coordinator, phrase('a step that can be undone'), 'what carries on is what existing authorization covers, not a step taken on a recommendation');
    assert.doesNotMatch(coordinator, phrase('a request ceiling inside an unchanged budget'), 'an approved cap stays the user\'s');
    for (const content of [coordinator, role(host, 'thinker')]) {
      assert.doesNotMatch(content, phrase('an attempt that consumed nothing spends nothing'), 'zero charged requests do not settle usage or a stop');
      assert.doesNotMatch(content, phrase('whatever failed before'), 'later success does not erase a stop on the first failure');
    }
    all(role(host, 'thinker'), [
      "Mark which consequential requirements, rules and thresholds are the user's words, quoted, and which are the agents' proposals, confirmed or still open, so later work can tell what they committed to from what the agents chose, and keep the mark on text you carry into another record; routine planning needs no such mark.",
      "Name any substantial involvement the plan needs from the user, such as a decision, an action, a review or labour, with its purpose and the route an agent could take instead, within the work's access, or why it cannot; a route still needs the authorization the action needs.",
      'A requirement that needs their labour or someone outside the project, such as labelling, a manual audit, or a question to a vendor, is one they confirm, not one you assume.',
      "Frame a call at what the user commits to, such as the outcome, a guarantee, or the risk they accept, not at the method that meets it.",
      "**Grants** of actions, such as changes on a host or live runs, are sized to the route the plan foresees, by the kinds of action, their caps and stops, not to the next single action, which returns the step after it to them; propose a one-shot limit only where a repeat could do harm.",
      "**What a decision binds.** The user's decision binds that commitment and every limit they approved or supplied, such as a cap, a coverage requirement or a stop on failure, cited where they set it, and a method only where they chose it themselves or a declared requirement or the working policy demands it, not because they approved a decision naming it or chose an option the agents drafted: a term the agents wrote that the user never approved or supplied, such as a number of attempts, a one-shot dispatch, a sequence, a frozen design, or a rule escalating after failed attempts, is yours to change however a record words it.",
      'a term the agents wrote that the user never approved or supplied, such as a number of attempts, a one-shot dispatch, a sequence, a frozen design, or a rule escalating after failed attempts, is yours to change however a record words it.',
      "A stopped assignment does not by itself revoke the user's grant: continue within all the limits and conditions they approved or supplied, after reconciling usage and uncertainty, and honour an explicit stop or attempt limit even when no request was charged; an unchanged budget cancels no other limit.",
      "with its purpose and the route an agent could take instead, within the work's access, or why it cannot;",
      'a route still needs the authorization the action needs.',
      "List beside the calls what you decided without the user, and if none remains, say so plainly.",
      "**A risk keeps its conditions:** who it could reach in use now, what must hold for it to happen, and whether it was seen in use or only made to happen in a test that forced its precondition.",
      'and ask which usable outcome advanced, answering from the records, their acceptance criteria and a focused comparison of what the rounds changed, not from how many rounds ran or lines changed.',
    ], 'thinker');
    const start = entry(host);
    all(start, [
      "When no roles are coordinated, as when you take the work yourself as the coordinator role's Delegating section allows, a question a record or plan sends to the thinker is yours to settle as the thinker file says, unless it is the user's call; tell them what you decided.",
      'Taking that judgement changes no other boundary: you still never accept what you produced.',
      'Where a decision records what the user authorized for the current work, read it before you ask them anything: what it authorizes needs no asking again, and agreeing a plan authorizes nothing by itself.',
      'Note there each line the user declined for the working policy, so the next session does not propose it again.',
    ], 'entry');
    assert.match(start, phrase('its `Changes` line shows how many lines went into `.castwork/` against everything else'), 'report has a Changes line beside Movement');
  });
}

test("decision capture keeps an approved limit binding, records methods as the agents', and keeps authorization apart from plan agreement", () => {
  all(skill('decision-capture'), [
    'When the owner approves several recommendations in one answer, such as "approved as recommended", record as theirs the parts that were their calls and every limit they approved, such as a cap, a coverage requirement or a stop on failure, each with what it commits them to, and the methods that came with them as the agents\' choices, citing the approval,',
    'This applies to what you record from now on: a restriction an existing decision records as approved stays binding until the owner changes it.',
    'Record a grant by what it bounds, such as its caps, its limits and stops, the risk accepted, and its scope, including any attempt limit the owner approved or supplied. A stopped assignment does not by itself revoke it.',
    'When the owner authorizes work to proceed, such as a phase to implement, record what they authorized, where they said it, and its scope and limits.',
    'Agreeing a plan is a decision about what the work is, not that authority, unless they say so; for a plan, record which of its consequential rules are their words and which are proposals they confirmed.',
    'An instruction they scope to the session, such as one that begins "in this session", stays in the session: propose no line for it, nor again one they declined.',
  ], 'decision-capture');
});

for (const host of HOSTS) {
  test(`${host} roles keep the proof intact, read outside conventions as the user's facts, and re-orient after compaction`, () => {
    all(role(host, 'worker'), [
      'weaken the requirements or the proof to get a favorable result',
      'A test, fixture, threshold or script that a declared check runs is part of the proof: change it only where the work needs it, and say why in the record.',
    ], 'worker');
    all(role(host, 'verifier'), [
      'Inspect the candidate\'s changes to the tests, fixtures, thresholds and scripts that declared checks use: a case a criterion relies on that was removed, skipped or loosened, for no reason the work gives, leaves that criterion unshown.',
    ], 'verifier');
    all(role(host, 'thinker'), [
      'Code shows what the system does today, not what the user requires.',
      'A convention the result depends on that is set outside the repository, such as which time zone defines a reporting day or the format a consumer expects, is a fact only the user holds when nothing the work can read or find out settles it, and a default the data suggests is a guess: name it among the user\'s calls the plan foresees, with a recommendation.',
    ], 'thinker');
    all(role(host, 'coordinator'), ["Signs of a stall: a blocking finding that questions the work rather than the candidate, such as a criterion read two ways, the first time it appears; repeated `needs_revision` on one criterion; a fix that brings a new defect of the same kind or next to it, even as findings shrink; a round returning neither work nor a named blocker; an intermittent failure several roles have seen, which a pass in isolation does not explain; a cause explained only by a category such as environmental, flaky, known, pre-existing, or busy; and work that moves while what it should reach does not, such as rounds spent around an acceptance check, or the phase's use of its result, that never runs."], 'coordinator');
    all(entry(host), [
      'After the conversation was compacted or resumed, orient again from the records, and treat an invocation or request you see only in a summary as history: before creating a record or repeating a write it implies, check `task list` and the record for its effect.',
    ], 'entry');
  });
}

for (const host of HOSTS) {
  test(`${host} the simplest route is named even when it changes an approved gate, the design-changing step runs first within authorization, and evidence is rerun where a change could affect it`, () => {
    all(role(host, 'thinker'), [
      'Run early the step whose result could change the design, such as the real operation under its failure conditions, rather than qualifying the instruments around it.',
      "A probe that ships and enables nothing is investigation, which a sequence that orders the building does not hold back, such as using the assembled result on a disposable instance behind a development-only switch; it stays within existing authorization, approved decisions and the working policy, on isolated resources, or it is the amendment to recommend.",
      "build a new instrument only when those cannot show what the user committed to, weighed against the change it checks.",
      "An expensive set, such as every supported platform and version, or proof that only qualifies the result for release, runs the same way, holding back no building; develop against one representative configuration, checking another earlier only where it differs materially, the change is sensitive to compatibility, the working policy sets a cadence, or an earlier result could change what gets built.",
      "**The user's part.** Name the user's calls the plan foresees, as defined below, and the questions it leaves open, each with one recommendation, so the user is asked once, when the plan is agreed; settle the rest yourself as the work unfolds.",
      'read the code and run read-only commands, or, within your authorization, a probe in a scratch copy outside the repository that changes nothing in it and touches no shared resource, the copy and what the probe creates named after the task and removed once it has answered.',
      'Name it even where it changes a gate, a sequence or a coverage the user approved: then it is their call, brought with what it saves and risks, not an alternative you set aside, and a cheaper version of the same campaign says why it beats changing the gate.',
      'When a gate keeps blocking, check what it protects in the product itself under the condition the gate excludes, such as a simulated delay or a failing hook, before investigating further what the gate measures: the product may need less than the gate asks, or fail even when it passes.',
      "Frame a call at what the user commits to, such as the outcome, a guarantee, or the risk they accept, not at the method that meets it.",
      "**Grants** of actions, such as changes on a host or live runs, are sized to the route the plan foresees, by the kinds of action, their caps and stops, not to the next single action, which returns the step after it to them; propose a one-shot limit only where a repeat could do harm.",
      "**What a decision binds.** The user's decision binds that commitment and every limit they approved or supplied, such as a cap, a coverage requirement or a stop on failure, cited where they set it, and a method only where they chose it themselves or a declared requirement or the working policy demands it, not because they approved a decision naming it or chose an option the agents drafted: a term the agents wrote that the user never approved or supplied, such as a number of attempts, a one-shot dispatch, a sequence, a frozen design, or a rule escalating after failed attempts, is yours to change however a record words it.",
    ], 'thinker');
    all(role(host, 'coordinator'), [
      "When it names a call of the user's the thinker leaves out, such as changing a gate they approved, ask the thinker again",
      "Use one yourself where it fits your step.",
      "**A step back's or a second reviewer's brief** names the outcome it serves and the user's commitments in their own words, with the documents holding them, apart from options the agents drafted that the user chose, which bind what they deliver, not how; options it names are context, not the conclusions allowed, unless the user bounded the question. It points at the code and its tests as well as the records, allows a probe in a scratch copy within existing authorization and on isolated resources where the answer turns on how the product behaves, and rules out no conclusion: one that would change something the user approved comes back marked as their call.",
      'or a detached start, deciding before it starts who watches for its end and who collects it.',
    ], 'coordinator');
    const worker = role(host, 'worker');
    all(worker, [
      'record it as a new candidate, and run again the declared checks, a long one only in its turn, and the earlier observations the change could affect, through the product code an observation ran or the part of its observer, oracle, classifier or fixture that produced or judged it, even when the product is unchanged.',
      'An observation the change could not affect can still show its criterion: cite it with its candidate and say why it still stands.',
      "Copy the part it rests on, such as the lines that show the result, not copied sources, archives or a whole run's output the entry already states.",
    ], 'worker');
    assert.doesNotMatch(worker, phrase('record it as a new candidate, and run the evidence again.'), 'a new candidate reruns what the change can reach, not every observation');
    all(role(host, 'verifier'), [
      "Where a criterion rests on an observation of an earlier candidate, check the record's reason that the change since could not affect it: a change that could, in the product code it ran or in the part of its observer, oracle, classifier or fixture that produced or judged it, leaves that criterion unshown until it runs again.",
      'A declared check runs on this candidate, or is cited from its run on an earlier one only where `git diff` between the two shows the difference touches nothing it reads,',
    ], 'verifier');
    all(worker, [
      'So can a declared check when the difference touches nothing it reads, such as a plan document no test opens or a test tool only another check runs: record its entry for the new candidate with the earlier run\'s result and command, no `exit_code`, and an `output` that begins `cited from <earlier ref>:` and names the changed paths and why the check reads none of them; one that reads any of them, or whose inputs you cannot tell, runs again.',
    ], 'worker');
    all(worker, ["Inputs outside Git count too, such as installed dependencies, environment settings or a database's state: cite only the same invocation where none of those has changed, never a check whose purpose or the working policy needs a fresh observation, and cite the entry that ran, by its `at`, with its command as recorded, never another citation."], 'worker');
    assert.doesNotMatch(role(host, 'verifier'), phrase('the declared checks run on this candidate.'), 'a declared check may be cited where the difference cannot reach it');
    for (const id of ['worker', 'verifier']) {
      assert.doesNotMatch(role(host, id), phrase('reaches it even when the product is unchanged'), `${id}: a changed instrument affects only the conclusions it could affect`);
    }
  });
}

for (const host of HOSTS) {
  test(`${host} entry reconciles an interrupted session's changes before anyone writes`, () => {
    all(entry(host), [
      'A session can also end without a pause, such as at a quota limit, a crash or a closed terminal: no handoff then covers its last work, though an older one may describe an earlier moment.',
      "Before anyone writes, check the working tree against the candidates the open records name: drift `task lint` reports from a snapshot, and changes no record accounts for, may be an interrupted run's or the user's own.",
      'Reconcile them with the records before anyone writes to those files, asking whose they are where nothing written says; neither discard them nor build on them unexamined.',
    ], 'entry');
  });
}

test('the procedure skills rerun what a change could affect and copy into findings only the part a result rests on', () => {
  all(skill('verification-evidence'), [
    'record it as a new candidate, and run again for it the declared checks and the earlier observations the change could affect.',
    'the product code an observation ran, or the part of its observer, oracle, classifier or fixture that produced or judged it, can affect it even when the product is unchanged, as a fix to a shared false-pass condition affects every result it judged; a change to a branch only another case uses need not.',
    'An observation the change could not affect can still show a criterion: cite it with its candidate and say why it still stands.',
    'So can a declared check when the difference between the two candidates touches nothing it reads, such as a plan document no test opens, or a test tool only another check runs, as when only browser instruments changed and the unit and server suites never load them: record an entry for the new candidate with the earlier run\'s `check`, `result` and `command`, no `exit_code`, and an `output` that begins `cited from <earlier ref>:` and names the paths the difference touches and why the check reads none of them.',
    'A check that reads any of them, or whose inputs you cannot tell, runs again.',
    "Inputs outside Git count too, such as installed dependencies, environment settings, a database's state, a served image or an external service: cite a check only with the same invocation, where none of those it reads has changed since its run, and never one whose purpose or the working policy needs a fresh observation.",
    'Cite the entry that ran, by its `at` or linked output where several share a check and candidate, never another citation, and give its `command` as that entry records it, adding no value the record must not hold.',
    "A verifier confirms the difference with `git diff` before relying on the citation; where Git or either candidate's objects are unavailable, it cannot be confirmed: run the check again within existing authority, or name the gap.",
    'If you did not run it, on this candidate or, cited as above, on an earlier one, there is no evidence entry.',
    "Copy the part it rests on, such as the lines that show the result, not copied sources, archives or a whole run's output the entry already states.",
  ], 'verification-evidence');
  all(skill('assessment'), [
    "Where a criterion rests on an observation of an earlier candidate, check the record's reason that the change since could not affect it: a change that could, in the product code it ran or in the part of its observer, oracle, classifier or fixture that produced or judged it, leaves that criterion unshown until it runs again. The declared checks run on the candidate you assess, or one is cited from its run on an earlier candidate, its `output` beginning `cited from <earlier ref>:`: confirm with `git diff` between the two that the difference touches nothing it reads, that the invocation is the same, and that nothing outside Git it reads, such as installed dependencies, environment settings or a database's state, has changed, and that neither its purpose nor the working policy needs a fresh observation, and treat a citation you cannot confirm, where Git or a candidate's objects are unavailable included, as unshown.",
    "A run of a declared check an assessing actor recorded on an earlier candidate, yours or another session's, you may cite the same way, never a producer's: independence is your judgement of the evidence, not a repeat of every command.",
  ], 'assessment');
});

for (const host of HOSTS) {
  test(`${host} a correction keeps the worker's same-kind fix, a tool's own task sees a real input, and a citation turns on a named input`, () => {
    all(role(host, 'coordinator'), [
      "Limit a correction by file or kind, never to the lines or folder a finding cites: the worker fixes each finding's kind.",
      'a round returning neither work nor a named blocker;',
    ], 'coordinator');
    all(role(host, 'thinker'), [
      "A tool given its own task, such as a grader, is accepted once its output on one real, representative input serves its use; that input's grant is a call the plan foresees.",
    ], 'thinker');
    all(role(host, 'verifier'), [
      'An input outside Git blocks a citation only where you can name it and how its change could have affected the result; state the run created and removed for itself is not one, nor is a newer write time alone.',
    ], 'verifier');
    all(role(host, 'worker'), [
      'A costly run that may be cited later records what it read outside Git that could change, such as tool versions, installed dependencies, or the database or image it used and whether it made and removed it: versions and identities as they are, an environment setting by its name and whether it was set, never its value or a secret.',
    ], 'worker');
  });
}

test('verification-evidence records at the run what a later citation needs, and only a named input blocks one', () => {
  all(skill('verification-evidence'), [
    '**Record what a later citation needs.** A costly run that may be cited for a later candidate records, in its `output` or a linked file, what it read outside Git that could change between candidates:',
    'Record versions and identities, such as an image digest, as they are; for an environment setting or other configuration, record its name and whether it was set, or the file or setup it came from, never its value or a secret. Only what that run read, and no dump of the whole environment. Without it, a later citation names the gap.',
    'State the run created and removed for itself, such as a database built fresh for it, carries nothing from one candidate to the next.',
    'A newer write time alone, such as a rebuild of unchanged sources leaves, changes nothing; different contents or build inputs do.',
    'What blocks a citation is an input you can name that could have changed in a way that could affect the result: lacking a full record of the machine is not that, but an input the result depends on that nothing recorded, and that may have changed, is a gap to name, never an unchanged input.',
  ], 'verification-evidence');
  all(skill('assessment'), [
    'An input outside Git blocks a citation only where you can name it and how its change could have affected the result; state the run created and removed for itself is not one, nor is a newer write time alone. An input the result depends on that nothing recorded, and that may have changed, is a gap to name.',
  ], 'assessment');
});

test('the procedure skills read changes to the proof, record a check\'s own exit status, and name "pre-existing" as a category', () => {
  all(skill('assessment'), [
    'Inspect the candidate\'s changes to the tests, fixtures, thresholds and scripts its checks use: a case a criterion relies on that was removed, skipped or loosened, for no reason the work gives, leaves that criterion unshown.',
  ], 'assessment');
  all(skill('verification-evidence'), [
    'In Bash and other POSIX shells a pipeline reports its last command\'s status, so `npm test | tail -50` gives `tail`\'s exit code, not the check\'s, and `pipefail` reports a failure from any stage without saying which. Record the check\'s own status, such as `${PIPESTATUS[0]}` in Bash, read before running another command, or run it without the pipe.',
  ], 'verification-evidence');
  all(skill('blocked-state'), ['A category such as environmental, flaky, known, pre-existing, or busy, or an owner\'s disposition, establishes no mechanism.'], 'blocked-state');
});

for (const host of HOSTS) {
  test(`${host} a failing plan is questioned by a fresh thinker, a harm has a cause and a risk its conditions, and a reviewer's user call reaches the user`, () => {
    const verifier = role(host, 'verifier');
    all(verifier, [
      'A failure shown only under a condition the run itself arranged, reported as `verification-evidence` says, blocks only where the criterion, or what the user committed to, covers that cause; where nothing written settles whether it does, say that your verdict turns on that boundary.',
      'Where a blocking finding rests only on a criterion the agents added or tightened once the work was under way, which the user never confirmed, say so in the finding: it questions that criterion as much as the candidate.',
    ], 'verifier');
    const thinker = role(host, 'thinker');
    all(thinker, [
      'A criterion that guards against a harm, such as lost or corrupted data, a leak, or a wrong result someone relies on, names what could bring it about in use, by accident or on purpose, and what that would take.',
      "A cause that ordinary use, concurrent use included, would not produce by accident, and that someone could produce on purpose only with access that already lets them do the harm directly, lies outside the criterion unless the user, a decision or the project's documents put it in:",
      "A cause that ordinary use, concurrent use included, would not produce by accident, and that someone could produce on purpose only with access that already lets them do the harm directly, lies outside the criterion unless the user, a decision or the project's documents put it in: say so beside the criterion, and where nothing written settles that boundary, it is among the user's calls the plan foresees.",
      "A failure shown only under a condition the run arranged is reported with that condition, as `verification-evidence` says; whether it matters turns on what the criterion covers.",
      'A criterion you add or tighten after a finding is your proposal: mark it as one where it stands, with the finding that prompted it, until the user confirms it.',
      'When a blocking finding rests only on such a criterion, decide whether the work needs it, and narrow or drop it, saying why, where nothing the user committed to does.',
      'Separate what the user committed to from the method, gates and evidence the agents chose: a dependency the result does not need is a choice, not a commitment, and so is a criterion the agents added or tightened that the user never confirmed, however the record words it.',
      'Asked to step back from a plan you wrote earlier in this session, say so in a line and recommend a fresh thinker: one that still holds the plan questions it least.',
      "Where that reviewer names a call of the user's that you would not bring, keep it a call rather than settling it: give your recommendation and its view side by side, for the coordinator to bring.",
      "When you re-plan, rewrite that plan in place, replacing every earlier plan still in the record rather than adding one above them, and say under `## Blockers and decisions` what changed and why, in place of the entry the last re-plan left: the record holds one current plan, and a superseded plan's reasoning stays in the findings it cites.",
    ], 'thinker');
    assert.doesNotMatch(thinker, phrase('a value only the work itself chooses'), 'a value the work chooses can still be seen, guessed or met by accident');
    const coordinator = role(host, 'coordinator');
    all(coordinator, [
      "Before routing a blocking finding on a consequential criterion, one that shapes the design or its cost, name where that criterion came from: the user's words or decision, a project document, or the agents; the record that holds it is not a source. One the agents added or tightened, which the user never confirmed, goes to a fresh thinker before the worker, even beside plain defects: whether the work needs that criterion, and the cheapest observation that would show it does not, come first. The plain defects go to the worker meanwhile, unless that answer could change them.",
      'A thinker re-planning after a round that failed or did not move the task, diagnosing a stall, or stepping back starts fresh whatever its context: resumed, it would question a plan it still holds.',
      "Its brief gives the task id, or the phase for a phase's step back, the user's words that bear on the question, quoted, the question at the scope they gave it, the stall signs you saw and where, and, as facts, which criteria the blocking findings since the plan cite and in which assessments, not your account of the problem, and asks it to judge from `report <id>` whether the rounds since the plan moved the work.",
      "**What a brief says.** Give the task id, or for a phase's step back the phase, and let the role read the records; a paraphrase is one more thing that can drift.",
      "When a delegated round for a recorded task leaves no readable copy of its brief, save the exact brief sent in `.castwork/local/runs/<task>/`, with the role and round in the filename, so a later review can read what it was told.",
      'A risk keeps its conditions: who it reaches in use now, what must hold, and whether it was seen in use or only in a test that forced it.',
      "if it still leaves it out, bring the call with both views, a line each, the thinker's first.",
      "Where a role runs in another checkout, such as a worktree, run `update --check` there with your own copy before its first round, never the copy that checkout installs",
      "A role routed to another host runs there, as Role routes lists.",
      "**Another checkout.** Where a role runs in another checkout, such as a worktree, run `update --check` there with your own copy before its first round, never the copy that checkout installs, and where it lists changes, say so and update it with your copy once the user agrees.",
    ], 'coordinator');
    assert.doesNotMatch(coordinator, phrase('the thinker that planned the work for its re-plans'), 'a re-plan after a failing round comes from a fresh thinker');
    const start = entry(host);
    all(start, [
      "When they recur across a phase's tasks or across the rounds of one task, or the work goes to its proof rather than its result,",
      'A continue while one of their calls is open settles that call only where it names an option; otherwise ask which, in one line, before you record a decision, and carry on meanwhile with what does not turn on it.',
    ], 'entry');
    assert.doesNotMatch(start, phrase('resume the thinker that planned the phase'), 'a step back comes from a fresh thinker');
  });
}

test('the procedure skills give a criterion its source and a risk its conditions, keep one plan, and read no option into a bare continue', () => {
  all(skill('task-record-contract'), [
    "Say where a consequential criterion comes from: the user's words, a decision by id, or the agents' proposal.",
    "A criterion an agent adds or tightens once the work is under way, such as a clarification after a finding, stays the agents' proposal, marked so where it stands, until the user confirms it: a later re-plan or step back may narrow or drop it, saying why, where nothing the user committed to needs it.",
    'A criterion that guards against a harm names what could bring it about in use, by accident or on purpose, and what that would take.',
    "A cause that ordinary use, concurrent use included, would not produce by accident, and that someone could produce on purpose only with access that already lets them do the harm directly, lies outside it unless the user, a decision or the project's documents put it in.",
    "**Plan** — when the work needs one, the thinker's current plan. A re-plan rewrites it in place, like Current state, replacing every earlier plan still in the record,",
  ], 'task-record-contract');
  all(skill('decision-capture'), [
    'Record a risk they accepted or refused with the conditions it was put to them under, and whether it was seen in use or only made to happen in a test: their answer covers that risk as described.',
    'An answer that names no option while one of their calls is open, such as "proceed" or "continue", selects none: ask which, in one line, rather than recording the option you think they meant.',
  ], 'decision-capture');
  all(skill('blocked-state'), [
    'State a risk with what must hold for it to happen in use, and whether it was seen in use or only made to happen in a test that forced its precondition.',
  ], 'blocked-state');
  all(skill('verification-evidence'), [
    '**Say what the run arranged.** A failure shown only under a condition the run itself arranged, such as an input built for the test, a state set up by hand, or a timing the test imposed, is recorded with that condition and with how, if at all, it arises in use: it shows the failure possible there, not that it happens.',
    'Whether it matters turns on what the criterion covers, not on the condition being arranged.',
  ], 'verification-evidence');
  all(skill('assessment'), [
    'A failure shown only under a condition the run itself arranged, rather than one that arose in use, is reported with that condition and with how, if at all, it arises in use, and blocks only where the criterion, or what the user committed to, covers that cause; where nothing written settles whether it does, say that the verdict turns on that boundary.',
    'Where a blocking finding rests only on a criterion the agents added or tightened once the work was under way, which the user never confirmed, say so in the finding: it questions that criterion as much as the candidate.',
  ], 'assessment');
});

for (const host of HOSTS) {
  test(`${host} a recorded failure is measured again only where it may no longer apply, a step back asks the user only an open outcome, and pruned prose keeps what still rests on it`, () => {
    const thinker = role(host, 'thinker');
    const coordinator = role(host, 'coordinator');
    all(thinker, [
      'only where it is uncertain the failure still applies, such as after changes it could reach, or a freshness requirement says so; otherwise reuse its diagnosis and plan the correction.',
      'Where the outcome itself is uncertain or needs reconsidering, close with one open question for the user in product terms',
      'where it is settled and the simpler route lies within authority, say so, and the work carries on.',
    ], 'thinker');
    all(coordinator, [
      'Run that check once it can tell you something and authorization allows, and reproduce a costly failure cheaply where practical before paying for another run.',
      'Measure a failure recorded on an earlier candidate again before building another round on it only where it is uncertain the failure still applies, such as after changes it could reach, or a freshness requirement says so; otherwise reuse its diagnosis.',
      'where nothing committed keeps reasoning that surviving evidence, assessments or decisions rest on, move it to a findings file the record cites first.',
      'a copy of the record elsewhere points to that one rather than advancing on its own.',
    ], 'coordinator');
    assert.doesNotMatch(coordinator, phrase('since Git keeps the earlier text'), 'Git keeps only what was committed');
    all(entry(host), ['Where it finds the outcome settled and its route within authority, take it and say so; nothing waits on the user.'], 'entry');
  });
}

test('the record contract keeps reasoning nothing committed holds before an entry goes', () => {
  all(skill('task-record-contract'), [
    'where nothing committed keeps reasoning that surviving evidence, assessments or decisions rest on, move it to a findings file the record cites first.',
  ], 'task-record-contract');
  assert.doesNotMatch(skill('task-record-contract'), phrase('Git keeps the earlier text'));
});

for (const host of HOSTS) {
  test(`${host} a snapshot's record copy is the base commit's, and a brief's write limit is checked against the task`, () => {
    const coordinator = role(host, 'coordinator');
    all(coordinator, [
      "check it against the record's Scope and criteria, new files included, and that named inputs exist; name any required file it omits, and its writer; ask for every file written in the return.",
      "A snapshot's `.castwork/tasks/` is the base commit's; the live record governs.",
    ], 'coordinator');
    all(role(host, 'verifier'), [
      "Its `.castwork/tasks/`, `findings/` and `reviews/` are the base commit's: read the contract from the live record, and a difference there is not drift.",
    ], 'verifier');
  });
}

test("the procedure skills say a snapshot keeps the base commit's records, and a decision reaches the documents it contradicts", () => {
  all(skill('assessment'), [
    'A snapshot holds `.castwork/tasks/`, `findings/` and `reviews/` as the base commit has them, so its copy of the record can differ from the live one, which is the contract; lint leaves those folders out of drift, and a difference there is not drift.',
  ], 'assessment');
  all(skill('verification-evidence'), [
    'with ignored files and `.castwork/local/` left out and `.castwork/tasks/`, `findings/` and `reviews/` as the base commit has them',
  ], 'verification-evidence');
  assert.doesNotMatch(skill('verification-evidence'), phrase('task records, and `.castwork/local/` left out'));
  all(skill('decision-capture'), [
    "Where a decision contradicts a document or record still in use, such as a plan, a report's conclusion or the instructions for the next phase, update it in the same change, within your authorization, or name it under `## Consequences` with who updates it.",
    'Earlier measurements and assessments stay as they were, as history',
  ], 'decision-capture');
});

for (const host of HOSTS) {
  test(`${host} a recommendation carries a labelled confidence the coordinator keeps, and a doubtful engineering decision is marked`, () => {
    const thinker = role(host, 'thinker');
    all(thinker, [
      'Label it `Confidence: high`, `medium` or `low`, per part where parts differ, saying why (clear winner, close options, or something unestablished) and what would change it; and whether a clear one still commits the user to something costly or hard to undo.',
      "Where the user's decisions keep arriving on one gate, or its cost has outgrown what it protects, include accepting where the work stands and stopping, with what that leaves unmet.",
      'Mark any you doubt, here and in the record, with what would reopen it.',
    ], 'thinker');
    all(role(host, 'coordinator'), [
      "Each recommendation carries the thinker's `Confidence:` level per part, never firmer, with why, what would change it, stakes, doubts, or `Confidence: not stated`; ask the thinker for it with calls.",
      'Confidence changes how a call is brought, not whether.',
    ], 'coordinator');
  });
}

test("blocked-state labels each recommendation's confidence, why, and whether a clear one still costs much", () => {
  all(skill('blocked-state'), [
    'Label each `Confidence: high`, `medium` or `low`, per part where parts differ, with why and what would change it, and whether a clear one still commits them to something costly or hard to undo.',
  ], 'blocked-state');
});

for (const host of HOSTS) {
  test(`${host} a skill is loaded and never started, reading goes to the host's helper or a thinker, and a role runs the work its brief assigns in another CLI`, () => {
    const coordinator = role(host, 'coordinator');
    all(coordinator, [
      "hand it to the host's read-only helpers.",
      'They are not roles and need no actor. Where the host has none, ask a thinker.',
      'find out before committing: ask the thinker. A larger unknown becomes a task whose result is findings.',
      "not a general-purpose one told its role, nor a skill's document listed as an agent; check the name resolves.",
      'Delegation is one level: a role you start starts no agents, except a run in another CLI its brief assigns.',
      'Work in another CLI outside a route, such as a second reviewer, goes to the role responsible for its result; its return wakes you.',
    ], 'coordinator');
    assert.doesNotMatch(coordinator, phrase('exploration the host or its skills offer'), 'a skill is not something to hand reading to');
    assert.doesNotMatch(coordinator, phrase("through the host's delegation where that wakes you"), 'the coordinator does not wrap a reviewer in an agent of its own');
    all(role(host, 'thinker'), [
      "A run in another CLI that your brief assigns is not that: follow the capability's procedure until the run ends, review the result and return it. For a second reviewer, form your view before reading its report, and keep that unchanged in a file you cite.",
    ], 'thinker');
    for (const id of ['thinker', 'worker', 'verifier']) {
      all(role(host, id), [
        "A run in another CLI that your brief assigns is not that: follow the capability's procedure until the run ends, review the result and return it.",
      ], id);
    }
    all(entry(host), [
      "A skill is loaded and followed, never started: a copy of a skill's document that the host lists as an agent is neither a role nor such a capability, and a matching name alone settles neither.",
      'Work in another CLI that no route covers, such as research, a diagnosis or a second reviewer, is run by the role responsible for its result, the thinker where that is a judgement or a synthesis.',
      "Its brief assigns the run, with its limits, and names the capability; the role follows that capability's procedure until the run ends, reviews the result and returns it.",
      "Follow the capability's procedure for checking the CLI is ready, running, monitoring, and reviewing the result.",
    ], 'entry');
  });
}

for (const host of HOSTS) {
  test(`${host} a brief's limits and advice are reconciled with the task, and a run cut short keeps its partial work`, () => {
    all(role(host, 'coordinator'), [
      "Cap a check's runs only where the user supplied or approved the cap; after a correction, renew the proof it affects within existing authorization, and where a cap stops required verification, report it unmet.",
      "Check a limit on what it may run or start, such as a server or an install, against the same Scope and criteria and the plan's probes and checks: add none that blocks a step they require.",
      'Implementation advice the plan does not give, such as that a consumer needs no change, is a suggestion to check, never a limit.',
      'Name a partial assignment as partial, with what remains and who has it; the next round continues from the boundary the last one returned, rechecking facts that changed or are uncertain rather than repeating completed discovery.',
    ], 'coordinator');
    all(role(host, 'worker'), [
      'When the run will end before the assignment does, keep the authorized changes that hold and return them as partial, with what the focused checks showed and the next edit; never discard work, or revert an authorized amendment, only because the rest is unfinished. Correct or remove what you found wrong, and say so.',
    ], 'worker');
  });
}

for (const host of HOSTS) {
  test(`${host} a step back reads the phase whatever its brief asks, a stop says what it leaves runnable, and a capped live attempt is rehearsed in proportion first`, () => {
    // Field case: a coordinator asked a step back only for a campaign's minimum row set, with continue-or-stop options; the thinker
    // answered inside that frame, and the route that let the phase close (running the result where the costly proof was not needed)
    // came from outside Castwork. A recommended stop would also have left no phase able to start.
    const thinker = role(host, 'thinker');
    all(thinker, [
      'Whatever the brief asks or lists, read the plan, intended outcome and acceptance conditions of the work this belongs to, such as a phase and its gate, and the records that depend on it, where they exist, and answer a narrower question it asks last; widen to that work, within authority, where the evidence shows the problem exceeds the question, such as an earlier step back on the same obstacle.',
      'Ask what ties the result to its costliest proof, such as where it runs, on what, or with which tool, and whether the result can be shown without it.',
      "Give it as one answer, the conclusion you recommend after weighing the alternatives, those needing the user included, with the user's calls it needs, each with a recommendation, and the first assignment that builds what the route still lacks.",
      'A stop, deferral or reordering you recommend says what it permits and prevents next, through to finishing the work it belongs to, such as closing a phase, and gives a credible continuation or says plainly that it halts the work.',
      'Before a capped or one-shot live action, plan to exercise the smallest assembled part of its runbook or packet that could show a consequential failure, on disposable resources through the real local interfaces where that is cheapest and authorized, reusing evidence that already covers a step, and say what stays unexercised; a rehearsal, not a general executor.',
    ], 'thinker');
    all(role(host, 'verifier'), [
      'For a runbook or packet behind a capped or one-shot live action, name each consequential step read but never run, nor covered by other evidence, as unexercised, and block only where that gap leaves a criterion unshown.',
    ], 'verifier');
    all(role(host, 'coordinator'), [
      "Quote the user's words and, before sending work that relies on it, update what it contradicts, or give that work the decision as controlling and name who updates the rest, as `decision-capture` says.",
    ], 'coordinator');
    assert.doesNotMatch(entry(host), phrase('Its answer is one path'));
    // The narrowing was the problem, not alternatives: a comparison brief stays legitimate, and a project need not have phases.
    assert.doesNotMatch(role(host, 'coordinator'), phrase('never options to choose between'));
    assert.doesNotMatch(thinker, phrase("read the phase's plan and gate"));
  });
}

for (const host of HOSTS) {
  test(`${host} a stall the user asks about or one across tasks gets a phase step back, a built input is closed by refusal, and synthesis chooses`, () => {
    // Field case (two projects, 2026-11-21..27): about nineteen step backs, each scoped to one task by its brief; the user's "review of
    // the plan ... to help it move forward" became a review of one task; a parser took 84 rounds on inputs the reviews built; a
    // synthesis added a second reviewer's conditions to its own; a rehearsal the user had dropped was recommended again; a cheap
    // coverage screen named four times was disclosed as not run rather than run before the live approval.
    all(entry(host), [
      'from the phase where the signs span its tasks, a task already had a step back on the same obstacle, or the user asks why the work as a whole stalls or how to move it on; otherwise from the task, a question the user asks about one task included.',
      'Where the user asked, their request, quoted whole, is the question, at the scope they gave it and never narrower.',
    ], 'entry');
    all(role(host, 'coordinator'), [
      'An earlier route is context, never a question it may not reopen.',
      'A blocking finding shown only on an input built for the review, or on a path the product does not take in use, goes to a fresh thinker the same way once a round has already fixed one of its kind: whether the work must read that case, or refusing or withholding it, or a named limit, serves, comes first.',
      'Before asking them to approve a costly or one-shot action, have run any cheap check a role or reviewer named that could show it would not reach what it is for; reporting the check as not run is no substitute.',
      "A go for a step the agents' own preparation still holds back goes to the thinker, asked whether that preparation is still needed.",
    ], 'coordinator');
    all(role(host, 'thinker'), [
      'Over input from outside the project, such as fetched pages or files, it names the representative inputs the work must read correctly, such as a retained corpus, and has it refuse what it cannot read with confidence: a case a review builds that it reads wrongly is closed by refusing that case, unless those inputs, a criterion or the product\'s documented contract need it read. Refusing what the user committed to having read narrows it: that is a limit to record and their call.',
      "Name the few obligations that cost the most, the process around the work among them, such as an approval's form, a rehearsal, review rounds or repeated long checks, each with where it comes from:",
      'From a phase, read every open record in it and name what each waits on, and whether it needs that result or only follows an order the agents chose; any step no task owns, such as a branch several tasks must join; calls the rest will need that the user has not been asked; and work that can start now: your route sets which tasks run next.',
      'Choose between the views rather than adding their conditions: keep a precondition either adds only where the route without it would risk what the user committed to, and name what you dropped.',
      "Weigh it against what a failure of the live action would cost and what the project's procedure already controls; recommend one the user declined only where a failure on the target has shown the need.",
    ], 'thinker');
    all(role(host, 'verifier'), [
      'A finding on an input you built says so, and whether the work reads it wrongly or refuses it.',
    ], 'verifier');
  });
}

for (const host of HOSTS) {
  test(`${host} a stage of a larger run is evidence, finished proof is recorded first, a failure keeps its output, and a repository writer gets no output path`, () => {
    all(role(host, 'worker'), [
      'A declared check that a larger command ran unchanged as a stage, such as a full gate running `check` first, takes its entry from that run where the output shows the stage finished: the same command, with `exit_code` only where the whole command passed; never run it again for the name.',
      'Capture a check\'s whole output there, not only a tail, and keep a failing run\'s before you summarize or rerun it: a later pass does not recover it.',
      'Before optional proof, such as more measurements or captures, record the candidate and the checks and decisive observations already complete. Leave time to record and clean up: name what you create outside the candidate after the task or, without one, the run, remove before you return what no later step needs, and name each thing you keep, its purpose and when it can go, as `verification-evidence` says. Start no step the run cannot finish unless the brief names who collects it, such as a detached long check, returned as `verification-evidence` says.',
    ], 'worker');
    all(role(host, 'verifier'), [
      'A declared check that a larger command ran unchanged as a stage counts where its output shows the stage finished.',
    ], 'verifier');
    all(role(host, 'coordinator'), [
      "Pass no separate reply path, such as a launch's `output` file, to a role writing repository files, a review or findings included: the host may tell it to write its result only there.",
      'Have a worker or the verifier record a reused check under its own actor, citing the original run where `verification-evidence` and the working policy allow; before ordering a run only for a missing evidence entry, reuse an eligible one,',
    ], 'coordinator');
    assert.doesNotMatch(role(host, 'coordinator'), phrase('Name no reply file'), 'the reply destination is named as a path the launch takes');
    all(role(host, 'thinker'), [
      'A stop you set names what would show the approach wrong, such as a case it misses, a contract it breaks or a cost beyond its resources, not another instance it covers;',
    ], 'thinker');
  });
}

test('the procedure skills take a stage of a larger run as its check and keep a failing run whole', () => {
  all(skill('verification-evidence'), [
    'A declared check that a larger command ran unchanged as a stage, such as a full gate that runs `check` first, takes its entry from that run where the output shows the stage finished: the larger command as `command`, and `exit_code` only where the whole command passed.',
    "Capture a check's whole output there, not only a tail, and keep a failing run's before you summarize or rerun it: a later pass does not recover what failed, while a passing run's need not be kept.",
  ], 'verification-evidence');
  all(skill('assessment'), [
    'A declared check that a larger command ran unchanged as a stage counts where its output shows the stage finished.',
  ], 'assessment');
});

for (const host of HOSTS) {
  test(`${host} the coordinator runs no role's checks whatever a setup fact or plan says, and a long check outlasts no role's run`, () => {
    all(role(host, 'coordinator'), [
      "**Produce nothing and assess nothing.** If you find yourself changing the result, running its declared checks, or writing an entry under another role's actor, you have changed roles without saying so, even where a setup fact or plan says to: correct it, and keep what you ran under your own actor, rerunning none just for another.",
      "and give a check that cannot fit a run of its own, raising the limit where launches allow, or a detached start, deciding before it starts who watches for its end and who collects it.",
    ], 'coordinator');
    assert.doesNotMatch(role(host, 'coordinator'), phrase('options.timeoutMs'), 'the preset names no host API; host documentation does');
    all(role(host, 'thinker'), [
      "Checks are the worker's or verifier's, however long, never the coordinator's.",
      "An instrument's total, such as findings at zero, becomes a target only once its extraction, selection, exclusion and matching limits are read and a real example per failure kind has gone through its producer; say what reaching it would and wouldn't show.",
    ], 'thinker');
  });
}

test('a figure derived from another producer is checked against it before evidence rests on it', () => {
  all(skill('verification-evidence'), [
    "**Check what you derived.** A figure or class you built from another producer's output, by joining, classifying or totalling it, is checked against that producer before an entry or finding rests on it: the join matches the cardinality it intends and keeps each source's identity, totals reconcile over the population you state, and real examples try to falsify each materially different class.",
    'Name the cases left ambiguous or unmatched.',
    'A configured limit, such as a call ceiling, is not the usage it allowed.',
  ], 'verification-evidence');
});

test('a comparison of versions shows only the version that executed', () => {
  // A baseline worktree imported the main checkout's code through an editable
  // install, and its failures were brought to the owner twice as pre-existing.
  all(skill('verification-evidence'), [
    'A comparison that turns on which version ran shows it only where the run executed that version.',
    'A checkout, directory, version header or recorded commit names what was meant, while an installed or linked package, a path setting, or a counterpart copied in can run other code, child processes included:',
    "say how you know what ran, such as the path a module loaded from or the counterpart's files checked against their tag, and keep it with the entry.",
  ], 'verification-evidence');
});

for (const host of HOSTS) {
  test(`${host} the coordinator names no verdict for an assessor and brings a line on how work is divided as working policy`, () => {
    all(role(host, 'coordinator'), [
      'Ask for its verdict, naming none and no finding it may not raise; a step that needs its acceptance waits on it.',
      'Bring once, with place and wording, those for `## Working policy`, including any line on who runs what or how work is split, sized or briefed, even one a measurement prompted, and those that change what a named check runs;',
    ], 'coordinator');
    all(role(host, 'thinker'), ['compare outliers and baseline evidence, checking that a baseline ran the code it names,'], 'thinker');
  });
}

for (const host of HOSTS) {
  test(`${host} a step back changes the records and the next assignment, preservation needs the user's word, and a missing tool is a setup gap`, () => {
    all(role(host, 'thinker'), [
      "Compatibility, migration, keeping old data or behaviour, and parity where the release does not ship are needed only where the user or the project's documents say so, otherwise a user's call with its cost; a criterion's reach, such as every supported path, comes from what ships and its runbooks.",
      "Where your brief lets you write, apply what lies within authority in the records it changes, their plans, `depends_on` and agents' criteria, with the route and its calls under `## Blockers and decisions`: a findings file beside unchanged records changes nothing.",
    ], 'thinker');
    all(entry(host), [
      'read the other three so you know what you can delegate.',
      "a step back's route not yet applied with the calls it names, as written or by the path holding it, and no unfinished check claimed as passed.",
    ], 'entry');
    all(role(host, 'worker'), [
      'A tool the setup could supply but your run lacks, such as a configured browser server this host did not grant you, is a setup gap to name with what would supply it, not a fact about the project.',
    ], 'worker');
    all(role(host, 'verifier'), [
      'A tool the setup could supply but your run lacks, such as a configured browser server, is a setup gap to name, not a fact about the project.',
    ], 'verifier');
  });
}

for (const host of HOSTS) {
  test(`${host} the verifier reviews before the long checks, which run once, and a missing independent run is a limit`, () => {
    all(role(host, 'verifier'), [
      '**Review before the long checks,** whatever order your brief lists them in. Read the candidate, probe it and run the short checks first.',
      'Start a declared check that takes more than about five minutes only once nothing you found blocks the candidate, for any task it serves, or where its result could settle a finding.',
      'Where something blocks, finish the review, record the verdict naming the declared checks not run, and end the round: wait for no run the verdict does not rest on, and stop one you started, cleaning up what it created.',
      'An accept still needs every declared check shown.',
      "A long check a producer passed on this same candidate, with the declared invocation, may stand where you read its whole output, named as the producer's run: not having run it yourself is then a limit to name, which blocks only where a criterion, a declared requirement, the working policy or something you found calls for an independent run.",
      "`verification-evidence` says. A long check a producer passed on this same candidate",
    ], 'verifier');
    all(role(host, 'worker'), [
      "run as the project's policy defines them. A long one, more than about five minutes, runs last, once no focused failure or planned edit remains: in the verifier's run, after its review, where one will assess, otherwise in yours.",
      'Run it earlier only where its result could change what you build next and nothing narrower shows it, and say which you left unrun.',
    ], 'worker');
    const thinker = role(host, 'thinker');
    all(thinker, [
      "A long one, more than about five minutes, runs once unless the working policy sets another cadence, after every review or probe that could change what it runs, the verifier's own included, since only its accept rests on the check: in the verifier's run where one will assess, otherwise last in the worker's, and earlier only where its result could change what gets built and nothing narrower shows it.",
      'Declare no check that another declared check contains, unless the working policy asks for both or its own mode protects a risk you name.',
    ], 'thinker');
    assert.doesNotMatch(thinker, phrase('does not rest on them'), 'the verifier reading is no longer ordered after the gate');
    all(role(host, 'coordinator'), [
      '**Long checks.** An unrun check of more than about five minutes holds no review back: the verifier runs it after its own, and you order none before that, in its brief or in a round of its own, nor while a focused failure or planned edit remains, unless its result decides the next step.',
      'Another planned review that could change what it runs comes first.',
    ], 'coordinator');
  });
}

test('the procedure skills run a long check last, after the review', () => {
  all(skill('assessment'), [
    'Read the candidate, probe it and run the short checks first, whatever order the brief lists them in.',
    'wait for no run the verdict does not rest on, and stop one you started, cleaning up what it created. An accept still needs every declared check shown.',
    'not having run it yourself is then a limit to name, which blocks only where a criterion, a declared requirement, the working policy or something you found calls for an independent run.',
  ], 'assessment');
  all(skill('verification-evidence'), [
    'A long check waits for its turn, under "Run a long check last" below.',
    "**Run a long check last.** A declared check that takes more than about five minutes runs once nothing known would still change the candidate: no focused failure, planned edit, or review that could change what the check runs, the verifier's own included.",
    'Until it has run, it has no entry: say that it is unrun.',
  ], 'verification-evidence');
  all(skill('task-record-contract'), [
    'Declare none that another declared check contains, unless the working policy asks for both or its own mode protects a risk the record names;',
    'a selection left undeclared runs while working, under its own name, and a declared one that the larger check runs unchanged as a stage takes its entry from that run',
  ], 'task-record-contract');
});

for (const host of HOSTS) {
  test(`${host} what work creates is named after its task and removed when no step needs it, and the coordinator cleans up rebuildable leftovers unasked`, () => {
    all(role(host, 'worker'), [
      'Leave time to record and clean up: name what you create outside the candidate after the task or, without one, the run, remove before you return what no later step needs, and name each thing you keep, its purpose and when it can go, as `verification-evidence` says.',
    ], 'worker');
    all(role(host, 'verifier'), [
      'Name what you create, such as an extracted copy or a container, after the task or, without one, the run, and remove it before you return unless a later step needs it, naming what you keep,',
    ], 'verifier');
    all(role(host, 'thinker'), [
      'touches no shared resource, the copy and what the probe creates named after the task and removed once it has answered.',
    ], 'thinker');
    all(role(host, 'coordinator'), [
      "**Cleanup.** At those occasions or when asked, once any review has read what it needs, read the handoff and every `.castwork/local/runs/*/kept.md`, and list by kind, with sizes, the project's ignored folders, scratch and temporary folders named for it, worktrees, branches, databases, containers, volumes and images.",
      "remove unasked, or have a worker remove, what the project's work left in any session, on this machine and on another only where the user or the working policy names it, where all of these hold: a record, a return or a kept note shows the work created it, not its name or label alone; its task is finished and any kept condition met; the exact target is resolved; nothing running uses or mounts it; and it can be rebuilt,",
      'is gone, and strike its `kept.md` line. Ask once, with sizes, for the rest, such as cited evidence, data that cannot be rebuilt, a dirty worktree, or what other projects share; prune nothing machine-wide.',
      'Report what was removed and what stays, why and until when,',
      'A worktree is rebuildable only where a branch or tag holds its commits, never because a record names them; one a host or tool manages goes through that tool or stays.',
      'confirm it lies below the area you meant, never the area itself, and remove each link or junction inside it first; keep a target you cannot resolve rather than choosing a broader one.',
    ], 'coordinator');
    all(entry(host), [
      'what was kept for the work, such as a worktree or an image, and when it can go,',
    ], 'entry command');
  });
}

test('verification-evidence names what a run creates and keeps no rebuildable copy', () => {
  all(skill('verification-evidence'), [
    "carries the task id in its path or name, or without a task a key for the run, such as the date and a short name, and the project's name too outside the checkout;",
    'where a tool assigns the name, record the exact identity it assigned as soon as it exists.',
    'Give a container or volume you create the labels `castwork.project` and `castwork.task`, set to the task id or the run key, and leave no volume anonymous.',
    'dependencies the lockfile installs again are scratch, never run output to keep, and they go once their planned use ends.',
    'in a shared temporary directory, let `mktemp -d` or the like add a unique suffix to that prefix, since another role may work on the same task.',
    'Before creating a worktree, container, volume, database, image or large copy that could outlive a round cut short, write its planned identity and purpose in `.castwork/local/runs/<task or run key>/kept.md`, where the project has `.castwork/`, add the actual identity once it exists, and strike the line once its removal is confirmed;',
    'one that outlives the round also has that line in its `kept.md`.',
  ], 'verification-evidence');
});
