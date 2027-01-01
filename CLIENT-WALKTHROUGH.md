# MUBAH Meat Traceability
## Client demonstration (about 12–15 minutes)

**Purpose:** Demonstrate the proposed farm-to-consumer traceability experience. All records, people, permits, certificates, labels and payments are fictional. Nothing here certifies meat or connects to live systems. The backend, hardware integrations and partner connections have deliberately not been built.

### 1. Present the value (1 minute)
Open the landing page. Explain the link from registration and animal health through inspected halal slaughter, carcass labelling, retail and consumer checks. Use the **Explore the platform** action. Select Association administrator and enter the demonstration PIN **1234** (or use the demo administrator button). This models the login experience; it does not authenticate real identities.

### 2. Show coverage and operational roles (2 minutes)
The overview contains 35 individual/batch records distributed across seven fictional pilot areas: Kampala, Wakiso, Mukono, Buikwe, Mpigi, Kayunga and Luwero. Show the role selector and registry. Demonstrate an example animal registration with consent PIN 1234, tagging and the event trail. All display figures are computed from local demonstration records.

### 3. Show regulated workflow controls (2 minutes)
Select Veterinarian, then Animal health. Example MT-1005 has a treatment withdrawal hold. Show the marketplace and attempt an offer against a held animal; the rules reject it. For a complete new record, the steps must be registration → tagging → vet clearance → offer → dual PIN sale → movement permit → matching abattoir intake → ante-mortem → halal slaughter → post-mortem → label.

### 4. Demonstrate one batch and its descendants (3 minutes)
Open **Carcass & cuts**, select **MT-2001**. It contains two carcasses with independently labelled cuts. The first carcass C2001-1 is distributed to Fictional KLA Butchery A and Fictional KLA Butchery B. Click **QR** for CUT2001-1-1 and show its printable label. Create a new cut on an existing carcass using a positive weight within its remaining balance; exceeding the parent weight is rejected. Dispatch it to a third fictional retailer, receive it against that retailer, and record a partial sale. Verify the cut code.

### 5. Demonstrate consumer trust and recall (2 minutes)
Open **Verify meat** and check **CUT2001-1-1**; the result links the cut to its carcass and batch, origin, inspection and halal references. Check **CUT2009-1-1**, already flagged for a fictional cold-chain exception. Open Recalls and issue a demo recall for MT-2009. Every cut linked to that batch becomes unsafe to purchase in the verification demo, and both downstream butcheries are listed for notification. No real SMS is sent.

### 6. Field operations and feature-phone access (2 minutes)
Open the **Field app**. Switch between field agent, veterinarian and meat inspector; search a tag or cut label. Toggle offline simulation, record an eligible event, open Sync and reconnect to validate the queue. Open **USSD & SMS** and run CHECK CUT2001-1-1; show how a basic-phone user receives an illustrative response. Offline and gateway interactions are browser simulations, not live device links.

### 7. Finish with audit and reports (1 minute)
Open the audit ledger, recent rejected events and district reports. Export a CSV if desired. Point out that inspection and certification are performed by authorised people; the system records decisions rather than making them.

## Next paid implementation milestone
Agree the actual pilot sites, approved stakeholder roles, licensing and ownership. Then specify mobile and backend architecture, security, multi-tenant data access, durable append-only events, real U-LITS/telecom/payment integrations, physical tags and printers, independent testing, operational budget and acceptance targets.
