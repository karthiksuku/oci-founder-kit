# Migration acceptance record

Use this in the application repository before changing hosting. Keep the source
working until target behavior and rollback are accepted. A scanner supplies
leads; it cannot see dashboard-only configuration or establish parity by itself.

## Scope and source baseline

Record the source revision, runtime/framework versions, current build/test
commands, baseline failures and the named target. List each service as **move**,
**retain**, **replace** or **unknown**. Include identity, database, file storage,
queues, schedules, email, payments, AI APIs and provider-managed configuration.
Record configuration names and scopes only; transfer values privately.

## Behavior matrix

For each applicable row, record the actual source observation, target observation,
test command, result and accepted differences. Use two independent test users.

| Area | Required evidence |
|---|---|
| Routing | Deep links, redirects/status codes, rewrites, missing pages, headers |
| Identity | Sign-in/callback/logout, expiry, denied requests, no cross-user reads or writes |
| Data | Create/read/update/delete, concurrent writes, restart persistence, schema compatibility |
| Files | Upload/download, ownership, content limits, expired links and checksum checks |
| Framework runtime | Server routes, streaming, image transformation, cache/revalidation where used |
| Jobs | Time zone, authorization, idempotency, retry and missed-run behavior |
| Integrations | Approved test webhooks, signatures, duplicates, failure/retry handling |
| Operations | Health, redacted logs, metrics, TLS, update/rollback and restore |

## Data rehearsal

Agree the datasets, nonproduction destination, encryption, transfer method,
retention and allowed loss/downtime. Identify the authoritative writer during
each step. Rehearse initial transfer and incremental synchronization; measure
duration. Compare record counts, representative queries, file hashes and
application-level behavior. Do not treat equal counts alone as data equivalence.

Keep the source snapshot and approved backup privately. A database migration is
separate from moving application hosting. No production export/import follows
from a general request to package the app.

## Cutover and rollback

Before requesting traffic-switch approval, provide:

1. Exact DNS/routing/callback changes and the expected propagation window.
2. Final data synchronization and write-freeze sequence, with named ownership.
3. Success thresholds and the observation period for health, errors, latency and data.
4. Rollback trigger, previous routing/image and how post-switch writes are retained.
5. An explicit stop condition when rollback would lose or diverge data.
6. Source retention window and a separate future decision for decommissioning.

Rehearse rollback with nonproduction data before the live switch. Record actual
results in the [progress record](PROGRESS.md). Keep **local adaptation**, **staged
deployment**, **data transfer** and **traffic cutover** as separate outcomes.

### Review the public DNS record

Start with whoever operates the domain’s authoritative DNS. Keep using that
provider when only app hosting moves. For a public zone already hosted in OCI,
open **Networking → DNS management → Public zones**, select the zone, and open
**Records**. Find the exact application hostname. Compare the **name, record
type, TTL and target (RDATA)** with the proposed cutover. Record the current
answers and TTL privately for rollback. If changes are already staged, review
their scope with the DNS owner; published answers still serve traffic.
[Oracle’s DNS records guide](https://docs.oracle.com/en-us/iaas/Content/DNS/Tasks/record-edit.htm) · [Oracle LiveLabs illustrated DNS example](https://github.com/oracle-livelabs/oci/blob/80142902a105196bb0fafbafce514ceccfde9b4e/host-ha-website-oci-services/dns/dns.md)

This fictional review row uses addresses reserved for documentation.

| Hostname | Type | Current published answer | Proposed answer | Current TTL |
|---|---|---|---|---|
| `app.example.com` | A | `192.0.2.10` | `198.51.100.20` | 300 seconds |

For a read-only check, substitute your own hostname and record type in
`dig +noall +answer app.example.com A`. It shows what the configured resolver
currently returns. A cached answer can have a shorter remaining TTL than the
one configured at the authoritative provider.

Publishing changes requires approval of the exact traffic plan. After the
approved switch, query the authoritative DNS and a public resolver, allow for
cached answers during the TTL, and test the hostname over HTTPS. Also run the
rehearsed sign-in and application workflow before accepting hosting. If a
rollback trigger is reached, use the separate reviewed rollback operation.
