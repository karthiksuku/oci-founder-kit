# Launch the Next.js app in your own repository

Start in the app you want to ship. Give Claude Code or Codex this prompt:

> Use OCI Founder Kit to launch my Next.js app. Preserve my existing code, tests,
> sign-in provider and data services. Start the app locally and test one real user
> action. Prepare an isolated rehearsal, show the cost of one day and thirty days,
> and give me the exact approval request before each cloud write. When a step needs
> an administrator, give me one handoff and the command to recheck it.

Use a reviewed kit checkout outside the app. The following prepares local configuration
for an existing app whose **hosting on OCI is new**. For a move from another host, select
the migration workflow and retain the original hosting until cutover acceptance.

~~~sh
python3 /path/to/oci-founder-kit/scripts/kit.py onboard prepare --project . \
  --task build --stack nextjs --role rehearsal --environment rehearsal --agent both
.oci-founder-kit/scripts/oci-kit onboard inspect --environment rehearsal
.oci-founder-kit/scripts/oci-kit doctor --environment rehearsal
.oci-founder-kit/scripts/oci-kit sre plan --environment rehearsal
.oci-founder-kit/scripts/oci-kit journey --environment rehearsal --kind build
.oci-founder-kit/scripts/oci-kit cost preview --environment rehearsal
~~~

Run these commands from the app root. If your project already has named environments, use `environment list` and select the intended rehearsal by name. The doctor shows your local workflow record, the selected environment, outstanding OCI work and who takes the next step. Use `--json` for all individual checks. A blocked doctor or incomplete cost preview exits with code 3. The doctor can exit with code 0 and still report incomplete readiness. Look at the reported checks before using them as evidence.

**Record one actual app action.** Use the app's documented start and test commands. For example, create a fictional request and reload the page to see if it persists. In the selected environment's private `evidence` directory, save the command, expected result and observed result in a regular mode-0600 file. Once you have observed the action, record it as follows, substituting the actual outcome and environment.

~~~sh
python3 .oci-founder-kit/scripts/project.py record --project . --environment rehearsal \
  --step local-workflow --outcome passed --evidence .oci-kit/environments/rehearsal/evidence/local-workflow.txt
.oci-founder-kit/scripts/oci-kit doctor --environment rehearsal
~~~

Use `--outcome blocked` for an unsuccessful check. The doctor labels a current passing observation `owner-recorded` and detects changes to its source or evidence. When OCI access is missing, the founder handles account activation and browser sign-in. An authorized administrator checks group membership and scoped compartment access. A failed VCN read lists the specific operation and permission to review.

| Milestone | What to keep as private evidence |
|---|---|
| Working app | Record the starting Git revision, existing test command and result, then run the app and perform one customer task. Identify existing identity, database and storage services. Run packaging inspection and review the proposed additive files before applying them. |
| Rehearsal | Agree on the hostname, certificate renewal owner, TLS and identity callback URLs. Verify least-privilege state access and compartment isolation. Prepare [deployment inputs](DEPLOYMENT-CONFIGURATION.md), review [one day and thirty days of costs](LAUNCH-COST.md), then obtain each separate cloud approval. Bind the exact image digest to this rehearsal. |
| First user | Verify the HTTPS hostname and certificate chain, sign-in, callback, logout, and two-user isolation. Prove the critical task and persistence using synthetic accounts. For an invited tester follow the [private customer trial](CUSTOMER-TRIAL.md). |
| Recovery and production | Restore to an isolated target. Rehearse rolling back to a previously accepted digest and test the customer action again. Bind the independent evidence to the pending **production** plan and separate rehearsal receipt via the [protected verifier](SRE-VERIFIER.md). The operator still needs approval of that exact plan. |
| Close the trial | Revoke tester access, check retained resources against scoped readbacks and billing, and record the timestamp of each observation. Obtain a new approval for any cleanup. |

To try the rollback check locally, run the Next.js example on two images and
verify that the original customer action returns after restoring the first
image. [Check the running container](../examples/migrate-nextjs/README.md#verify-the-running-container-and-rehearse-a-rollback)

## Record a launch others can reproduce

### Try the kit with independent founders

Give each participant the same task: “Use your app locally, come back to the same rehearsal, then explain what a day of running it could cost and who would approve the next cloud change.” For a hosting migration, also ask where the database and scheduled jobs will run. Use their usual coding agent and synthetic app data. Ask what they expected at the first place they got stuck.

| Private session note | What to record |
|---|---|
| Starting point | New OCI account, existing app or hosting migration; kit revision, agent and platform |
| Outcome for each task | Unaided, helped or blocked; customer action observed, environment selected, cost assumption or unknown identified, next approval owner |
| Time and help | Hands-on minutes, download and administrator waits separately, and the first intervention |
| Follow-up | First repeated obstacle, proposed fix and result from a fresh participant after the change |

Count every attempt. For an initial three-person pilot, aim for two unaided completions within 30 hands-on minutes and have all three identify the approval boundary. Obtain consent before sharing an anonymized write-up. Keep notes private and outside Git.

Start a private note when the founder opens the kit. For each milestone record its start and finish,
whether it passed, the evidence reference, and who had to intervene. Record installation/download time
and time waiting for an administrator separately. On failure record the symptom, recovery action and
the result of retrying. Compare the dated estimate with reported usage for the same period, noting
billing delay and retained charges. Keep account identifiers, hostnames, customer data and raw logs
out of a public write-up.

A publishable launch story includes the permitted public starting repo and revision, exact prompt,
elapsed time, estimated and observed cost, interventions, the rollback result and remaining resources.
The [gallery](https://karthiksuku.github.io/oci-founder-kit/#examples) starts with local reference
workflows. The first live founder launch record must come from an approved OCI trial.
