# Minimal workload foundation

Complete the prerequisites for the generic web-container target through separate
reviewed components. Reuse approved resources first. This preview does not deploy
the enterprise landing zone, grant administrator access or claim CIS certification.

| Component | Prepared resources | Deliberate boundary |
|---|---|---|
| compartments | Dedicated app and Terraform-state child compartments | Authorized non-root parent; home-region identity endpoint; no new policy or group. Deletion is protected. |
| network | VCN, public load-balancer subnet, private application subnet, internet/NAT/service gateways, routes and an empty security list | Explicit nonoverlapping RFC1918 /16; no default SSH access. App blueprint supplies reviewed NSGs. NAT permits routed egress only when NSGs allow it. |
| state | Empty private versioned bucket in the separate state compartment | No state upload, credential or IAM change. Inherited access and backend locking still need verification. Deletion is protected. |
| registry | Empty private repository in the app compartment | Digest-only publication, no implicit tag or upload. Deletion is protected. |
| access | One explicit operator role using the [workload-access templates](../workload-access/README.md) | Administrator profile selected explicitly; policies written in the home region. No enrollment or runtime IAM grants. Effective inherited access remains unverified. |

All components pin OCI provider 9.10.0 with the reviewed provider lock. Each has
credential-free Terraform mock-plan assertions. Mock results and configuration
handoffs are not evidence of live OCI behavior.

Run the lifecycle from the application project:

~~~sh
.oci-founder-kit/scripts/oci-kit foundation inspect --environment rehearsal
.oci-founder-kit/scripts/oci-kit doctor --environment rehearsal
~~~

Inspection consolidates missing choices and an administrator handoff. Run the
doctor's explicit live read mode when authorized to inspect OCI metadata. Denied
reads, inherited IAM, actual capacity and network overlap remain unknown until
verified. Never select a different profile to circumvent an existing deny.

Before reusing an existing VCN, [check the subnets, routes and network security groups in the Console](#check-your-workload-network-in-the-console).

To reuse existing infrastructure, provide an owner-only file containing mode
reuse, existing target/backend selections, and certificate responsibility.
The target and backend use the existing named-environment schemas.
The helper backs up the selected environment before changing it and does not
transfer old approvals or passing evidence.

For registry reuse, the [image publication gate](../../skills/oci-deploy/references/image-publication.md#prerequisites)
also requires this kit's original successful creation receipt for the selected
repository. A supplied identifier or foundation handoff does not establish that
anchor. If no matching receipt exists, prepare a separate reviewed registry
creation or retain the existing publication workflow.

To create a missing component, use a private workspace outside application
projects and their ancestors. Set mode create and supply these private JSON
fields; choices already present in the selected environment or prior component
handoff are remembered:

| Scope | Choices |
|---|---|
| Every creation | component, workspace (absolute existing 0700 directory), name, region, profile, auth (api_key or security_token), tenancy_id |
| compartments | parent_compartment_id, home_region |
| network | vcn_cidr; app compartment already bound to the environment |
| state | state_compartment_id, namespace, state_key ending .tfstate, workspace_key_prefix with no overlap |
| registry | app compartment already bound to the environment |
| access | state_compartment_id, home_region, developer_group_id, access_role, registry_name, state_bucket_name, administrator_profile, administrator_auth; state-operator also needs state_key; app-deployer also needs certificate_id |
| Optional certificate responsibility | certificate: hostname, renewal_owner (role name), ownership (unverified or verified-by-owner) |

~~~sh
.oci-founder-kit/scripts/oci-kit foundation propose --environment rehearsal --config /private/foundation.json
.oci-founder-kit/scripts/oci-kit foundation prepare --environment rehearsal --approve '<local-proposal-sha256>'
~~~

Prepare writes only reviewed Terraform sources and owner-only variables into a
new component directory. It returns the existing deploy-gate plan command. Review
the exact cloud resources, IAM dependencies, dated cost estimate and retained
resources before separately approving the resulting cloud plan. The local
proposal hash does **not** authorize cloud execution.

Prepare one component at a time. After its separately approved apply, capture
native Terraform outputs privately and import them without copying identifiers:

~~~sh
umask 077
terraform -chdir=/private/prepared-component output -json > /private/foundation-output.json
.oci-founder-kit/scripts/oci-kit foundation handoff --environment rehearsal --outputs /private/foundation-output.json
.oci-founder-kit/scripts/oci-kit doctor --environment rehearsal
~~~

The handoff accepts only the component's typed allowlisted output bundle and
checks the selected environment, exact proposal hash, prepared source/variable
bytes and backend destination. Stale or replayed bundles are refused. App
compartments and state destinations cannot collide with sibling environments.
Output bundles remain owner-supplied configuration; a successful import does not
establish apply success, IAM isolation or live readiness.

The compartments handoff remembers the separate state compartment for the state
component. Network and registry handoffs bind the app target directly. State
handoff binds the backend destination, while initialization and synthetic lock/
recovery tests retain their own approval boundaries.

Access roles are proposed separately: foundation-provisioner, observer,
app-deployer, state-operator and image-publisher. The selected administrator must
already be authorized to write the exact policies. Selecting their context is an
explicit administrative handoff, not a workaround for a denied workload identity.
The access handoff does not switch the app's profile, region or backend to the
administrator's context and never establishes that effective permissions passed.
The image-publisher permission also permits image deletion/tag changes; the state
role lists bucket metadata but accesses only the exact default-workspace state and
lock objects. Read the role-specific boundaries before reviewing a policy plan.

Once these prerequisites are selected, [release configure](../../docs/DEPLOYMENT-CONFIGURATION.md)
can generate private deployment inputs without copying resource identifiers.

Before using any state bucket, the authorized administrator must resolve inherited
access restrictions and verify isolation. The private bucket flag alone is
insufficient. Runtime IAM is also a separate reviewed operation: preserve the
dedicated web/worker boundaries and never grant compartment-wide worker access
to the web application.

Use an existing OCI Certificates resource for HTTPS, record domain ownership and
renewal responsibility, then verify metadata with the doctor. This foundation
never accepts a certificate private key or puts one into Terraform state. Domain
purchase, certificate issuance/import, renewal and DNS traffic changes are
separate reviewed operations. Imported or externally managed certificates do not
gain automatic renewal merely by being stored in OCI Certificates.

Resources retained after a failed apply can remain billable. Obtain a dated
estimate for the exact topology; budgets are alerts, not caps. Private local
bootstrap state is sensitive even though these templates have no secret-valued
inputs. Keep it owner-only and outside Git. Cleanup requires a separate exact
plan and may require explicitly reviewing deletion protection.

Public design references reviewed 16 November 2026:
[OCI Core Landing Zone](https://docs.oracle.com/en-us/iaas/Content/cloud-adoption-framework/oci-core-landing-zone.htm),
[certificate renewal](https://docs.oracle.com/en-us/iaas/Content/certificates/renewing-certificate.htm).
The implementation is original kit code; no internal policy or customer material
is included.

## Check your workload network in the Console

Open **Networking → Virtual cloud networks** in the workload region. Select the
intended compartment and VCN. Use these read-only checks to compare a network
you plan to reuse, or one you have already deployed, with the approved plan.

### Identify both subnets

Open **Subnets** and read **Subnet Access**, **State** and **CIDR Block**. Match
the public subnet to the load balancer and the private subnet to the application.
The CIDRs in the workshop belong to its example VCN. Select each subnet and
follow its route-table link. [Oracle’s subnet details guide](https://docs.oracle.com/en-us/iaas/Content/Network/Tasks/get-subnet.htm)

![Subnet Access shows Private (Regional) for the first available subnet and Public (Regional) for the second.](../../docs/assets/console/subnet-access.png)

### Read each subnet’s route rules

On the associated route table, open **Route Rules**. You can also find the table
under **VCN → Routing**, or **Resources → Route Tables** in the sidebar layout.
The workshop table shown below is empty. For this kit’s network, look for these
destination and target pairs. [Oracle’s route-table guide](https://docs.oracle.com/en-us/iaas/Content/Network/Tasks/get-details-routetable.htm)

| Subnet | Destination | Expected target |
|---|---|---|
| Public load balancer | `0.0.0.0/0` | Internet gateway |
| Private application | `0.0.0.0/0` | NAT gateway |
| Private application | Regional Oracle Services Network service CIDR | Service gateway |

![Route Rules tab showing Destination, Target Type and Target columns above an empty table.](../../docs/assets/console/subnet-route-rules.png)

### Check which traffic can reach the application

The foundation creates the subnets and an empty security list. The web-container
deployment adds its network security groups. After that deployment, open
**VCN → Security → Network Security Groups**. Check the compartment filter and
open the load-balancer and application groups. Confirm that the load balancer
allows HTTPS from the approved client ranges, and that the application group
accepts its configured port from the load-balancer group.
[Oracle’s network security groups guide](https://docs.oracle.com/en-us/iaas/Content/Network/Concepts/networksecuritygroups.htm)

![Network Security Groups with a compartment filter above an empty results list.](../../docs/assets/console/network-security-groups.png)

If an expected row is missing or a read is denied, recheck the region,
compartment, filters and deployment stage. Give the administrator the failed
check privately. Any change to the network goes through its reviewed plan.
