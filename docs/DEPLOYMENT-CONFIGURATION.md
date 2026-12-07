# Prepare deployment configuration

`release configure` connects a selected environment to the existing native-state
and deployment gates. It creates local inputs only. It does not create credentials,
grant permissions, publish an image, initialize remote state or deploy resources.

Start after onboarding and foundation handoff, from the application directory:

```sh
python3 .oci-founder-kit/scripts/kit.py release configure --project . --environment rehearsal
```

The command lists missing choices together. It reuses the selected environment's
profile, region, compartments, networking, certificate, backend, port, health
route, image digest and sizing. An existing choice cannot be silently changed.
To retarget, use the separate backed-up environment workflow and recheck evidence.

Create a private mode-0600 JSON file with two sections:

| Section | Contents |
|---|---|
| `target` | Optional missing fields from the [environment schema](ENVIRONMENTS.md). Existing values must agree exactly. |
| `variables` | Required `tenancy_ocid`, `home_region`, `name`, `app_image`, `registry`, `allowed_ingress_cidrs`, `application_contract`. Optional `public_environment`, `secret_references`, `dependency_egress`. |

Variable shapes follow the [generic container example](../blueprints/web-container/terraform/terraform.tfvars.example).
`registry` contains the existing app compartment and exact repository name;
`app_image` must use that repository and the selected immutable digest.
`application_contract` records reviewed evidence for absent or disabled background
work. A supplied digest, architecture label or contract hash is configuration,
not independent verification of the image or application. Image publication and
runtime verification retain their existing gates.

Use explicit rehearsal ingress ranges. Keep secret **values** outside every input.
`secret_references` accepts Vault identifiers only; the app must implement and test
retrieval. Public environment settings enter Terraform state and OCI metadata.
The helper rejects common credential names and obvious credential-shaped values,
but heuristics cannot prove arbitrary text nonsecret: review every value.

```sh
python3 .oci-founder-kit/scripts/kit.py release configure --project . --environment rehearsal --config /private/deployment-choices.json
python3 .oci-founder-kit/scripts/kit.py release configure --project . --environment rehearsal --approve '<local-configuration-sha256>'
```

The first command saves a private review packet and returns its hash. Review its
actual target and variables before the second command. This local hash is never
a cloud approval. Proposals expire after one hour and are bound to the selected
environment, source, toolkit and reviewed infrastructure. Changed or interrupted
work must be inspected before a new proposal; partial output directories are not
adopted or overwritten.

Preparation writes owner-only `variables.json` and seven-field `backend.json`
under a new directory inside `.oci-kit/environments/NAME/`. It creates the
canonical empty OCI backend declaration only if absent, preserving an identical
existing declaration. It backs up the environment before binding missing choices.
The result returns the exact environment-specific `release init` command. Use the
returned variables path for the later `release plan --var-file` operation.
Initialization, planning with the remote backend, resource apply and cleanup each
retain their exact-plan approval boundary.

This path supports the reviewed generic `web-container` blueprint with separately
established runtime IAM (`manage_runtime_iam=false`). It refuses source hosting,
customized infrastructure and existing automatic Terraform variable files. Those
files are preserved; use the [manual workflow](WORKFLOW.md#review-and-deploy) when
they are intentional. Certificate issuance, DNS, hosted identity and inherited
state isolation remain prerequisites with their own review and evidence.

After deployment, inspect remaining acceptance work:

```sh
python3 .oci-founder-kit/scripts/kit.py architecture --project . --environment rehearsal
python3 .oci-founder-kit/scripts/kit.py journey --project . --environment rehearsal --kind build
```

Both reports are read-only and return a nonzero exit status while incomplete.
Missing live evidence cannot become a passing result through a saved preference.

## Check the HTTPS listener

After a reviewed deployment, open **Networking → Load balancers**, select the
load balancer in the workload region and compartment, then open **Listeners**.
The workshop highlights the tab. Open it in your own Console to compare the
listener with the saved plan. The kit expects port **443**, TLS enabled with
the selected certificate, and the app’s backend set. If a field differs or
you cannot read it, pause the release check and have the owner review the
target. [Oracle’s listener details guide](https://docs.oracle.com/en-us/iaas/Content/Balance/Tasks/get_listener.htm)

[![Load balancer details page with the Listeners tab highlighted beside Backend sets.](assets/console/https-listener.png)](assets/console/https-listener.png)

### Check the current certificate version

Under **Identity & Security → Certificates**, open the certificate selected for
that listener. In **Versions**, find the row marked **Current** and check its
**Not Valid Before** and **Not Valid After** timestamps. A newer version can be
pending. If the current version has expired or is nearing the renewal window,
contact the certificate owner before promotion. Then open the exact rehearsal
hostname over HTTPS and verify that the browser accepts its hostname and trust
chain. Keep certificate bundles and private keys out of the conversation.
[Oracle’s certificate version guide](https://docs.oracle.com/en-us/iaas/Content/certificates/viewing-certificate-version-details.htm) · [Illustrated version table on page 5 of Oracle’s technical brief](https://www.oracle.com/a/ocom/docs/security/certificates-technical-brief.pdf#page=5)

## Diagnose an unhealthy backend

For a **502** or an unhealthy backend, open the load balancer’s **Backend
sets**, select the app set, and inspect its health check policy. Compare
**Protocol**, **Port**, **Status code** and **URL path** with the reviewed app
configuration. This blueprint uses **HTTP**, the configured `app_port` and
`health_path`, and expects **200**. The workshop uses port 80 and path
`/` for its own app. If your values match, check the app’s readiness and
the allowed network path from the load balancer. Recheck individual backend
health and a real HTTPS user action after any reviewed fix.
[Oracle’s health check guide](https://docs.oracle.com/en-us/iaas/Content/Balance/Tasks/load_balancer_health_management.htm) · [Oracle’s guide to 502 and other load balancer errors](https://docs.oracle.com/en-us/iaas/Content/Balance/Troubleshooting/common_load_balancer_errors.htm)

[![HTTP health check policy form showing the workshop’s port 80, expected status 200 and URL path /.](assets/console/backend-health-policy.png)](assets/console/backend-health-policy.png)
