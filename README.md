<p align="center">
  <picture>
    <source media="(max-width: 600px)" srcset="docs/assets/hero-mobile.svg" />
    <img src="docs/assets/hero.svg" alt="OCI Founder Kit — build on OCI with Claude Code or Codex. You approve cloud changes before they run." width="1280" />
  </picture>
</p>

# OCI Founder Kit

**An open source starting point for building and migrating apps on Oracle Cloud Infrastructure—with Claude Code or Codex.**

Work in your own project. Get help with credentials, compartments, security and deployment, using OCI Well-Architected guidance. Review the exact plan and costs before cloud changes run.

[**Open the founder guide →**](https://karthiksuku.github.io/oci-founder-kit/) · [Quick start](#get-started) · [Choose your task](#choose-your-task) · [What is tested](#what-is-tested)

## Get started

Use the [interactive start guide](https://karthiksuku.github.io/oci-founder-kit/#start)
to choose your task and agent and copy a prompt shaped around your project.
It runs in your browser and asks for no credentials.

**Already have a Next.js app?** Use Claude Code or Codex to test a customer action locally and estimate its OCI hosting cost. The included example lets you practice rolling back a running container. [Try the founder rehearsal preview](https://karthiksuku.github.io/oci-founder-kit/previews/founder-rehearsal-2b6f906a/)

**Just received your OCI welcome email?** Follow the screens for your type of
email, sign in, and find your tenancy and home region. [Open the illustrated welcome guide](https://karthiksuku.github.io/oci-founder-kit/welcome/) · [Read it on GitHub](docs/WELCOME-TO-OCI.md)

When you’re ready to set up the project, the [new-account fast track](docs/NEW-OCI-ACCOUNT.md)
helps Claude Code or Codex inspect it locally and prepare the administrator handoff.

Already using Claude Code or Codex? Open your app's project folder and paste this:

```text
Read https://github.com/karthiksuku/oci-founder-kit and follow its README
installation instructions. Use oci-kit to build my app on OCI.
Inspect this project, help me set up access and a dedicated compartment,
and implement and test locally. Use OCI Well-Architected guidance.
Show the exact cloud plan and costs before making changes.
Never ask me to paste private keys or passwords.
```

Change “build my app” to **“migrate this Vercel app”** or **“set up my OCI foundation”** for your task. Bring your own coding-tool account; OCI access is needed for cloud steps. You can start local development first.

<details>
<summary><strong>Prefer terminal setup? Install into your project</strong></summary>

Requires Git and Python 3.11+. Run from a directory outside your application:

```sh
git clone https://github.com/karthiksuku/oci-founder-kit.git
python3 oci-founder-kit/scripts/kit.py start --project /absolute/path/to/my-app \
  --task build --mode existing --agent both
cd /absolute/path/to/my-app
```

Use `--mode existing` for your application or `--mode new` for a new empty project. The helper preserves existing files and skills and saves private progress. Choose `--agent codex` or `--agent claude` to install for one tool.

Then start your coding agent inside that project:

| Codex | Claude Code |
| --- | --- |
| `$oci-kit Build my app on OCI.` | `/oci-kit Build my app on OCI.` |

[Full installation guide](docs/INSTALL.md) · [Claude plugin option](docs/INSTALL.md#claude-code-plugin-alternative) · [Updates and troubleshooting](docs/INSTALL.md#update-or-remove-a-project-installation)

</details>

### Create an app you can make your own

For a new Node.js/PostgreSQL project, create an editable copy of the Taskboard
with project-local Claude Code and Codex skills. Use this **instead of the
installer above** for a fresh Taskboard. From a directory outside your app,
clone the kit (or reuse your existing clone):

```sh
git clone https://github.com/karthiksuku/oci-founder-kit.git
python3 oci-founder-kit/scripts/kit.py start --project /absolute/path/to/my-app \
  --task build --mode new --agent both --blueprint fullstack-container
cd /absolute/path/to/my-app
python3 local_preview.py start
```

Use a new path with an existing parent, or an empty directory outside the kit.
Creation runs offline with Python 3.11+ on Linux, macOS or WSL2; starting the
preview needs local Docker and Compose. Edit **your project's `app/`**, then run `start` again to
rebuild. `stop` preserves the local database and settings. No OCI credentials
are needed for this unauthenticated local sandbox.

Taskboard is an explicit starting choice. Keep your existing app or your chosen
Next.js/FastAPI stack when that fits better. [Creation and installation →](docs/INSTALL.md)
· [Try the original example without creating a project →](blueprints/fullstack-container/LOCAL.md)

### Come back without starting over

Choose **Continue a project** on the website, or list the saved environments
from your app folder. If the list contains names, replace `ENVIRONMENT` with
the existing target you intend to continue.

```sh
python3 .oci-founder-kit/scripts/kit.py environment list --project .
# Replace ENVIRONMENT with a name from the list.
python3 .oci-founder-kit/scripts/kit.py next --project . --environment ENVIRONMENT
```

If the list succeeds and is empty, an older project can continue its original progress record:

```sh
python3 .oci-founder-kit/scripts/kit.py next --project .
```

The helper checks private progress, source changes and recorded evidence, then
returns the next action. Changed evidence becomes stale; a saved checkpoint never
grants cloud approval. The site can bookmark your selected path; your project
brief stays in the current tab.
[Start and resume guide →](docs/START-HERE.md)

## Choose your task

### Set up OCI

Start with **“Use oci-kit onboard inspect to prepare my OCI account and project.”**
Get local checks, the next missing decisions and a guided parent/group/access
handoff, then prepare reviewed compartment and network plans.
[New-account guide →](docs/NEW-OCI-ACCOUNT.md)

Already signed in? Match what you see to a real Oracle screen in the [OCI Console walkthrough](https://karthiksuku.github.io/oci-founder-kit/console/). Jump directly to [a denied read](https://karthiksuku.github.io/oci-founder-kit/console/#access-error), [the private app subnet](https://karthiksuku.github.io/oci-founder-kit/console/#subnet-access) or [the running container image](https://karthiksuku.github.io/oci-founder-kit/console/#container-state).

### Build an app

Local implementation, tests and a deployment plan matched to your app. Say **“Use oci-kit to build this app on OCI.”** [Build guide →](docs/START-HERE.md#new-application)

### Migrate an app

Dependency discovery, code adaptation, staging and a cutover/rollback plan. Say **“Use oci-kit to migrate this Vercel app to OCI.”** [Migration guide →](docs/START-HERE.md#existing-vercel-or-netlify-application)

Other cloud workloads are covered by the [AWS, Azure and Google Cloud assessment](skills/oci-migrate-assess/SKILL.md). For a business case, use [OCI economics and AI unit costs](docs/BUSINESS-VALUE.md).

For a runnable web example, try the [Next.js packaging rehearsal](examples/migrate-nextjs/README.md).
It compares a production Next.js server with its standalone package using the
same HTTP checks. It is a local stateless example; hosted Vercel behavior, data
migration and OCI deployment require separate verification.

## How it works

<picture>
  <source media="(max-width: 600px)" srcset="docs/assets/workflow-mobile.png" />
  <img src="docs/assets/workflow.png" alt="Choose an agent, build or adapt your app, test locally, prepare the OCI foundation, approve the plan and costs, then deploy and verify." width="1280" />
</picture>

The agent works on your application source. OCI setup uses your own account and permissions. Account enrollment and administrator-only steps stay with you or your administrator; every cloud write waits for approval.

**A foundation is the beginning.** The supplied foundation creates a child compartment and inspection policy under an existing approved parent/group. The agent guides additional workload permissions, networking, HTTPS, secrets, backups and monitoring as separate reviewed changes.

## Designed around OCI Well-Architected guidance

The workflow follows the five OCI pillars: **Security and compliance**, **Reliability and resilience**, **Performance and cost optimization**, **Operational efficiency**, and **Distributed cloud**. Decisions carry evidence, remaining risks and validation steps. [See the review guide →](skills/oci-foundation/references/well-architected.md)

Credentials stay out of chat and Git. Budgets provide alerts rather than hard spending caps. Migration preserves the source while you validate the target and agree rollback. [Security model →](SECURITY.md)

## What is tested

**0.9.0 preview.** One project-local interface connects app packaging, OCI prerequisites, explicit environments, reviewed releases and private operating evidence. Package Next.js, FastAPI or your Docker app without replacing its source. The optional SaaS essentials pack adds durable jobs, private attachments and signed webhooks with a separate worker identity. Hosting migration retains your existing data and identity. Existing v0.5/v0.6 commands and records remain supported. [Follow the complete workflow →](docs/WORKFLOW.md)

| Verified | Still requires workload-specific validation |
| --- | --- |
| Local app/authentication tests, project installation, website/browser checks, migration packaging and read-only OCI plans | Live OCI application deployment, hosted identity, deployed HTTPS, cloud recovery and traffic cutover |

The Taskboard defaults to a restricted sandbox. The [hardened reference](blueprints/fullstack-container/PRODUCTION.md) adds HTTPS, OIDC, per-user access and Vault secrets. The [reusable web target](blueprints/web-container/README.md) retains your app's services and requires its own tested authentication and secret adapter. Verify deployed controls and recovery before real users. [Read the test evidence →](docs/RELEASE-0.9.0.md)

Use [deployment configuration](docs/DEPLOYMENT-CONFIGURATION.md) to connect selected resources to private inputs, then inspect [Well-Architected evidence](docs/WELL-ARCHITECTED-REPORT.md) and the [founder journey](docs/FOUNDER-JOURNEY.md) for remaining acceptance work. These reports preserve unknowns and do not certify the workload.

## Go deeper

[Start guide](docs/START-HERE.md) · [Architecture and capability status](docs/ROADMAP.md) · [Optional hooks](docs/HOOKS.md) · [Reference projects](docs/ECOSYSTEM.md) · [Lessons from other cloud starters](docs/STARTER-PATTERNS.md) · [Maintain the kit](docs/MAINTAINING.md) · [Contribute](CONTRIBUTING.md)

Existing build briefs can feed the [optional app workflow](skills/oci-build/references/app-workflow.md). No separate app-building platform is required.

---

[UPL-1.0](LICENSE) · Independent project by Karthik Sukumar. Not an Oracle product or endorsement. Product names describe supported tooling and migration sources; no guaranteed credits, compatibility, pricing or certification is implied.
