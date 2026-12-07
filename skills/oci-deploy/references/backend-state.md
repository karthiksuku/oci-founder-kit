# Approve remote state operations before they run

Terraform planning can create and delete backend lock objects. Initialization
contacts the selected backend and can install modules/providers. Prepare and
approve that activity before running it; approval of an eventual resource apply
does not retroactively authorize initialization or planning.

The kit provides an offline `backend-plan` and a one-attempt `backend-run` for
native OCI backend initialization, resource planning and destroy planning. A
successful backend operation is not proof of least privilege, lock contention,
state recovery or production readiness. Validate each intended workload and
its effective storage permissions separately.

The optional [synthetic backend rehearsal](backend-rehearsal.md) provides a
separately approved fixed lock/overwrite/version-recovery test and exact-version
cleanup. One live synthetic OCI run verified writes, native plan lock contention,
normal release and historical-version recovery on 14 November 2026, with
independent readback. See the [dated evidence](../../../docs/RELEASE-0.3.4.md).
Its separately approved exact-version cleanup also passed, with fresh readback
confirming an empty test prefix. IAM isolation and application recovery remain
pending.

## Establish the storage boundary

Select an existing private, versioned state bucket separately from application
uploads. In the intended region, open **Storage → Buckets**, select the
dedicated state compartment and find the exact bucket supplied by your
administrator. In that row, check that **Visibility** reads **Private**.

![Buckets table with the workshop bucket name highlighted and Private in its Visibility column.](../../../docs/assets/console/state-bucket-visibility.png)

Select the bucket name and look under **Details → Features** for **Object
versioning**. The kit requires **Enabled**. If either setting differs or the
details are unreadable, pause before initializing Terraform and ask the bucket
owner to review the selected target. [Oracle’s bucket details guide](https://docs.oracle.com/en-us/iaas/Content/Object/Tasks/managingbuckets_topic-To_view_bucket_details.htm)

Keep the bucket’s creation state and receipt outside that bucket. Review:

- The exact operator identity, existing API-key or temporary-session profile, region, namespace,
  bucket, state key and lock key. The lock key is the state key plus `.lock` in
  the [pinned Terraform 1.16.6 implementation](https://github.com/hashicorp/terraform/blob/v1.16.6/internal/backend/remote-state/oci/backend.go#L18-L19).
- Effective IAM for the bucket, including applicable tenancy and ancestor
  compartment policies and group/dynamic-group membership. A restrictive Allow
  statement does not revoke another applicable Allow. `NoPublicAccess` is a
  bucket visibility setting, not a list of authorized readers; review existing
  pre-authenticated requests separately. State can contain credentials even when variables are marked
  sensitive. Review [Oracle IAM policy inheritance](https://docs.oracle.com/en-us/iaas/Content/Identity/Concepts/policies.htm)
  and [bucket access](https://docs.oracle.com/en-us/iaas/Content/Object/Tasks/managingbuckets.htm).
- Necessary object operations: inspect, read, create, overwrite and normal
  delete, restricted to the reviewed state/lock scope where the service permits.
  Updating an existing state key needs `OBJECT_OVERWRITE`; an initial successful
  creation does not establish that permission. Version-specific deletion uses
  the separate `OBJECT_VERSION_DELETE` permission. See the
  [Object Storage operation-to-permission table](https://docs.oracle.com/en-us/iaas/Content/Identity/Reference/objectstoragepolicyreference.htm).
- Version retention, encryption, request/storage costs and recovery ownership.
  Versioning retains prior content and deletion markers, including history from
  normal lock operations: the [pinned unlock implementation](https://github.com/hashicorp/terraform/blob/v1.16.6/internal/backend/remote-state/oci/client.go#L284-L335)
  performs an ordinary delete, not deletion of a specific historical version.
  Versioning adds storage and eventual cleanup obligations; it
  does not prove a usable restore. See [Oracle object versioning](https://docs.oracle.com/en-us/iaas/Content/Object/Tasks/usingversioning.htm).

Do not put credential-bearing state into a bucket whose inherited access has
not been accepted. Creating a private bucket does not narrow existing IAM.
Changing IAM, creating the bucket, or deleting retained versions each requires
its own reviewed scope and approval. A storage estimate or budget alert is not a
hard spending limit.

## Supported configuration

This path supports the native `oci` backend, existing `APIKey` or `SecurityToken`
profiles and the `default` workspace. Other backend authentication methods remain
unsupported by this gate. See the
[Terraform 1.16 OCI backend reference](https://developer.hashicorp.com/terraform/language/v1.16.x/backend/oci).

Use Terraform 1.16.6 for the reference's verified local command behavior. Review
all Terraform, modules, providers and external data sources first. Source hashes
bind root configuration, the dependency lockfile and automatic variable files;
they are not an integrity sandbox for installed module/provider implementations.

The stack must contain exactly one backend declaration, named `backend.tf.json`:

```json
{"terraform":{"backend":{"oci":{}}}}
```

Copy the [declaration example](../../../blueprints/fullstack-container/terraform/backend.tf.json.example)
without adding inline attributes. Put the actual destination in a private JSON
file using the [backend settings example](../../../blueprints/fullstack-container/terraform/backend.tfbackend.json.example).
It must contain exactly these seven nonempty string fields:

| Field | Reviewed value |
|---|---|
| `bucket` | Existing private, versioned state bucket |
| `namespace` | The bucket's Object Storage namespace |
| `region` | The bucket's actual OCI region |
| `key` | Explicit relative object path ending in `.tfstate` |
| `workspace_key_prefix` | Explicit prefix Terraform may list; no workspace creation is authorized |
| `auth` | `APIKey` or `SecurityToken` |
| `config_file_profile` | Existing local OCI profile name |

Replace every example placeholder, including the fictional `replace-region-1`.
Keep the directory private and settings/variable files readable only by their
owner (`0700` directory, `0600` files). Store credentials in the existing private
OCI configuration/key files; never put key material, tokens or passwords in this
JSON, Git, chat or shell arguments. Plans, backend metadata and receipts also
remain private.

Use a clean process environment. The gate refuses `OCI_*`, `TF_CLI_ARGS*`,
Terraform logging, alternate CLI configuration and provider reattachment
overrides, including unprefixed backend credential, endpoint, on-behalf-of-token
and TLS-bypass settings. Home-directory, proxy and certificate environment
settings are fingerprinted so a changed process context requires a fresh plan.
It refuses redirected `TF_DATA_DIR`, non-default `TF_WORKSPACE`,
non-default cached workspace selection, cloud blocks and provider-defined
`state_store` configuration. Do not work around those checks or silently switch
the selected identity. Review any changed environment and prepare a fresh packet.

### Temporary browser sessions

Use the normal [Oracle CLI browser sign-in](https://docs.oracle.com/en-us/iaas/Content/API/SDKDocs/clitoken.htm)
on the owner's computer:

```sh
oci session authenticate --region <region> --profile-name FOUNDER
oci session validate --profile FOUNDER --auth security_token
```

The owner completes browser/MFA interaction. The kit does not collect credentials,
refresh sessions or perform sign-in on the owner's behalf. Set `auth` to
`SecurityToken` and `config_file_profile` to `FOUNDER` in the private backend
settings. Set the same authentication and profile in the workload's Terraform
variables and reviewed provider configuration. Authentication does not establish
the permissions needed for deployment or state isolation.

Native backend execution uses `~/.oci/config`; an alternate configuration checked
by the readiness doctor is not automatically usable here. The selected profile
must explicitly contain `tenancy`, `user`, `region`, `key_file` and
`security_token_file`; `fingerprint` is optional. This path refuses inherited
profile fields, inline secrets, encrypted signing keys and extra profile
overrides. Credential paths must be absolute or start with `~/`, without parent
traversal. Configuration, signing key and token files must be owned by the current
user, owner-only, bounded in size and have no symlinks or extra hard links; their
immediate parent directories must be owner-only. Keep these files outside Git.

Preparation and every remote Terraform invocation check token format, local
identity consistency and a minimum ten-minute remaining lifetime. The decoded
`sub` and `tenant` claims must match the profile; these are the fields used by
the [Oracle CLI session implementation](https://github.com/oracle/oci-cli/blob/master/src/oci_cli/cli_session.py).
These offline checks do not verify the token signature, service acceptance or
effective IAM. OCI verifies authentication during approved requests. The minimum
remaining lifetime is a startup guard, not a promise that a long deployment will
finish before expiry. Plan and apply receipts retain only authentication mode,
profile, expiry and hashes, never token or signing-key values.

Approval expiry is capped at token expiry minus ten minutes. Any token refresh,
profile/key change or identity change invalidates pending backend operations and
saved resource plans. This conservative rule also applies when a refreshed token
belongs to the same person: refresh **before** preparing the next operation,
then obtain approval for the new exact plan. For a still-valid session:

```sh
oci session refresh --profile FOUNDER --auth security_token
```

For an expired session, repeat browser authentication. If an approved operation
fails, its attempt remains consumed; inspect the receipt and reconcile possible
state/lock changes before preparing another operation. Session-operation failures
discard raw Terraform output to avoid retaining token echoes; the receipt records
failure and possible remote changes. Do not replay the old hash or fall back to
API keys silently.

The SecurityToken gate has synthetic profile/fake-client regression coverage.
It still needs a separately approved live session-backed deployment and recovery
rehearsal before claiming that outcome.

## 1. Prepare and approve initialization

From the kit checkout, prepare an offline operation:

```sh
python3 skills/oci-deploy/scripts/deploy_gate.py backend-plan \
  --dir /private/workload/terraform --operation init \
  --backend-config /private/workload/backend.tfbackend.json
```

`backend-plan` reads local inputs and fingerprints the Terraform executable; it
does not invoke Terraform or contact OCI. It writes the private
`.gate/backend-plan.json` packet. Review its destination, exact state/lock names,
workspace list prefix, source/binary/input hashes, authentication choice, costs
and expiry. Ask the owner to approve that exact SHA-256 in the conversation.
Approval lasts at most 120 minutes and permits one attempt.

Only after that approval:

```sh
python3 skills/oci-deploy/scripts/deploy_gate.py backend-run \
  --dir /private/workload/terraform --approve <backend-init-sha256>
```

The gate consumes approval before invoking initialization and records the
attempt under `.gate/backend-receipts/`. It verifies the resulting destination
against the approved settings. It refuses an existing local state/workspace
history or a change to a different backend; this is not a migration procedure.
Provider/module installation and backend requests happen during this approved
run, not during offline preparation.

## 2. Approve planning, then review its resource plan

Once the approved backend is initialized:

```sh
python3 skills/oci-deploy/scripts/deploy_gate.py backend-plan \
  --dir /private/workload/terraform --operation plan \
  --var-file production-common.tfvars --var-file production.tfvars
```

Variable files must be private files directly inside the stack. This operation
uses the initialized destination; do not pass `--backend-config` again. For an
exceptional bootstrap, repeatable `--target RESOURCE_ADDRESS` arguments bind the
selected managed resources and their dependencies. Targets do not establish
whole-stack readiness; run a full plan after bootstrap.

Obtain approval of the new backend-operation hash, then run:

```sh
python3 skills/oci-deploy/scripts/deploy_gate.py backend-run \
  --dir /private/workload/terraform --approve <backend-plan-sha256>
```

This approved operation runs resource planning with the existing backend; it
does not reinitialize it. Planning may create and release lock objects, read
state and refresh resource metadata. Review the resulting saved resource plan,
every change, IAM statements and current cost estimate. The resource plan has a
different hash and requires **separate owner approval** before:

```sh
python3 skills/oci-deploy/scripts/deploy_gate.py apply \
  --dir /private/workload/terraform --approve <resource-plan-sha256>
```

The apply approval covers that saved resource plan and its bound backend. The
gate rechecks source/backend bindings and refuses changed, expired or previously
attempted plans. Plain `plan`/`destroy-plan` refuses a detected remote backend,
including stale remote metadata after a declaration was removed.

For resource teardown, use the same two approvals: `backend-plan --operation
destroy-plan`, approved `backend-run`, then approval of the resulting resource
destroy plan followed by `destroy --approve <resource-plan-sha256>`.

## Failure, recovery and cleanup boundaries

If a backend run fails, preserve its private receipt and inspect the outcome
with authorized read-only checks. Lock objects or retained versions may have
changed. Do not repeatedly run a consumed approval, use a direct Terraform
command as a fallback, disable locking or force-unlock an active operation.
The gate's hashes and receipts do not prove that a human approved them; keep the
[coding-agent permission controls](permissions.md) and conversational approval.

The [fixed synthetic rehearsal](backend-rehearsal.md) supports only its own
generated state and separately approved exact-version cleanup. The kit does not
provide arbitrary application-state push, migration, workspace creation/deletion
or lock repair. Native OCI locking and version support are service/implementation
capabilities, not completed live acceptance for this kit. Rehearse recovery in a
separately approved isolated target before relying on it for a workload.

Keep the state bucket separate from app teardown. Before eventual version
cleanup, stop all clients, review current locks, enumerate exact object names
and version IDs with complete pagination, and obtain separate approval and
permissions for those versions. Do not delete by broad prefix or use workspace
deletion as a cleanup shortcut. Retain required audit/bootstrap evidence and
report any history that remains; a successful app destroy does not remove it.
