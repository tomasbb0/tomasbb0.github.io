/* Dataset: insurance company (Harbourline Mutual, a fictional property and casualty insurer).
   Format and writing rules: docs/DATA_SCHEMA.md. AI tools checked on 29 December 2026. */
(function (root) {
  root.ORGSIM_DATA = root.ORGSIM_DATA || {};
  root.ORGSIM_DATA['insurance'] = {
    id: 'insurance',
    label: 'Insurance company',
    company: 'Harbourline Mutual',
    sector: 'Property and casualty mutual insurer',
    summary: 'Collects premiums from many policyholders and pays the few who suffer a loss. It earns money when premiums and investment income exceed claims and costs, and its daily work is submissions, policies, claims and payments.',
    valueChain: ['Price the risk', 'Quote through brokers', 'Underwrite and bind', 'Collect premium', 'Handle claims', 'Pay out'],

    stakeholders: [
      { id: 'sh_policyholder', name: 'Policyholder', kind: 'customer',
        about: 'Pays premiums and, after a loss, depends on the claim being handled fairly and fast.',
        onsite: { dept: 'claims', place: 'meeting', count: [0, 1, 2], doing: [
          'Explaining to an adjuster how the kitchen flooded',
          'Signing a settlement agreement for {amt}',
          'Waiting for a claim update with a folder of receipts',
          'Asking why the repair estimate is lower than the repair shop quote'
        ] } },
      { id: 'sh_broker', name: 'Insurance Broker', kind: 'partner',
        about: 'Brings commercial clients to the insurer and negotiates price and terms on their behalf.',
        onsite: { dept: 'underwriting', place: 'meeting', count: [1, 1, 2], doing: [
          'Presenting a new fleet risk for {co} to an underwriter',
          'Negotiating the renewal price on a loss-making account',
          'Asking why a warehouse risk was declined',
          'Going through the yearly broker scorecard with the account executive'
        ] } },
      { id: 'sh_repair', name: 'Repair Shop', kind: 'supplier',
        about: 'Repairs damaged cars and homes for policyholders and bills the insurer directly.' },
      { id: 'sh_vendor', name: 'Software Vendor', kind: 'supplier',
        about: 'Hosts the core systems and AI tools the insurer runs on in its cloud, under contracts that Legal and IT security review.',
        onsite: { dept: 'it', place: 'meeting', count: [0, 1, 2], doing: [
          'Demonstrating an AI claims intake agent to the Head of IT and Data',
          'Answering security questions about where customer data is stored',
          'Explaining the fix for the overnight batch that failed',
          'Negotiating the liability cap with Legal Counsel'
        ] } },
      { id: 'sh_reinsurer', name: 'Reinsurer', kind: 'partner',
        about: 'Insures the insurer: takes a share of large losses in return for a share of the premium.' },
      { id: 'sh_regulator', name: 'Insurance Regulator', kind: 'authority',
        about: 'Supervises solvency and fair treatment of customers and receives regular returns.' },
      { id: 'sh_bank', name: 'Bank', kind: 'payer',
        about: 'Collects premium payments, releases claim payments and holds the cash that is not yet invested.' }
    ],

    execs: [
      { id: 'ceo', title: 'Chief Executive Officer', short: 'CEO', sizes: [1, 1, 1], tasks: [
        'Reviewing the combined ratio forecast before the board meeting',
        'Calling the lead reinsurance broker about the 1 January renewal',
        'Signing off on the storm-season catastrophe response plan',
        'Meeting the regulator about the new solvency reporting rules',
        'Reading the monthly large-loss summary',
        'Preparing the address to members for the annual general meeting'
      ] },
      { id: 'coo', title: 'Chief Operating Officer', short: 'COO', sizes: [0, 1, 1], tasks: [
        'Checking the claims backlog dashboard: {count} files older than 30 days',
        'Approving overtime for the storm surge team',
        'Reviewing customer complaint trends with the Director of Claims',
        'Negotiating repair network rates with {co}',
        'Comparing call answer times on the service line with the target'
      ] },
      { id: 'cuo', title: 'Chief Underwriting Officer', short: 'CUO', sizes: [1, 1, 1], tasks: [
        'Setting the appetite for coastal property risks',
        'Approving a {bigamt} warehouse risk above delegated authority',
        'Reviewing loss ratios by broker for the quarter',
        'Updating underwriting guidelines for electric vehicle fleets',
        'Agreeing on the commercial motor rate change with the Chief Actuary'
      ] },
      { id: 'cfo', title: 'Chief Financial Officer', short: 'CFO', sizes: [0, 1, 1], tasks: [
        'Reviewing the quarterly reserve adequacy report',
        'Approving a claim payment run of {bigamt}',
        'Preparing the solvency capital update for the board',
        'Checking investment income against plan',
        'Reviewing the reinsurance recoveries due on the October storm losses'
      ] },
      { id: 'cio', title: 'Chief Information Officer', short: 'CIO', sizes: [0, 0, 1], tasks: [
        'Reviewing the plan to move the claims system to the cloud',
        'Approving the business case for an AI claims intake pilot',
        'Briefing the board risk committee on the cyber incident drill',
        'Negotiating the core system license renewal with {co}',
        'Choosing which AI vendors go through security review this quarter'
      ] },
      { id: 'cro', title: 'Chief Risk Officer', short: 'CRO', sizes: [0, 0, 1], tasks: [
        'Presenting the own risk and solvency assessment to the board risk committee',
        'Reviewing the solvency ratio against the risk appetite limit',
        'Challenging the reserve margin with the Chief Actuary',
        'Signing off on the annual compliance monitoring plan',
        'Reviewing the register of AI models used in pricing and claims'
      ] }
    ],

    departments: [
      {
        id: 'customer_service',
        name: 'Customer Service',
        purpose: 'Answers policyholders and brokers, changes policies during the year, takes payments and resolves complaints.',
        exec: 'coo',
        kind: 'callcenter',
        meetings: ['Morning queue huddle', 'Call quality calibration', 'Complaints root cause review', 'Weekly staffing forecast'],
        roles: [
          { id: 'cs_head', title: 'Head of Customer Service', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Checking the share of calls answered within 30 seconds against the service target',
            'Finding out why {pct}% of customers called back within a week',
            'Approving the vacation schedule before the storm season',
            'Presenting complaint volumes and root causes to the Chief Operating Officer',
            'Reviewing how the AI agent pilot handled billing questions last month'
          ] },
          { id: 'cs_lead', title: 'Contact Center Team Leader', level: 'manager', sizes: [0, 1, 3], station: 'floor', reportsTo: 'cs_head', tasks: [
            'Watching the wallboard: {count} calls waiting in the queue',
            'Listening in on a live call to coach a new representative',
            'Moving two representatives from email to phones for the lunch peak',
            'Taking over an escalated call from {name} about a canceled policy',
            'Approving a small goodwill payment within team leader authority'
          ] },
          { id: 'cs_complaints', title: 'Customer Complaints Specialist', level: 'senior', sizes: [0, 1, 3], reportsTo: 'cs_head', tasks: [
            'Investigating complaint CP-{n} about a delayed claim payment',
            'Listening to the recorded calls on a complaint about a declined claim',
            'Writing a final response letter that explains the decision and the right to appeal',
            'Logging the root cause of an upheld complaint for the regulator return',
            'Calling {name} to apologize and agree on a fair resolution'
          ] },
          { id: 'cs_rep', title: 'Customer Service Representative', level: 'staff', sizes: [2, 4, 18], reportsTo: 'cs_lead', tasks: [
            'Explaining to {name} why the renewal premium went up',
            'Taking a card payment for an overdue installment on policy PN-{n}',
            'Sending a proof of insurance certificate for policy PN-{n}',
            'Transferring a caller who wants to report an accident to Claims intake',
            'Answering a broker who asks whether a quote is still valid',
            'Typing call notes into the policy record after a billing question'
          ] },
          { id: 'cs_policy', title: 'Policy Service Specialist', level: 'staff', sizes: [0, 1, 7], reportsTo: 'cs_lead', tasks: [
            'Adding a new driver to motor policy PN-{n} and recalculating the premium',
            'Processing a change of address that moves a home into a flood zone',
            'Issuing an endorsement for a replacement vehicle',
            'Calculating the refund due on canceled policy PN-{n}',
            'Referring a request to insure a vacation rental to Underwriting'
          ] },
          { id: 'cs_quality', title: 'Quality and Workforce Analyst', level: 'senior', sizes: [0, 0, 2], reportsTo: 'cs_head', tasks: [
            'Scoring {count} recorded calls against the quality checklist',
            'Forecasting call volumes for the week after a hailstorm',
            'Building the shift plan for next month from the 30-minute interval forecast',
            'Flagging {count} calls where the cancellation rights were not explained',
            'Updating the knowledge base article on no-claims discounts'
          ] },
          { id: 'cs_trainee', title: 'Customer Service Trainee', level: 'intern', sizes: [0, 0, 2], reportsTo: 'cs_lead', tasks: [
            'Practicing identity checks on recorded training calls',
            'Shadowing a representative on billing calls',
            'Answering {count} simple document requests in the email queue',
            'Studying the home policy wording for the product test'
          ] }
        ],
        workflows: [
          {
            id: 'service_inquiry',
            name: 'Policy and billing inquiries',
            trigger: 'A policyholder calls, emails or chats with a question about coverage, a bill or a document.',
            manual: {
              steps: [
                'Verify the caller with name, date of birth and policy number',
                'Look up the policy in the policy system and the payment in the billing system',
                'Search the policy wording or the knowledge base for the answer',
                'Explain the answer, take a payment or send the document by email',
                'Type the call notes and set a follow-up task'
              ],
              time: { value: 9, unit: 'min', per: 'contact' },
              pain: 'Most contacts are simple and repetitive, yet each one waits in the same queue as the hard ones.'
            },
            ai: {
              summary: 'An AI agent answers routine questions on voice and chat from the policy and billing systems and hands the rest to people with a summary.',
              tools: ['Liberate voice AI agents', 'Sierra or Decagon', 'Cresta Agent Assist', 'Guidewire PolicyCenter'],
              steps: [
                { by: 'ai', text: 'AI agent verifies the caller and answers coverage, billing and document questions at any hour' },
                { by: 'ai', text: 'Payments and proof of insurance requests are completed in the core systems' },
                { by: 'ai', text: 'Contacts it cannot resolve are handed over with a summary, so nobody repeats themselves' },
                { by: 'human', text: 'Representative handles complex, emotional and vulnerable-customer contacts' },
                { by: 'human', text: 'Team leader samples AI conversations each week and corrects the knowledge base' }
              ],
              time: { value: 4, unit: 'min', per: 'contact' }
            },
            saving: { pct: 56, perWeek: 'about 13 hours per representative' },
            basis: 'Estimate. Based on vendor-reported resolution rates of 50% to 76% for AI service agents, cut to about 45% because independent reviews find lower real-world rates, plus automatic call notes on the contacts people still handle.',
            flows: [
              { doc: 'Customer inquiry', from: 'sh_policyholder', to: 'cs_rep', what: 'A question about coverage, a bill or a document, by phone, chat or email.' },
              { doc: 'Service request', from: 'cs_rep', to: 'cs_policy', what: 'A request that needs a change to the policy, passed on with the call notes.' },
              { doc: 'Billing query', from: 'cs_rep', to: 'fin_ar', what: 'A customer disputes an installment or asks where a payment went.' },
              { doc: 'Payment confirmation', from: 'fin_ar', to: 'cs_rep', what: 'Confirms the payment was found and allocated to the right policy.' },
              { doc: 'Escalated call note', from: 'cs_rep', to: 'cs_lead', what: 'Summary of a call the representative could not resolve, with what the customer wants.' },
              { doc: 'Draft insurance certificate', from: 'cs_trainee', to: 'cs_rep', what: 'Made by the trainee for a request in the email queue, for a representative to check before it goes out.' },
              { doc: 'Proof of insurance certificate', from: 'cs_rep', to: 'sh_policyholder', what: 'Confirms the coverage in force, for a lender, a landlord or a vehicle registration.' }
            ]
          },
          {
            id: 'policy_change',
            name: 'Mid-term policy changes',
            trigger: 'A policyholder asks to change a vehicle, driver, address or coverage during the policy year.',
            manual: {
              steps: [
                'Take the details of the change by phone or email',
                'Rekey the change into the policy system and check the underwriting rules',
                'Calculate the extra or return premium and explain it to the customer',
                'Refer changes outside the rules to an underwriter and wait for a decision',
                'Issue the endorsement, the new schedule and the certificate',
                'Score a sample of the recorded calls for what the customer was told'
              ],
              time: { value: 18, unit: 'min', per: 'policy change' },
              pain: 'Simple changes take as long as complex ones, and every rekeyed field is a chance for a wrong premium.'
            },
            ai: {
              summary: 'AI captures the change, applies the underwriting rules and issues documents for standard cases. People handle the flagged ones.',
              tools: ['Guidewire PolicyCenter', 'Salesforce Agentforce', 'Intercom Fin', 'Claude Sonnet 5.6 for email and document reading'],
              steps: [
                { by: 'ai', text: 'Change request is captured from a call, chat or email and matched to the policy' },
                { by: 'ai', text: 'Underwriting rules are applied and the premium change is calculated' },
                { by: 'ai', text: 'Standard changes are confirmed, the documents are issued and every call is scored' },
                { by: 'human', text: 'Policy service specialist reviews changes the rules flag, such as a new young driver' },
                { by: 'human', text: 'Underwriter decides on changes outside the rules' }
              ],
              time: { value: 6, unit: 'min', per: 'policy change' }
            },
            saving: { pct: 67, perWeek: 'about 12 hours per policy service specialist' },
            basis: 'Estimate. No published figure. Based on the steps automated: capture, rating and document issue run without a person for standard changes, while flagged changes and referrals keep their full manual time.',
            flows: [
              { doc: 'Policy change request', from: 'sh_policyholder', to: 'cs_policy', what: 'The customer asks to change a vehicle, driver, address or coverage from a given date.' },
              { doc: 'Endorsement referral', from: 'cs_policy', to: 'uw_underwriter', what: 'A change outside the service rules that needs an underwriting decision.' },
              { doc: 'Endorsement decision', from: 'uw_underwriter', to: 'cs_policy', what: 'Accept, decline or accept with an extra premium or condition.' },
              { doc: 'Premium adjustment notice', from: 'cs_policy', to: 'fin_ar', what: 'Extra premium to collect or a refund to pay after a mid-term change.' },
              { doc: 'Endorsement', from: 'cs_policy', to: 'sh_policyholder', what: 'The document that records the change, with the updated schedule and premium.' },
              { doc: 'Call quality scorecard', from: 'cs_quality', to: 'cs_lead', what: 'Scores for recorded change calls, marking those where the new premium or the right to cancel was not explained.' }
            ]
          },
          {
            id: 'complaint',
            name: 'Complaint handling',
            trigger: 'A customer says they are unhappy with a claim decision, a price or the service they received.',
            manual: {
              steps: [
                'Log the complaint and send an acknowledgment within the deadline',
                'Pull the policy, claim file, letters and call recordings',
                'Listen to the calls and build a timeline of what happened',
                'Ask the claims or underwriting owner for their account',
                'Decide the outcome and any redress and write the final response letter',
                'Record the root cause for the regulator return'
              ],
              time: { value: 3, unit: 'h', per: 'complaint' },
              pain: 'Specialists spend hours finding and replaying calls before they can start judging the case.'
            },
            ai: {
              summary: 'AI spots complaints in calls and emails, assembles the timeline and drafts the response. A specialist decides the outcome.',
              tools: ['Cresta Conversation Intelligence', 'Observe.AI Auto QA', 'NICE CXone', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Every call and email is transcribed and expressions of dissatisfaction are flagged' },
                { by: 'ai', text: 'Timeline is assembled from the policy, claim file, letters and call transcripts' },
                { by: 'ai', text: 'Draft final response is written with the relevant policy wording quoted' },
                { by: 'human', text: 'Complaints specialist decides the outcome and any redress and signs the letter' },
                { by: 'human', text: 'Compliance reviews the root causes each month' }
              ],
              time: { value: 1.3, unit: 'h', per: 'complaint' }
            },
            saving: { pct: 57, perWeek: 'about 10 hours per complaints specialist' },
            basis: 'Estimate. No published insurance figure. Based on the steps automated: finding and replaying calls and building the timeline are about half the manual time. Automated quality tools now score every call instead of a sample.',
            flows: [
              { doc: 'Customer complaint', from: 'sh_policyholder', to: 'cs_rep', what: 'The customer says what went wrong and what they want put right.' },
              { doc: 'Complaint file', from: 'cs_rep', to: 'cs_complaints', what: 'The logged complaint with the call recording and the policy number.' },
              { doc: 'Claim file summary request', from: 'cs_complaints', to: 'claims_mgr', what: 'Asks the claims team for its account of a disputed decision or a delay.' },
              { doc: 'Redress approval request', from: 'cs_complaints', to: 'cs_head', what: 'Asks to pay compensation above the limit a specialist can approve alone.' },
              { doc: 'Final response letter', from: 'cs_complaints', to: 'sh_policyholder', what: 'The decision, the reasons, any redress and how to appeal to the ombudsman.' },
              { doc: 'Complaints root cause report', from: 'cs_complaints', to: 'rlc_compliance', what: 'Monthly volumes, outcomes and causes of complaints for the regulator return.' },
              { doc: 'Quarterly complaints return', from: 'rlc_compliance', to: 'sh_regulator', what: 'Complaint numbers, outcomes and causes, filed with the regulator every quarter.' }
            ]
          }
        ]
      },

      {
        id: 'claims',
        name: 'Claims',
        purpose: 'Investigates reported losses, decides what the policy covers and pays the customer.',
        exec: 'coo',
        kind: 'office',
        meetings: ['Large-loss review', 'Reserve committee', 'Claims triage stand-up', 'Fraud case conference'],
        roles: [
          { id: 'claims_head', title: 'Director of Claims', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing the weekly large-loss report',
            'Approving a settlement of {bigamt} above manager authority',
            'Checking average days to settle against the service target',
            'Planning extra capacity for the storm season',
            'Reviewing leakage audit findings with the team managers'
          ] },
          { id: 'claims_mgr', title: 'Claims Team Manager', level: 'manager', sizes: [1, 1, 3], reportsTo: 'claims_head', tasks: [
            'Rebalancing open files across the team: {count} per adjuster',
            'Approving a reserve increase on claim CL-{n}',
            'Coaching an adjuster on a disputed liability decision',
            'Auditing five closed files for payment accuracy',
            'Answering a complaint escalated by {name}'
          ] },
          { id: 'claims_sr_adj', title: 'Senior Claims Adjuster', level: 'senior', sizes: [1, 2, 7], reportsTo: 'claims_mgr', tasks: [
            'Negotiating a bodily injury settlement on claim CL-{n}',
            'Reviewing an engineer report on a burst-pipe loss',
            'Setting a reserve of {amt} on a commercial fire claim',
            'Checking a repair estimate that came in {pct}% over the guide price',
            'Preparing a file for the large-loss review',
            'Sending a recovery demand of {amt} to the insurer of the at-fault driver'
          ] },
          { id: 'claims_adj', title: 'Claims Adjuster', level: 'staff', sizes: [1, 3, 14], reportsTo: 'claims_mgr', tasks: [
            'Reading the statement and photos for claim CL-{n}',
            'Calling {name} to confirm how the accident happened',
            'Comparing two repair shop estimates for a rear-end collision',
            'Calculating a settlement of {amt} after the deductible',
            'Writing the settlement letter for claim CL-{n}',
            'Chasing a missing police report'
          ] },
          { id: 'claims_intake', title: 'Claims Intake Specialist', level: 'staff', sizes: [1, 2, 6], reportsTo: 'claims_mgr', tasks: [
            'Taking a first notice of loss call from {name}',
            'Typing loss details for a storm damage report into the claims system',
            'Requesting photos and a repair quote from the policyholder',
            'Checking the policy was in force on the loss date',
            'Assigning claim CL-{n} to an adjuster'
          ] },
          { id: 'claims_fraud', title: 'Fraud Investigator', level: 'senior', sizes: [0, 1, 3], reportsTo: 'claims_head', tasks: [
            'Comparing claim CL-{n} against the industry fraud database',
            'Checking photo metadata for signs of editing or AI generation',
            'Interviewing a witness about a staged collision',
            'Writing a fraud report recommending denial',
            'Mapping links between {count} claims and one repair shop'
          ] },
          { id: 'claims_trainee', title: 'Claims Trainee', level: 'intern', sizes: [0, 1, 3], reportsTo: 'claims_sr_adj', tasks: [
            'Shadowing a senior adjuster on a property inspection call',
            'Indexing {count} incoming documents to open claim files',
            'Drafting a simple windshield claim settlement for review',
            'Studying the motor policy wording for the licensing exam'
          ] }
        ],
        workflows: [
          {
            id: 'fnol',
            name: 'First notice of loss intake',
            trigger: 'A policyholder reports a loss by phone, app or email.',
            manual: {
              steps: [
                'Answer the call and verify the caller and policy number',
                'Type the loss details into the claims system while the customer talks',
                'Ask for photos and documents by email and wait for them',
                'Index the photos, reports and invoices to the right claim as they arrive',
                'Check coverage and deductible by hand in the policy system',
                'Assign the claim to an adjuster from a spreadsheet roster'
              ],
              time: { value: 25, unit: 'min', per: 'claim' },
              pain: 'Rekeying, missing details and callbacks slow every claim on day one.'
            },
            ai: {
              summary: 'A voice or chat agent takes the report, reads the documents and opens a triaged claim.',
              tools: ['Liberate voice AI agents', 'Guidewire ClaimCenter with Agentic FNOL', 'Shift Claims', 'Snapsheet AI Document Agents'],
              steps: [
                { by: 'ai', text: 'Voice or chat agent captures the loss in one conversation, at any hour' },
                { by: 'ai', text: 'Photos, police reports and invoices are read and attached automatically' },
                { by: 'ai', text: 'Coverage and deductible are checked against the policy in seconds' },
                { by: 'ai', text: 'Claim is scored for severity and fraud, then routed to the right adjuster' },
                { by: 'human', text: 'Intake specialist handles vulnerable callers and unclear cases' }
              ],
              time: { value: 6, unit: 'min', per: 'claim' }
            },
            saving: { pct: 76, perWeek: 'about 10 hours per intake specialist' },
            basis: 'Estimate. Vendor-reported: Shift Claims 60% automation; Snapsheet agents cut tasks needing an adjuster by over 50%; one insurer using Liberate cut claim reporting time 42%. Assumes 60% of notices need only a short review.',
            flows: [
              { doc: 'Loss report', from: 'sh_policyholder', to: 'claims_intake', what: 'The customer says what happened, when and where, and sends photos.' },
              { doc: 'Claim call transfer', from: 'cs_rep', to: 'claims_intake', what: 'A caller who phoned the service line to report a loss, passed on with the policy verified.' },
              { doc: 'First notice of loss form', from: 'claims_intake', to: 'claims_adj', what: 'Loss date, cause, photos and policy number for a new claim.' },
              { doc: 'Claim acknowledgment', from: 'claims_intake', to: 'sh_policyholder', what: 'Claim number, the adjuster assigned and what happens next.' },
              { doc: 'First notice summary', from: 'claims_trainee', to: 'claims_sr_adj', what: 'One page on a new claim from the police report, photos and invoices the trainee indexed, for a senior to check.' },
              { doc: 'Coverage verification request', from: 'claims_adj', to: 'uw_assistant', what: 'Asks whether the policy was in force and which endorsements apply.' },
              { doc: 'Coverage confirmation', from: 'uw_assistant', to: 'claims_adj', what: 'Confirms coverage, limits and deductible on the loss date.' }
            ]
          },
          {
            id: 'settlement',
            name: 'Claim assessment and settlement',
            trigger: 'An adjuster receives a claim with complete documents.',
            manual: {
              steps: [
                'Read the file, statements and photos and summarize the facts',
                'Request and compare repair estimates from repair shops or contractors',
                'Calculate the settlement against limits, deductible and depreciation',
                'Set or update the reserve in the claims system',
                'Write the settlement letter and get approval above authority',
                'Send the payment request to Finance'
              ],
              time: { value: 3.5, unit: 'h', per: 'claim' },
              pain: 'Most of the time goes on reading, comparing numbers and writing, not on judgment.'
            },
            ai: {
              summary: 'AI drafts the file summary, the estimate and the letter. The adjuster checks and decides.',
              tools: ['Shift Claims', 'Snapsheet AI Summarization Agents', 'Tractable', 'CCC Intelligent Solutions'],
              steps: [
                { by: 'ai', text: 'File summary with the key facts and gaps is drafted in seconds' },
                { by: 'ai', text: 'Photo-based damage estimate is produced and compared with the repair shop quote' },
                { by: 'ai', text: 'Settlement and reserve are proposed, and recovery from a liable party is flagged' },
                { by: 'human', text: 'Adjuster reviews, corrects and approves; disputed claims stay manual' },
                { by: 'human', text: 'Manager approves payments above the adjuster authority' }
              ],
              time: { value: 1.6, unit: 'h', per: 'claim' }
            },
            saving: { pct: 54, perWeek: 'about 12 hours per adjuster' },
            basis: 'Estimate. Vendor-reported: Shift Claims early adopters handle claims 30% faster; Snapsheet document agents cut adjuster time per claim by about 60%. Applies to simple motor and property claims; injury and disputed claims save less.',
            flows: [
              { doc: 'Repair quote', from: 'sh_repair', to: 'claims_adj', what: 'The repair shop prices parts and labor for the damage.' },
              { doc: 'Repair estimate', from: 'claims_adj', to: 'claims_sr_adj', what: 'A repair shop or contractor quote with photos, sent for review above the adjuster limit.' },
              { doc: 'Reserve change request', from: 'claims_sr_adj', to: 'claims_mgr', what: 'Asks to raise the money set aside for a claim.' },
              { doc: 'Large-loss notice', from: 'claims_head', to: 'sh_reinsurer', what: 'Early warning that a claim is likely to exceed the retention, as the treaty requires.' },
              { doc: 'Settlement approval', from: 'claims_mgr', to: 'claims_adj', what: 'Sign-off to pay a claim above the adjuster authority.' },
              { doc: 'Settlement letter', from: 'claims_adj', to: 'sh_policyholder', what: 'Tells the customer what will be paid and why.' },
              { doc: 'Payment authorization', from: 'claims_mgr', to: 'fin_ap', what: 'Approved amount, payee and bank details for the next payment run.' }
            ]
          },
          {
            id: 'fraud_investigation',
            name: 'Suspicious claim investigation',
            trigger: 'A claim is referred to the investigators by an adjuster or by a fraud score.',
            manual: {
              steps: [
                'Read the claim file and note what does not add up',
                'Search the industry claims database for the people and vehicles involved',
                'Check photos, invoices and documents for signs of editing or reuse',
                'Map links between claimants, addresses, repair shops and clinics by hand',
                'Interview the policyholder and witnesses and record the statements',
                'Write the investigation report with a recommendation to pay or deny'
              ],
              time: { value: 9, unit: 'h', per: 'case' },
              pain: 'Investigators lose days gathering data across systems, so only the most obvious cases get a full look.'
            },
            ai: {
              summary: 'AI scores every claim, assembles the evidence and the link chart and drafts the report. The investigator interviews and decides.',
              tools: ['Shift Claims Fraud Detection', 'FRISS', 'Verisk ClaimSearch with Truepic', 'Guidewire ClaimCenter'],
              steps: [
                { by: 'ai', text: 'Every claim is scored at first notice and the reasons for an alert are listed' },
                { by: 'ai', text: 'Photos and documents are checked for editing, reuse and AI generation' },
                { by: 'ai', text: 'Links between people, vehicles, addresses and suppliers are mapped across all claims' },
                { by: 'ai', text: 'Evidence summary and a draft investigation plan are prepared' },
                { by: 'human', text: 'Investigator interviews, weighs the evidence and recommends paying or denying' }
              ],
              time: { value: 4, unit: 'h', per: 'case' }
            },
            saving: { pct: 56, perWeek: 'about 15 hours per investigator' },
            basis: 'Estimate. Vendor-reported: Shift advertises investigations 5 times faster and 3 times the hit rate of rule-based detection. Cut heavily because interviews, evidence checks and the decision to deny stay with the investigator.',
            flows: [
              { doc: 'Fraud referral', from: 'claims_adj', to: 'claims_fraud', what: 'A claim flagged for inconsistent statements or a suspicious pattern.' },
              { doc: 'Request for evidence', from: 'claims_fraud', to: 'sh_policyholder', what: 'Asks for receipts, records or an interview, as the policy conditions allow.' },
              { doc: 'Investigation report', from: 'claims_fraud', to: 'claims_head', what: 'Evidence, interview notes and a recommendation to pay or deny the claim.' },
              { doc: 'Denial letter review', from: 'claims_fraud', to: 'rlc_counsel', what: 'A draft fraud denial sent to counsel to check that the evidence supports it.' },
              { doc: 'Fraud bureau report', from: 'claims_fraud', to: 'rlc_compliance', what: 'A confirmed fraud to report to the industry fraud bureau, as the rules require.' }
            ]
          }
        ]
      },

      {
        id: 'underwriting',
        name: 'Underwriting',
        purpose: 'Decides which risks to insure, on what terms and at what price.',
        exec: 'cuo',
        kind: 'office',
        meetings: ['Referral committee', 'Broker pipeline review', 'Renewal strategy session', 'Quarterly portfolio review'],
        roles: [
          { id: 'uw_head', title: 'Head of Underwriting', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing {count} referrals above manager authority',
            'Checking written premium against the annual plan',
            'Agreeing on the appetite statement for cyber risks',
            'Reviewing the hit ratio by broker',
            'Presenting the portfolio review to the Chief Underwriting Officer'
          ] },
          { id: 'uw_mgr', title: 'Underwriting Manager', level: 'manager', sizes: [0, 1, 3], reportsTo: 'uw_head', tasks: [
            'Auditing {count} bound policies for pricing discipline',
            'Approving a referral on a {bigamt} property schedule',
            'Coaching an underwriter on a declined risk',
            'Balancing the submission queue across the team',
            'Signing off on user testing of the new rating tables'
          ] },
          { id: 'uw_sr', title: 'Senior Underwriter', level: 'senior', sizes: [1, 2, 6], reportsTo: 'uw_mgr', tasks: [
            'Pricing a multi-site manufacturing risk for {co}',
            'Negotiating terms with a broker on a renewal that lost money',
            'Reviewing a survey report on sprinkler protection',
            'Writing a referral note for a risk outside appetite',
            'Arranging facultative reinsurance for a {bigamt} single-site risk'
          ] },
          { id: 'uw_underwriter', title: 'Underwriter', level: 'staff', sizes: [1, 3, 11], reportsTo: 'uw_mgr', tasks: [
            'Reading a broker submission for {co}',
            'Checking five years of loss runs for a fleet risk',
            'Rating a shop package policy at a premium of {amt}',
            'Issuing a quote and chasing the broker for a decision',
            'Declining a risk outside appetite with reasons'
          ] },
          { id: 'uw_assistant', title: 'Underwriting Assistant', level: 'staff', sizes: [1, 2, 6], reportsTo: 'uw_mgr', tasks: [
            'Keying a new submission into the policy system',
            'Answering a coverage question from Claims on policy PN-{n}',
            'Issuing policy documents after a bind order',
            'Chasing a broker for a missing proposal form',
            'Checking that no other broker has already submitted the same risk'
          ] },
          { id: 'uw_survey', title: 'Risk Control Surveyor', level: 'senior', sizes: [0, 0, 2], reportsTo: 'uw_head', tasks: [
            'Inspecting the sprinkler system at a {co} warehouse',
            'Writing a survey report with {count} risk improvement requirements',
            'Estimating the maximum loss from a fire at a food factory',
            'Checking that the improvements required last year were completed',
            'Photographing the roof condition of a school before renewal'
          ] },
          { id: 'uw_trainee', title: 'Underwriting Trainee', level: 'intern', sizes: [0, 0, 2], reportsTo: 'uw_sr', tasks: [
            'Summarizing a submission for a senior underwriter',
            'Checking {co} against sanctions lists',
            'Learning the property rating guide',
            'Sitting in on a broker call'
          ] }
        ],
        workflows: [
          {
            id: 'submission',
            name: 'Submission intake and quote',
            trigger: 'A broker emails a new commercial risk with attachments.',
            manual: {
              steps: [
                'Open the email and download the proposal form, loss runs and schedules',
                'Rekey names, addresses, sums insured and loss history into the policy system',
                'Check the risk against the appetite guide and sanctions lists',
                'Look up hazard data such as flood and crime scores for each address',
                'Rate the risk in a spreadsheet and write the quote'
              ],
              time: { value: 4, unit: 'h', per: 'submission' },
              pain: 'Underwriters spend most of the day rekeying, so good risks wait and brokers go elsewhere.'
            },
            ai: {
              summary: 'AI reads the submission, enriches it with third-party data and ranks it against appetite before a person opens it.',
              tools: ['Federato', 'Sixfold', 'Cytora (Applied Systems)', 'Guidewire PolicyCenter'],
              steps: [
                { by: 'ai', text: 'Submission email and attachments are read and structured automatically' },
                { by: 'ai', text: 'Hazard, company and sanctions data are added from external sources' },
                { by: 'ai', text: 'Risk is scored against the appetite guide and ranked in the queue' },
                { by: 'human', text: 'Underwriter reviews the summary, prices the risk and sets terms' },
                { by: 'human', text: 'Referrals outside authority still go to a manager' }
              ],
              time: { value: 1.5, unit: 'h', per: 'submission' }
            },
            saving: { pct: 63, perWeek: 'about 12 hours per underwriter' },
            basis: 'Estimate. Vendor-reported: Federato customers cut time to quote from 20 days to 5 to 8 and submission processing from 24 hours to 15 minutes; Kalepa reports 58% shorter quote time. Cut because pricing and terms stay human.',
            flows: [
              { doc: 'Broker submission', from: 'sh_broker', to: 'uw_assistant', what: 'Proposal form, loss runs and property schedule for a new risk.' },
              { doc: 'Submission summary', from: 'uw_assistant', to: 'uw_underwriter', what: 'The keyed submission with the main facts of the risk.' },
              { doc: 'Pricing support request', from: 'uw_sr', to: 'act_pricing', what: 'Asks for a technical price on a risk too large or unusual for the rating guide.' },
              { doc: 'Underwriting referral', from: 'uw_underwriter', to: 'uw_mgr', what: 'A risk outside the underwriter authority, with reasons and a proposed price.' },
              { doc: 'Referral decision', from: 'uw_mgr', to: 'uw_underwriter', what: 'Approve, decline or change terms on a referred risk.' },
              { doc: 'Facultative reinsurance request', from: 'uw_sr', to: 'sh_reinsurer', what: 'Offers the reinsurer a share of one very large risk before the insurer commits to it.' },
              { doc: 'Quote', from: 'uw_underwriter', to: 'sh_broker', what: 'Price and terms the insurer offers for the risk.' }
            ]
          },
          {
            id: 'policy_issue',
            name: 'Policy issuance and checking',
            trigger: 'The broker accepts the quote and sends a bind order.',
            manual: {
              steps: [
                'Copy the agreed terms from the quote into the policy system',
                'Check the company and its directors against the sanctions lists once more',
                'Assemble the schedule, wording and endorsements for this risk',
                'Compare the documents line by line with the quote and the bind order',
                'Fix errors, issue the policy to the broker and file a copy',
                'Raise the premium debit note so Finance can collect'
              ],
              time: { value: 45, unit: 'min', per: 'policy' },
              pain: 'Policies go out weeks after binding, and wording that differs from the quote becomes a dispute at claim time.'
            },
            ai: {
              summary: 'AI builds the documents from the bound quote and checks them against it. A person reviews the differences and releases.',
              tools: ['Guidewire PolicyCenter', 'FurtherAI', 'Claude Sonnet 5.6 for document comparison'],
              steps: [
                { by: 'ai', text: 'Policy record and documents are generated from the bound quote without rekeying' },
                { by: 'ai', text: 'Schedule, wording and endorsements are compared with the quote and differences listed' },
                { by: 'ai', text: 'Sanctions check is rerun, the premium debit note is raised and the pack is prepared' },
                { by: 'human', text: 'Underwriting assistant resolves the differences the check raises' },
                { by: 'human', text: 'Underwriter approves custom wording and releases unusual policies' }
              ],
              time: { value: 12, unit: 'min', per: 'policy' }
            },
            saving: { pct: 73, perWeek: 'about 9 hours per underwriting assistant' },
            basis: 'Estimate. Vendor-reported: FurtherAI says one mid-size insurer ran policy comparisons 30 times faster. Cut because document assembly, fixes and release still take a person several minutes per policy.',
            flows: [
              { doc: 'Bind order', from: 'sh_broker', to: 'uw_assistant', what: 'The customer accepts: instruction to issue the policy on the agreed terms.' },
              { doc: 'Sanctions screening record', from: 'uw_trainee', to: 'uw_sr', what: 'Proof that the insured company and its directors were checked against the sanctions lists before the policy goes out.' },
              { doc: 'Policy document pack', from: 'uw_assistant', to: 'uw_underwriter', what: 'Schedule, wording and endorsements, checked against the quote before release.' },
              { doc: 'Policy documents', from: 'uw_assistant', to: 'sh_broker', what: 'The issued schedule, wording and endorsements for the broker to pass to the client.' },
              { doc: 'Premium debit note', from: 'uw_assistant', to: 'fin_ar', what: 'Premium, taxes and commission due on a new policy, so Finance can collect.' },
              { doc: 'New policy notice', from: 'uw_assistant', to: 'dist_bdm', what: 'Tells the account executive the broker placed the risk, with premium and start date.' }
            ]
          },
          {
            id: 'renewal',
            name: 'Renewal review',
            trigger: 'A policy reaches 60 days before its expiry date.',
            manual: {
              steps: [
                'Pull the expiring policy, claims history and payment record',
                'Compare the premium with the current rating guide',
                'Check for changes in the insured business or property',
                'Decide whether to renew as is, reprice or decline',
                'Write the renewal terms and send them to the broker'
              ],
              time: { value: 50, unit: 'min', per: 'policy' },
              pain: 'Thousands of small renewals get the same manual effort as the few that need attention.'
            },
            ai: {
              summary: 'AI prepares every renewal and proposes terms. People look only at the exceptions.',
              tools: ['Sixfold', 'Akur8', 'hyperexponential hx Renew', 'Guidewire PolicyCenter'],
              steps: [
                { by: 'ai', text: 'Renewal pack with claims, exposure changes and price indication is built' },
                { by: 'ai', text: 'Low-risk renewals inside set limits are proposed for automatic renewal' },
                { by: 'human', text: 'Underwriter reviews loss-making or changed risks and sets the terms' },
                { by: 'human', text: 'Manager samples automatic renewals each month' }
              ],
              time: { value: 12, unit: 'min', per: 'policy' }
            },
            saving: { pct: 76, perWeek: 'about 8 hours per underwriter' },
            basis: 'Estimate. No single published figure. Assumes about 70% of small renewals are unchanged and renew inside set limits with a sample check, while changed or loss-making accounts keep most of their manual time.',
            flows: [
              { doc: 'Renewal pack', from: 'uw_assistant', to: 'uw_underwriter', what: 'Expiring terms, claims history and a price indication.' },
              { doc: 'Rating guide comparison', from: 'uw_trainee', to: 'uw_sr', what: 'Expiring premium next to what the current rating guide would charge, worked out by the trainee for a senior to check.' },
              { doc: 'Loss history request', from: 'uw_underwriter', to: 'claims_adj', what: 'Asks for the detail behind an open or large claim before renewal.' },
              { doc: 'Risk survey report', from: 'uw_survey', to: 'uw_underwriter', what: 'Site inspection findings and the risk improvements required before a large renewal.' },
              { doc: 'Renewal terms', from: 'uw_underwriter', to: 'uw_sr', what: 'Proposed price and conditions on a loss-making account, for a second opinion.' },
              { doc: 'Renewal at-risk list', from: 'uw_underwriter', to: 'dist_bdm', what: 'Accounts facing a price rise, so the broker hears it in person before terms go out.' },
              { doc: 'Renewal invitation', from: 'uw_underwriter', to: 'sh_broker', what: 'Price and terms offered for the next policy year, sent before the policy expires.' }
            ]
          }
        ]
      },

      {
        id: 'distribution',
        name: 'Sales and Broker Distribution',
        purpose: 'Wins and keeps the brokers who bring in business and sells directly to customers who call or click.',
        exec: 'ceo',
        kind: 'office',
        meetings: ['Monday sales pipeline call', 'Broker performance review', 'Campaign planning session', 'Appetite update with Underwriting'],
        roles: [
          { id: 'dist_head', title: 'Head of Distribution', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing new business premium by broker against the annual plan',
            'Deciding whether to end the agreement with a loss-making broker',
            'Negotiating a profit commission with {co} for a new program',
            'Preparing the distribution update for the executive committee',
            'Planning the booth for the regional broker conference'
          ] },
          { id: 'dist_mgr', title: 'Sales Manager', level: 'manager', sizes: [0, 0, 2], reportsTo: 'dist_head', tasks: [
            'Riding along on a broker visit with a new account executive',
            'Reviewing the quote-to-bind ratio for the northern region',
            'Setting visit targets: {count} broker meetings per executive this month',
            'Escalating slow quote turnaround to the Underwriting Manager',
            'Listening to recorded sales calls with a direct sales agent'
          ] },
          { id: 'dist_bdm', title: 'Broker Account Executive', level: 'senior', sizes: [1, 2, 6], reportsTo: 'dist_mgr', tasks: [
            'Visiting {co} to walk through the new commercial property appetite',
            'Chasing a broker on {count} quotes that are about to expire',
            'Preparing a broker review: premium up {pct}%, loss ratio flat',
            'Explaining to a broker why a fleet risk was declined',
            'Logging visit notes and next steps in the CRM',
            'Signing up a new brokerage that specializes in farm insurance'
          ] },
          { id: 'dist_agent', title: 'Direct Sales Agent', level: 'staff', sizes: [0, 2, 7], reportsTo: 'dist_mgr', tasks: [
            'Quoting home insurance for {name} over the phone',
            'Calling back a web lead who abandoned a motor quote',
            'Explaining the difference between two levels of coverage and their deductibles',
            'Taking the first payment from {name} and confirming the coverage start date',
            'Recording that the customer was told the main exclusions'
          ] },
          { id: 'dist_support', title: 'Broker Support Specialist', level: 'staff', sizes: [0, 1, 5], reportsTo: 'dist_head', tasks: [
            'Checking the license of a new brokerage on the regulator register',
            'Setting up portal logins for {count} users at {co}',
            'Answering a broker query about a missing commission payment',
            'Collecting the errors and omissions certificate for a broker file',
            'Updating commission rates in the policy system after a contract change'
          ] },
          { id: 'dist_marketing', title: 'Marketing Specialist', level: 'staff', sizes: [0, 1, 2], reportsTo: 'dist_head', tasks: [
            'Writing the monthly broker newsletter on the appetite changes',
            'Building an email campaign for the landlord product launch',
            'Getting Compliance to approve the wording of a price promotion',
            'Updating the product one-pagers after the wording review',
            'Reporting {count} leads and the cost per quote from the latest campaign'
          ] },
          { id: 'dist_ops', title: 'Sales Operations Analyst', level: 'senior', sizes: [0, 0, 1], reportsTo: 'dist_head', tasks: [
            'Building the broker ranking by premium and loss ratio',
            'Checking the commission statement for {co} before it is paid',
            'Cleaning duplicate broker records in the CRM',
            'Forecasting new business premium for the quarter'
          ] }
        ],
        workflows: [
          {
            id: 'broker_onboarding',
            name: 'Broker appointment and onboarding',
            trigger: 'A brokerage applies to place business with Harbourline.',
            manual: {
              steps: [
                'Collect the application, licenses and errors and omissions certificate by email',
                'Check each license on the regulator register and screen the owners for sanctions',
                'Review the financials and the kind of business the broker writes',
                'Draft the broker agreement and commission schedule and collect signatures',
                'Set up the broker, its users and commission rates in the policy system and portal'
              ],
              time: { value: 5, unit: 'h', per: 'broker' },
              pain: 'New brokers wait weeks before they can quote, while the paperwork sits in inboxes.'
            },
            ai: {
              summary: 'AI collects and reads the documents, verifies licenses and drafts the agreement. People approve the appointment.',
              tools: ['AgentSync', 'Producerflow', 'Ironclad', 'Claude Sonnet 5.6 for document reading'],
              steps: [
                { by: 'ai', text: 'Broker completes one guided online application and uploads the documents' },
                { by: 'ai', text: 'Licenses are verified against regulator data and the owners are screened automatically' },
                { by: 'ai', text: 'Broker agreement and commission schedule are drafted from the standard template' },
                { by: 'human', text: 'Head of Distribution approves the appointment and any non-standard commission' },
                { by: 'human', text: 'Legal reviews the changes a broker asks for in the agreement' }
              ],
              time: { value: 1.5, unit: 'h', per: 'broker' }
            },
            saving: { pct: 70, perWeek: 'about 7 hours per broker support specialist' },
            basis: 'Estimate. Vendor-reported: Producerflow customers cut producer management costs 30% to 50% and moved onboarding from days to minutes. Cut because due diligence review, negotiation and approval stay human.',
            flows: [
              { doc: 'Broker appointment application', from: 'sh_broker', to: 'dist_bdm', what: 'A brokerage applies to place business: ownership, licenses and expected premium.' },
              { doc: 'Broker onboarding file', from: 'dist_bdm', to: 'dist_support', what: 'The application and its documents, passed on for the checks and the system setup.' },
              { doc: 'Broker due diligence file', from: 'dist_support', to: 'rlc_compliance', what: 'License, sanctions and financial checks on a new broker, for sign-off.' },
              { doc: 'Broker agreement', from: 'rlc_counsel', to: 'dist_head', what: 'The contract that lets the broker sell for the insurer, with the commission schedule.' },
              { doc: 'Commission schedule', from: 'dist_support', to: 'fin_ar', what: 'Commission rates by product, so broker statements can be checked.' },
              { doc: 'Broker setup request', from: 'dist_support', to: 'it_support', what: 'Portal logins and system access for the users of a newly appointed broker.' },
              { doc: 'Appointment confirmation', from: 'dist_support', to: 'sh_broker', what: 'Confirms the broker is appointed, with portal logins and commission terms.' }
            ]
          },
          {
            id: 'broker_review',
            name: 'Broker performance review',
            trigger: 'A quarterly review meeting with a broker is coming up.',
            manual: {
              steps: [
                'Export premium, quotes, binds and claims for the broker from three systems',
                'Build the hit ratio, retention and loss ratio tables in a spreadsheet',
                'Read recent declined submissions and complaints to find themes',
                'Write the review deck and the list of asks for the broker',
                'Log the meeting notes and follow-up actions in the CRM afterward'
              ],
              time: { value: 4, unit: 'h', per: 'broker review' },
              pain: 'Account executives spend more time building spreadsheets than talking to brokers.'
            },
            ai: {
              summary: 'AI builds the broker scorecard and meeting brief from live data and writes up the visit. The executive runs the relationship.',
              tools: ['Sixfold broker scorecards', 'Salesforce Agentforce', 'Gong', 'Microsoft 365 Copilot'],
              steps: [
                { by: 'ai', text: 'Scorecard shows how well the submissions of each broker fit appetite, with hit and loss ratios' },
                { by: 'ai', text: 'Meeting brief lists declined risks, open quotes and renewal dates' },
                { by: 'ai', text: 'Call or visit is transcribed and the notes and actions land in the CRM' },
                { by: 'human', text: 'Account executive decides what to ask for and runs the conversation' },
                { by: 'human', text: 'Head of Distribution decides on commission changes or ending an agreement' }
              ],
              time: { value: 1.2, unit: 'h', per: 'broker review' }
            },
            saving: { pct: 70, perWeek: 'about 8 hours per broker account executive' },
            basis: 'Estimate. No vendor figure. Based on the steps automated: data gathering, tables, the brief and the write-up are about 70% of the manual time. Sixfold released broker scorecards in October 2026.',
            flows: [
              { doc: 'Broker production report', from: 'it_data', to: 'dist_bdm', what: 'Premium, quotes, binds and retention for one broker over twelve months.' },
              { doc: 'Loss ratio by broker report', from: 'act_analyst', to: 'dist_bdm', what: 'Claims cost against premium for each broker, with the large losses listed.' },
              { doc: 'Broker ranking', from: 'dist_ops', to: 'dist_mgr', what: 'Brokers ranked by premium, growth and loss ratio, to decide which ones to visit first and how often.' },
              { doc: 'Broker review pack', from: 'dist_bdm', to: 'dist_head', what: 'Scorecard, asks and proposed commission changes ahead of a broker meeting.' },
              { doc: 'Broker scorecard', from: 'dist_bdm', to: 'sh_broker', what: 'Premium, hit ratio and loss ratio for the year, and the risks the insurer wants more of.' },
              { doc: 'Appetite feedback note', from: 'dist_bdm', to: 'uw_head', what: 'What brokers say about price, appetite and quote speed after a round of visits.' },
              { doc: 'Quote turnaround escalation', from: 'dist_mgr', to: 'uw_mgr', what: 'Broker quotes that have waited longer than the agreed number of days, to price or decline this week.' }
            ]
          },
          {
            id: 'direct_sale',
            name: 'Direct quote and sale',
            trigger: 'A customer calls or leaves a web inquiry asking for a home or motor quote.',
            manual: {
              steps: [
                'Call the lead back and ask the thirty rating questions',
                'Key the answers into the quote system and read out the price',
                'Explain the coverage levels, the deductible and the main exclusions',
                'Take the first payment and confirm the statements the customer made',
                'Send the policy documents and log the sale'
              ],
              time: { value: 22, unit: 'min', per: 'quote' },
              pain: 'Leads go cold while they wait for a callback, and agents spend the call typing instead of advising.'
            },
            ai: {
              summary: 'An AI agent gathers the details, prefills the quote and answers questions at any hour. A licensed agent advises and closes.',
              tools: ['Liberate voice AI agents', 'Salesforce Agentforce', 'HubSpot Breeze agents', 'Guidewire PolicyCenter'],
              steps: [
                { by: 'ai', text: 'Agent answers the lead immediately on voice or chat and collects the rating details' },
                { by: 'ai', text: 'Property and vehicle data are prefilled from external sources and the quote is priced' },
                { by: 'ai', text: 'Follow-up messages go to the customers who did not buy' },
                { by: 'human', text: 'Licensed sales agent explains the coverage, checks it suits the customer and closes' },
                { by: 'human', text: 'Underwriter decides on risks outside the standard rules' }
              ],
              time: { value: 9, unit: 'min', per: 'quote' }
            },
            saving: { pct: 59, perWeek: 'about 13 hours per direct sales agent' },
            basis: 'Estimate. No audited figure for hands-on time. One large insurer using Liberate agents reported sales up 15% (vendor-reported). Based on the steps automated: data gathering, keying and follow-up.',
            flows: [
              { doc: 'Quote request', from: 'sh_policyholder', to: 'dist_agent', what: 'A customer asks for a home or motor price by phone or web form.' },
              { doc: 'Web lead list', from: 'dist_marketing', to: 'dist_agent', what: 'People who started a quote online and asked to be called back.' },
              { doc: 'Quote referral', from: 'dist_agent', to: 'uw_underwriter', what: 'A home or car outside the standard rules that needs an underwriting decision.' },
              { doc: 'First premium payment', from: 'dist_agent', to: 'fin_ar', what: 'Card payment and bank mandate for the installments, to allocate to the new policy.' },
              { doc: 'Policy confirmation', from: 'dist_agent', to: 'sh_policyholder', what: 'Coverage start date, premium and the policy documents.' },
              { doc: 'Sales call recording', from: 'dist_agent', to: 'rlc_compliance', what: 'A recorded sale, sampled to check that the required disclosures were made.' },
              { doc: 'Call coaching note', from: 'dist_mgr', to: 'dist_agent', what: 'What went well on a recorded sales call and the one thing to change on the next one.' }
            ]
          }
        ]
      },

      {
        id: 'actuarial',
        name: 'Actuarial and Pricing',
        purpose: 'Works out what each risk should cost and how much money to hold for claims that are not yet paid.',
        exec: 'cfo',
        kind: 'office',
        meetings: ['Pricing committee', 'Quarterly reserve review', 'Rate monitoring call', 'Catastrophe exposure review'],
        roles: [
          { id: 'act_head', title: 'Chief Actuary', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Signing the actuarial opinion on the year-end reserves',
            'Presenting the reserve review to the reserve committee',
            'Challenging the trend assumption in the motor injury model',
            'Explaining to the board why older claims developed {bigamt} worse than expected',
            'Agreeing on the rate change plan with the Chief Underwriting Officer'
          ] },
          { id: 'act_pricing_mgr', title: 'Pricing Manager', level: 'manager', sizes: [0, 0, 1], reportsTo: 'act_head', tasks: [
            'Reviewing a home insurance rate change of {pct}% before the pricing committee',
            'Prioritizing the model rebuild backlog with the pricing actuaries',
            'Checking that no rating factor is a proxy for a protected characteristic',
            'Agreeing on the release date for the new rates with IT',
            'Reviewing the weekly conversion and retention monitor'
          ] },
          { id: 'act_reserving', title: 'Reserving Actuary', level: 'senior', sizes: [0, 1, 2], reportsTo: 'act_head', tasks: [
            'Selecting development factors on the motor injury triangle',
            'Comparing actual claims with expected claims for the quarter',
            'Estimating claims incurred but not yet reported after the October windstorm',
            'Writing the reserve report for the Chief Actuary',
            'Discussing a {bigamt} jump in case reserves with a Claims Team Manager'
          ] },
          { id: 'act_pricing', title: 'Pricing Actuary', level: 'senior', sizes: [1, 1, 3], reportsTo: 'act_pricing_mgr', tasks: [
            'Fitting a claim frequency model on five years of motor data',
            'Testing whether a roof-age factor improves the home model',
            'Calculating how many customers would see a rise above {pct}%',
            'Writing the pricing memo for a commercial motor rate change',
            'Comparing quoted prices with three competitors on {count} sample risks'
          ] },
          { id: 'act_analyst', title: 'Actuarial Analyst', level: 'staff', sizes: [0, 1, 5], reportsTo: 'act_pricing_mgr', tasks: [
            'Building loss triangles from the quarter-end claims extract',
            'Reconciling earned premium in the data extract to the general ledger',
            'Updating the monthly loss ratio dashboard by product',
            'Cleaning {count} claims with missing cause codes',
            'Running the report of large losses above {amt}',
            'Studying for the next actuarial exam'
          ] },
          { id: 'act_cat', title: 'Catastrophe Modeling Analyst', level: 'senior', sizes: [0, 0, 2], reportsTo: 'act_head', tasks: [
            'Running the windstorm model on the full property portfolio',
            'Geocoding {count} new commercial addresses for the exposure file',
            'Estimating the 1 in 200 year flood loss for the capital calculation',
            'Preparing the exposure data pack for the reinsurance renewal',
            'Mapping {bigamt} of insured values concentrated in one coastal town'
          ] },
          { id: 'act_trainee', title: 'Actuarial Trainee', level: 'intern', sizes: [0, 0, 2], reportsTo: 'act_reserving', tasks: [
            'Checking a triangle spreadsheet against the claims system totals',
            'Rerunning the reserve model from last quarter with new data',
            'Documenting the steps of the pricing data pipeline',
            'Preparing {count} charts for the reserve committee pack'
          ] }
        ],
        workflows: [
          {
            id: 'rate_review',
            name: 'Rate review and price change',
            trigger: 'The quarterly loss ratio for a product drifts away from its target.',
            manual: {
              steps: [
                'Request policy and claims data extracts and reconcile them to the ledger',
                'Clean the data and build frequency and severity models factor by factor',
                'Compare the indicated rates with current rates and with competitors',
                'Test the impact on customers, retention and premium volume',
                'Write the pricing memo and present it to the pricing committee',
                'Hand the new rating tables to IT for loading and testing'
              ],
              time: { value: 120, unit: 'h', per: 'rate review' },
              pain: 'By the time new rates go live, the experience they were built on is already months old.'
            },
            ai: {
              summary: 'Machine learning builds transparent rating models and pricing agents prepare the analysis. Actuaries choose and sign off.',
              tools: ['Akur8 Pricing with Akur8 Agents', 'hyperexponential hx Renew', 'WTW Radar 5', 'Guidewire PolicyCenter'],
              steps: [
                { by: 'ai', text: 'Data is prepared and candidate models are fitted automatically, with every factor visible' },
                { by: 'ai', text: 'Impact on premium, retention and individual customers is simulated for each option' },
                { by: 'ai', text: 'Draft pricing memo and committee charts are produced from the chosen model' },
                { by: 'human', text: 'Pricing actuary selects the model, checks fairness and explains the choices' },
                { by: 'human', text: 'Pricing committee approves the change and the Chief Actuary signs off on it' }
              ],
              time: { value: 55, unit: 'h', per: 'rate review' }
            },
            saving: { pct: 54, perWeek: 'about 5 hours per pricing actuary, averaged over the year' },
            basis: 'Estimate. No audited figure. Based on the steps automated: data preparation, model fitting and impact tables are about half of the hands-on time. Akur8 launched pricing agents in 2026; model choice and sign-off stay human.',
            flows: [
              { doc: 'Pricing data request', from: 'act_analyst', to: 'it_data', what: 'Asks for five years of policies and claims for one product, with field definitions.' },
              { doc: 'Policy and claims data extract', from: 'it_data', to: 'act_analyst', what: 'The requested data, reconciled to the ledger totals.' },
              { doc: 'Rate indication', from: 'act_pricing', to: 'act_head', what: 'What the price should be by segment, compared with what is charged today.' },
              { doc: 'Rate change proposal', from: 'act_head', to: 'uw_head', what: 'Proposed new rates and their effect on premium and retention, for the pricing committee.' },
              { doc: 'Pricing committee decision', from: 'cuo', to: 'act_pricing', what: 'Approves, changes or rejects the proposed rates, with the date they take effect.' },
              { doc: 'Rate filing', from: 'act_head', to: 'sh_regulator', what: 'New rates with their actuarial support, filed where the regulator must approve prices.' },
              { doc: 'Rating table update', from: 'act_pricing', to: 'it_ba', what: 'The approved rating factors to load into the policy system, with test cases.' }
            ]
          },
          {
            id: 'reserving',
            name: 'Quarterly reserve review',
            trigger: 'The quarter closes and Finance needs the claims reserves for the accounts.',
            manual: {
              steps: [
                'Extract paid and incurred claims and build development triangles by class',
                'Reconcile the triangles to the claims system and the ledger',
                'Select development factors and run several reserving methods in spreadsheets',
                'Investigate where actual claims differ from expected with the claims team',
                'Write the reserve report and present it to the reserve committee',
                'Send the booked reserve figures to Finance'
              ],
              time: { value: 80, unit: 'h', per: 'quarterly review' },
              pain: 'Most of the two weeks goes on building and checking triangles, leaving little time to question the numbers.'
            },
            ai: {
              summary: 'Triangles, method runs and diagnostics are automated and a first report is drafted. Actuaries apply judgment and sign.',
              tools: ['Akur8 Reserving', 'Snowflake Cortex Analyst', 'Claude Opus 5.6 for report drafting'],
              steps: [
                { by: 'ai', text: 'Triangles are built from the claims data and reconciled to the ledger automatically' },
                { by: 'ai', text: 'Standard methods are run and unusual development is flagged by class' },
                { by: 'ai', text: 'Actual against expected commentary and a first reserve report are drafted' },
                { by: 'human', text: 'Reserving actuary selects the assumptions and talks to Claims about the outliers' },
                { by: 'human', text: 'Chief Actuary signs the opinion and the reserve committee sets the booked figure' }
              ],
              time: { value: 44, unit: 'h', per: 'quarterly review' }
            },
            saving: { pct: 45, perWeek: 'about 3 hours per reserving actuary, averaged over the quarter' },
            basis: 'Estimate. No vendor figure. Based on the steps automated: data, triangles, method runs and first-draft commentary are about half of the hands-on time. Selecting assumptions and the signed opinion stay with actuaries.',
            flows: [
              { doc: 'Claims development triangles', from: 'act_analyst', to: 'act_reserving', what: 'Paid and incurred claims by accident year and class, reconciled to the ledger.' },
              { doc: 'Triangle check sheet', from: 'act_trainee', to: 'act_reserving', what: 'Every triangle total ticked against the claims system, with the differences to explain before the methods are run.' },
              { doc: 'Large-loss update', from: 'claims_sr_adj', to: 'act_reserving', what: 'The latest reserve and outlook on each open large claim.' },
              { doc: 'Reserve report', from: 'act_reserving', to: 'act_head', what: 'Best estimate of unpaid claims by class, with the methods and key judgments.' },
              { doc: 'Reserve recommendation', from: 'act_head', to: 'cfo', what: 'The reserve figure proposed to the reserve committee, with the range of outcomes.' },
              { doc: 'Reserve booking instruction', from: 'act_reserving', to: 'fin_accountant', what: 'The approved reserve movements to post to the ledger at quarter end.' },
              { doc: 'Actuarial opinion', from: 'act_head', to: 'sh_regulator', what: 'The signed statement that reserves are adequate, filed with the annual return.' }
            ]
          },
          {
            id: 'reinsurance_renewal',
            name: 'Catastrophe modeling and reinsurance renewal',
            trigger: 'The reinsurance treaties expire on 31 December and the property portfolio is frozen three months before.',
            manual: {
              steps: [
                'Export every insured address and value and correct the ones that will not geocode',
                'Run the windstorm and flood models on the full portfolio and check the outliers',
                'Map where insured values pile up and compare each area with its limit',
                'Build the exposure data pack and the loss history the reinsurers ask for',
                'Compare the price and conditions each reinsurer offers, layer by layer, in a spreadsheet',
                'Agree on how much loss to keep, sign the treaties and pass the cost on to Pricing'
              ],
              time: { value: 360, unit: 'h', per: 'renewal' },
              pain: 'Weeks go on correcting addresses, and four departments give four different figures for the same exposure.'
            },
            ai: {
              summary: 'AI cleans the addresses, reconciles the figures and drafts the data pack. People run the models and choose how much risk to keep.',
              tools: ['Verisk Touchstone', 'Supercede', 'Claude Opus 5.6 for the draft submission'],
              steps: [
                { by: 'ai', text: 'Addresses are cleaned and geocoded, and only the doubtful ones go to an analyst' },
                { by: 'ai', text: 'Exposure, premium and loss figures are reconciled into one agreed set' },
                { by: 'ai', text: 'Exposure data pack is drafted and the offers are laid side by side by layer' },
                { by: 'human', text: 'Catastrophe analyst runs the models, questions the outliers and explains the results' },
                { by: 'human', text: 'Chief Actuary and executives choose the cover and negotiate with the reinsurers' }
              ],
              time: { value: 190, unit: 'h', per: 'renewal' }
            },
            saving: { pct: 47, perWeek: 'about 7 hours per catastrophe modeling analyst in the three months before renewal' },
            basis: 'Estimate. No published figure. Based on the steps automated: correcting addresses, reconciling figures and assembling the pack are about half of the hours. Running the models, the negotiation and the choice of cover stay with people.',
            flows: [
              { doc: 'Exposure limit notice', from: 'act_cat', to: 'uw_head', what: 'A coastal town where insured values have passed the limit, so new property policies there need approval.' },
              { doc: 'Catastrophe loss estimate', from: 'act_cat', to: 'act_head', what: 'The 1 in 200 year windstorm and flood loss on the full portfolio, with the assumptions behind it.' },
              { doc: 'Exposure data pack', from: 'act_cat', to: 'sh_reinsurer', what: 'Insured values by location, modeled losses and ten years of claims, for the reinsurers to price the cover.' },
              { doc: 'Reinsurance renewal terms', from: 'sh_reinsurer', to: 'cuo', what: 'Price and conditions offered for each layer of cover from 1 January.' },
              { doc: 'Reinsurance program proposal', from: 'act_head', to: 'cfo', what: 'How much of a bad storm year to keep and how much to pass on, with the cost of each option.' },
              { doc: 'Signed reinsurance treaty', from: 'ceo', to: 'sh_reinsurer', what: 'The cover agreed for the coming year, signed before the old treaties expire.' },
              { doc: 'Reinsurance cost allocation', from: 'act_head', to: 'act_pricing_mgr', what: 'What the new cover costs by product and region, to load into the next rates.' }
            ]
          }
        ]
      },

      {
        id: 'finance',
        name: 'Finance',
        purpose: 'Collects premiums, pays claims and suppliers, keeps the books and reports solvency to the regulator.',
        exec: 'cfo',
        kind: 'office',
        meetings: ['Month-end close review', 'Daily payment run sign-off', 'Receivables aging review', 'Investment committee'],
        roles: [
          { id: 'fin_controller', title: 'Financial Controller', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing the month-end balance sheet reconciliations',
            'Giving the second approval on a payment run of {bigamt}',
            'Checking the quarterly solvency return before it goes to the regulator',
            'Walking the external auditors through the reserve booking process',
            'Reviewing overdue broker balances with the receivables team'
          ] },
          { id: 'fin_mgr', title: 'Finance Operations Manager', level: 'manager', sizes: [0, 0, 1], reportsTo: 'fin_controller', tasks: [
            'Approving new supplier bank details after a call-back check',
            'Reviewing the unallocated cash list: {count} items older than 30 days',
            'Rebalancing invoice queues across the payables team',
            'Agreeing on a payment plan with a broker that is {amt} behind',
            'Testing the controls against duplicate claim payments'
          ] },
          { id: 'fin_accountant', title: 'Financial Accountant', level: 'senior', sizes: [1, 1, 4], reportsTo: 'fin_controller', tasks: [
            'Posting the quarter-end reserve movements to the general ledger',
            'Reconciling the claims system to the ledger for the month',
            'Calculating unearned premium for policies that span the year end',
            'Preparing the premium and claims notes for the annual accounts',
            'Filling out the solvency reporting templates for the quarter',
            'Explaining a variance of {amt} in commission expense'
          ] },
          { id: 'fin_ap', title: 'Accounts Payable Specialist', level: 'staff', sizes: [0, 1, 4], reportsTo: 'fin_mgr', tasks: [
            'Loading {count} approved claim payments into the bank file',
            'Matching a repair shop invoice to the approved estimate on claim CL-{n}',
            'Checking that the payee name matches the bank account before release',
            'Reissuing a payment of {amt} that bounced on a closed account',
            'Sending a remittance advice to a law firm on the panel',
            'Disputing a duplicate invoice from {co}'
          ] },
          { id: 'fin_ar', title: 'Accounts Receivable Specialist', level: 'staff', sizes: [0, 1, 4], reportsTo: 'fin_mgr', tasks: [
            'Matching a broker payment of {bigamt} to {count} policies on the statement',
            'Chasing {co} for premiums that are 60 days overdue',
            'Allocating direct debit receipts to customer policies',
            'Sending a cancellation warning for an unpaid installment on policy PN-{n}',
            'Figuring out why a broker deducted more commission than agreed'
          ] },
          { id: 'fin_fpa', title: 'Financial Planning Analyst', level: 'senior', sizes: [0, 1, 2], reportsTo: 'fin_controller', tasks: [
            'Updating the combined ratio forecast with the latest claims',
            'Comparing expenses with budget by department',
            'Modeling the effect of a {pct}% rate rise on premium next year',
            'Preparing the monthly management accounts pack',
            'Checking investment income against plan using the asset manager statement'
          ] },
          { id: 'fin_ri', title: 'Reinsurance Accountant', level: 'senior', sizes: [0, 0, 2], reportsTo: 'fin_controller', tasks: [
            'Calculating the reinsurance recovery on a {bigamt} fire claim',
            'Sending a cash call to reinsurers through the reinsurance broker',
            'Booking the quarterly premium due under the excess of loss treaty',
            'Chasing a reinsurer for a recovery of {bigamt} that is 90 days overdue',
            'Reconciling the reinsurance broker statement to the treaty records'
          ] }
        ],
        workflows: [
          {
            id: 'claim_payment',
            name: 'Claim and supplier payment run',
            trigger: 'Approved claim payments and repair invoices are due in the daily payment run.',
            manual: {
              steps: [
                'Download the approved payment authorizations from the claims system',
                'Match repair shop, adjuster and law firm invoices to the claim and the approved estimate',
                'Check payee names and bank details against the claim file and earlier payments',
                'Key the payments into the banking portal and get a second approval',
                'Post the payments to the ledger and send remittance advices'
              ],
              time: { value: 10, unit: 'min', per: 'payment' },
              pain: 'Every payment is checked by eye, yet duplicate and misdirected payments still slip through.'
            },
            ai: {
              summary: 'AI matches invoices to claims, verifies payees and prepares the run. Two people still approve the money leaving.',
              tools: ['One Inc ClaimsPay', 'Vic.ai', 'Stampli', 'Guidewire ClaimCenter'],
              steps: [
                { by: 'ai', text: 'Invoices are read and matched to the claim, the estimate and the approval' },
                { by: 'ai', text: 'Payee, bank account and duplicate checks run on every payment' },
                { by: 'ai', text: 'Policyholders are paid digitally by the method they choose, often the same day' },
                { by: 'human', text: 'Accounts payable specialist clears the exceptions the checks raise' },
                { by: 'human', text: 'Two approvers release the payment run, as before' }
              ],
              time: { value: 3, unit: 'min', per: 'payment' }
            },
            saving: { pct: 70, perWeek: 'about 12 hours per accounts payable specialist' },
            basis: 'Estimate. No audited figure. Based on the steps automated: matching, payee checks and posting are about 70% of the handling time per payment. Exceptions and the two-person release stay manual.',
            flows: [
              { doc: 'Repair invoice', from: 'sh_repair', to: 'fin_ap', what: 'The repair shop bills the insurer directly for the finished work.' },
              { doc: 'Invoice approval', from: 'claims_adj', to: 'fin_ap', what: 'Confirms the invoice matches the approved estimate on the claim.' },
              { doc: 'Payment run file', from: 'fin_ap', to: 'fin_controller', what: 'The payments for today with payees and amounts, for the second approval.' },
              { doc: 'Payment run approval', from: 'fin_controller', to: 'fin_ap', what: 'The second signature that releases the run to the bank.' },
              { doc: 'Payment file', from: 'fin_ap', to: 'sh_bank', what: 'Approved payments with payee names and account numbers, sent to the bank for release.' },
              { doc: 'Claim payment', from: 'fin_ap', to: 'sh_policyholder', what: 'The settlement amount, paid to the bank account or card the customer chose.' },
              { doc: 'Remittance advice', from: 'fin_ap', to: 'sh_repair', what: 'Tells the repair shop which invoices were paid and when.' }
            ]
          },
          {
            id: 'premium_recon',
            name: 'Broker statement reconciliation',
            trigger: 'A broker pays a month of premiums in one transfer, with a statement listing the policies.',
            manual: {
              steps: [
                'Open the statement, a PDF or spreadsheet in whatever layout the broker uses',
                'Match each line to a policy and the premium expected in the ledger',
                'Check the commission the broker deducted against the agreed rate',
                'Allocate the cash and list the lines that do not match',
                'Email the broker about differences and chase overdue premiums'
              ],
              time: { value: 2.5, unit: 'h', per: 'broker statement' },
              pain: 'Unmatched cash piles up, overdue premiums go unnoticed and coverage continues on unpaid policies.'
            },
            ai: {
              summary: 'AI reads each statement, matches lines to policies and proposes the allocation. People resolve the differences with the broker.',
              tools: ['BlackLine', 'Guidewire BillingCenter', 'Claude Sonnet 5.6 for statement reading'],
              steps: [
                { by: 'ai', text: 'Statement is read whatever its layout and each line is matched to a policy' },
                { by: 'ai', text: 'Commission deducted is checked against the agreed schedule' },
                { by: 'ai', text: 'Matched cash is allocated and differences are listed with a draft query to the broker' },
                { by: 'human', text: 'Receivables specialist reviews the differences and agrees on corrections with the broker' },
                { by: 'human', text: 'Manager decides on write-offs and on canceling coverage for non-payment' }
              ],
              time: { value: 0.8, unit: 'h', per: 'broker statement' }
            },
            saving: { pct: 68, perWeek: 'about 10 hours per accounts receivable specialist' },
            basis: 'Estimate. No audited figure. Based on the steps automated: reading, matching and allocation are about two thirds of the manual time. Differences and collection calls stay with people.',
            flows: [
              { doc: 'Broker statement', from: 'sh_broker', to: 'fin_ar', what: 'Monthly list of the policies and premiums a broker is paying, net of commission.' },
              { doc: 'Bank statement', from: 'sh_bank', to: 'fin_ar', what: 'Receipts credited to the premium account, to match against the broker statements.' },
              { doc: 'Unmatched items query', from: 'fin_ar', to: 'sh_broker', what: 'Lines that match no policy or show the wrong premium, for the broker to explain.' },
              { doc: 'Commission dispute note', from: 'fin_ar', to: 'dist_support', what: 'A broker deducted more commission than the schedule allows; asks who agreed it.' },
              { doc: 'Cash allocation journal', from: 'fin_ar', to: 'fin_accountant', what: 'Receipts allocated to policies and the balance left unallocated.' },
              { doc: 'Unallocated cash list', from: 'fin_ar', to: 'fin_mgr', what: 'Receipts older than 30 days that match no policy, for a decision on refunds, write-offs and payment plans.' },
              { doc: 'Overdue premium notice', from: 'fin_ar', to: 'uw_underwriter', what: 'A policy unpaid after 60 days, asking whether to cancel coverage.' }
            ]
          },
          {
            id: 'close',
            name: 'Month-end close and solvency reporting',
            trigger: 'The month ends and the accounts and solvency figures are due.',
            manual: {
              steps: [
                'Reconcile the policy, claims and bank systems to the general ledger',
                'Post accruals, unearned premium and reserve movements by journal',
                'Investigate variances against budget and last month',
                'Fill out the regulator reporting templates from spreadsheets',
                'Write the management accounts commentary'
              ],
              time: { value: 90, unit: 'h', per: 'month-end close' },
              pain: 'The team spends the first two weeks of every month looking backward.'
            },
            ai: {
              summary: 'AI reconciles accounts, drafts journals and variance notes and fills the templates. Accountants review and sign.',
              tools: ['BlackLine', 'FloQast', 'Workday Adaptive Planning', 'Microsoft 365 Copilot'],
              steps: [
                { by: 'ai', text: 'Subledgers are reconciled to the ledger daily and unmatched items are listed' },
                { by: 'ai', text: 'Recurring journals and variance explanations are drafted with their sources' },
                { by: 'ai', text: 'Regulator templates are filled from the ledger and checked against validation rules' },
                { by: 'human', text: 'Accountants review the exceptions and approve every journal' },
                { by: 'human', text: 'Financial Controller signs the accounts and the solvency return' }
              ],
              time: { value: 50, unit: 'h', per: 'month-end close' }
            },
            saving: { pct: 44, perWeek: 'about 2 hours per person in Finance, averaged over the month' },
            basis: 'Estimate. No audited figure. Based on the steps automated: reconciliations, recurring journals and template filling are about half of the close hours. Judgment on reserves and the sign-off stay with accountants.',
            flows: [
              { doc: 'Month-end bank statement', from: 'sh_bank', to: 'fin_accountant', what: 'Closing balances and movements on every account, for the bank reconciliation.' },
              { doc: 'Claims subledger reconciliation', from: 'fin_accountant', to: 'fin_controller', what: 'Shows the claims system and the ledger agree, with any differences explained.' },
              { doc: 'Budget variance query', from: 'fin_fpa', to: 'claims_head', what: 'Asks why claims costs are above budget for the month.' },
              { doc: 'Reinsurance recovery claim', from: 'fin_ri', to: 'sh_reinsurer', what: 'Asks the reinsurer to pay its share of a large loss, with the paid claims listed.' },
              { doc: 'Management accounts pack', from: 'fin_fpa', to: 'cfo', what: 'Monthly results with combined ratio, expenses and commentary.' },
              { doc: 'Solvency ratio report', from: 'fin_controller', to: 'rlc_risk', what: 'Capital against the requirement, for the risk team to check against the risk appetite.' },
              { doc: 'Quarterly solvency return', from: 'cfo', to: 'sh_regulator', what: 'Capital, reserves and risk figures the regulator requires every quarter.' }
            ]
          }
        ]
      },

      {
        id: 'it',
        name: 'IT and Data',
        purpose: 'Runs the policy, claims and billing systems, delivers changes to them and supplies the data everyone else works from.',
        exec: 'cio',
        kind: 'engineering',
        meetings: ['Daily stand-up', 'Change advisory board', 'Sprint review and planning', 'Major incident review'],
        roles: [
          { id: 'it_head', title: 'Head of IT and Data', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Prioritizing the change backlog with Underwriting and Claims',
            'Reviewing the cost of the cloud migration against budget',
            'Presenting the pipeline of AI use cases to the executive committee',
            'Signing off on the disaster recovery test plan',
            'Interviewing {name} for a data engineer role'
          ] },
          { id: 'it_mgr', title: 'IT Delivery Manager', level: 'manager', sizes: [0, 0, 3], reportsTo: 'it_head', tasks: [
            'Running sprint planning for the policy system team',
            'Presenting {count} changes to the change advisory board',
            'Chasing the core system vendor about a failed overnight batch',
            'Reviewing pull requests written by a coding agent before release',
            'Reporting service desk response times for the month'
          ] },
          { id: 'it_dev', title: 'Software Engineer', level: 'staff', sizes: [1, 2, 10], reportsTo: 'it_mgr', tasks: [
            'Configuring a new rating factor in the policy system',
            'Fixing a defect where an endorsement doubled the premium tax',
            'Writing regression tests for {count} rating scenarios',
            'Building the interface between the claims system and the payments provider',
            'Reviewing code that an AI coding agent wrote for the broker portal',
            'Investigating why the overnight renewal batch ran {pct} minutes late'
          ] },
          { id: 'it_data', title: 'Data Engineer', level: 'senior', sizes: [0, 1, 4], reportsTo: 'it_mgr', tasks: [
            'Building the nightly load of claims data into the warehouse',
            'Reconciling premium in the warehouse to the general ledger',
            'Writing the query for an actuarial triangle extract',
            'Masking personal data in the test environment',
            'Tracing a jump in open claim counts to a mapping error',
            'Fixing {count} records rejected by the nightly claims load'
          ] },
          { id: 'it_ba', title: 'Business Analyst', level: 'senior', sizes: [0, 1, 3], reportsTo: 'it_mgr', tasks: [
            'Turning the new home rating tables into a change specification',
            'Running a workshop with claims adjusters on the new intake screens',
            'Writing acceptance tests for the mid-term change journey',
            'Mapping where a customer address is rekeyed across {count} systems',
            'Walking Underwriting through user testing of a product change'
          ] },
          { id: 'it_support', title: 'IT Service Desk Analyst', level: 'staff', sizes: [0, 1, 4], station: 'counter', reportsTo: 'it_mgr', tasks: [
            'Resetting a locked claims system account for {name}',
            'Setting up a laptop and headset for a new customer service hire',
            'Granting payment approval rights after sign-off from Finance',
            'Logging ticket INC-{n} for a frozen quote screen',
            'Removing system access for a departing employee on the last day'
          ] },
          { id: 'it_sec', title: 'Information Security Analyst', level: 'senior', sizes: [0, 0, 2], reportsTo: 'it_head', tasks: [
            'Reviewing an alert about {count} failed logins on the broker portal',
            'Running a phishing simulation for the claims department',
            'Assessing the security questionnaire from a new AI vendor',
            'Reviewing who holds payment approval rights in the claims system',
            'Testing the recovery of the policy database from backup'
          ] }
        ],
        workflows: [
          {
            id: 'it_change',
            name: 'Rating and product change delivery',
            trigger: 'Pricing or Underwriting asks for new rates, a new coverage option or a wording change in the policy system.',
            manual: {
              steps: [
                'Turn the pricing memo and rating tables into a written specification',
                'Configure the rating tables, rules and documents in the policy system',
                'Write and run regression tests on hundreds of sample quotes',
                'Fix defects and rerun the tests until the numbers match',
                'Run user testing with Underwriting and get release approval'
              ],
              time: { value: 15, unit: 'days', per: 'change' },
              pain: 'A price change approved in committee takes weeks to reach customers because testing is done by hand.'
            },
            ai: {
              summary: 'Coding agents turn the specification into configuration and tests. Engineers review, and the business signs off on the release.',
              tools: ['Claude Code', 'GitHub Copilot coding agent', 'Guidewire Developer Assistants', 'Guidewire PolicyCenter'],
              steps: [
                { by: 'ai', text: 'Specification and test cases are drafted from the pricing memo and rating tables' },
                { by: 'ai', text: 'Coding agent configures the rating tables and rules and opens a pull request' },
                { by: 'ai', text: 'Regression tests run on thousands of sample quotes and differences are explained' },
                { by: 'human', text: 'Engineer reviews the code and the test results before merging' },
                { by: 'human', text: 'Underwriting signs off on user testing and the change board approves the release' }
              ],
              time: { value: 7, unit: 'days', per: 'change' }
            },
            saving: { pct: 53, perWeek: 'about 10 hours per engineer working on changes' },
            basis: 'Estimate. No audited insurance figure. Based on the steps automated: specification drafting, configuration and regression testing are about half of the effort. Review, user testing and release approval stay human.',
            flows: [
              { doc: 'Rate release request', from: 'act_pricing_mgr', to: 'it_mgr', what: 'The approved rates, the products they affect and the date the pricing committee wants them live.' },
              { doc: 'Change specification', from: 'it_ba', to: 'it_dev', what: 'What to change in the policy system, with the rating tables and acceptance tests.' },
              { doc: 'Test evidence pack', from: 'it_dev', to: 'it_ba', what: 'Regression results showing old and new premiums for the sample quotes.' },
              { doc: 'User acceptance sign-off', from: 'uw_mgr', to: 'it_ba', what: 'Confirms Underwriting has tested the change and accepts it.' },
              { doc: 'Change board paper', from: 'it_mgr', to: 'it_head', what: 'What the change does, how it was tested and how to roll it back, for the change advisory board.' },
              { doc: 'Release approval', from: 'it_head', to: 'it_dev', what: 'Permission from the change advisory board to deploy to production on a set date.' },
              { doc: 'Release note', from: 'it_dev', to: 'uw_underwriter', what: 'Tells Underwriting that the change is live, what is different and from which date.' }
            ]
          },
          {
            id: 'it_service_desk',
            name: 'IT service desk requests',
            trigger: 'An employee cannot log in, needs access to a system or reports a fault.',
            manual: {
              steps: [
                'Read the ticket or take the call and ask for the missing details',
                'Look up the user, device and system in three admin consoles',
                'Reset the password, grant the access or apply the known fix',
                'Ask the system owner to approve access to payments or personal data',
                'Update and close the ticket'
              ],
              time: { value: 15, unit: 'min', per: 'ticket' },
              pain: 'Adjusters and call agents sit idle while routine resets wait in a queue.'
            },
            ai: {
              summary: 'An AI agent resolves routine requests in chat and routes the rest with full context. Access to money and data still needs approval.',
              tools: ['ServiceNow Now Assist AI agents', 'Atlassian Rovo in Jira Service Management', 'Freshworks Freddy AI Agent'],
              steps: [
                { by: 'ai', text: 'Agent answers in chat, identifies the user and resolves resets and known faults' },
                { by: 'ai', text: 'Access requests are routed to the right approver with the role and reason filled in' },
                { by: 'ai', text: 'Other tickets are classified and passed on with diagnostics attached' },
                { by: 'human', text: 'System owner approves access to payments and personal data' },
                { by: 'human', text: 'Service desk analyst handles hardware, new hires and unusual faults' }
              ],
              time: { value: 6, unit: 'min', per: 'ticket' }
            },
            saving: { pct: 60, perWeek: 'about 12 hours per service desk analyst' },
            basis: 'Estimate. Based on vendor-reported ticket deflection of about 66% (Freshworks Freddy AI Agent), cut because access approvals, hardware and new hires still need a person.',
            flows: [
              { doc: 'Access request', from: 'claims_mgr', to: 'it_support', what: 'Asks for claims system access for a new adjuster, with the role and payment limit.' },
              { doc: 'Access approval request', from: 'it_support', to: 'fin_controller', what: 'Asks the owner of payment rights to approve a new payment approver.' },
              { doc: 'Incident ticket', from: 'it_support', to: 'it_dev', what: 'A fault the service desk cannot fix, with screenshots and the steps to reproduce it.' },
              { doc: 'Vendor support case', from: 'it_dev', to: 'sh_vendor', what: 'A fault in the core system that only the vendor can fix, with logs attached.' },
              { doc: 'Major incident report', from: 'it_head', to: 'cio', what: 'What failed, how long adjusters were without the claims system and what will prevent a repeat.' },
              { doc: 'Offboarding notice', from: 'exec_hr', to: 'it_support', what: 'Name and last working day of a departing employee, so access is removed on time.' }
            ]
          },
          {
            id: 'it_data_request',
            name: 'Data extract and report requests',
            trigger: 'Actuarial, Finance or the regulator asks for data that no standard report provides.',
            manual: {
              steps: [
                'Clarify by email which fields, dates and definitions the requester means',
                'Find the right tables in the warehouse and write the query',
                'Reconcile the totals to the ledger or the source system',
                'Remove or mask personal data the requester should not see',
                'Deliver the file and document how it was built'
              ],
              time: { value: 6, unit: 'h', per: 'request' },
              pain: 'A two-week queue for data means decisions are made on old numbers or on private spreadsheets.'
            },
            ai: {
              summary: 'People ask in plain language and an AI agent writes and runs the query on governed data. Engineers check the unusual requests.',
              tools: ['Snowflake Intelligence', 'Snowflake Cortex Analyst', 'Claude Code'],
              steps: [
                { by: 'ai', text: 'Requester asks in plain language and gets clarifying questions back right away' },
                { by: 'ai', text: 'Query is written against agreed definitions and the result is reconciled to control totals' },
                { by: 'ai', text: 'Personal data is masked by policy and the method is documented' },
                { by: 'human', text: 'Data engineer reviews new or sensitive requests and maintains the definitions' },
                { by: 'human', text: 'Requester confirms the numbers make sense before using them' }
              ],
              time: { value: 2.5, unit: 'h', per: 'request' }
            },
            saving: { pct: 58, perWeek: 'about 14 hours per data engineer' },
            basis: 'Estimate. No audited figure. Based on the steps automated: clarifying, writing the query and reconciling are about 60% of the time once definitions are agreed. Review of new and sensitive requests stays human.',
            flows: [
              { doc: 'Data request', from: 'fin_fpa', to: 'it_data', what: 'Asks for premium and claims by product and month for the forecast.' },
              { doc: 'Data extract', from: 'it_data', to: 'fin_fpa', what: 'The requested figures, with a note on definitions and control totals.' },
              { doc: 'Data quality issue', from: 'it_data', to: 'claims_mgr', what: 'Claims with missing or impossible values found while building an extract.' },
              { doc: 'Regulatory data request', from: 'rlc_compliance', to: 'it_data', what: 'Figures the regulator asked for, with the deadline and the exact definitions.' },
              { doc: 'Personal data search request', from: 'rlc_dpo', to: 'it_data', what: 'Asks for every record held on one claimant, in all systems, to answer an access request before the legal deadline.' }
            ]
          }
        ]
      },

      {
        id: 'risk_legal',
        name: 'Risk, Legal and Compliance',
        purpose: 'Keeps the insurer inside the law and its own risk limits, and handles contracts, disputes and the regulator.',
        exec: 'cro',
        kind: 'legal',
        meetings: ['Risk committee', 'Regulatory horizon scan', 'Litigation review', 'Conduct and complaints forum'],
        roles: [
          { id: 'rlc_head', title: 'Head of Risk, Legal and Compliance', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Advising the board on a change to the conduct rules',
            'Reviewing the litigation list: {count} open lawsuits on claims',
            'Answering a letter from the regulator about claims delays',
            'Presenting the compliance monitoring plan to the Chief Risk Officer',
            'Negotiating the liability cap in an AI vendor contract'
          ] },
          { id: 'rlc_counsel', title: 'Legal Counsel', level: 'senior', sizes: [0, 1, 3], reportsTo: 'rlc_head', tasks: [
            'Writing a coverage opinion on a disputed water damage claim',
            'Redlining a repair network agreement with {co}',
            'Instructing a panel law firm on a bodily injury lawsuit',
            'Reviewing a fraud denial letter before it is sent',
            'Checking the new home policy wording for unclear exclusions',
            'Reviewing a law firm bill of {amt} against the agreed rates'
          ] },
          { id: 'rlc_compliance', title: 'Compliance Officer', level: 'senior', sizes: [1, 1, 3], reportsTo: 'rlc_head', tasks: [
            'Assessing what a new regulator bulletin means for claims handling',
            'Reviewing the wording of a marketing email before it goes out',
            'Testing {count} sales calls for the required disclosures',
            'Filing the quarterly complaints return with the regulator',
            'Approving the due diligence file on a new broker',
            'Updating the register of AI models and their owners'
          ] },
          { id: 'rlc_risk', title: 'Enterprise Risk Analyst', level: 'senior', sizes: [0, 1, 2], reportsTo: 'rlc_head', tasks: [
            'Updating the risk register after the quarterly workshops',
            'Drafting the own risk and solvency assessment report',
            'Running a stress test of the capital position for two storms in one season',
            'Checking a {bigamt} exposure to one reinsurer against the limit',
            'Recording a near miss: a claim paid twice and recovered'
          ] },
          { id: 'rlc_dpo', title: 'Data Protection Officer', level: 'senior', sizes: [0, 0, 1], reportsTo: 'rlc_head', tasks: [
            'Answering a request from {name} for all personal data held on a claim',
            'Reviewing the privacy impact of recording calls for AI analysis',
            'Investigating an email with claim details sent to the wrong address',
            'Advising on how long medical reports may be kept',
            'Checking the data processing terms in a cloud vendor contract'
          ] },
          { id: 'rlc_analyst', title: 'Compliance Analyst', level: 'staff', sizes: [0, 0, 3], reportsTo: 'rlc_compliance', tasks: [
            'Clearing {count} sanctions screening alerts on new policyholders',
            'Logging a new rule from the regulator in the obligations register',
            'Sampling claim files for fair and timely handling',
            'Chasing department heads for overdue compliance attestations',
            'Collecting evidence for a regulator information request'
          ] },
          { id: 'rlc_paralegal', title: 'Paralegal', level: 'staff', sizes: [0, 0, 2], reportsTo: 'rlc_counsel', tasks: [
            'Filing a signed broker agreement in the contract repository',
            'Preparing the exhibit binder for a court hearing',
            'Tracking court deadlines on {count} litigated claims',
            'Requesting medical records with the consent form of the claimant',
            'Checking a supplier contract for the renewal notice date'
          ] }
        ],
        workflows: [
          {
            id: 'reg_change',
            name: 'Regulatory change tracking',
            trigger: 'A regulator publishes a new rule, bulletin or consultation that may apply to the insurer.',
            manual: {
              steps: [
                'Scan regulator websites, newsletters and law firm alerts every week',
                'Read the new text and decide whether it applies',
                'Map it to the policies, procedures and controls it affects',
                'Write an impact assessment and assign actions to department heads',
                'Chase the actions and report progress to the risk committee'
              ],
              time: { value: 5, unit: 'h', per: 'regulatory change' },
              pain: 'Thousands of updates a year arrive as long documents, and missing one can mean a fine.'
            },
            ai: {
              summary: 'AI monitors the sources, summarizes each change and maps it to obligations and controls. Compliance decides what it means.',
              tools: ['CUBE', 'Norm Ai', 'Microsoft 365 Copilot', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'New rules are collected from the regulators each day and summarized' },
                { by: 'ai', text: 'Each change is matched to the obligations, policies and controls it touches' },
                { by: 'ai', text: 'Draft impact assessment and action list are prepared for review' },
                { by: 'human', text: 'Compliance officer decides whether and how the rule applies' },
                { by: 'human', text: 'Department heads implement the changes and attest when done' }
              ],
              time: { value: 2, unit: 'h', per: 'regulatory change' }
            },
            saving: { pct: 60, perWeek: 'about 9 hours per compliance officer' },
            basis: 'Estimate. No audited figure. Based on the steps automated: monitoring, reading and mapping are about 60% of the time per change. Wolters Kluwer counts over 3,300 insurance regulatory updates a year in the United States alone.',
            flows: [
              { doc: 'Regulatory bulletin', from: 'sh_regulator', to: 'rlc_compliance', what: 'A new rule or guidance note, with the date it takes effect.' },
              { doc: 'Regulatory change alert', from: 'rlc_compliance', to: 'rlc_head', what: 'A new rule that applies, with the deadline and a first view of its impact.' },
              { doc: 'Obligations register entry', from: 'rlc_analyst', to: 'rlc_compliance', what: 'The new rule logged with its deadline, the controls it touches and an owner for each action.' },
              { doc: 'Regulatory impact assessment', from: 'rlc_compliance', to: 'claims_head', what: 'What must change in claims handling, by when, and who owns each action.' },
              { doc: 'Attestation reminder', from: 'rlc_analyst', to: 'claims_head', what: 'Asks the department head to confirm, with evidence, that the changes due this quarter are in place.' },
              { doc: 'Compliance attestation', from: 'claims_head', to: 'rlc_compliance', what: 'Confirms the required changes are in place, with evidence.' },
              { doc: 'Risk committee report', from: 'rlc_head', to: 'cro', what: 'Open regulatory actions and breaches, with the status of each.' }
            ]
          },
          {
            id: 'contract_review',
            name: 'Supplier and vendor contract review',
            trigger: 'A department wants to sign a contract with a software vendor, a supplier or a broker.',
            manual: {
              steps: [
                'Read the contract sent by the other side from start to finish',
                'Compare each clause with the standard positions and the outsourcing rules',
                'Mark up the changes and explain them to the business owner',
                'Negotiate by email over several rounds',
                'Collect signatures and file the contract with its key dates'
              ],
              time: { value: 4, unit: 'h', per: 'contract' },
              pain: 'Routine agreements queue behind the difficult ones, so the business waits or signs without review.'
            },
            ai: {
              summary: 'AI reviews the draft against the playbook and proposes the markup. Counsel handles negotiation and anything unusual.',
              tools: ['Harvey', 'Ironclad', 'Luminance', 'Thomson Reuters CoCounsel'],
              steps: [
                { by: 'ai', text: 'Contract is compared with the playbook and risky or missing clauses are flagged' },
                { by: 'ai', text: 'Markup and a plain-language summary for the business owner are drafted' },
                { by: 'ai', text: 'Signed contract is filed and its renewal and notice dates are extracted' },
                { by: 'human', text: 'Counsel reviews the markup and negotiates the points that matter' },
                { by: 'human', text: 'Head of Risk, Legal and Compliance approves deviations from standard positions' }
              ],
              time: { value: 1.5, unit: 'h', per: 'contract' }
            },
            saving: { pct: 63, perWeek: 'about 10 hours per legal counsel' },
            basis: 'Estimate. No audited figure. Based on the steps automated: the first read, the comparison with the playbook and the first markup are about 60% of the time on routine contracts. Negotiation and approval stay with counsel.',
            flows: [
              { doc: 'Contract review request', from: 'it_head', to: 'rlc_counsel', what: 'A software vendor contract to review before signing, with the business case.' },
              { doc: 'Security questionnaire', from: 'sh_vendor', to: 'it_sec', what: 'The vendor answers on hosting, access, incident history and model training on customer data.' },
              { doc: 'Data processing terms', from: 'rlc_dpo', to: 'rlc_counsel', what: 'Which personal data the vendor may hold, where, for how long and who else may see it, to add to the contract.' },
              { doc: 'Outsourcing risk assessment', from: 'rlc_risk', to: 'rlc_head', what: 'How critical the service is and what happens if the vendor fails.' },
              { doc: 'Redlined contract', from: 'rlc_counsel', to: 'sh_vendor', what: 'The marked-up draft with the liability, data and audit clauses the insurer needs.' },
              { doc: 'Deviation approval request', from: 'rlc_counsel', to: 'rlc_head', what: 'Asks to accept a liability cap or data clause outside the standard position.' },
              { doc: 'Signed agreement', from: 'rlc_counsel', to: 'rlc_paralegal', what: 'The executed contract to file, with its renewal and notice dates.' }
            ]
          },
          {
            id: 'coverage_opinion',
            name: 'Coverage opinions and litigated claims',
            trigger: 'A claim is disputed, a policyholder sues or an injury claim arrives with a lawyer attached.',
            manual: {
              steps: [
                'Read the claim file, the policy wording and every endorsement',
                'Read hundreds of pages of medical records and build a chronology',
                'Research how courts have read similar wording',
                'Write the coverage opinion or instruct a panel law firm',
                'Review the law firm reports and bills as the case runs'
              ],
              time: { value: 7, unit: 'h', per: 'disputed claim' },
              pain: 'Counsel time goes on reading records instead of on strategy, and outside legal fees grow.'
            },
            ai: {
              summary: 'AI builds the chronology from the records, finds the relevant wording and case law and drafts the opinion. Counsel decides.',
              tools: ['Harvey', 'Thomson Reuters CoCounsel', 'Wisedocs', 'DigitalOwl'],
              steps: [
                { by: 'ai', text: 'Medical and claim records are sorted into a chronology with page references' },
                { by: 'ai', text: 'Policy wording, endorsements and similar past decisions are pulled together' },
                { by: 'ai', text: 'Draft coverage opinion or instruction letter is written with its sources cited' },
                { by: 'human', text: 'Counsel checks the sources, forms the opinion and decides whether to fight or settle' },
                { by: 'human', text: 'Claims manager approves the settlement authority' }
              ],
              time: { value: 3, unit: 'h', per: 'disputed claim' }
            },
            saving: { pct: 57, perWeek: 'about 8 hours per legal counsel' },
            basis: 'Estimate. Vendor-reported: DigitalOwl cuts medical record processing time by up to 72%; one carrier using Wisedocs cut record turnaround from 14 days to 2. Cut because legal judgment and strategy stay with counsel.',
            flows: [
              { doc: 'Coverage opinion request', from: 'claims_sr_adj', to: 'rlc_counsel', what: 'A disputed claim where the wording is unclear, with the file and the question.' },
              { doc: 'Reservation of rights letter', from: 'claims_sr_adj', to: 'sh_policyholder', what: 'Drafted with counsel: the claim is being investigated and coverage is not yet accepted.' },
              { doc: 'Coverage opinion', from: 'rlc_counsel', to: 'claims_sr_adj', what: 'Whether the policy responds and why, with the wording and case law relied on.' },
              { doc: 'Litigation status note', from: 'rlc_counsel', to: 'claims_mgr', what: 'Status, strategy and expected cost of a lawsuit, to set the reserve and the authority.' }
            ]
          }
        ]
      },

      {
        id: 'exec_office',
        name: 'Executive Office',
        purpose: 'Sets direction, allocates capital, answers to the board, the members and the regulator, and looks after hiring.',
        exec: 'ceo',
        kind: 'exec',
        meetings: ['Executive committee', 'Board preparation', 'Regulator briefing', 'Annual member meeting planning'],
        roles: [
          { id: 'exec_cos', title: 'Chief of Staff', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Drafting the agenda for the executive committee',
            'Tracking {count} open actions from the last board meeting',
            'Preparing the CEO for the regulator briefing',
            'Aligning department plans with the three-year strategy'
          ] },
          { id: 'exec_strategy', title: 'Strategy Analyst', level: 'senior', sizes: [0, 1, 2], reportsTo: 'exec_cos', tasks: [
            'Benchmarking the combined ratio against five competitors',
            'Modeling the impact of a {pct}% rate rise on retention',
            'Writing a market entry note on pet insurance',
            'Updating the monthly performance dashboard'
          ] },
          { id: 'exec_cosec', title: 'Corporate Secretary', level: 'senior', sizes: [0, 1, 1], reportsTo: 'exec_cos', tasks: [
            'Drafting the minutes of the board risk committee',
            'Sending the notice of the annual general meeting to members',
            'Updating the action log after the executive committee',
            'Checking that a board decision had the required quorum',
            'Filing a change of director with the corporate registry'
          ] },
          { id: 'exec_hr', title: 'HR Business Partner', level: 'senior', sizes: [0, 1, 2], reportsTo: 'exec_cos', tasks: [
            'Screening {count} applications for a claims adjuster vacancy',
            'Scheduling interviews for the underwriting trainee intake',
            'Preparing an offer letter for {name}, the new pricing actuary',
            'Advising a manager on a performance improvement plan',
            'Recording the regulatory fitness checks for a new senior manager'
          ] },
          { id: 'exec_ea', title: 'Executive Assistant', level: 'staff', sizes: [0, 1, 3], reportsTo: 'exec_cos', tasks: [
            'Scheduling the quarterly board meeting for {time}',
            'Collecting department reports for the board pack',
            'Booking travel for the broker conference',
            'Preparing the meeting room for the executive committee'
          ] }
        ],
        workflows: [
          {
            id: 'board_pack',
            name: 'Board pack preparation',
            trigger: 'The quarterly board meeting is three weeks away.',
            manual: {
              steps: [
                'Ask every department for its numbers and commentary by email',
                'Chase late submissions and fix inconsistent figures',
                'Copy tables and charts into one document and reformat them',
                'Write the executive summary and circulate drafts for comment',
                'Merge comments and produce the final pack'
              ],
              time: { value: 40, unit: 'h', per: 'board pack' },
              pain: 'Weeks of chasing and formatting leave little time to think about what the numbers mean.'
            },
            ai: {
              summary: 'AI pulls figures from source systems, drafts commentary and flags inconsistencies. People edit the story.',
              tools: ['Workday Adaptive Planning', 'Pigment', 'Microsoft 365 Copilot', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Figures are pulled from finance and claims systems with their source noted' },
                { by: 'ai', text: 'Variance commentary and a first executive summary are drafted' },
                { by: 'ai', text: 'Numbers that disagree between departments are flagged' },
                { by: 'human', text: 'Chief of Staff and executives edit the message and approve the pack' }
              ],
              time: { value: 14, unit: 'h', per: 'board pack' }
            },
            saving: { pct: 65, perWeek: 'about 2 hours per person in the executive office, averaged over the quarter' },
            basis: 'Estimate. No audited figure. Based on the steps automated: collecting figures, formatting and first-draft commentary are about two thirds of a 40-hour manual pack. Editing the message and approval stay human.',
            flows: [
              { doc: 'Department report request', from: 'exec_ea', to: 'claims_head', what: 'Asks for the quarterly numbers and commentary for the board pack.' },
              { doc: 'Quarterly claims report', from: 'claims_head', to: 'exec_strategy', what: 'Claims volumes, costs, backlog and large losses for the quarter.' },
              { doc: 'Technology and cyber report', from: 'cio', to: 'exec_strategy', what: 'System outages, progress on moving the claims system and the result of the cyber drill, for the board pack.' },
              { doc: 'Draft board pack', from: 'exec_strategy', to: 'exec_cos', what: 'The assembled pack with an executive summary, for editing.' },
              { doc: 'Final board pack', from: 'exec_cos', to: 'ceo', what: 'The approved pack that goes to the directors.' }
            ]
          },
          {
            id: 'board_minutes',
            name: 'Board and committee minutes',
            trigger: 'A board, risk committee or reserve committee meeting has just ended.',
            manual: {
              steps: [
                'Take notes by hand during a three-hour meeting',
                'Write formal minutes that record decisions, challenge and reasons',
                'Circulate the draft to the chair and attendees and merge their comments',
                'Update the action log and chase owners before the next meeting',
                'File the approved minutes as the legal record'
              ],
              time: { value: 8, unit: 'h', per: 'meeting' },
              pain: 'Minutes are a legal record the regulator reads, so they cannot be rushed, yet they pile up after every committee.'
            },
            ai: {
              summary: 'AI transcribes the meeting, drafts minutes in the house style and tracks actions. The Corporate Secretary edits and the chair approves.',
              tools: ['Microsoft 365 Copilot in Teams', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Meeting is transcribed with the speakers identified' },
                { by: 'ai', text: 'Draft minutes separate decisions, challenge and actions in the house style' },
                { by: 'ai', text: 'Action log is updated and reminders go to owners before the next meeting' },
                { by: 'human', text: 'Corporate Secretary edits the record and removes anything privileged' },
                { by: 'human', text: 'Chair approves the minutes at the next meeting' }
              ],
              time: { value: 3, unit: 'h', per: 'meeting' }
            },
            saving: { pct: 63, perWeek: 'about 6 hours for the Corporate Secretary' },
            basis: 'Estimate. No audited figure. Based on the steps automated: note taking, the first draft and action tracking are about 60% of the time per meeting. Editing a legal record and approval stay human.',
            flows: [
              { doc: 'Committee papers', from: 'exec_ea', to: 'ceo', what: 'Agenda and reports, sent out a week before the meeting.' },
              { doc: 'Draft minutes', from: 'exec_cosec', to: 'ceo', what: 'The record of decisions, challenge and actions, for review before approval.' },
              { doc: 'Committee action log', from: 'exec_cosec', to: 'fin_controller', what: 'Actions agreed at the meeting, with owners and due dates.' },
              { doc: 'Approved minutes', from: 'exec_cosec', to: 'rlc_head', what: 'The signed record, kept for the regulator and the auditors.' }
            ]
          },
          {
            id: 'hiring',
            name: 'Hiring and onboarding',
            trigger: 'A manager gets approval to fill a vacancy, for example a claims adjuster.',
            manual: {
              steps: [
                'Write the job description and post it on job boards',
                'Read every application and screen candidates by phone',
                'Schedule interviews across several calendars by email',
                'Collect feedback, check references and licenses and prepare the offer',
                'Order equipment and request system access for the start date'
              ],
              time: { value: 22, unit: 'h', per: 'hire' },
              pain: 'Good candidates accept other offers while screening and scheduling drag on.'
            },
            ai: {
              summary: 'AI drafts the job posting, ranks applicants against the criteria and schedules interviews. People interview and decide.',
              tools: ['Workday Recruiting agents (HiredScore, Paradox)', 'LinkedIn Hiring Assistant', 'Workable'],
              steps: [
                { by: 'ai', text: 'Job posting is drafted and matching past applicants are suggested' },
                { by: 'ai', text: 'Applications are ranked against the stated criteria with the reasons shown' },
                { by: 'ai', text: 'Interviews are scheduled with candidates by chat, without email back and forth' },
                { by: 'human', text: 'Hiring manager and HR interview, choose and make the offer' },
                { by: 'human', text: 'HR checks references, licenses and regulatory fitness' }
              ],
              time: { value: 13, unit: 'h', per: 'hire' }
            },
            saving: { pct: 41, perWeek: 'about 3 hours per HR business partner' },
            basis: 'Estimate. Based on vendor-reported results for Workday recruiting agents (57% less screening time and far faster interview scheduling), applied to the screening and scheduling half of a hire.',
            flows: [
              { doc: 'Hiring requisition', from: 'claims_mgr', to: 'exec_hr', what: 'Approved request to fill a claims adjuster vacancy, with salary band and start date.' },
              { doc: 'Candidate shortlist', from: 'exec_hr', to: 'claims_mgr', what: 'Ranked candidates with screening notes, for interview.' },
              { doc: 'Offer approval', from: 'coo', to: 'exec_hr', what: 'Sign-off on salary and start date for the chosen candidate.' },
              { doc: 'New hire access request', from: 'exec_hr', to: 'it_support', what: 'The systems, role and equipment a new employee needs on day one.' }
            ]
          }
        ]
      }
    ],

    quests: [
      {
        id: 'claim_journey',
        title: 'Follow a claim from first notice to payout',
        intro: 'A customer has just had an accident. Trace the claim through the building until the money leaves.',
        xp: 160,
        steps: [
          { type: 'stakeholder', stakeholder: 'sh_policyholder', text: 'Find the Policyholder, the customer who had the accident.', learn: 'Everything in an insurer starts and ends with the policyholder.' },
          { type: 'role', role: 'claims_intake', text: 'Go to the Claims floor and click a Claims Intake Specialist.', learn: 'Intake opens every claim. Calls that land in Customer Service first are transferred here.' },
          { type: 'doc', doc: 'First notice of loss form', text: 'Turn on satellite view and catch a First notice of loss form in flight.', learn: 'The first notice of loss is the document that starts every claim.' },
          { type: 'role', role: 'uw_assistant', text: 'Go up to Underwriting and find the Underwriting Assistant who checks the coverage.', learn: 'Before anything is paid, the insurer confirms the policy was in force and what it covers.' },
          { type: 'workflow', workflow: 'settlement', text: 'Back in Claims, open Claim assessment and settlement and compare manual with AI.', learn: 'AI drafts and estimates. The decision on what to pay stays with the adjuster.' },
          { type: 'doc', doc: 'Payment authorization', text: 'Catch a Payment authorization on its way to Finance.', learn: 'No claim is paid without a second signature.' },
          { type: 'role', role: 'fin_ap', text: 'In Finance, find the Accounts Payable Specialist who prepares the payment run.', learn: 'Finance checks the payee and the bank details, and two people release the money.' },
          { type: 'doc', doc: 'Claim payment', text: 'Catch the Claim payment leaving the building for the policyholder.', learn: 'The payout is the product. How fast and fairly it arrives decides whether the customer stays.' }
        ]
      },
      {
        id: 'policy_journey',
        title: 'Follow a new policy from broker submission to issued policy',
        intro: 'A broker has a client with three warehouses to insure. Follow the risk from the first email to a live policy and the first premium.',
        xp: 140,
        steps: [
          { type: 'stakeholder', stakeholder: 'sh_broker', text: 'Find the Insurance Broker, who is presenting a risk on the Underwriting floor.', learn: 'Most commercial insurance is sold through brokers. Insurers compete for their best risks.' },
          { type: 'doc', doc: 'Broker submission', text: 'In satellite view, catch a Broker submission arriving in Underwriting.', learn: 'A submission is the broker asking for a quote: proposal form, loss runs and schedules.' },
          { type: 'workflow', workflow: 'submission', text: 'Open Submission intake and quote and compare manual with AI.', learn: 'AI removes the rekeying. The underwriter still decides the price and the terms.' },
          { type: 'role', role: 'uw_underwriter', text: 'Find the Underwriter who prices the risk.', learn: 'Every underwriter has an authority limit. Bigger or unusual risks are referred to a manager.' },
          { type: 'doc', doc: 'Quote', text: 'Catch the Quote going back out to the broker.', learn: 'A quote is an offer. The broker compares it with other insurers before the client decides.' },
          { type: 'doc', doc: 'Bind order', text: 'Catch the Bind order that follows when the client says yes.', learn: 'Binding puts the insurer on risk immediately, even before the policy documents exist.' },
          { type: 'workflow', workflow: 'policy_issue', text: 'Open Policy issuance and checking and compare manual with AI.', learn: 'An issued policy must match the quote exactly. Differences become disputes at claim time.' },
          { type: 'role', role: 'fin_ar', text: 'Finish in Finance with the Accounts Receivable Specialist who collects the premium.', learn: 'The broker collects the premium from the client and pays it on, minus commission.' }
        ]
      },
      {
        id: 'rate_journey',
        title: 'Follow a price change from claims data to live rates',
        intro: 'Motor claims are costing more than planned. See how an insurer turns its own data into a new price.',
        xp: 130,
        steps: [
          { type: 'role', role: 'act_analyst', text: 'Go to Actuarial and Pricing and click an Actuarial Analyst.', learn: 'Pricing starts from data: every policy sold and every claim paid.' },
          { type: 'doc', doc: 'Policy and claims data extract', text: 'Catch a Policy and claims data extract coming from IT and Data.', learn: 'Data must agree with the ledger before anyone builds a model on it.' },
          { type: 'workflow', workflow: 'rate_review', text: 'Open Rate review and price change and compare manual with AI.', learn: 'AI builds models faster, but an actuary must be able to explain every rating factor.' },
          { type: 'doc', doc: 'Rate change proposal', text: 'Catch the Rate change proposal going to Underwriting.', learn: 'A pricing committee approves rate changes, trading off profit, growth and fairness.' },
          { type: 'stakeholder', stakeholder: 'sh_regulator', text: 'Find the Insurance Regulator, who receives the rate filing in some markets.', learn: 'Prices are regulated: in many markets rates must be filed or justified to the regulator.' },
          { type: 'workflow', workflow: 'it_change', text: 'In IT and Data, open Rating and product change delivery and compare manual with AI.', learn: 'New rates do nothing until they are loaded into the policy system and tested.' },
          { type: 'role', role: 'cs_rep', text: 'Finish in Customer Service with a Customer Service Representative.', learn: 'Customers meet the new price at renewal, and the service team has to explain it.' }
        ]
      }
    ],

    quiz: [
      { q: 'What does an insurer set aside as soon as a claim is opened?', options: ['A premium', 'A reserve', 'A deductible', 'A dividend'], answer: 1, why: 'A reserve is the estimated cost of the claim, held until it is paid.' },
      { q: 'Who decides whether a new risk is accepted and at what price?', options: ['The claims adjuster', 'The underwriter', 'The broker', 'The actuary alone'], answer: 1, why: 'Underwriters select and price risks inside the authority they are given.' },
      { q: 'A combined ratio of 96% means what?', options: ['96% of claims were paid in full', '96% of customers renewed', 'Claims and costs used up 96% of premiums', 'Reserves cover 96% of open claims'], answer: 2, why: 'Below 100% the insurer makes an underwriting profit before any investment income.' },
      { q: 'Why does an insurer buy reinsurance?', options: ['To earn commission from brokers', 'To avoid paying small claims', 'Because customers ask for it', 'To pass on part of very large losses'], answer: 3, why: 'Reinsurance caps the cost of one big loss or storm, so a bad year cannot wipe out the capital.' },
      { q: 'What is subrogation?', options: ['Sharing a risk with a reinsurer', 'Recovering a paid claim from the party at fault', 'Checking a claim for fraud'], answer: 1, why: 'After paying its own customer, the insurer can claim the money back from whoever caused the loss.' },
      { q: 'Who owns a mutual insurer such as Harbourline?', options: ['Its policyholders', 'Outside shareholders', 'Its brokers', 'The regulator'], answer: 0, why: 'A mutual has no shareholders: its policyholders are its members, and profits stay in the business or go back to them.' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
