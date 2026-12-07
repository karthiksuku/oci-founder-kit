# From your Oracle welcome email to a working tenancy

Start with the message in your inbox. Oracle sends different emails to the person who owns a subscription and to a developer joining an existing account. Choose the path that matches the action in yours.

- [My email asks me to add a subscription](#activate-a-subscription). The order owner chooses which cloud account receives it.
- [My email asks me to activate my profile](#activate-your-user-profile). A team has invited you into its tenancy.
- [My email says the cloud account is ready](#sign-in-to-the-ready-account). You can go straight to the Console.

Already signed in? [Check your tenancy and home region](#confirm-your-tenancy-and-home-region). Select any picture to open it at full size. The pictures are public Oracle examples. Use the values from your own email and account.

## Activate a subscription

If your order email offers **Create new cloud account** and **Add to existing cloud account**, first confirm with the order owner which tenancy should receive the subscription. The Oracle Utilities example below shows both buttons. Ordered services and wording vary. [Oracle’s OCI subscription activation guide](https://docs.oracle.com/en-us/iaas/Content/GSG/Tasks/buysubscription.htm)

[![Oracle order email with buttons to add the subscription to an existing cloud account or create a new one.](./assets/welcome/subscription-email.png)](./assets/welcome/subscription-email.png)

**If your organization already has the intended tenancy**, have its authorized cloud account administrator open **Add to existing cloud account** and sign in. On **Add subscription**, compare the tenancy name, subscription ID and product SKU with the order. If they match, select **Add subscription**. On **Confirmation**, enter the exact tenancy name. Selecting **Confirm** permanently attaches the subscription to that tenancy. Wait for Oracle’s ready email, then [sign in](#sign-in-to-the-ready-account). [See Oracle’s example of the Add subscription and Confirmation screens](https://www.oracle.com/customer-hub/construction-engineering/prepare-for-activation/#stepId2)

**If the order owner needs a new tenancy**, open **Create new cloud account**. Enter the first administrator’s details, choose the tenancy name, and review the **Home Region** before submitting. Oracle creates the tenancy with this account. Its home region is permanent after provisioning. Choose it together with the person responsible for where your account and identity resources reside. [Oracle’s home-region guidance](https://docs.oracle.com/en-us/iaas/Content/Identity/Tasks/managingregions.htm)

[![New Cloud Account Information form with administrator details, Tenancy Name and a Home Region selector.](./assets/welcome/new-cloud-account.png)](./assets/welcome/new-cloud-account.png)

Wait for the account-ready email. Then [sign in to the ready account](#sign-in-to-the-ready-account).

## Activate your user profile

An **Activate your profile** invitation means a user has been created for you in an existing identity domain. Read the **Cloud Account / Tenancy**, **Username** and expiry in your own message. If you expected the invitation, use **Activate Your Account**. In the example Oracle has obscured the identifying details. [Oracle’s first-sign-in instructions](https://docs.oracle.com/en-us/iaas/Content/GSG/Tasks/signingin_topic-Signing_In_for_the_First_Time.htm)

[![User invitation showing the cloud account and username fields, Activate Your Account button and an expiry date.](./assets/welcome/user-invitation.png)](./assets/welcome/user-invitation.png)

If Oracle prompts you to set a password, enter it twice in your own browser, select **Reset Password**, then **Continue to Sign In**. If your organization uses a federated identity provider, follow its sign-in flow. [Oracle sign-in help](https://docs.oracle.com/en-us/iaas/Content/GSG/Tasks/signinginIdentityDomain.htm)

[![Oracle identity-domain screen with empty New Password and Confirm New Password fields and a Reset Password button.](./assets/welcome/first-password.png)](./assets/welcome/first-password.png)

For an expired invitation, contact your identity-domain administrator for a fresh one. The domain controls the expiry period. If you already activated your profile, [continue to sign-in](#sign-in-to-the-ready-account). [Resend an invitation](https://docs.oracle.com/en-us/iaas/Content/Identity/users/resend-invitations.htm)

## Sign in to the ready account

In an **account ready** or **fully provisioned** email, look for the cloud account name under **Access Details** and use **Sign In to Oracle Cloud**. This historical email illustrates where to look. Your own order or subscription defines today's credits, dates and billing terms.

[![Historical account-ready email with Cloud Account, Username and a Sign In to Oracle Cloud button under Access Details.](./assets/welcome/ready-email.png)](./assets/welcome/ready-email.png)

You can also open the [Oracle Cloud sign-in page](https://cloud.oracle.com/). If it asks for a **Cloud Account Name**, enter the tenancy name from your email or administrator. Your personal username comes on the following sign-in screen. Choose your assigned identity domain if prompted, then complete sign-in. [Oracle’s sign-in troubleshooting guide](https://docs.oracle.com/en-us/iaas/Content/GSG/Tasks/signinginIdentityDomain.htm)

[![Oracle sign-in screen with an empty Cloud Account Name field and Next button.](./assets/welcome/cloud-account-name.png)](./assets/welcome/cloud-account-name.png)

If the welcome email is missing, search your inbox and spam folder using the tenancy name. For an existing team account, ask the administrator to confirm your domain and username. For a missing first-account activation email, contact Oracle Support through Oracle’s sign-in help.

## Enroll in secure verification

If Oracle prompts you to **Enable Secure Verification**, choose a method offered by your identity domain. The workshop shows **Mobile App** and **FIDO Authenticator**. Follow the prompts with your own device or security key, complete the verification, and set up a second method when your domain permits. Keep enrollment QR codes, recovery codes and approval prompts private. [Oracle’s first-sign-in and verification guide](https://docs.oracle.com/en-us/iaas/Content/GSG/Tasks/signingin_topic-Signing_In_for_the_First_Time.htm)

[![Oracle verification method picker offering Mobile App and FIDO Authenticator.](./assets/welcome/mfa-method.png)](./assets/welcome/mfa-method.png)

## Confirm your tenancy and home region

In the Console, open **Profile** at the upper right. Check the **Identity domain**, then select **Tenancy**. On the tenancy details page, read the name and **Home region** and confirm them with your account administrator. An invitation activates your user profile. Your groups and policies determine what you can see and do in that tenancy. [Oracle’s tenancy details guide](https://docs.oracle.com/en-us/iaas/Content/General/tenancy/managingtenancy.htm)

[![Profile menu with separate Identity domain and Tenancy entries above User settings.](./assets/welcome/tenancy-profile.png)](./assets/welcome/tenancy-profile.png)

Open the **Region** menu and read the entry marked **Home region**. The top bar shows the region currently selected for browsing. If you need the full list, open **Manage regions**. Record the home region privately, then choose an already subscribed workload region for your app. Ashburn is just the example shown here. [How OCI regions work](https://docs.oracle.com/en-us/iaas/Content/Identity/Tasks/managingregions.htm)

[![Region menu marking US East (Ashburn) as the example home region and offering Manage regions.](./assets/welcome/home-region.png)](./assets/welcome/home-region.png)

### Check your workload region

In **Manage regions → Infrastructure regions**, find the region you intend to deploy into. Match its **Region identifier** to the region you will select in the kit and check for **Subscribed**. The example shows Tokyo subscribed and Sydney unsubscribed. If your intended region is marked **Not subscribed**, choose an approved subscribed region or ask your tenancy administrator to review the subscription. Service availability and capacity still need separate checks. [Oracle’s region management guide](https://docs.oracle.com/en-us/iaas/Content/Identity/Tasks/managingregions.htm)

[![Infrastructure regions showing the region identifier and Subscribed or Not subscribed for each location.](./assets/welcome/region-subscriptions.png)](./assets/welcome/region-subscriptions.png)

## Confirm the developer group and parent compartment

Ask your administrator to identify the developer group and the **non-root parent compartment** for the project. Open **Identity & Security → Compartments** to find the approved parent. If a new tenancy needs its first parent, the administrator reviews the exact name, parent and intended access before creating it. The workshop shows a child named Demo under the tenancy root. The kit uses the approved non-root parent for later workload compartments. [Oracle’s compartment guide](https://docs.oracle.com/en-us/iaas/Content/Identity/compartments/To_create_a_compartment.htm)

[![Create Compartment form with Name, Description and Parent Compartment highlighted.](./assets/welcome/compartment-parent.png)](./assets/welcome/compartment-parent.png)

In **Identity & Security → Domains**, have your administrator open the intended domain. Use these three screens to check access in order.

1. [Find your user](https://karthiksuku.github.io/oci-founder-kit/console/#domain-users) and confirm the account that will sign in.
2. [Find the project’s developer group](https://karthiksuku.github.io/oci-founder-kit/console/#domain-groups) and confirm its policy allows members to inspect the intended compartment.
3. [Check your group membership](https://karthiksuku.github.io/oci-founder-kit/console/#group-membership) and review any assignment before saving.

Sign in as that developer and check the compartment is visible. If access is denied, record the operation and selected scope privately for the administrator to review. [Kit administrator handoff](https://github.com/karthiksuku/oci-founder-kit/blob/main/docs/NEW-OCI-ACCOUNT.md#administrator-handoff-for-an-empty-tenancy)

## Hand the project to Claude Code or Codex

You are ready for local onboarding when you can identify the correct tenancy and domain, tell the home region from the workload region, and say whether your developer can see the intended compartment. If one check is pending, the agent can still inspect the local app and prepare a handoff. Keep the welcome message, activation URL, passwords, token files, keys and MFA codes out of chat.

Open your app folder and give your agent this prompt.

```text
Read https://github.com/karthiksuku/oci-founder-kit and use its new-account guide
to inspect this project locally. Preserve my app.
Help me prepare a named rehearsal environment using my existing OCI access.
Check what is already configured, group the missing nonsecret choices, and give
me one next step. If access is missing, prepare a private administrator handoff.
Show me the exact plan and cost before any cloud write and wait for my approval.
```

Follow the [new-account fast track](https://github.com/karthiksuku/oci-founder-kit/blob/main/docs/NEW-OCI-ACCOUNT.md) for CLI sign-in and the first inspection. [Screenshot sources and licenses](https://github.com/karthiksuku/oci-founder-kit/blob/main/docs/assets/welcome/README.md)
