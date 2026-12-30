/* Dataset: Loomstack, a fictional B2B software company that sells workflow software by subscription.
   Format and rules: docs/DATA_SCHEMA.md. AI products and reported results were checked by web search on 29 December 2026. */
(function (root) {
  root.ORGSIM_DATA = root.ORGSIM_DATA || {};
  root.ORGSIM_DATA['software'] = {
    id: 'software',
    label: 'Software company',
    company: 'Loomstack',
    sector: 'B2B SaaS, workflow automation software',
    summary: 'Sells workflow software to businesses by annual subscription, priced per seat. Money is made when customers renew and expand for years after the up-front cost of winning and onboarding them.',
    valueChain: ['Attract leads', 'Demo and trial', 'Sign the order form', 'Onboard the customer', 'Bill the subscription', 'Renew and expand'],

    stakeholders: [
      { id: 'sh_prospect', name: 'Prospect', kind: 'customer', site: 'office',
        about: 'A company evaluating Loomstack: an operations leader with a problem, a budget and a buying committee to convince.' },
      { id: 'sh_customer', name: 'Customer', kind: 'customer', site: 'office',
        about: 'A company that pays for Loomstack every year. Its admins and users file tickets, ask for features and decide on the renewal.',
        onsite: { dept: 'success', place: 'meeting', count: [1, 1, 2], doing: [
          'Reviewing last quarter usage with the success manager',
          'Asking for conditional approval steps before the renewal',
          'Explaining how {count} teams use the product for purchase approvals',
          'Negotiating seats and price for the next contract year',
          'Learning to build a workflow in an onboarding workshop'
        ] } },
      { id: 'sh_partner', name: 'Implementation Partner', kind: 'partner',
        about: 'Consulting firm that recommends Loomstack to its clients and sets it up for them, in return for a referral fee.' },
      { id: 'sh_cloud', name: 'Cloud Provider', kind: 'supplier',
        about: 'Rents out the servers, databases and network the product runs on. Usually the largest bill after payroll.' },
      { id: 'sh_auditor', name: 'SOC 2 Auditor', kind: 'authority', site: 'office',
        about: 'Independent audit firm that tests the security controls each year and issues the SOC 2 report that buyers ask for.',
        onsite: { dept: 'platform', place: 'meeting', count: [0, 1, 1], doing: [
          'Sampling access review evidence for the audit period',
          'Interviewing the security engineer about change management',
          'Asking for proof that {count} departed employees lost access on time',
          'Walking through the incident response process with the team'
        ] } },
      { id: 'sh_investor', name: 'Investor', kind: 'payer',
        about: 'Venture fund that financed the company, holds a board seat and expects regular updates on growth and cash.',
        onsite: { dept: 'exec_office', place: 'meeting', count: [1, 1, 2], doing: [
          'Asking the CEO why net revenue retention slipped last quarter',
          'Reviewing the hiring plan against {bigamt} of remaining cash',
          'Discussing when to raise the next funding round',
          'Reading the board deck before the meeting starts'
        ] } }
    ],

    execs: [
      { id: 'ceo', title: 'Chief Executive Officer', short: 'CEO', sizes: [1, 1, 1], tasks: [
        'Reviewing net revenue retention and cash runway before the board meeting',
        'Calling the operations chief at {co} to help close a stalled deal',
        'Deciding whether to raise prices on the business plan',
        'Interviewing a finalist for the Chief Financial Officer role',
        'Writing the monthly update to investors',
        'Approving the annual operating plan with a hiring budget of {bigamt}'
      ] },
      { id: 'cto', title: 'Chief Technology Officer', short: 'CTO', sizes: [1, 1, 1], tasks: [
        'Reading the postmortem for an outage that hit {count} customers',
        'Deciding whether to rebuild the workflow engine or extend it',
        'Checking the cloud bill against the gross margin target',
        'Setting the rules for where coding agents may open pull requests on their own',
        'Answering a security question from the buyer at {co} on a sales call',
        'Agreeing the engineering hiring plan with the VP of Engineering'
      ] },
      { id: 'cpo', title: 'Chief Product Officer', short: 'CPO', sizes: [0, 0, 1], tasks: [
        'Presenting the product strategy for next year to the board',
        'Choosing between two roadmap bets with the Director of Product',
        'Reworking pricing and packaging for the new automation tier',
        'Meeting the customer advisory board about approvals and audit needs',
        'Reading the monthly digest of churn reasons and lost deals'
      ] },
      { id: 'cro', title: 'Chief Revenue Officer', short: 'CRO', sizes: [0, 0, 1], tasks: [
        'Committing the quarterly bookings forecast of {bigamt} to the CEO',
        'Challenging the pipeline coverage numbers with the VP of Sales',
        'Agreeing lead targets for next quarter with the VP of Marketing',
        'Joining the final negotiation on a three-year deal with {co}',
        'Redesigning sales territories for the new fiscal year'
      ] },
      { id: 'cco', title: 'Chief Customer Officer', short: 'CCO', sizes: [0, 0, 1], tasks: [
        'Comparing gross and net revenue retention with the plan for the quarter',
        'Calling the sponsor at {co} about a renewal at risk',
        'Checking support satisfaction and backlog with the Director of Customer Support',
        'Presenting the top {count} churn risks to the executive team',
        'Agreeing which accounts get a named success manager'
      ] },
      { id: 'cfo', title: 'Chief Financial Officer', short: 'CFO', sizes: [0, 0, 1], tasks: [
        'Signing off the monthly close and the deferred revenue balance',
        'Updating the cash runway forecast after the latest hiring plan',
        'Presenting the quarterly results and the cash forecast to the board',
        'Negotiating a credit line of {bigamt} with the bank',
        'Approving the budget for the annual compensation review',
        'Answering the auditor about revenue recognition on multi-year deals'
      ] }
    ],

    departments: [
      {
        id: 'support',
        name: 'Customer Support',
        purpose: 'Answers customer questions, fixes account problems and turns bug reports into issues Engineering can act on.',
        exec: 'cco',
        kind: 'callcenter',
        meetings: ['Morning queue stand-up', 'Weekly escalation review', 'Bug triage with Engineering', 'Quality calibration session'],
        roles: [
          { id: 'sup_head', title: 'Director of Customer Support', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Comparing median first response time with the one-hour target',
            'Checking the AI agent resolution rate by topic for last week',
            'Reading the {count} lowest-rated conversations of the month',
            'Preparing the top contact drivers report for the Director of Product',
            'Approving a service credit of {amt} after a missed response target',
            'Planning coverage for the week of the big release'
          ] },
          { id: 'sup_mgr', title: 'Support Team Manager', level: 'manager', sizes: [0, 0, 2], station: 'floor', reportsTo: 'sup_head', tasks: [
            'Rebalancing the queue: {count} tickets have waited more than four hours',
            'Scoring five closed conversations against the quality rubric',
            'Coaching a specialist on tone in a billing dispute',
            'Approving a refund of {amt} for {co}',
            'Arranging shift coverage for the release weekend'
          ] },
          { id: 'sup_tse', title: 'Technical Support Engineer', level: 'senior', sizes: [0, 1, 6], reportsTo: 'sup_mgr', tasks: [
            'Reproducing a failed webhook delivery reported by {co} in a test workspace',
            'Reading API logs for request {n} to find where a workflow run failed',
            'Writing reproduction steps for bug LOOM-{n} before escalating it',
            'Checking whether a sync error is already a known issue in the tracker',
            'Explaining a rate limit error to a customer developer on a call',
            'Testing a workaround for a broken single sign-on login'
          ] },
          { id: 'sup_specialist', title: 'Customer Support Specialist', level: 'staff', sizes: [1, 3, 13], reportsTo: 'sup_mgr', tasks: [
            'Answering a chat from {name} about a workflow that stopped running',
            'Resetting two-factor authentication after verifying the account owner',
            'Walking a new admin through adding {count} seats',
            'Routing ticket #{n} about a double charge to Finance',
            'Writing a reply based on the help article about approval steps',
            'Following up on a ticket that has waited two days for the customer'
          ] },
          { id: 'sup_ops', title: 'Support Operations Specialist', level: 'senior', sizes: [0, 1, 2], reportsTo: 'sup_head', tasks: [
            'Updating the help article on permissions after the latest release',
            'Reviewing {count} AI agent answers that customers marked as wrong',
            'Adding an escalation rule for data deletion requests',
            'Building the weekly report on contact reasons and automation rate',
            'Testing the AI agent against saved questions before a content change'
          ] }
        ],
        workflows: [
          {
            id: 'ticket_resolution',
            name: 'Support ticket resolution',
            trigger: 'A customer sends a question or problem by chat, email or the in-app widget.',
            manual: {
              steps: [
                'Read the message and look up the account, plan and recent activity',
                'Search the help center and past tickets for the same problem',
                'Check the workspace settings and logs in the admin console',
                'Write the reply, or ask for more details and wait for the customer',
                'Tag the ticket, set its status and escalate it if it looks like a bug'
              ],
              time: { value: 14, unit: 'min', per: 'ticket' },
              pain: 'Most tickets repeat answers that already exist, while the hard cases wait in the same queue.'
            },
            ai: {
              summary: 'An AI agent answers from the help center and account data, takes simple actions and hands the rest to a person with a summary.',
              tools: ['Intercom Fin', 'Decagon', 'Sierra', 'Zendesk (help desk of record)'],
              steps: [
                { by: 'ai', text: 'Agent answers how-to and account questions from help content, at any hour' },
                { by: 'ai', text: 'Simple actions such as resending an invite or adding seats run through the API' },
                { by: 'ai', text: 'Unresolved conversations are summarized, tagged and routed to the right queue' },
                { by: 'human', text: 'Specialist handles billing disputes, upset customers and anything the agent is unsure of' },
                { by: 'human', text: 'Support operations reviews wrong answers weekly and fixes the source content' }
              ],
              time: { value: 6, unit: 'min', per: 'ticket' }
            },
            saving: { pct: 57, perWeek: 'about 12 hours per support specialist' },
            basis: 'Estimate. Based on the Intercom Fin average resolution rate of 67% across customers (vendor-reported, 2026), discounted to about 55% because independent reviews put real-world rates lower. Escalated tickets take a person as long as before.',
            flows: [
              { doc: 'Support request', from: 'sh_customer', to: 'sup_specialist', what: 'A user says a workflow stopped running and asks how to fix it.' },
              { doc: 'Escalated ticket', from: 'sup_specialist', to: 'sup_tse', what: 'A conversation the first line cannot solve, with account details and what was already tried.' },
              { doc: 'Billing question', from: 'sup_specialist', to: 'fin_acct', what: 'A customer disputes an invoice or asks for a refund that Support cannot approve.' },
              { doc: 'Account health note', from: 'sup_specialist', to: 'cs_csm', what: 'Flags a customer with repeated problems so the success manager can step in.' },
              { doc: 'Content fix request', from: 'sup_specialist', to: 'sup_ops', what: 'An answer from the AI agent or a macro that was wrong, with the conversation and the right answer.' },
              { doc: 'Resolution reply', from: 'sup_specialist', to: 'sh_customer', what: 'The answer or fix, with the steps taken and a link to the help article.' },
              { doc: 'Weekly support report', from: 'sup_ops', to: 'sup_head', what: 'Contact reasons, automation rate and customer satisfaction for the week.' }
            ]
          },
          {
            id: 'bug_triage',
            name: 'Bug triage and reproduction',
            trigger: 'A customer reports that something in the product behaves wrongly or throws an error.',
            manual: {
              steps: [
                'Ask the customer for steps, screenshots, browser and workspace ID',
                'Try to reproduce the problem in a test workspace',
                'Search logs and error tracking for the matching error',
                'Search the tracker for duplicates and link the ticket',
                'Write the bug report with severity and customer impact',
                'Chase Engineering for an owner and keep the customer updated'
              ],
              time: { value: 75, unit: 'min', per: 'bug report' },
              pain: 'Reports arrive incomplete, many are duplicates, and engineers send back the ones they cannot reproduce.'
            },
            ai: {
              summary: 'AI matches the report to errors in production, links duplicates, proposes a root cause and drafts the issue for a person to confirm.',
              tools: ['Sentry Seer', 'Linear Triage Intelligence', 'Linear Agent', 'Claude Code'],
              steps: [
                { by: 'ai', text: 'Report is matched to the stack trace and the affected sessions in error tracking' },
                { by: 'ai', text: 'Duplicates are linked, and labels, severity and owning team are suggested' },
                { by: 'ai', text: 'Likely root cause and a failing test are drafted from the stack trace and the code' },
                { by: 'human', text: 'Technical support engineer confirms the reproduction and the customer impact' },
                { by: 'human', text: 'Engineering manager sets the priority and decides what ships as a hotfix' }
              ],
              time: { value: 30, unit: 'min', per: 'bug report' }
            },
            saving: { pct: 60, perWeek: 'about 8 hours per technical support engineer' },
            basis: 'Estimate. Based on Sentry reporting 94.5% root cause accuracy for Seer on more than 38,000 issues in beta (vendor-reported) and duplicate detection in Linear. Bugs that throw no error still need manual reproduction, so 60% is counted.',
            flows: [
              { doc: 'Customer bug report', from: 'sh_customer', to: 'sup_tse', what: 'Screenshots, steps and the workspace where the product misbehaved.' },
              { doc: 'Bug report', from: 'sup_tse', to: 'eng_mgr', what: 'Reproduction steps, logs, affected accounts and a proposed severity.' },
              { doc: 'Known issue notice', from: 'sup_tse', to: 'sup_specialist', what: 'Describes the bug and the workaround so the first line stops escalating it.' },
              { doc: 'Bug assignment', from: 'eng_mgr', to: 'eng_swe', what: 'The triaged bug with its priority, given to the engineer who owns that area.' },
              { doc: 'Reproduction details request', from: 'eng_swe', to: 'sup_tse', what: 'The engineer cannot trigger the bug and asks for the exact workspace, data and steps.' },
              { doc: 'Fix confirmation', from: 'eng_swe', to: 'sup_tse', what: 'The fix is released, so Support can verify it and close the linked tickets.' },
              { doc: 'Fix notification', from: 'sup_tse', to: 'sh_customer', what: 'Tells the customer the bug is fixed and asks them to confirm it works.' }
            ]
          },
          {
            id: 'quality_coaching',
            name: 'Conversation quality review and coaching',
            trigger: 'A new week starts and a sample of closed conversations is due to be scored.',
            manual: {
              steps: [
                'Pick five closed conversations at random from the queue',
                'Read each one and score it for accuracy, tone and next steps in a spreadsheet',
                'Write the feedback and talk it through with the specialist',
                'Compare scores with the other reviewers in the calibration session',
                'Report the averages and the recurring mistakes every month'
              ],
              time: { value: 3, unit: 'h', per: 'weekly review' },
              pain: 'Five scored conversations out of thousands say little about a person, and the worst ones are rarely among them.'
            },
            ai: {
              summary: 'AI scores every closed conversation against the rubric and marks the moments worth coaching. Managers check the scores and coach.',
              tools: ['Zendesk QA', 'Rippit (formerly MaestroQA)', 'Zendesk (help desk of record)'],
              steps: [
                { by: 'ai', text: 'Every closed conversation is scored against the rubric, with the sentence behind each score' },
                { by: 'ai', text: 'Low scores, upset customers and wrong answers are put at the top of the review list' },
                { by: 'human', text: 'Support manager reads the flagged conversations and corrects the scores that are unfair' },
                { by: 'human', text: 'Manager and specialist talk through one or two real examples' },
                { by: 'ai', text: 'Monthly trend by team and topic is drafted from the checked scores' }
              ],
              time: { value: 1.5, unit: 'h', per: 'weekly review' }
            },
            saving: { pct: 50, perWeek: 'about 1.5 hours per support manager, with every conversation scored instead of five' },
            basis: 'Estimate. No vendor figure was used. Based on the steps automated: picking, reading and scoring conversations are about half of the weekly time. The coaching talk and the calibration stay with people, and the larger gain is the coverage.',
            flows: [
              { doc: 'Review sample', from: 'sup_ops', to: 'sup_mgr', what: 'Closed conversations to score this week, with every one the customer rated badly added to the random pick.' },
              { doc: 'Quality scorecard', from: 'sup_mgr', to: 'sup_specialist', what: 'Scores for accuracy, tone and next steps, the sentences behind them and one thing to change.' },
              { doc: 'Score review request', from: 'sup_specialist', to: 'sup_mgr', what: 'A score the specialist finds unfair, with the reason, to settle in the calibration session.' },
              { doc: 'Escalation coaching note', from: 'sup_mgr', to: 'sup_tse', what: 'How a hard technical case was explained to the customer and what to say earlier next time.' },
              { doc: 'Rubric change proposal', from: 'sup_mgr', to: 'sup_ops', what: 'Questions that two reviewers score differently, with clearer wording and an example for each.' },
              { doc: 'Monthly quality report', from: 'sup_mgr', to: 'sup_head', what: 'Average scores by team and topic, the mistakes that keep coming back and the coaching given.' }
            ]
          }
        ]
      },

      {
        id: 'sales',
        name: 'Sales',
        purpose: 'Finds companies with the problem Loomstack solves, runs demos and trials and closes subscription contracts.',
        exec: 'cro',
        kind: 'office',
        meetings: ['Weekly forecast call', 'Pipeline review', 'Deal desk', 'Monday sales stand-up'],
        roles: [
          { id: 'sales_head', title: 'VP of Sales', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing the commit forecast against the quarterly target of {bigamt}',
            'Joining a late-stage call with the buying committee at {co}',
            'Deciding whether to match a competitor price for {co}',
            'Inspecting pipeline coverage for next quarter by segment',
            'Interviewing a candidate for an enterprise account executive role'
          ] },
          { id: 'sales_mgr', title: 'Sales Manager', level: 'manager', sizes: [0, 0, 2], reportsTo: 'sales_head', tasks: [
            'Running a deal review on the {count} largest open opportunities',
            'Listening to a recorded discovery call and scoring it against the playbook',
            'Coaching an account executive through a stalled procurement step',
            'Checking that close dates in the CRM match what buyers said on calls',
            'Approving a discount of {pct}% on a two-year contract'
          ] },
          { id: 'sales_sdr_mgr', title: 'Sales Development Manager', level: 'manager', sizes: [0, 0, 1], reportsTo: 'sales_head', tasks: [
            'Comparing reply rates by email sequence over the last {count} days',
            'Rewriting the cold call opener for the logistics segment',
            'Auditing meetings booked against meetings held this month',
            'Coaching a representative on handling a pricing objection by phone',
            'Assigning {count} new target accounts to each representative'
          ] },
          { id: 'sales_ae', title: 'Account Executive', level: 'staff', sizes: [1, 3, 16], reportsTo: 'sales_mgr', tasks: [
            'Running a discovery call with the operations lead at {co}',
            'Writing the follow-up email with next steps after a demo',
            'Building a quote for {count} seats on the annual business plan',
            'Updating the close date and next step on an opportunity',
            'Chasing procurement at {co} for the signed order form',
            'Preparing a mutual action plan for a 30-day trial'
          ] },
          { id: 'sales_sdr', title: 'Sales Development Representative', level: 'staff', sizes: [1, 3, 10], reportsTo: 'sales_sdr_mgr', tasks: [
            'Researching {co} before a first cold email',
            'Calling {name} to follow up on a webinar sign-up',
            'Qualifying an inbound demo request against the ideal customer profile',
            'Booking a discovery meeting for {time} and briefing the account executive',
            'Logging the outcomes of {count} calls in the CRM'
          ] },
          { id: 'sales_se', title: 'Solutions Engineer', level: 'senior', sizes: [0, 1, 5], reportsTo: 'sales_head', tasks: [
            'Building a demo workspace that mirrors the approval process at {co}',
            'Answering questions on the API and single sign-on during a demo',
            'Scoping a proof of concept with success criteria and an end date',
            'Completing the technical section of a request for proposal',
            'Passing a security questionnaire from {co} to the compliance analyst'
          ] },
          { id: 'sales_revops', title: 'Revenue Operations Analyst', level: 'staff', sizes: [0, 1, 3], reportsTo: 'sales_head', tasks: [
            'Checking a non-standard quote against the discount approval matrix',
            'Cleaning {count} opportunities with missing close dates before the forecast call',
            'Rebuilding lead routing rules after a territory change',
            'Reconciling closed-won bookings with Finance for the month',
            'Updating the pipeline dashboard for the Monday stand-up'
          ] }
        ],
        workflows: [
          {
            id: 'outbound_prospecting',
            name: 'Outbound prospecting',
            trigger: 'A new list of target accounts is assigned to a sales development representative.',
            manual: {
              steps: [
                'Pick accounts from the target list and find the right people to contact',
                'Research each company: news, hiring, tools in use and likely pain',
                'Find and verify email addresses and phone numbers',
                'Write a personal first email and load the contact into a sequence',
                'Call, follow up and log every touch in the CRM',
                'Book the meeting and write the handoff note for the account executive'
              ],
              time: { value: 25, unit: 'min', per: 'prospect' },
              pain: 'Representatives spend most of the day on research and data entry and little of it talking to buyers.'
            },
            ai: {
              summary: 'Agents research accounts, enrich contacts and draft personalized sequences. Representatives approve the messages and make the calls.',
              tools: ['Clay', 'Salesforce Agentforce SDR agent', 'HubSpot Breeze Prospecting Agent', 'Gong Engage'],
              steps: [
                { by: 'ai', text: 'Accounts are scored against the ideal customer profile using buying signals' },
                { by: 'ai', text: 'Contacts are found, verified and enriched with role, tools and recent news' },
                { by: 'ai', text: 'A researched first email and follow-ups are drafted for each contact' },
                { by: 'human', text: 'Representative edits and approves messages for top accounts and makes the calls' },
                { by: 'human', text: 'Representative runs the qualifying conversation and books the meeting' }
              ],
              time: { value: 10, unit: 'min', per: 'prospect' }
            },
            saving: { pct: 60, perWeek: 'about 12 hours per sales development representative' },
            basis: 'Estimate. Based on the share of research, enrichment and drafting steps automated. Reply-rate gains are vendor claims only (Clay cites up to 4 times); 2026 benchmarks put cold email reply rates around 1% to 4%, so meetings are not guaranteed.',
            flows: [
              { doc: 'Target account list', from: 'sales_revops', to: 'sales_sdr', what: 'Accounts that fit the ideal customer profile, split by territory for the quarter.' },
              { doc: 'Outreach sequence update', from: 'sales_sdr_mgr', to: 'sales_sdr', what: 'The new call opener and emails for the logistics segment, and the sequences to retire because nobody replied.' },
              { doc: 'Cold outreach email', from: 'sales_sdr', to: 'sh_prospect', what: 'A short, researched message about one problem the prospect is likely to have.' },
              { doc: 'Meeting acceptance', from: 'sh_prospect', to: 'sales_sdr', what: 'The prospect agrees to a 30-minute discovery call and names who will join.' },
              { doc: 'Meeting handoff note', from: 'sales_sdr', to: 'sales_ae', what: 'Who the prospect is, the pain they described and what was promised for the first call.' },
              { doc: 'Recycled lead', from: 'sales_sdr', to: 'mkt_ops', what: 'A contact that is not ready to buy, returned to Marketing for nurture emails.' },
              { doc: 'Messaging feedback', from: 'sales_sdr', to: 'mkt_pmm', what: 'Which subject lines and pains get replies, so the positioning can be sharpened.' }
            ]
          },
          {
            id: 'demo_proposal',
            name: 'Demo follow-up and proposal',
            trigger: 'An account executive finishes a discovery or demo call with a qualified buyer.',
            manual: {
              steps: [
                'Write up the call notes and update the CRM fields from memory',
                'Write the follow-up email with a recap, answers and next steps',
                'Build the quote in a spreadsheet and request discount approval',
                'Assemble the proposal with scope, pricing and timeline',
                'Send the order form for signature and chase procurement'
              ],
              time: { value: 2.5, unit: 'h', per: 'qualified demo' },
              pain: 'Admin after each call eats selling time, and slow or thin follow-up lets deals cool.'
            },
            ai: {
              summary: 'Call intelligence writes the notes, CRM updates and follow-up. Agents draft the quote and proposal for the account executive to check.',
              tools: ['Gong agents (Call Follow-Up Composer)', 'Salesforce Agentforce', 'DealHub', 'DocuSign or PandaDoc'],
              steps: [
                { by: 'ai', text: 'Call is transcribed and summarized, and CRM fields are updated from what was said' },
                { by: 'ai', text: 'Follow-up email with recap, answers and next steps is drafted within minutes' },
                { by: 'ai', text: 'Quote and proposal are drafted from the call, the price book and the discount rules' },
                { by: 'human', text: 'Account executive edits the message, checks price and terms, and sends' },
                { by: 'human', text: 'Deal desk or the sales manager approves discounts outside the matrix' }
              ],
              time: { value: 0.9, unit: 'h', per: 'qualified demo' }
            },
            saving: { pct: 64, perWeek: 'about 8 hours per account executive' },
            basis: 'Estimate. Based on the notes, CRM update, follow-up and first-draft quote steps that Gong documents for its agents (December 2026), set against 2 to 3 hours of admin per qualified demo. No independent time study was found.',
            flows: [
              { doc: 'Demo brief', from: 'sales_ae', to: 'sales_se', what: 'Asks for a tailored demo, with the buyer use case and the systems to connect.' },
              { doc: 'Quote approval request', from: 'sales_ae', to: 'sales_revops', what: 'A quote with a discount or payment terms outside the standard matrix.' },
              { doc: 'Proposal and quote', from: 'sales_ae', to: 'sh_prospect', what: 'Scope, seats, price, term and timeline, with a recap of what the buyer said they need.' },
              { doc: 'Signed order form', from: 'sh_prospect', to: 'sales_ae', what: 'The buyer signs for seats, price, term and billing contact. The deal is closed-won.' },
              { doc: 'Booking notice', from: 'sales_ae', to: 'fin_acct', what: 'The signed order form passed to Finance so the first invoice can be raised.' },
              { doc: 'Closed-won handoff', from: 'sales_ae', to: 'cs_onboard', what: 'Goals, stakeholders and promises made in the sale, for the kickoff call.' },
              { doc: 'Implementation work order', from: 'cs_onboard', to: 'sh_partner', what: 'Scope and timeline for a rollout that the partner will configure for the customer.' }
            ]
          },
          {
            id: 'forecast',
            name: 'Weekly pipeline forecast',
            trigger: 'The weekly forecast call is due and every open deal needs a current status.',
            manual: {
              steps: [
                'Ask every account executive to update stage, amount, close date and next step',
                'Inspect each deal in one-on-one reviews and challenge the close dates',
                'Export the pipeline and roll up commit and best case in a spreadsheet',
                'Compare with last week and explain every deal that moved',
                'Present the number on the forecast call and send it to Finance'
              ],
              time: { value: 5, unit: 'h', per: 'weekly forecast' },
              pain: 'The number rests on optimism and stale CRM fields, and the same inspection repeats every week.'
            },
            ai: {
              summary: 'Deal activity from calls and email feeds a scored forecast. Managers spend the review on the deals flagged as at risk.',
              tools: ['Gong Forecast', 'Salesforce Agentforce', 'Pigment'],
              steps: [
                { by: 'ai', text: 'CRM fields are updated from calls and emails without manual data entry' },
                { by: 'ai', text: 'Each deal is scored on activity and buyer engagement, and risks are flagged' },
                { by: 'ai', text: 'Roll-up, week-over-week changes and a draft summary are produced' },
                { by: 'human', text: 'Sales manager questions the flagged deals and adjusts the call' },
                { by: 'human', text: 'VP of Sales commits the number to Finance and the executive team' }
              ],
              time: { value: 2, unit: 'h', per: 'weekly forecast' }
            },
            saving: { pct: 60, perWeek: 'about 3 hours across sales management and revenue operations' },
            basis: 'Estimate. Based on the data entry, roll-up and week-over-week comparison steps automated, about 3 of 5 hours. Forecast accuracy gains are vendor claims and are not counted; the deal review and the final call stay manual.',
            flows: [
              { doc: 'Deal update', from: 'sales_ae', to: 'sales_mgr', what: 'Stage, amount, close date and next step for each open opportunity.' },
              { doc: 'Pipeline snapshot', from: 'sales_revops', to: 'sales_head', what: 'Open deals by stage with week-over-week changes, for the forecast call.' },
              { doc: 'Meetings held report', from: 'sales_sdr_mgr', to: 'sales_head', what: 'Meetings booked against meetings really held, by representative, and the pipeline they created.' },
              { doc: 'Commit forecast', from: 'sales_head', to: 'cro', what: 'The number the sales leader commits to for the quarter, with the deals behind it.' },
              { doc: 'Bookings outlook', from: 'sales_head', to: 'fin_fpa', what: 'Expected bookings by month, so Finance can update the revenue and cash forecast.' }
            ]
          }
        ]
      },

      {
        id: 'marketing',
        name: 'Marketing',
        purpose: 'Creates demand: positions the product, publishes content, runs campaigns and passes qualified leads to Sales.',
        exec: 'cro',
        kind: 'studio',
        meetings: ['Campaign planning', 'Content calendar review', 'Lead handoff sync with Sales', 'Launch readiness review'],
        roles: [
          { id: 'mkt_head', title: 'VP of Marketing', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Tracking pipeline sourced by Marketing against the quarterly target of {bigamt}',
            'Approving the messaging for the conditional approvals launch',
            'Moving paid budget after cost per lead rose {pct}%',
            'Preparing the marketing slide for the board deck',
            'Agreeing lead quality rules with the VP of Sales'
          ] },
          { id: 'mkt_demand', title: 'Demand Generation Manager', level: 'manager', sizes: [0, 1, 1], reportsTo: 'mkt_head', tasks: [
            'Planning a webinar campaign aimed at operations leaders in logistics',
            'Checking cost per qualified lead by channel for the month',
            'Setting up a retargeting audience from pricing page visitors',
            'Tracing which campaigns produced the {count} newest opportunities',
            'Briefing the content team on a comparison page against {co}'
          ] },
          { id: 'mkt_pmm', title: 'Product Marketing Manager', level: 'senior', sizes: [0, 1, 3], reportsTo: 'mkt_head', tasks: [
            'Writing the positioning brief for the audit trail release',
            'Updating the competitive battlecard after a pricing change at {co}',
            'Interviewing {name} for a customer case study',
            'Training account executives on the new integrations pitch',
            'Drafting the launch email and the in-app announcement'
          ] },
          { id: 'mkt_content', title: 'Content Marketer', level: 'staff', sizes: [1, 1, 5], reportsTo: 'mkt_head', tasks: [
            'Outlining an article on automating purchase approvals',
            'Rewriting a landing page headline after a test lost by {pct}%',
            'Turning a webinar recording into three short posts',
            'Checking how AI search engines describe Loomstack next to its competitors',
            'Editing a guest article from a partner at {co}',
            'Refreshing a two-year-old comparison article with current screenshots'
          ] },
          { id: 'mkt_ops', title: 'Marketing Operations Specialist', level: 'staff', sizes: [0, 1, 2], reportsTo: 'mkt_demand', tasks: [
            'Fixing a routing rule that sent demo requests to the wrong territory',
            'Scoring {count} new leads from the trade show badge scan',
            'Removing duplicate contacts before the newsletter goes out',
            'Building the attribution report for the monthly pipeline review',
            'Syncing campaign members between the automation tool and the CRM'
          ] },
          { id: 'mkt_designer', title: 'Brand Designer', level: 'staff', sizes: [0, 1, 2], reportsTo: 'mkt_head', tasks: [
            'Designing the cover and charts for the annual workflow report',
            'Resizing a campaign visual into {count} ad formats',
            'Updating the slide template with new product screenshots',
            'Laying out a customer case study as a two-page PDF'
          ] },
          { id: 'mkt_growth', title: 'Growth Marketer', level: 'staff', sizes: [0, 0, 4], reportsTo: 'mkt_demand', tasks: [
            'Launching a paid search test on {count} new keywords',
            'Analyzing trial sign-ups that never invited a second user',
            'Setting up an email nurture for leads that went cold',
            'Testing a shorter demo request form against the current one',
            'Reporting cost per trial by channel for the week'
          ] }
        ],
        workflows: [
          {
            id: 'content_production',
            name: 'Content production',
            trigger: 'The content calendar calls for a new article, landing page or campaign asset.',
            manual: {
              steps: [
                'Research the topic, the search terms and what competitors already published',
                'Interview a product or customer expert and write the brief',
                'Write the draft, then edit it for accuracy, voice and search',
                'Brief the designer and wait for images and layout',
                'Cut the piece into email, social and sales versions',
                'Publish in the CMS and report on performance a month later'
              ],
              time: { value: 9, unit: 'h', per: 'article' },
              pain: 'Each piece takes more than a day of work, so the calendar slips and old pages go stale.'
            },
            ai: {
              summary: 'AI does the research, first draft, visuals and channel versions inside brand rules. A marketer supplies the point of view and edits.',
              tools: ['AirOps', 'Jasper', 'Canva', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Topic research, search data and competitor pages are summarized into a brief' },
                { by: 'ai', text: 'First draft is written in the brand voice from the brief and the expert notes' },
                { by: 'ai', text: 'Images, charts and email, social and sales versions are generated' },
                { by: 'human', text: 'Marketer adds the argument, examples and customer proof, and checks the facts' },
                { by: 'human', text: 'Product marketing approves every claim about the product before publishing' }
              ],
              time: { value: 3.5, unit: 'h', per: 'article' }
            },
            saving: { pct: 61, perWeek: 'about 10 hours per content marketer' },
            basis: 'Estimate. Based on the research, first-draft, design and repurposing steps automated, about 60% of a 9-hour piece. No independent study was found; expert interviews, the argument, editing and fact-checking stay with the marketer.',
            flows: [
              { doc: 'Content brief', from: 'mkt_pmm', to: 'mkt_content', what: 'Audience, key message, search terms and the product claims that are allowed.' },
              { doc: 'Landing page test brief', from: 'mkt_growth', to: 'mkt_content', what: 'Two versions of the demo request page to write, what differs between them and how long the test will run.' },
              { doc: 'Product accuracy review', from: 'mkt_content', to: 'prod_pm', what: 'A draft that describes a feature, sent to check that every claim is true.' },
              { doc: 'Design request', from: 'mkt_content', to: 'mkt_designer', what: 'Asks for a cover image, charts and a layout for a finished draft.' },
              { doc: 'Customer quote approval', from: 'sh_customer', to: 'mkt_pmm', what: 'The customer signs off the quote and the numbers used in a case study.' },
              { doc: 'Sales one-pager', from: 'mkt_pmm', to: 'sales_ae', what: 'A short version of the piece that account executives can send to prospects.' }
            ]
          },
          {
            id: 'lead_routing',
            name: 'Inbound lead qualification and routing',
            trigger: 'A visitor fills in the demo request form, starts a trial or downloads a report.',
            manual: {
              steps: [
                'Export new form fills and trial sign-ups from the marketing tool',
                'Look up each company: size, industry, tools and existing account owner',
                'Score the lead against the ideal customer profile and remove junk',
                'Assign it to a representative by territory and notify them',
                'Send the first reply and try to book a meeting'
              ],
              time: { value: 12, unit: 'min', per: 'lead' },
              pain: 'Leads wait hours or days for a first reply, and the best ones sit in the same list as students and spam.'
            },
            ai: {
              summary: 'An agent enriches and scores every lead in seconds, replies at once and books qualified buyers into a representative calendar.',
              tools: ['Salesforce Agentforce SDR agent', 'HubSpot Breeze agents', 'Clay'],
              steps: [
                { by: 'ai', text: 'Lead is enriched with company size, industry, tools and open opportunities' },
                { by: 'ai', text: 'Fit and intent are scored, and spam, students and competitors are filtered out' },
                { by: 'ai', text: 'Agent replies within a minute, answers basic questions and offers meeting times' },
                { by: 'human', text: 'Representative takes over when the buyer asks about price, scope or security' },
                { by: 'human', text: 'Marketing operations checks the scoring against closed deals every month' }
              ],
              time: { value: 3, unit: 'min', per: 'lead' }
            },
            saving: { pct: 75, perWeek: 'about 6 hours per sales development representative on inbound' },
            basis: 'Estimate. Based on enrichment, scoring, routing and first reply being automated for most leads, with a person stepping in for about one lead in four. No vendor figure is used; the main gain is a reply in minutes instead of hours.',
            flows: [
              { doc: 'Demo request form', from: 'sh_prospect', to: 'mkt_ops', what: 'Name, company, team size and the problem the visitor wants to solve.' },
              { doc: 'Partner referral', from: 'sh_partner', to: 'sales_sdr', what: 'A consulting firm registers a client that needs approval workflows.' },
              { doc: 'Marketing qualified lead', from: 'mkt_ops', to: 'sales_sdr', what: 'A scored lead with company data, the page it came from and what was asked for.' },
              { doc: 'Lead rejection reason', from: 'sales_sdr', to: 'mkt_ops', what: 'Why a lead was not worth a call, so the scoring rules can be corrected.' },
              { doc: 'Lead quality report', from: 'mkt_ops', to: 'mkt_demand', what: 'Leads, acceptance rate and pipeline by campaign for the month.' },
              { doc: 'Cost per trial report', from: 'mkt_growth', to: 'mkt_demand', what: 'Spend, trials and cost per trial by channel for the week, with the tests to stop and the ones to extend.' },
              { doc: 'Pipeline contribution report', from: 'mkt_demand', to: 'mkt_head', what: 'Pipeline sourced by Marketing and the cost per opportunity for the month.' }
            ]
          }
        ]
      },

      {
        id: 'success',
        name: 'Customer Success',
        purpose: 'Gets new customers live, drives adoption and secures the renewals and expansion that subscription revenue depends on.',
        exec: 'cco',
        kind: 'office',
        meetings: ['Renewal forecast review', 'At-risk account review', 'Onboarding pipeline stand-up', 'Business review rehearsal'],
        roles: [
          { id: 'cs_head', title: 'VP of Customer Success', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing gross retention for the quarter against the 90% target',
            'Calling the sponsor at {co} after a red health score',
            'Presenting the renewal forecast of {bigamt} to the executive team',
            'Deciding which accounts move from a named manager to the pooled model',
            'Going through the {count} largest renewals due next quarter'
          ] },
          { id: 'cs_mgr', title: 'Customer Success Team Manager', level: 'manager', sizes: [0, 0, 3], reportsTo: 'cs_head', tasks: [
            'Reviewing account plans for the {count} accounts with falling usage',
            'Joining a renewal call where the customer asked for {pct}% off',
            'Rebalancing the book of business after a new hire starts',
            'Coaching a success manager on running an executive review',
            'Checking that every renewal within 90 days has a named owner'
          ] },
          { id: 'cs_csm_sr', title: 'Enterprise Customer Success Manager', level: 'senior', sizes: [0, 1, 5], reportsTo: 'cs_mgr', tasks: [
            'Presenting a quarterly business review to the operations team at {co}',
            'Mapping stakeholders after the champion at {co} left the company',
            'Building an expansion case for {count} more seats in the finance team',
            'Measuring adoption of the approvals feature across {count} departments',
            'Escalating a stuck integration to a solutions engineer'
          ] },
          { id: 'cs_csm', title: 'Customer Success Manager', level: 'staff', sizes: [1, 2, 9], reportsTo: 'cs_mgr', tasks: [
            'Checking health scores for the accounts renewing in the next 90 days',
            'Emailing {name} after logins dropped {pct}% in a month',
            'Preparing usage charts for a business review with {co}',
            'Logging a feature request from {co} for the product team',
            'Running a training session for {count} new users',
            'Updating the renewal risk field after a tense support escalation'
          ] },
          { id: 'cs_onboard', title: 'Implementation Specialist', level: 'staff', sizes: [0, 1, 6], reportsTo: 'cs_mgr', tasks: [
            'Running the kickoff call for a new customer with {count} seats',
            'Configuring single sign-on with the IT contact at {co}',
            'Importing {count} approval templates into the new workspace',
            'Building the first three workflows with the customer admin',
            'Tracking the go-live checklist for a customer due live on Friday'
          ] },
          { id: 'cs_renewals', title: 'Renewals Manager', level: 'senior', sizes: [0, 1, 2], reportsTo: 'cs_head', tasks: [
            'Sending the renewal quote to {co} 60 days before the term ends',
            'Negotiating a price increase of {pct}% on a two-year renewal',
            'Checking seat usage against the contract before a renewal call',
            'Updating the renewal forecast for the month',
            'Processing a downgrade and confirming the new invoice amount of {amt}'
          ] }
        ],
        workflows: [
          {
            id: 'renewal_review',
            name: 'Renewal and churn risk review',
            trigger: 'An account reaches 120 days before its subscription end date.',
            manual: {
              steps: [
                'Pull usage, seat counts and login trends from the product analytics tool',
                'Read recent support tickets, call notes and emails for sentiment',
                'Check who the champion and the budget owner are and whether they changed',
                'Score the risk by hand and write the account summary',
                'Agree the save plan or expansion offer and build the renewal quote'
              ],
              time: { value: 2, unit: 'h', per: 'renewal' },
              pain: 'Risk is found late because the signals sit in five tools and the review happens once a quarter.'
            },
            ai: {
              summary: 'AI reads usage, tickets, calls and emails for every account, scores risk continuously and drafts the renewal brief.',
              tools: ['Gainsight Staircase AI', 'Gong', 'Salesforce Agentforce'],
              steps: [
                { by: 'ai', text: 'Usage, tickets, calls and email sentiment are combined into one health score' },
                { by: 'ai', text: 'Champion changes, falling usage and unresolved complaints are flagged early' },
                { by: 'ai', text: 'Renewal brief with risks, expansion signals and a draft quote is prepared' },
                { by: 'human', text: 'Success manager checks the read, talks to the customer and owns the save plan' },
                { by: 'human', text: 'Renewals manager negotiates price and terms; discounts need approval' }
              ],
              time: { value: 0.7, unit: 'h', per: 'renewal' }
            },
            saving: { pct: 65, perWeek: 'about 2 hours per customer success manager' },
            basis: 'Estimate. Based on the data gathering and write-up steps automated, about two thirds of a 2-hour review. Gainsight shipped risk and expansion analyst agents in May 2026 but publishes no measured retention or time results.',
            flows: [
              { doc: 'Renewal risk brief', from: 'cs_csm', to: 'cs_renewals', what: 'Health score, usage trend, open complaints and the people involved in an upcoming renewal.' },
              { doc: 'Save plan', from: 'cs_csm', to: 'cs_head', what: 'Actions, owners and dates to rescue an account flagged red before its renewal.' },
              { doc: 'Expansion lead', from: 'cs_csm', to: 'sales_ae', what: 'A customer team that wants more seats or a higher plan, with the usage evidence.' },
              { doc: 'Renewal quote', from: 'cs_renewals', to: 'sh_customer', what: 'Price, seats and term for the next year, sent 60 days before the contract ends.' },
              { doc: 'Renewal order form', from: 'sh_customer', to: 'cs_renewals', what: 'The customer signs for another term, sometimes with more or fewer seats.' },
              { doc: 'Renewal booking', from: 'cs_renewals', to: 'fin_acct', what: 'The signed renewal with new seats, price and term, passed to Finance for invoicing.' },
              { doc: 'Churn reason report', from: 'cs_head', to: 'prod_head', what: 'Why lost customers left, grouped by missing feature, price and poor adoption.' }
            ]
          },
          {
            id: 'qbr_prep',
            name: 'Business review preparation',
            trigger: 'A quarterly business review with a customer is two weeks away.',
            manual: {
              steps: [
                'Export usage by team and workflow and build the charts',
                'Collect support history, open issues and feature requests',
                'Compare results with the goals set at kickoff and estimate the value delivered',
                'Build the slide deck and write the recommendations',
                'Review the deck with the account team and rehearse'
              ],
              time: { value: 4, unit: 'h', per: 'business review' },
              pain: 'Building decks crowds out customer conversations, so smaller accounts never get a review.'
            },
            ai: {
              summary: 'AI assembles the usage story, value estimate and draft deck from account data. The success manager shapes the recommendations.',
              tools: ['Gainsight', 'Gong', 'Gemini in Workspace', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Usage, adoption and support data are pulled and charted for the account' },
                { by: 'ai', text: 'Value delivered is estimated against the goals recorded at kickoff' },
                { by: 'ai', text: 'Draft deck with findings, open issues and suggested next steps is produced' },
                { by: 'human', text: 'Success manager corrects the story and chooses what to recommend' },
                { by: 'human', text: 'Success manager presents and agrees the plan with the customer' }
              ],
              time: { value: 1.5, unit: 'h', per: 'business review' }
            },
            saving: { pct: 63, perWeek: 'about 4 hours per enterprise customer success manager' },
            basis: 'Estimate. Based on the data pulling, charting and first-draft steps automated, about 2.5 of 4 hours. No vendor figure is used; the recommendations and the meeting itself stay with the success manager.',
            flows: [
              { doc: 'Account usage export', from: 'exec_data', to: 'cs_csm_sr', what: 'Seats, active users and workflow runs by team for one customer.' },
              { doc: 'Open issues summary', from: 'sup_tse', to: 'cs_csm_sr', what: 'Unresolved tickets and bugs for the account, with expected fix dates.' },
              { doc: 'Draft business review deck', from: 'cs_csm_sr', to: 'cs_head', what: 'Draft slides for a strategic account, checked before the customer sees them.' },
              { doc: 'Executive sponsor request', from: 'cs_csm_sr', to: 'cco', what: 'Asks the Chief Customer Officer to join the review of a strategic account.' },
              { doc: 'Business review deck', from: 'cs_csm_sr', to: 'sh_customer', what: 'Usage, value delivered, open issues and recommended next steps for the quarter.' },
              { doc: 'Feature request', from: 'sh_customer', to: 'cs_csm_sr', what: 'The customer asks for conditional approval steps and explains why they are needed.' },
              { doc: 'Customer feedback note', from: 'cs_csm_sr', to: 'prod_pm', what: 'What the customer asked for in the review, with the revenue at stake.' }
            ]
          },
          {
            id: 'customer_onboarding',
            name: 'Customer onboarding and go-live',
            trigger: 'A new customer has signed and Sales hands the account over for the rollout.',
            manual: {
              steps: [
                'Read the handoff from Sales and run the kickoff call with goals, owners and dates',
                'Ask the customer for users, approval rules and a contact for single sign-on',
                'Rebuild the approval rules from spreadsheets and PDFs in the workflow builder',
                'Train the administrators and go through the go-live checklist with them',
                'Chase late answers by email and update the tracking sheet',
                'Write the handoff note and assign a success manager'
              ],
              time: { value: 22, unit: 'h', per: 'new customer' },
              pain: 'Customers send their rules as spreadsheets and PDFs, each one is rebuilt by hand and go-live dates slip.'
            },
            ai: {
              summary: 'AI turns the customer documents into draft workflows and flags rollouts that run late. Specialists correct, configure and train.',
              tools: ['Rocketlane', 'Gainsight', 'Claude Opus 5.6 for reading the approval rules'],
              steps: [
                { by: 'ai', text: 'Approval rules are read from the customer files and turned into draft workflows' },
                { by: 'ai', text: 'Checklist is kept current from the workspace, and missing items are requested' },
                { by: 'ai', text: 'Rollouts likely to miss their go-live date are flagged with the reason' },
                { by: 'human', text: 'Implementation specialist corrects the drafts, sets up sign-on and runs the training' },
                { by: 'human', text: 'Team manager assigns the success manager and steps in when a rollout stalls' }
              ],
              time: { value: 12, unit: 'h', per: 'new customer' }
            },
            saving: { pct: 45, perWeek: 'about 7 hours per implementation specialist, at three new customers a month' },
            basis: 'Estimate. No vendor figure was used. Based on the steps automated: rebuilding approval rules, chasing answers and keeping the checklist current are a little under half of the hours. The kickoff, the sign-on setup and the training stay with people.',
            flows: [
              { doc: 'Kickoff plan', from: 'cs_onboard', to: 'sh_customer', what: 'Goals, owners and dates for the first 60 days, as agreed on the kickoff call.' },
              { doc: 'Approval rules file', from: 'sh_customer', to: 'cs_onboard', what: 'The approval rules the company uses today, in spreadsheets and PDFs, to rebuild as workflows.' },
              { doc: 'Setup study findings', from: 'prod_researcher', to: 'cs_onboard', what: 'Why administrators give up during setup and the screens where they get stuck, from the latest interviews.' },
              { doc: 'Go-live risk list', from: 'cs_onboard', to: 'cs_mgr', what: 'Rollouts that will miss their date, with what is missing and who has to deliver it.' },
              { doc: 'Account assignment', from: 'cs_mgr', to: 'cs_csm', what: 'Which success manager takes over the new customer, balanced against the accounts each one already has.' },
              { doc: 'Adoption handoff note', from: 'cs_onboard', to: 'cs_csm', what: 'What was set up, who uses it, who decides and what is still open after go-live.' },
              { doc: 'Account plan', from: 'cs_csm', to: 'cs_mgr', what: 'Goals, usage, risks and next steps for an account whose usage is falling, for the weekly review.' }
            ]
          }
        ]
      },

      {
        id: 'product',
        name: 'Product and Design',
        purpose: 'Decides what to build and why, designs how it works and explains every release to customers.',
        exec: 'cpo',
        kind: 'studio',
        meetings: ['Roadmap review', 'Design critique', 'Sprint planning with Engineering', 'Customer feedback review'],
        roles: [
          { id: 'prod_head', title: 'Director of Product', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Ranking the roadmap for next quarter against revenue at risk',
            'Walking through the spec for conditional approvals with the engineering leads',
            'Presenting the roadmap to the customer advisory board',
            'Deciding whether the audit log ships in this release or the next',
            'Checking activation and retention for the features shipped last quarter'
          ] },
          { id: 'prod_design_mgr', title: 'Design Manager', level: 'manager', sizes: [0, 0, 1], reportsTo: 'prod_head', tasks: [
            'Running the weekly design critique on the new workflow builder',
            'Reviewing a prototype for consistency with the design system',
            'Planning usability tests for the mobile approval screen',
            'Balancing design requests across the product squads',
            'Assessing the portfolio of a product design candidate'
          ] },
          { id: 'prod_pm_sr', title: 'Senior Product Manager', level: 'senior', sizes: [0, 1, 3], reportsTo: 'prod_head', tasks: [
            'Writing the product spec for conditional approval steps',
            'Interviewing an operations manager at {co} about audit needs',
            'Sizing a feature request that {count} customers asked for',
            'Agreeing scope cuts with the engineering manager before the sprint',
            'Studying adoption of the workflow templates shipped last month'
          ] },
          { id: 'prod_pm', title: 'Product Manager', level: 'staff', sizes: [0, 1, 5], reportsTo: 'prod_head', tasks: [
            'Reading {count} new feature requests from Support and Customer Success',
            'Writing acceptance criteria for the bulk export story',
            'Checking the funnel for the new onboarding checklist',
            'Answering an engineer about an edge case in the permissions spec',
            'Preparing the demo for the Friday release review',
            'Updating the public roadmap after the planning meeting'
          ] },
          { id: 'prod_designer', title: 'Product Designer', level: 'staff', sizes: [1, 2, 7], reportsTo: 'prod_design_mgr', tasks: [
            'Designing the empty state for the workflow builder',
            'Building a clickable prototype of the approval inbox',
            'Testing two navigation layouts with {count} customers',
            'Comparing a built screen with the design file alongside an engineer',
            'Adding a new table component to the design system'
          ] },
          { id: 'prod_researcher', title: 'UX Researcher', level: 'senior', sizes: [0, 0, 2], reportsTo: 'prod_design_mgr', tasks: [
            'Running a usability session with {name} on the new report builder',
            'Tagging themes across {count} interview transcripts',
            'Writing the findings report on why admins abandon setup',
            'Recruiting finance managers for interviews next week',
            'Presenting the top usability problems to the product squad'
          ] },
          { id: 'prod_writer', title: 'Technical Writer', level: 'staff', sizes: [0, 1, 2], reportsTo: 'prod_head', tasks: [
            'Writing release notes for the version going out on Thursday',
            'Updating the API reference after a new endpoint was merged',
            'Capturing screenshots for the help article on approval chains',
            'Editing the in-app text for the new permissions screen',
            'Checking the changelog draft with the product manager'
          ] }
        ],
        workflows: [
          {
            id: 'feature_spec',
            name: 'Feature request synthesis and product spec',
            trigger: 'Feature requests pile up from Support, Sales and Customer Success before roadmap planning.',
            manual: {
              steps: [
                'Collect requests from tickets, call notes, CRM fields and chat channels',
                'Group duplicates by hand and count the customers and revenue behind each theme',
                'Interview a few customers to understand the underlying problem',
                'Write the product spec with scope, user stories and acceptance criteria',
                'Review the spec with design and engineering and revise it'
              ],
              time: { value: 16, unit: 'h', per: 'feature spec' },
              pain: 'Feedback sits in six tools, so the loudest requests win and every spec starts from a blank page.'
            },
            ai: {
              summary: 'AI clusters feedback from every channel with the revenue behind it and drafts the spec. The product manager decides what to build.',
              tools: ['Productboard Spark', 'Dovetail', 'Linear Agent', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Requests from tickets, calls and CRM notes are captured and grouped by theme' },
                { by: 'ai', text: 'Each theme is sized by customers, revenue and segment, with quotes attached' },
                { by: 'ai', text: 'First spec with user stories, edge cases and acceptance criteria is drafted' },
                { by: 'human', text: 'Product manager talks to customers, picks the problem and cuts the scope' },
                { by: 'human', text: 'Design and engineering leads challenge the spec before it is approved' }
              ],
              time: { value: 7, unit: 'h', per: 'feature spec' }
            },
            saving: { pct: 56, perWeek: 'about 4 hours per product manager' },
            basis: 'Estimate. Based on the collection, grouping and first-draft steps automated, a little over half of a 16-hour spec. Productboard and Linear describe these agents but publish no time study; interviews and decisions stay human.',
            flows: [
              { doc: 'Feature request digest', from: 'sup_ops', to: 'prod_pm', what: 'The top product gaps seen in tickets this month, with counts and examples.' },
              { doc: 'Lost deal feedback', from: 'sales_ae', to: 'prod_pm_sr', what: 'A deal lost over a missing feature, with what the buyer said and the amount.' },
              { doc: 'Discovery interview notes', from: 'sh_customer', to: 'prod_pm_sr', what: 'What the customer does today, where it breaks and what a fix would be worth.' },
              { doc: 'Roadmap proposal', from: 'prod_pm_sr', to: 'prod_head', what: 'Ranked themes with customer evidence and effort, for the quarterly plan.' },
              { doc: 'Roadmap for approval', from: 'prod_head', to: 'cpo', what: 'The quarterly roadmap with its trade-offs, sent for the final decision.' },
              { doc: 'Design brief', from: 'prod_pm_sr', to: 'prod_designer', what: 'The user problem and the constraints the designs must respect.' },
              { doc: 'Product spec', from: 'prod_pm_sr', to: 'eng_mgr', what: 'Problem, scope, user stories and acceptance criteria for one feature.' }
            ]
          },
          {
            id: 'design_prototype',
            name: 'Prototype and usability test',
            trigger: 'A spec is approved and the team wants to see and test the design before building it.',
            manual: {
              steps: [
                'Sketch the flow and build high-fidelity screens in the design tool',
                'Wire the screens into a clickable prototype with realistic data',
                'Check every screen against the design system in the weekly critique',
                'Recruit five to eight customers and schedule the sessions',
                'Run the sessions and take notes on each task',
                'Group the findings, revise the design and write the handoff notes'
              ],
              time: { value: 20, unit: 'h', per: 'tested prototype' },
              pain: 'Wiring prototypes and writing up sessions takes longer than the design thinking itself.'
            },
            ai: {
              summary: 'AI turns frames and a prompt into a working prototype and summarizes the test sessions. Designers decide the flow and run the sessions.',
              tools: ['Figma Make', 'Figma MCP server with Claude Code', 'Dovetail'],
              steps: [
                { by: 'ai', text: 'Interactive prototype is generated from existing frames and a written prompt' },
                { by: 'ai', text: 'Design system components and realistic sample data are applied automatically' },
                { by: 'ai', text: 'Session recordings are transcribed and findings grouped by task and severity' },
                { by: 'human', text: 'Designer decides the flow, fixes what the tool got wrong and runs the sessions' },
                { by: 'human', text: 'Designer or researcher checks the themes against the recordings before sharing' }
              ],
              time: { value: 11, unit: 'h', per: 'tested prototype' }
            },
            saving: { pct: 45, perWeek: 'about 4 hours per product designer' },
            basis: 'Estimate. Based on prototype wiring and session write-up being mostly automated while design decisions and live sessions are not. Figma reports its largest time savings on prototypes built from scratch (vendor-commissioned study).',
            flows: [
              { doc: 'Usability test plan', from: 'prod_researcher', to: 'prod_design_mgr', what: 'Tasks, questions and the kind of customer to invite, for approval before anyone is contacted.' },
              { doc: 'Research participant request', from: 'prod_designer', to: 'cs_csm', what: 'Asks for customers who use approvals daily and would test a prototype.' },
              { doc: 'Clickable prototype', from: 'prod_designer', to: 'prod_pm_sr', what: 'A working mock of the feature to test with customers before any code is written.' },
              { doc: 'Design critique notes', from: 'prod_design_mgr', to: 'prod_designer', what: 'Where the prototype departs from the design system and what to change before customers see it.' },
              { doc: 'Usability session feedback', from: 'sh_customer', to: 'prod_designer', what: 'Where a customer admin got stuck while trying the prototype, in their own words.' },
              { doc: 'Usability findings', from: 'prod_designer', to: 'prod_pm_sr', what: 'The problems seen in testing, ranked by how many people hit them.' },
              { doc: 'Design handoff', from: 'prod_designer', to: 'eng_swe', what: 'Final screens, states and notes on behavior for the engineer who builds it.' }
            ]
          },
          {
            id: 'release_notes',
            name: 'Release notes and changelog',
            trigger: 'A release is scheduled and the merged changes need to be explained to customers.',
            manual: {
              steps: [
                'List the merged pull requests and closed issues since the last release',
                'Ask engineers what each change does and whether customers will notice',
                'Write customer-facing notes and take screenshots',
                'Update help articles and the API reference for changed behavior',
                'Get product and marketing approval and publish to the changelog',
                'Brief Support and Customer Success on what changed'
              ],
              time: { value: 5, unit: 'h', per: 'release' },
              pain: 'Notes are written from pull request titles at the last minute, and help articles lag behind the product.'
            },
            ai: {
              summary: 'A coding agent reads the merged changes and linked issues, drafts notes for each audience and proposes the documentation updates.',
              tools: ['Claude Code', 'GitHub Copilot', 'Linear', 'LaunchNotes'],
              steps: [
                { by: 'ai', text: 'Merged pull requests and linked issues since the last release are read and grouped' },
                { by: 'ai', text: 'Customer-facing notes are drafted, with internal-only changes filtered out' },
                { by: 'ai', text: 'Help articles and API reference pages touched by the change are flagged and redrafted' },
                { by: 'human', text: 'Technical writer edits for clarity and checks each claim against the product' },
                { by: 'human', text: 'Product manager decides what to highlight and approves publication' }
              ],
              time: { value: 1.5, unit: 'h', per: 'release' }
            },
            saving: { pct: 70, perWeek: 'about 3 hours per technical writer' },
            basis: 'Estimate. Based on the listing, drafting and doc-flagging steps automated, about 70% of a 5-hour weekly release. Practitioner guides agree that a person still edits the draft and chooses what customers see.',
            flows: [
              { doc: 'Release candidate summary', from: 'eng_mgr', to: 'prod_writer', what: 'The merged changes going out in this release, with their owners.' },
              { doc: 'Release notes', from: 'prod_writer', to: 'prod_pm', what: 'Draft customer-facing notes, sent for approval before publishing.' },
              { doc: 'Release briefing', from: 'prod_writer', to: 'sup_ops', what: 'What changed, who is affected and which help articles were updated.' },
              { doc: 'Release weekend cover plan', from: 'sup_mgr', to: 'sup_specialist', what: 'Who answers chat and email while the release goes out, and whom to call when something breaks.' },
              { doc: 'Launch announcement brief', from: 'prod_pm', to: 'mkt_pmm', what: 'The headline feature of the release and the customers who asked for it.' },
              { doc: 'Changelog announcement', from: 'prod_writer', to: 'sh_customer', what: 'The published notes: what is new, what changed and what admins need to do.' }
            ]
          }
        ]
      },

      {
        id: 'engineering',
        name: 'Engineering',
        purpose: 'Builds, tests and ships the product: features, fixes and the upgrades that keep the code base healthy.',
        exec: 'cto',
        kind: 'engineering',
        meetings: ['Daily stand-up', 'Sprint planning', 'Architecture review', 'Sprint retrospective'],
        roles: [
          { id: 'eng_head', title: 'VP of Engineering', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing delivery against the quarterly roadmap with the Director of Product',
            'Approving the design document for the new rules engine',
            'Checking cycle time and change failure rate for the last {count} days',
            'Deciding how much of next quarter goes to reliability work',
            'Comparing coding agent spend per merged pull request across teams',
            'Interviewing a candidate for a staff engineer role'
          ] },
          { id: 'eng_mgr', title: 'Engineering Manager', level: 'manager', sizes: [0, 2, 5], reportsTo: 'eng_head', tasks: [
            'Splitting the conditional approvals spec into tickets for the sprint',
            'Assigning bug LOOM-{n} to the engineer who owns the sync service',
            'Holding a one-on-one with {name} about a promotion case',
            'Unblocking a pull request that has waited two days for review',
            'Reporting sprint progress to the product manager: {count} tickets still open',
            'Writing interview feedback for a backend candidate'
          ] },
          { id: 'eng_staff', title: 'Staff Software Engineer', level: 'senior', sizes: [0, 1, 3], reportsTo: 'eng_mgr', tasks: [
            'Writing the design document for moving workflow runs to a queue',
            'Reviewing a pull request that changes the permissions model',
            'Investigating why the nightly sync runs {pct}% slower since Tuesday',
            'Maintaining the instructions file that coding agents follow in the main repository',
            'Advising a team on how to split a risky database migration'
          ] },
          { id: 'eng_sr', title: 'Senior Software Engineer', level: 'senior', sizes: [2, 4, 11], reportsTo: 'eng_mgr', tasks: [
            'Reviewing an agent-written pull request for the export feature',
            'Building the API endpoint for conditional approval steps',
            'Pairing with a junior engineer on a failing integration test',
            'Fixing a race condition in the webhook retry logic',
            'Estimating the work to support a new identity provider',
            'Checking a database migration against a copy of production data'
          ] },
          { id: 'eng_swe', title: 'Software Engineer', level: 'staff', sizes: [4, 5, 14], reportsTo: 'eng_mgr', tasks: [
            'Writing a failing test that reproduces bug LOOM-{n}',
            'Prompting a coding agent to add pagination to the audit log endpoint',
            'Addressing {count} review comments on an open pull request',
            'Building the settings screen from the design handoff',
            'Reading the spec for bulk export before sprint planning',
            'Debugging a failed build on the main branch'
          ] },
          { id: 'eng_qa', title: 'Quality Assurance Engineer', level: 'staff', sizes: [0, 1, 3], reportsTo: 'eng_mgr', tasks: [
            'Running the regression suite against the release candidate',
            'Writing an end-to-end test for the approval chain',
            'Investigating a test that fails one run in ten',
            'Verifying the fix for bug LOOM-{n} in staging',
            'Testing the mobile approval screen on {count} device sizes'
          ] },
          { id: 'eng_intern', title: 'Software Engineering Intern', level: 'intern', sizes: [0, 0, 3], reportsTo: 'eng_sr', tasks: [
            'Fixing a small layout bug in the notification settings',
            'Adding unit tests to the date formatting helpers',
            'Reading the onboarding guide for the workflow engine',
            'Presenting a first merged pull request at the Friday demo',
            'Shadowing a senior engineer during a code review'
          ] }
        ],
        workflows: [
          {
            id: 'feature_dev',
            name: 'Feature development from spec to merge',
            trigger: 'A product spec is approved and its tickets are planned into a sprint.',
            manual: {
              steps: [
                'Read the spec and the existing code and write a short technical design',
                'Write the code for the backend, the frontend and the database migration',
                'Write unit and integration tests and fix what breaks',
                'Open the pull request with a description and wait for review',
                'Address the review comments and get the build green',
                'Merge, verify in staging and release behind a feature flag'
              ],
              time: { value: 14, unit: 'h', per: 'feature ticket' },
              pain: 'Most of the hours go to typing, boilerplate and waiting for builds, not to deciding how it should work.'
            },
            ai: {
              summary: 'A coding agent plans, writes and tests the change on a branch. The engineer directs it, reviews every diff and owns the merge.',
              tools: ['Claude Code', 'Cursor', 'OpenAI Codex', 'GitHub Copilot coding agent'],
              steps: [
                { by: 'ai', text: 'Agent reads the spec and the code base and proposes an implementation plan' },
                { by: 'ai', text: 'Code, migration and tests are written on a branch and run until they pass' },
                { by: 'ai', text: 'Pull request is opened with a description, screenshots and test evidence' },
                { by: 'human', text: 'Engineer sets the approach, corrects the agent and reads every changed line' },
                { by: 'human', text: 'Engineer verifies the feature in staging and owns the merge and the rollout' }
              ],
              time: { value: 7, unit: 'h', per: 'feature ticket' }
            },
            saving: { pct: 50, perWeek: 'about 10 hours per software engineer' },
            basis: 'Estimate. Based on Jellyfish research from March 2026 (the heaviest AI adopters merge about twice the pull requests of low adopters; vendor research), discounted because design, review and verification time does not shrink.',
            flows: [
              { doc: 'Sprint ticket', from: 'eng_mgr', to: 'eng_swe', what: 'One slice of the spec with acceptance criteria and an estimate.' },
              { doc: 'Starter ticket', from: 'eng_sr', to: 'eng_intern', what: 'A small, safe bug with a pointer to the right file, so the intern learns how a change gets shipped.' },
              { doc: 'Spec clarification question', from: 'eng_swe', to: 'prod_pm', what: 'An edge case the spec does not cover and that blocks the implementation.' },
              { doc: 'Technical design document', from: 'eng_sr', to: 'eng_staff', what: 'The proposed data model and API changes, sent for an architecture check.' },
              { doc: 'Pull request', from: 'eng_swe', to: 'eng_sr', what: 'The code change with tests and a description, waiting for review.' },
              { doc: 'Test plan', from: 'eng_swe', to: 'eng_qa', what: 'What changed and which scenarios need a regression check before release.' },
              { doc: 'Delivery report', from: 'eng_mgr', to: 'eng_head', what: 'What shipped in the sprint, what slipped and why.' }
            ]
          },
          {
            id: 'code_review',
            name: 'Code review',
            trigger: 'An engineer or a coding agent opens a pull request against the main branch.',
            manual: {
              steps: [
                'Read the description and the linked ticket to understand the intent',
                'Read every changed file and trace the effect on callers and data',
                'Check out the branch and run it when the change is risky',
                'Write comments on bugs, missing tests, naming and style',
                'Read the next revision and approve or request changes again'
              ],
              time: { value: 45, unit: 'min', per: 'pull request' },
              pain: 'Reviews queue for a day or more, and agent-written code has multiplied the pull requests waiting.'
            },
            ai: {
              summary: 'AI reviewers check every pull request within minutes for bugs, security and standards. A person reviews design, intent and risk.',
              tools: ['Claude Code Review', 'CodeRabbit', 'Greptile', 'GitHub Copilot code review'],
              steps: [
                { by: 'ai', text: 'Review agents read the diff with the whole code base as context, within minutes' },
                { by: 'ai', text: 'Likely bugs, security issues and missing tests are posted as ranked comments' },
                { by: 'ai', text: 'The author or the coding agent fixes clear findings before a person looks' },
                { by: 'human', text: 'Reviewer judges design, intent and risk on a cleaner pull request' },
                { by: 'human', text: 'A person approves the merge; AI review informs the sign-off but does not replace it' }
              ],
              time: { value: 25, unit: 'min', per: 'pull request' }
            },
            saving: { pct: 44, perWeek: 'about 3 hours per engineer who reviews code' },
            basis: 'Estimate. Based on Anthropic figures for Claude Code Review (most reviews finish in 6 to 10 minutes; under 1% of findings were marked wrong in its preview; vendor-reported). A person still reviews every pull request, so under half is saved.',
            flows: [
              { doc: 'Starter pull request', from: 'eng_intern', to: 'eng_sr', what: 'A layout fix or a set of unit tests from the intern, for a senior engineer to read line by line.' },
              { doc: 'Review comments', from: 'eng_sr', to: 'eng_swe', what: 'Requested changes on a pull request: a bug, a missing test and a naming issue.' },
              { doc: 'Revised pull request', from: 'eng_swe', to: 'eng_sr', what: 'The updated change with each comment answered, ready for a second look.' },
              { doc: 'Security review request', from: 'eng_sr', to: 'plat_sec', what: 'A change that touches authentication or customer data and needs a security check.' },
              { doc: 'Architecture concern', from: 'eng_sr', to: 'eng_staff', what: 'A pull request that changes a shared interface, raised for a design decision.' },
              { doc: 'Merge approval', from: 'eng_sr', to: 'eng_swe', what: 'Sign-off that the change is correct and safe to merge.' }
            ]
          },
          {
            id: 'dependency_upgrades',
            name: 'Dependency and framework upgrades',
            trigger: 'A framework reaches end of support or a dependency scan flags outdated packages.',
            manual: {
              steps: [
                'Read the changelog and the migration guide for each breaking change',
                'Find every affected file and call site in the code base',
                'Rewrite the code to the new API, package by package',
                'Run the tests, fix failures and chase subtle behavior changes',
                'Test the failover and check that the error budget leaves room for a rollout',
                'Split the work into reviewable pull requests and roll out in stages'
              ],
              time: { value: 60, unit: 'h', per: 'major upgrade' },
              pain: 'Upgrades are tedious and risky, so they are postponed until a security deadline forces them.'
            },
            ai: {
              summary: 'Coding agents apply the mechanical changes across the code base in parallel. Engineers fix the behavior that the tests expose.',
              tools: ['Devin', 'Claude Code', 'GitHub Copilot coding agent', 'Dependabot'],
              steps: [
                { by: 'ai', text: 'Agent reads the migration guide and maps every affected call site' },
                { by: 'ai', text: 'Mechanical rewrites are applied in parallel as small pull requests' },
                { by: 'ai', text: 'Tests are run and the simple failures are fixed automatically' },
                { by: 'human', text: 'Engineer investigates failing tests and behavior changes the agent missed' },
                { by: 'human', text: 'Staff engineer approves the rollout order and watches production after each stage' }
              ],
              time: { value: 30, unit: 'h', per: 'major upgrade' }
            },
            saving: { pct: 50, perWeek: 'about 2 hours per engineering team, averaged over the year' },
            basis: 'Estimate. Based on a 2025 academic study of agent-led library migration (API usages fully migrated at the median, but only about 40% of tests passing afterwards). The mechanical half is counted as saved; the debugging half is not.',
            flows: [
              { doc: 'End-of-support notice', from: 'sh_cloud', to: 'plat_sre_sr', what: 'The cloud provider will stop supporting a database version on a fixed date.' },
              { doc: 'Dependency alert', from: 'plat_sec', to: 'eng_staff', what: 'A library version that reached end of support or has a known vulnerability.' },
              { doc: 'Upgrade plan', from: 'eng_staff', to: 'eng_mgr', what: 'Which packages move, in what order, with the risks and the rollback steps.' },
              { doc: 'Failover test plan', from: 'plat_sre_mgr', to: 'plat_sre_sr', what: 'Steps, timing and the way back for the database failover test on Saturday, before the new version goes live.' },
              { doc: 'Migration pull request', from: 'eng_swe', to: 'eng_sr', what: 'One package or module moved to the new version, with test results.' },
              { doc: 'Staged rollout request', from: 'eng_staff', to: 'plat_sre', what: 'Asks to release the upgraded service to a small share of traffic first.' },
              { doc: 'Rollout go-ahead', from: 'plat_sre_mgr', to: 'eng_staff', what: 'Confirms that the error budget leaves room for the rollout this week and names the engineer on call.' }
            ]
          }
        ]
      },

      {
        id: 'platform',
        name: 'Platform and Security',
        purpose: 'Keeps the service running, secure and compliant: infrastructure, on-call, security reviews and customer audits.',
        exec: 'cto',
        kind: 'control',
        meetings: ['On-call handoff', 'Postmortem review', 'Security risk review', 'Capacity and cost review'],
        roles: [
          { id: 'plat_head', title: 'Director of Platform and Security', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Reviewing uptime for the quarter against the 99.9% commitment',
            'Approving the postmortem for the outage on Tuesday',
            'Explaining a cloud bill that came in {pct}% above plan',
            'Assigning evidence owners for the annual SOC 2 audit',
            'Deciding whether to hold a release during the change freeze'
          ] },
          { id: 'plat_sre_mgr', title: 'Site Reliability Engineering Manager', level: 'manager', sizes: [0, 0, 1], reportsTo: 'plat_head', tasks: [
            'Building the on-call schedule for the holiday period',
            'Chasing action items still open from the last {count} postmortems',
            'Checking error budgets for the workflow engine and the API',
            'Planning the database failover test for Saturday',
            'Coaching an engineer after a first shift as incident lead'
          ] },
          { id: 'plat_sre_sr', title: 'Senior Site Reliability Engineer', level: 'senior', sizes: [1, 1, 3], reportsTo: 'plat_sre_mgr', tasks: [
            'Leading the response to a spike in failed workflow runs',
            'Writing the postmortem timeline for incident INC-{n}',
            'Tuning an alert that paged {count} times last week without cause',
            'Reviewing the rollout plan for the queue migration',
            'Tracing slow API responses to a missing database index'
          ] },
          { id: 'plat_sre', title: 'Site Reliability Engineer', level: 'staff', sizes: [0, 1, 4], reportsTo: 'plat_sre_mgr', tasks: [
            'Answering a page at {time} for high latency on the API',
            'Rolling back the release that raised error rates by {pct}%',
            'Adding a dashboard for queue depth on the workflow engine',
            'Rotating database credentials before they expire',
            'Updating the runbook for a full disk on the search cluster',
            'Resizing a cluster after the monthly cost review'
          ] },
          { id: 'plat_sec', title: 'Security Engineer', level: 'senior', sizes: [0, 1, 3], reportsTo: 'plat_head', tasks: [
            'Triaging {count} new findings from the dependency scanner',
            'Reviewing a pull request that changes session handling',
            'Investigating an admin login from an unusual country',
            'Scoping the annual penetration test with {co}',
            'Patching a critical vulnerability in the image processing library'
          ] },
          { id: 'plat_grc', title: 'Security Compliance Analyst', level: 'staff', sizes: [0, 1, 2], reportsTo: 'plat_head', tasks: [
            'Answering a 280-question security questionnaire from {co}',
            'Collecting access review evidence for the SOC 2 auditor',
            'Updating the trust center with the latest penetration test summary',
            'Checking a new vendor against the data processing requirements',
            'Chasing {count} employees who have not finished security training'
          ] },
          { id: 'plat_it', title: 'IT Systems Administrator', level: 'staff', sizes: [0, 1, 2], station: 'counter', reportsTo: 'plat_head', tasks: [
            'Preparing laptops and accounts for {count} new hires starting Monday',
            'Removing access for an employee who left on Friday',
            'Handling a request for admin access to the billing system',
            'Fixing single sign-on for the expense tool',
            'Renewing software licenses that expire this month'
          ] }
        ],
        workflows: [
          {
            id: 'incident_response',
            name: 'Incident response and postmortem',
            trigger: 'An alert pages the engineer on call, or customers report that the service is failing.',
            manual: {
              steps: [
                'Acknowledge the page, open an incident channel and assign roles',
                'Search dashboards, logs and recent releases for what changed',
                'Test hypotheses one at a time until the cause is found',
                'Roll back or fix, confirm recovery and update the status page',
                'Rebuild the timeline from chat and write the postmortem',
                'Run the review meeting and file the follow-up actions'
              ],
              time: { value: 9, unit: 'h', per: 'incident' },
              pain: 'The first hour goes to finding what changed, and the postmortem is written from memory days later.'
            },
            ai: {
              summary: 'An AI SRE investigates the alert alongside the responder, proposes the cause and a fix, and drafts the postmortem.',
              tools: ['Datadog Bits AI SRE', 'incident.io AI SRE', 'Resolve AI', 'PagerDuty'],
              steps: [
                { by: 'ai', text: 'Agent starts investigating when the alert fires: metrics, logs, traces and recent releases' },
                { by: 'ai', text: 'Likely root cause and a suggested rollback or fix are posted to the incident channel' },
                { by: 'ai', text: 'Timeline, status page updates and a first postmortem are drafted from the record' },
                { by: 'human', text: 'Incident lead confirms the cause and decides on rollback, fix and customer messaging' },
                { by: 'human', text: 'Team reviews the postmortem and commits to the follow-up actions' }
              ],
              time: { value: 4.5, unit: 'h', per: 'incident' }
            },
            saving: { pct: 50, perWeek: 'about 4 hours across the on-call team at one incident a week' },
            basis: 'Estimate. Based on Datadog saying investigations fall from hours to minutes and incident.io citing up to 90% accuracy in its own case studies (both vendor-reported). No independent accuracy benchmark exists, so half is assumed.',
            flows: [
              { doc: 'Provider status notice', from: 'sh_cloud', to: 'plat_sre', what: 'The cloud provider reports degraded storage in one region.' },
              { doc: 'Incident escalation', from: 'plat_sre', to: 'plat_sre_sr', what: 'The first responder cannot contain the failure and calls in a senior engineer.' },
              { doc: 'Rollback request', from: 'plat_sre_sr', to: 'eng_sr', what: 'Asks the owning team to revert or fix the change that caused the failure.' },
              { doc: 'Status page update', from: 'plat_sre_sr', to: 'sup_specialist', what: 'What is broken, who is affected and when the next update comes, for customer replies.' },
              { doc: 'Postmortem', from: 'plat_sre_sr', to: 'cto', what: 'Timeline, root cause, impact and follow-up actions for a serious incident.' },
              { doc: 'Follow-up action item', from: 'plat_sre_sr', to: 'eng_mgr', what: 'A fix agreed in the review, with an owner and a due date.' },
              { doc: 'Customer incident report', from: 'cs_csm', to: 'sh_customer', what: 'What failed, for how long, what was affected and what will prevent a repeat.' }
            ]
          },
          {
            id: 'security_questionnaire',
            name: 'Security questionnaire response',
            trigger: 'A prospect sends a security questionnaire that must be answered before the deal can close.',
            manual: {
              steps: [
                'Receive the spreadsheet or portal link from the account team',
                'Search past questionnaires and policies for each question',
                'Ask engineers about the questions nobody has answered before',
                'Write or adapt 150 to 300 answers and attach the evidence',
                'Get security sign-off and return it through the buyer portal'
              ],
              time: { value: 8, unit: 'h', per: 'questionnaire' },
              pain: 'Every questionnaire asks the same things in new words, and each one holds up a deal.'
            },
            ai: {
              summary: 'An agent answers from approved policies, audit reports and past answers, citing sources. A compliance analyst reviews and signs off.',
              tools: ['Conveyor', 'Vanta Questionnaire Automation', 'Drata with SafeBase trust center'],
              steps: [
                { by: 'ai', text: 'Questionnaire is read from the spreadsheet, document or buyer portal' },
                { by: 'ai', text: 'Each answer is drafted from policies, audit reports and past answers, with sources cited' },
                { by: 'ai', text: 'Low-confidence and new questions are flagged and routed to the right expert' },
                { by: 'human', text: 'Compliance analyst reviews flagged answers and anything that makes a commitment' },
                { by: 'human', text: 'Security engineer signs off before the response goes to the buyer' }
              ],
              time: { value: 1.5, unit: 'h', per: 'questionnaire' }
            },
            saving: { pct: 81, perWeek: 'about 10 hours per security compliance analyst' },
            basis: 'Estimate. Based on vendor-reported results from Conveyor (over 95% answer accuracy, 85% of answers sent unedited, one customer down from 4 minutes to 22 seconds per question), discounted for review and sign-off of every response.',
            flows: [
              { doc: 'Security questionnaire', from: 'sh_prospect', to: 'sales_se', what: 'The buyer security team sends 150 to 300 questions to answer before signing.' },
              { doc: 'Questionnaire handoff', from: 'sales_se', to: 'plat_grc', what: 'The questionnaire with the deal size, the due date and the buyer industry.' },
              { doc: 'Technical control question', from: 'plat_grc', to: 'plat_sec', what: 'A question on encryption or network controls that needs an engineer to answer.' },
              { doc: 'Data processing addendum request', from: 'plat_grc', to: 'exec_counsel', what: 'The buyer wants changes to data protection terms alongside the questionnaire.' },
              { doc: 'SOC 2 report', from: 'sh_auditor', to: 'plat_grc', what: 'The annual report on security controls that buyers ask for with every questionnaire.' },
              { doc: 'Completed questionnaire', from: 'plat_grc', to: 'sales_se', what: 'Reviewed answers with policies and the audit report attached, ready for the buyer.' },
              { doc: 'Questionnaire response', from: 'sales_se', to: 'sh_prospect', what: 'The signed-off answers returned through the buyer portal under a confidentiality agreement.' }
            ]
          },
          {
            id: 'vuln_remediation',
            name: 'Vulnerability triage and patching',
            trigger: 'A code, dependency or container scan reports new security findings.',
            manual: {
              steps: [
                'Export new findings from the scanners and remove duplicates',
                'Check whether each one is reachable and exploitable in the code',
                'Rate the severity and open tickets for the owning teams',
                'Research and write the fix, or upgrade the affected library',
                'Test, review, release and close the finding with evidence'
              ],
              time: { value: 90, unit: 'min', per: 'finding' },
              pain: 'Scanners produce far more findings than anyone can fix, so real risks hide among false alarms.'
            },
            ai: {
              summary: 'AI filters false positives, explains what is exploitable and opens a tested fix as a pull request for an engineer to review.',
              tools: ['GitHub Copilot Autofix', 'Semgrep Assistant', 'Snyk Agent Fix', 'Claude Code'],
              steps: [
                { by: 'ai', text: 'Findings are deduplicated and likely false positives are filtered out, with reasons' },
                { by: 'ai', text: 'Reachability and severity are assessed against the actual code paths' },
                { by: 'ai', text: 'A fix is generated, the scanner and tests are rerun, and a pull request is opened' },
                { by: 'human', text: 'Engineer reviews and merges the fix; risky upgrades get a manual test' },
                { by: 'human', text: 'Security engineer decides on exceptions and on any risk that is accepted' }
              ],
              time: { value: 30, unit: 'min', per: 'finding' }
            },
            saving: { pct: 67, perWeek: 'about 6 hours per security engineer' },
            basis: 'Estimate. Based on GitHub data from the 2024 Copilot Autofix beta (median 28 minutes to fix an alert against 1.5 hours by hand) and Semgrep citing about 95% agreement between Assistant triage and security reviewers. Both are vendor-reported.',
            flows: [
              { doc: 'Vulnerability ticket', from: 'plat_sec', to: 'eng_mgr', what: 'A confirmed finding with severity, the affected service and the fix deadline.' },
              { doc: 'Security fix pull request', from: 'eng_swe', to: 'plat_sec', what: 'The patch or library upgrade for a finding, sent for security review.' },
              { doc: 'Risk acceptance request', from: 'plat_sec', to: 'cto', what: 'A finding that cannot be fixed by the deadline, with the compensating controls.' },
              { doc: 'Monthly security report', from: 'plat_sec', to: 'plat_head', what: 'Open findings by severity and age, and the ones that missed the policy deadline.' },
              { doc: 'Remediation evidence', from: 'plat_sec', to: 'plat_grc', what: 'Proof that findings were fixed inside the policy deadline, kept for the audit.' },
              { doc: 'Audit evidence sample', from: 'plat_grc', to: 'sh_auditor', what: 'The tickets and fixes the auditor picked to test the vulnerability process.' }
            ]
          }
        ]
      },

      {
        id: 'finance',
        name: 'Finance and People',
        purpose: 'Bills customers, pays suppliers, closes the books, plans the budget and hires and looks after employees.',
        exec: 'cfo',
        kind: 'office',
        meetings: ['Month-end close kickoff', 'Budget versus actuals review', 'Headcount planning', 'Weekly hiring sync'],
        roles: [
          { id: 'fin_head', title: 'VP of Finance and People', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing the monthly flash report: revenue, burn and cash runway',
            'Approving a request for {count} new hires next quarter',
            'Negotiating the renewal of the cloud contract',
            'Preparing the finance section of the board deck',
            'Resetting the salary bands before the annual compensation cycle'
          ] },
          { id: 'fin_controller', title: 'Controller', level: 'manager', sizes: [0, 0, 1], reportsTo: 'fin_head', tasks: [
            'Reviewing balance sheet reconciliations on day three of the close',
            'Approving the deferred revenue roll-forward for the month',
            'Answering the auditor about a contract with a termination clause',
            'Checking the accrual of {amt} for unbilled contractor work',
            'Releasing the supplier payment run for Thursday'
          ] },
          { id: 'fin_rev_acct', title: 'Senior Revenue Accountant', level: 'senior', sizes: [0, 1, 2], reportsTo: 'fin_controller', tasks: [
            'Reading a signed order form from {co} for non-standard terms',
            'Building the revenue schedule for a three-year contract with a price ramp',
            'Reconciling billed amounts with the subscription system for the month',
            'Calculating deferred revenue on an upgrade made mid-term',
            'Documenting the revenue treatment of a paid implementation package'
          ] },
          { id: 'fin_acct', title: 'Staff Accountant', level: 'staff', sizes: [0, 1, 4], reportsTo: 'fin_controller', tasks: [
            'Coding supplier invoice INV-{n} to the right cost center',
            'Matching bank transactions to open customer invoices',
            'Sending a reminder to {co} for {amt} that is 30 days overdue',
            'Preparing the prepaid expenses reconciliation',
            'Issuing the first invoice for a new annual subscription',
            'Chasing a missing receipt for a company card charge'
          ] },
          { id: 'fin_fpa', title: 'Senior FP&A Analyst', level: 'senior', sizes: [0, 1, 2], reportsTo: 'fin_head', tasks: [
            'Updating the annual recurring revenue bridge for the month',
            'Explaining why cloud spend ran {pct}% over budget',
            'Modeling the hiring plan against {bigamt} of remaining cash',
            'Building the budget versus actuals pack for department heads',
            'Forecasting net revenue retention for the next two quarters'
          ] },
          { id: 'fin_people_mgr', title: 'People and Talent Manager', level: 'manager', sizes: [0, 1, 1], reportsTo: 'fin_head', tasks: [
            'Calibrating performance ratings with the engineering managers',
            'Approving an offer above the midpoint of the salary band',
            'Planning onboarding for {count} new hires starting next month',
            'Reporting time to hire by role for the quarter',
            'Answering a relocation question from a new hire'
          ] },
          { id: 'fin_recruiter', title: 'Technical Recruiter', level: 'staff', sizes: [0, 1, 5], reportsTo: 'fin_people_mgr', tasks: [
            'Screening {count} applications for the senior backend role',
            'Messaging {name} about a staff engineer opening',
            'Scheduling a four-interview loop across three time zones',
            'Collecting interview scorecards before the debrief at {time}',
            'Calling a finalist to talk through the offer',
            'Updating the hiring manager on the pipeline for requisition REQ-{n}'
          ] }
        ],
        workflows: [
          {
            id: 'month_end_close',
            name: 'Month-end close and revenue recognition',
            trigger: 'The month ends, and the books must be closed and revenue recognized by business day eight.',
            manual: {
              steps: [
                'Reconcile bank, card, billing and payroll accounts in spreadsheets',
                'Read new and changed contracts and build revenue schedules by hand',
                'Book accruals, prepaid expenses and deferred revenue entries',
                'Investigate differences between billing, the CRM and the ledger',
                'Run the flux analysis and write the variance commentary',
                'Review, sign off and send the flash report to management'
              ],
              time: { value: 110, unit: 'h', per: 'monthly close' },
              pain: 'Skilled accountants spend the first week of every month matching transactions and copying contract terms.'
            },
            ai: {
              summary: 'AI matches transactions, reads contracts into revenue schedules, drafts entries and explains variances. Accountants review the exceptions.',
              tools: ['Rillet', 'Numeric', 'Stripe Billing and Revenue Recognition', 'NetSuite Autonomous Close'],
              steps: [
                { by: 'ai', text: 'Bank, card, billing and payroll transactions are matched and posted continuously' },
                { by: 'ai', text: 'Order forms are read into revenue schedules under ASC 606 and odd terms are flagged' },
                { by: 'ai', text: 'Accruals, deferred revenue entries and first variance commentary are drafted' },
                { by: 'human', text: 'Accountants clear the exceptions and decide the treatment of unusual contracts' },
                { by: 'human', text: 'Controller reviews the judgments, signs off the close and answers to the auditor' }
              ],
              time: { value: 60, unit: 'h', per: 'monthly close' }
            },
            saving: { pct: 45, perWeek: 'about 2 hours per accountant, averaged over the month' },
            basis: 'Estimate. Based on matching, schedule building and first commentary being largely automated, a little under half of the close hours. Rillet, an AI-native ledger, markets a zero-day close (vendor claim); no independent close-time data was found.',
            flows: [
              { doc: 'Bookings report', from: 'sales_revops', to: 'fin_rev_acct', what: 'Closed-won deals for the month with contract terms, to tie out against billing.' },
              { doc: 'Unbilled spend request', from: 'fin_acct', to: 'mkt_demand', what: 'Asks which agency and event costs were incurred this month but not yet invoiced.' },
              { doc: 'Account reconciliations', from: 'fin_acct', to: 'fin_rev_acct', what: 'Bank, receivables and prepaid balances matched to the ledger, with open items listed.' },
              { doc: 'Revenue schedule', from: 'fin_rev_acct', to: 'fin_controller', what: 'How one contract is recognized month by month, with the terms that drive it.' },
              { doc: 'Variance commentary', from: 'fin_fpa', to: 'fin_head', what: 'Why revenue and costs differ from the budget and from last month.' },
              { doc: 'Close sign-off memo', from: 'fin_head', to: 'cfo', what: 'Confirms the books are closed, with the judgments made and the open audit points.' },
              { doc: 'Monthly flash report', from: 'fin_head', to: 'ceo', what: 'Revenue, annual recurring revenue, burn and cash for the closed month.' }
            ]
          },
          {
            id: 'recruiting',
            name: 'Recruiting from requisition to offer',
            trigger: 'A hiring manager gets approval to open a new role.',
            manual: {
              steps: [
                'Write the job description and post it to job boards',
                'Search for candidates and send outreach messages one by one',
                'Read every application and screen the promising ones by phone',
                'Schedule interview loops across calendars and time zones',
                'Chase interviewers for scorecards and run the debrief',
                'Prepare the offer, get approvals and close the candidate'
              ],
              time: { value: 38, unit: 'h', per: 'hire' },
              pain: 'Recruiters spend their weeks on screening, scheduling and chasing rather than on candidates.'
            },
            ai: {
              summary: 'Agents source and screen against the role criteria, schedule interviews and write up notes. People interview and decide.',
              tools: ['Ashby', 'LinkedIn Hiring Assistant', 'Metaview'],
              steps: [
                { by: 'ai', text: 'Job description, outreach messages and a sourced shortlist are drafted' },
                { by: 'ai', text: 'Applications are ranked against the stated criteria, with reasons a recruiter can check' },
                { by: 'ai', text: 'Interviews are scheduled automatically and notes become draft scorecards' },
                { by: 'human', text: 'Recruiter reviews the ranking, speaks to candidates and owns every rejection' },
                { by: 'human', text: 'Hiring manager and interviewers make the decision and the offer' }
              ],
              time: { value: 21, unit: 'h', per: 'hire' }
            },
            saving: { pct: 45, perWeek: 'about 12 hours per recruiter' },
            basis: 'Estimate. Based on vendor-reported results (Workday HiredScore: 57% less screening time; Ashby says 91% of customers use its AI features regularly), applied to sourcing, screening, scheduling and notes only. Interviews are untouched.',
            flows: [
              { doc: 'Headcount approval', from: 'fin_fpa', to: 'fin_people_mgr', what: 'Confirms the role is in the budget and the quarter it can start.' },
              { doc: 'Job requisition', from: 'eng_mgr', to: 'fin_recruiter', what: 'The role, level, salary band and must-have skills for an approved opening.' },
              { doc: 'Candidate shortlist', from: 'fin_recruiter', to: 'eng_mgr', what: 'Screened candidates with notes on fit, salary expectations and availability.' },
              { doc: 'Interview scorecard', from: 'eng_sr', to: 'fin_recruiter', what: 'An interviewer rating with evidence for each skill, written before the debrief.' },
              { doc: 'Offer approval request', from: 'fin_recruiter', to: 'fin_people_mgr', what: 'Proposed salary, equity and start date for the chosen candidate.' },
              { doc: 'New hire setup request', from: 'fin_people_mgr', to: 'plat_it', what: 'Start date, role, laptop and system access needed once an offer is accepted.' }
            ]
          },
          {
            id: 'vendor_invoices',
            name: 'Vendor invoice processing',
            trigger: 'A supplier invoice arrives by email, or a card charge needs a receipt and a code.',
            manual: {
              steps: [
                'Open the email, download the PDF and key the invoice into the ledger',
                'Match it to the purchase order or contract and check the amount',
                'Code it to the right account, department and period',
                'Email the budget owner for approval and chase the reply',
                'Schedule the payment and file the documents for the audit'
              ],
              time: { value: 12, unit: 'min', per: 'invoice' },
              pain: 'Keying, chasing approvals and fixing codes takes days, and duplicate or wrong invoices slip through.'
            },
            ai: {
              summary: 'AI reads each invoice, codes it, matches it to the contract and routes it for approval. Accountants handle the exceptions.',
              tools: ['Ramp', 'Brex', 'Vic.ai', 'Tipalti'],
              steps: [
                { by: 'ai', text: 'Invoice is captured from email and every field is read without keying' },
                { by: 'ai', text: 'Account, department and period are coded from past invoices and contracts' },
                { by: 'ai', text: 'Duplicates, price changes and unknown vendors are flagged before approval' },
                { by: 'human', text: 'Budget owner approves in one click; new vendors get a manual check' },
                { by: 'human', text: 'Accountant resolves the exceptions and releases the payment run' }
              ],
              time: { value: 3, unit: 'min', per: 'invoice' }
            },
            saving: { pct: 75, perWeek: 'about 8 hours for the accountant who runs payables' },
            basis: 'Estimate. Based on capture, coding and routing being automated for standard invoices, with about one invoice in five still needing a person. Vendor claims of higher touchless rates were not verified and are not used.',
            flows: [
              { doc: 'Software purchase request', from: 'eng_mgr', to: 'fin_fpa', what: 'Asks to buy a new tool, with the cost, the owner and the budget line.' },
              { doc: 'Vendor security review', from: 'fin_acct', to: 'plat_grc', what: 'A new supplier that will hold company data and needs a security check before payment.' },
              { doc: 'Cloud hosting invoice', from: 'sh_cloud', to: 'fin_acct', what: 'The monthly bill for servers, storage and data transfer, itemized by service.' },
              { doc: 'Invoice approval request', from: 'fin_acct', to: 'cto', what: 'Asks the budget owner to confirm the cloud bill before it is paid.' },
              { doc: 'Payment run', from: 'fin_acct', to: 'fin_head', what: 'Approved invoices due this week with amounts and payees, for release.' },
              { doc: 'Payment remittance', from: 'fin_acct', to: 'sh_cloud', what: 'Confirms which invoices were paid, the amount and the payment date.' }
            ]
          }
        ]
      },

      {
        id: 'exec_office',
        name: 'Executive Office',
        purpose: 'Sets strategy, raises and allocates capital, negotiates contracts and answers to the board and investors.',
        exec: 'ceo',
        kind: 'exec',
        meetings: ['Executive team meeting', 'Board meeting preparation', 'Weekly business review', 'Quarterly planning offsite'],
        roles: [
          { id: 'exec_cos', title: 'Chief of Staff', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Drafting the agenda for the Monday executive team meeting',
            'Tracking progress on the {count} company objectives for the quarter',
            'Preparing the CEO for a call with the lead investor',
            'Chasing department heads for their board deck slides',
            'Writing the all-hands update on the annual plan'
          ] },
          { id: 'exec_bizops', title: 'Senior Business Operations Analyst', level: 'senior', sizes: [0, 1, 2], reportsTo: 'exec_cos', tasks: [
            'Building the weekly business review: pipeline, activation, churn and cash',
            'Modeling a price increase of {pct}% on the business plan',
            'Benchmarking net revenue retention against five public peers',
            'Assembling the quarterly board deck from department inputs',
            'Analyzing why trial conversion fell in the mid-market segment'
          ] },
          { id: 'exec_data', title: 'Data Analyst', level: 'staff', sizes: [0, 1, 4], reportsTo: 'exec_bizops', tasks: [
            'Writing a query for weekly active teams by plan',
            'Fixing the churn dashboard after a field changed in the CRM',
            'Checking why two reports show different numbers for recurring revenue',
            'Building a cohort chart of retention by sign-up month',
            'Answering a request from {name} for usage by customer segment'
          ] },
          { id: 'exec_counsel', title: 'Commercial Counsel', level: 'senior', sizes: [0, 1, 2], reportsTo: 'exec_cos', tasks: [
            'Reviewing redlines from {co} on the master services agreement',
            'Negotiating a liability cap with the legal team at {co}',
            'Drafting a data processing addendum for a customer in Germany',
            'Checking a vendor contract for auto-renewal and termination terms',
            'Updating the contract playbook with fallback positions on indemnity'
          ] },
          { id: 'exec_ea', title: 'Executive Assistant', level: 'staff', sizes: [0, 0, 2], station: 'counter', reportsTo: 'exec_cos', tasks: [
            'Scheduling the quarterly board meeting for {time}',
            'Booking travel for the customer conference in Chicago',
            'Collecting pre-read documents for the executive team meeting',
            'Rearranging the CEO calendar around an investor call',
            'Preparing the room and video link for the all-hands'
          ] }
        ],
        workflows: [
          {
            id: 'board_deck',
            name: 'Board deck and investor update',
            trigger: 'The quarterly board meeting is three weeks away.',
            manual: {
              steps: [
                'Ask every department head for metrics and commentary',
                'Pull revenue, retention and cash figures from finance and the data warehouse',
                'Reconcile the numbers that differ between departments',
                'Build the slides and write the narrative and the asks',
                'Circulate drafts, merge comments and send the pre-read'
              ],
              time: { value: 36, unit: 'h', per: 'board deck' },
              pain: 'Two weeks go to chasing inputs and fixing numbers, leaving little time to decide what to tell the board.'
            },
            ai: {
              summary: 'AI pulls the metrics from source systems, flags mismatches and drafts slides and commentary. Executives write the story.',
              tools: ['Pigment', 'Gemini in Workspace', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Revenue, retention, pipeline and cash metrics are pulled with their sources noted' },
                { by: 'ai', text: 'Figures that disagree between finance, CRM and product data are flagged' },
                { by: 'ai', text: 'Slides, charts and first commentary are drafted in the board template' },
                { by: 'human', text: 'Business operations and Finance resolve the mismatches and check every number' },
                { by: 'human', text: 'CEO and executives write the narrative, the risks and the asks' }
              ],
              time: { value: 15, unit: 'h', per: 'board deck' }
            },
            saving: { pct: 58, perWeek: 'about 2 hours a week for business operations, averaged over the quarter' },
            basis: 'Estimate. Based on the collection, reconciliation and first-draft steps automated, about 60% of a 36-hour deck. No vendor figure is used; Finance still checks every number and the executives write the narrative.',
            flows: [
              { doc: 'Board input request', from: 'exec_bizops', to: 'cs_head', what: 'Asks for retention numbers, churned accounts and commentary for the quarter.' },
              { doc: 'Financial summary', from: 'fin_fpa', to: 'exec_bizops', what: 'Revenue, burn, cash runway and budget variance for the board deck.' },
              { doc: 'Pipeline and bookings summary', from: 'sales_head', to: 'exec_bizops', what: 'Bookings against target, pipeline coverage and the largest deals won and lost.' },
              { doc: 'Draft board deck', from: 'exec_bizops', to: 'ceo', what: 'Assembled slides with metrics and draft commentary, for the CEO to rewrite.' },
              { doc: 'Board meeting agenda', from: 'exec_cos', to: 'ceo', what: 'Topics, timings and the decisions needed from the board.' },
              { doc: 'Board deck', from: 'ceo', to: 'sh_investor', what: 'The pre-read sent a week before the meeting: results, risks, plan and what the CEO asks for.' },
              { doc: 'Board questions', from: 'sh_investor', to: 'ceo', what: 'Questions on burn, retention and hiring that the investor wants answered at the meeting.' }
            ]
          },
          {
            id: 'contract_review',
            name: 'Customer contract review',
            trigger: 'A buyer returns the master services agreement with changes from its legal team.',
            manual: {
              steps: [
                'Read the redlined agreement clause by clause against the standard terms',
                'Compare each change with the playbook and past concessions',
                'Check liability, data protection and security terms with their owners',
                'Write the response with accepted changes, counters and reasons',
                'Negotiate the open points and prepare the signature version'
              ],
              time: { value: 3.5, unit: 'h', per: 'contract' },
              pain: 'One lawyer is the bottleneck for every deal at quarter end, and most of the redlines repeat.'
            },
            ai: {
              summary: 'AI compares the redlines with the playbook, rates each change and drafts counter-language. Counsel decides the positions.',
              tools: ['Ironclad', 'Harvey', 'Spellbook', 'Luminance'],
              steps: [
                { by: 'ai', text: 'Every change is extracted and compared with the standard terms and the playbook' },
                { by: 'ai', text: 'Each clause is rated as acceptable, fallback or escalate, with the reason' },
                { by: 'ai', text: 'Counter-language and a summary of the open points are drafted' },
                { by: 'human', text: 'Counsel decides the positions on liability, indemnity and data protection' },
                { by: 'human', text: 'Counsel negotiates with the buyer and approves the final version' }
              ],
              time: { value: 1.4, unit: 'h', per: 'contract' }
            },
            saving: { pct: 60, perWeek: 'about 8 hours per commercial counsel' },
            basis: 'Estimate. Based on the reading, comparison and first-draft steps automated for repeat clauses, about 60% of a 3.5-hour review. Vendor claims were not verified; positions and negotiation stay with counsel.',
            flows: [
              { doc: 'Redlined master services agreement', from: 'sh_prospect', to: 'sales_ae', what: 'The buyer legal team returns the contract with changes to liability and data terms.' },
              { doc: 'Contract review request', from: 'sales_ae', to: 'exec_counsel', what: 'The redlined agreement with the deal size, the close date and what the buyer insists on.' },
              { doc: 'Non-standard terms approval', from: 'exec_counsel', to: 'fin_head', what: 'Asks Finance to accept unusual payment, termination or liability terms.' },
              { doc: 'Security terms question', from: 'exec_counsel', to: 'plat_grc', what: 'The buyer wants audit rights or breach notice periods that Security must confirm.' },
              { doc: 'Contract issues list', from: 'exec_counsel', to: 'sales_ae', what: 'Which changes are accepted, which are countered and what to tell the buyer.' },
              { doc: 'Counter-redline', from: 'exec_counsel', to: 'sh_prospect', what: 'The Loomstack response: accepted changes, counter-proposals and the reasons.' }
            ]
          },
          {
            id: 'exec_meetings',
            name: 'Executive meetings and pre-reads',
            trigger: 'An executive team or board meeting is coming up and the date, the agenda and the pre-reads must be ready.',
            manual: {
              steps: [
                'Find a slot that fits every calendar and move it when an investor call comes in',
                'Email each department for its update and chase the late ones',
                'Build the weekly figures and settle the ones that disagree',
                'Draft the agenda and put all the updates into one pre-read file',
                'Write up the decisions and send out the action list',
                'Chase the owners of open actions before the next meeting'
              ],
              time: { value: 9, unit: 'h', per: 'executive meeting' },
              pain: 'Updates arrive late and in ten formats, so the meeting starts with reading and old actions are forgotten.'
            },
            ai: {
              summary: 'AI proposes the slots, collects the updates, drafts the pre-read and tracks the actions. People set the agenda and decide.',
              tools: ['Gemini in Workspace', 'Claude Sonnet 5.6 for the pre-read draft'],
              steps: [
                { by: 'ai', text: 'Slots that fit every calendar and time zone are proposed and rebooked when plans change' },
                { by: 'ai', text: 'Updates are requested, collected and summarized into one pre-read with their sources' },
                { by: 'human', text: 'Chief of Staff cuts the agenda to the topics that need a decision' },
                { by: 'human', text: 'Executive Assistant checks the file, settles clashes and handles anything private' },
                { by: 'ai', text: 'Decisions and actions are drafted from the notes and reminders go to the owners' }
              ],
              time: { value: 4.5, unit: 'h', per: 'executive meeting' }
            },
            saving: { pct: 50, perWeek: 'about 4.5 hours across the executive office, at one meeting a week' },
            basis: 'Estimate. No vendor figure was used. Based on the steps automated: finding slots, chasing updates, assembling the pre-read and writing up actions are about half of the hours. Setting the agenda and the meeting itself stay with people.',
            flows: [
              { doc: 'Board date poll', from: 'exec_ea', to: 'sh_investor', what: 'Three possible dates for the next quarterly board meeting, to settle with the office of every director.' },
              { doc: 'Pre-read request', from: 'exec_ea', to: 'prod_head', what: 'Asks for an update on two pages by Thursday noon, with the one decision the executive team has to take.' },
              { doc: 'Department update', from: 'prod_head', to: 'exec_ea', what: 'What shipped, what slipped and the decision that is needed, ready to go into the pre-read.' },
              { doc: 'Weekly business review', from: 'exec_bizops', to: 'exec_cos', what: 'Pipeline, activation, churn and cash for the week, with the figures that moved and why.' },
              { doc: 'Executive meeting agenda', from: 'exec_cos', to: 'exec_ea', what: 'Topics in order, the minutes for each one and who has to be in the room.' },
              { doc: 'Pre-read pack', from: 'exec_ea', to: 'ceo', what: 'Agenda, weekly figures and department updates in one file, sent out the evening before.' },
              { doc: 'Decision and action list', from: 'exec_cos', to: 'cto', what: 'What the executive team decided, who owns each action and when it is due.' }
            ]
          }
        ]
      }
    ],

    quests: [
      {
        id: 'feature_journey',
        title: 'Follow a feature from customer request to release',
        intro: 'A customer asks for conditional approvals in a business review. Trace the request until it ships and is announced.',
        xp: 150,
        steps: [
          { type: 'stakeholder', stakeholder: 'sh_customer', text: 'Find the Customer in a meeting room on the Customer Success floor.', learn: 'Features start outside the building, with a customer describing a problem in their own words.' },
          { type: 'doc', doc: 'Feature request', text: 'Turn on satellite view and catch the Feature request the Customer hands over.', learn: 'A request tied to a renewal or to revenue carries more weight than a loud one without it.' },
          { type: 'role', role: 'prod_pm_sr', text: 'Go to Product and Design and click a Senior Product Manager.', learn: 'The product manager decides which problem is worth solving. Nobody else in the company owns that call.' },
          { type: 'workflow', workflow: 'feature_spec', text: 'Open the Feature request synthesis and product spec workflow and compare manual with AI.', learn: 'AI groups and sizes the feedback. Choosing the problem and cutting the scope stay with a person.' },
          { type: 'doc', doc: 'Product spec', text: 'Catch a Product spec on its way from Product to Engineering.', learn: 'The spec is the contract between Product and Engineering: problem, scope and acceptance criteria.' },
          { type: 'workflow', workflow: 'feature_dev', text: 'Open the Feature development from spec to merge workflow and compare manual with AI.', learn: 'Coding agents now do much of the typing. The engineer still owns every line that merges.' },
          { type: 'workflow', workflow: 'code_review', text: 'Open the Code review workflow and compare manual with AI.', learn: 'AI review finds bugs in minutes. Approval to merge still belongs to a person.' },
          { type: 'doc', doc: 'Changelog announcement', text: 'Catch the Changelog announcement going out to the Customer.', learn: 'A feature is finished only when customers know it exists and how to use it.' }
        ]
      },
      {
        id: 'deal_journey',
        title: 'Follow a deal from lead to renewal',
        intro: 'A visitor requests a demo on the website. Trace the deal through qualification, contract, onboarding and renewal.',
        xp: 160,
        steps: [
          { type: 'stakeholder', stakeholder: 'sh_prospect', text: 'Find the Prospect, the outside company that is evaluating Loomstack.', learn: 'Every deal starts with a company that has a problem. Software is bought by a committee, not one person.' },
          { type: 'doc', doc: 'Demo request form', text: 'Turn on satellite view and catch a Demo request form arriving in Marketing.', learn: 'An inbound demo request is the warmest lead there is. Minutes matter in replying to it.' },
          { type: 'role', role: 'sales_sdr', text: 'Go to Sales and click a Sales Development Representative.', learn: 'The representative qualifies leads and books first meetings. Closing is the job of the account executive.' },
          { type: 'workflow', workflow: 'demo_proposal', text: 'Open the Demo follow-up and proposal workflow and compare manual with AI.', learn: 'AI writes the notes, the follow-up and the first quote. The seller still owns the relationship and the price.' },
          { type: 'doc', doc: 'Signed order form', text: 'Catch a Signed order form coming back from the Prospect.', learn: 'The order form fixes seats, price and term. Billing and revenue recognition both start from it.' },
          { type: 'role', role: 'cs_onboard', text: 'Go to Customer Success and click an Implementation Specialist.', learn: 'Customers who go live fast tend to renew. Onboarding is where the renewal is first won or lost.' },
          { type: 'workflow', workflow: 'renewal_review', text: 'Open the Renewal and churn risk review workflow and compare manual with AI.', learn: 'AI watches every account for risk signals. A person still talks to the customer and saves the account.' },
          { type: 'doc', doc: 'Renewal order form', text: 'Catch a Renewal order form coming back from the Customer.', learn: 'In subscription software most of the lifetime value arrives after the first sale, at renewal.' }
        ]
      },
      {
        id: 'incident_journey',
        title: 'Follow an outage from alert to postmortem',
        intro: 'An alert fires at night: workflow runs are failing. Trace the incident until the lessons are written down and customers are told.',
        xp: 120,
        steps: [
          { type: 'dept', dept: 'platform', text: 'Go to the Platform and Security floor.', learn: 'Reliability is part of the product. Customers pay for a service that is up, not only for features.' },
          { type: 'role', role: 'plat_sre', text: 'Find a Site Reliability Engineer and click them.', learn: 'The engineer on call is the first to respond and has the authority to roll back a release.' },
          { type: 'workflow', workflow: 'incident_response', text: 'Open the Incident response and postmortem workflow and compare manual with AI.', learn: 'An AI SRE proposes a cause within minutes. A person confirms it and decides the fix.' },
          { type: 'doc', doc: 'Status page update', text: 'Turn on satellite view and catch a Status page update going to Support.', learn: 'Support needs the facts fast so that every customer hears the same message.' },
          { type: 'doc', doc: 'Postmortem', text: 'Catch the Postmortem on its way to the CTO.', learn: 'A postmortem is blameless: it asks what in the system allowed the failure, not who caused it.' },
          { type: 'doc', doc: 'Customer incident report', text: 'Catch a Customer incident report leaving for the Customer.', learn: 'Trust after an outage depends on telling customers plainly what happened and what changes.' }
        ]
      }
    ],

    quiz: [
      { q: 'Where does most of the lifetime revenue from a subscription customer come from?', options: ['The first contract', 'One-time setup fees', 'Renewals and expansion after the first sale', 'Paid support plans'], answer: 2, why: 'The cost of winning a customer is paid up front, so a subscription business earns it back only if customers renew and grow.' },
      { q: 'What does net revenue retention above 100% mean?', options: ['More customers were won than lost', 'Existing customers pay more than a year ago, after churn', 'Support costs are falling', 'Every customer renewed'], answer: 1, why: 'It compares revenue from the same customers a year apart, so expansion has outweighed churn and downgrades.' },
      { q: 'A customer pays 120,000 up front for one year. How much revenue is recognized in the first month?', options: ['All 120,000', 'Nothing until the year ends', '60,000', '10,000'], answer: 3, why: 'Revenue is recognized evenly as the service is delivered. The unearned rest sits on the balance sheet as deferred revenue.' },
      { q: 'An AI reviewer finds no problems in a pull request. Who decides whether it is merged?', options: ['An engineer who reviews and approves it', 'The AI reviewer', 'The product manager', 'The customer who asked for the feature'], answer: 0, why: 'AI review comments and flags risks. Approval and accountability for what merges stay with an engineer.' },
      { q: 'Why does a prospect send a security questionnaire before signing?', options: ['To test the vendor staff on phishing', 'To replace the SOC 2 audit', 'To check how the vendor protects the data it will hold', 'To set the price of the contract'], answer: 2, why: 'Business buyers must vet any supplier that will hold their data, so the deal waits until their security team is satisfied.' },
      { q: 'What is a blameless postmortem for?', options: ['Finding the person who caused the outage', 'Learning what let the failure happen and fixing the system', 'Calculating the refund owed to customers', 'Satisfying the auditor'], answer: 1, why: 'Outages come from gaps in systems and process. Blaming a person hides those gaps and teaches people to stay quiet.' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
