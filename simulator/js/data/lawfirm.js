/* Law firm dataset: Ashby Corrin LLP, a fictional full-service commercial law firm.
   Format and rules: docs/DATA_SCHEMA.md. Check with: node tools/validate-data.js js/data/lawfirm.js */
(function (root) {
  root.ORGSIM_DATA = root.ORGSIM_DATA || {};
  root.ORGSIM_DATA['lawfirm'] = {
    id: 'lawfirm',
    label: 'Law firm',
    company: 'Ashby Corrin LLP',
    sector: 'Full-service commercial law firm',
    summary: 'Sells the time and judgment of its lawyers to businesses, mostly billed by the hour. Lawsuits, deals and property transactions move through it as documents: memos, contracts, court filings and invoices.',
    valueChain: ['Win the client', 'Clear conflicts', 'Open the matter', 'Do the legal work', 'Record time', 'Bill and collect'],

    stakeholders: [
      { id: 'sh_client', name: 'Client', kind: 'customer', site: 'office',
        about: 'A business that hires the firm for a lawsuit, a deal or advice, sets its own billing rules and pays the invoices.',
        onsite: { dept: 'intake', place: 'lobby', count: [1, 2, 4], doing: [
          'Waiting in reception for a deposition preparation session at {time}',
          'Signing the engagement letter for a new matter',
          'Reading a draft settlement offer before meeting the litigation partner',
          'Dropping off a laptop for forensic collection in a new lawsuit',
          'Arriving to sign closing documents on a {bigamt} acquisition'
        ] } },
      { id: 'sh_opposing', name: 'Opposing Counsel', kind: 'partner',
        about: 'The law firm on the other side of a lawsuit or deal, with whom every filing, production and draft is traded.',
        onsite: { dept: 'litigation', place: 'meeting', count: [1, 1, 2], doing: [
          'Defending a witness at a deposition in the main conference room',
          'Negotiating search terms at a discovery meet and confer',
          'Objecting to a question about a privileged email',
          'Discussing settlement terms across the table from the partner'
        ] } },
      { id: 'sh_reporter', name: 'Court Reporter', kind: 'supplier',
        about: 'Records deposition testimony word for word and delivers the certified transcript the lawyers later quote.',
        onsite: { dept: 'litigation', place: 'meeting', count: [1, 1, 1], doing: [
          'Swearing in the witness at the start of a deposition',
          'Recording testimony on a stenotype machine',
          'Marking exhibit {count} for the record',
          'Reading back the last question at the request of counsel'
        ] } },
      { id: 'sh_court', name: 'Court', kind: 'authority',
        about: 'Receives every filing through its electronic filing system, issues orders and sets deadlines the firm cannot miss.' },
      { id: 'sh_expert', name: 'Expert Witness', kind: 'supplier', site: 'home',
        about: 'An outside specialist, such as a forensic accountant, retained to analyze the evidence and testify at trial.' },
      { id: 'sh_title', name: 'Title Company', kind: 'partner',
        about: 'Searches the property records, insures the title and holds the money in escrow until a real estate deal closes.' },
      { id: 'sh_state', name: 'Secretary of State', kind: 'authority',
        about: 'The state office that registers companies and certifies that a company legally exists before a deal closes.' }
    ],

    execs: [
      { id: 'mp', title: 'Managing Partner', short: 'MP', sizes: [1, 1, 1], tasks: [
        'Reviewing profit per partner against the annual budget',
        'Calling the general counsel of {co} about rates for next year',
        'Chairing the management committee vote on a lateral partner hire',
        'Approving the firm policy on generative AI use in client work',
        'Settling a dispute over origination credit between two partners',
        'Reading the monthly realization report by practice group'
      ] },
      { id: 'coo', title: 'Chief Operating Officer', short: 'COO', sizes: [0, 1, 1], tasks: [
        'Reviewing intake times: {count} new matters waiting on conflict clearance',
        'Negotiating the eDiscovery platform renewal with the vendor',
        'Approving a {bigamt} budget for a firm-wide legal AI rollout',
        'Checking associate utilization by practice before the partners meeting',
        'Planning the move of closed files to offsite storage'
      ] },
      { id: 'cfo', title: 'Chief Financial Officer', short: 'CFO', sizes: [0, 0, 1], tasks: [
        'Reviewing unbilled time older than 90 days by partner',
        'Presenting the year-end cash collection forecast',
        'Approving a write-off of {amt} on a disputed invoice',
        'Modeling a {pct}% rate increase for next year',
        'Preparing a quarterly partner distribution of {bigamt}'
      ] },
      { id: 'gc', title: 'General Counsel', short: 'GC', sizes: [0, 1, 1], tasks: [
        'Deciding whether a conflict needs written waivers from both clients',
        'Approving an ethical wall around a lateral hire from {co}',
        'Reviewing a malpractice claim notice before it goes to the insurer',
        'Answering a partner question on confidentiality and AI tools',
        'Reviewing unusual terms in the outside counsel guidelines from {co}'
      ] },
      { id: 'cko', title: 'Chief Knowledge and Innovation Officer', short: 'CKIO', sizes: [0, 0, 1], tasks: [
        'Comparing Harvey and Legora usage by practice group',
        'Presenting the legal AI roadmap to the management committee',
        'Reviewing accuracy tests of a research tool on {count} sample questions',
        'Agreeing with a practice head which precedents become model forms',
        'Negotiating a research database renewal with {co}'
      ] }
    ],

    departments: [
      {
        id: 'intake',
        name: 'Intake and Client Development',
        purpose: 'Wins new work, checks every new client and matter for conflicts of interest and opens the matter so lawyers can start.',
        exec: 'coo',
        kind: 'office',
        meetings: ['New business intake committee', 'Weekly conflicts review', 'Pitch pipeline meeting', 'Client feedback review'],
        roles: [
          { id: 'intake_head', title: 'Director of Intake and Client Development', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing the average time to open a matter: {count} hours this month',
            'Presenting the pitch win rate to the management committee',
            'Escalating a disputed conflict to the General Counsel',
            'Agreeing on key client targets with the practice group heads',
            'Approving the response plan for an RFP from {co}'
          ] },
          { id: 'intake_conflicts_mgr', title: 'Conflicts Manager', level: 'manager', sizes: [0, 0, 1], reportsTo: 'intake_head', tasks: [
            'Reviewing the conflict report on {co} before it goes to the partner',
            'Drafting a waiver letter for two clients on opposite sides of a deal',
            'Auditing {count} cleared matters for missed related parties',
            'Training new analysts on corporate family tree searches',
            'Rebalancing the intake queue before a lateral partner group joins'
          ] },
          { id: 'intake_bd_mgr', title: 'Business Development Manager', level: 'manager', sizes: [0, 0, 2], reportsTo: 'intake_head', tasks: [
            'Planning the pitch for a legal panel review at {co}',
            'Coaching a partner before a client pitch meeting',
            'Reviewing fee options with the Senior Pricing Analyst',
            'Updating the pipeline of {count} open proposals in the CRM',
            'Preparing a client feedback interview with a general counsel'
          ] },
          { id: 'intake_conflicts_analyst', title: 'Senior Conflicts Analyst', level: 'senior', sizes: [0, 1, 3], reportsTo: 'intake_conflicts_mgr', tasks: [
            'Searching the conflicts database for {co} and its subsidiaries',
            'Mapping the corporate family tree of a new private equity client',
            'Clearing {count} name hits that turned out to be unrelated companies',
            'Writing the conflict report for matter request NB-{n}',
            'Asking a partner whether a former client matter is truly closed'
          ] },
          { id: 'intake_specialist', title: 'New Business Intake Specialist', level: 'staff', sizes: [1, 2, 7], reportsTo: 'intake_conflicts_mgr', tasks: [
            'Keying a new matter request from a partner email into the intake form',
            'Chasing a partner for the adverse party names on request NB-{n}',
            'Running a sanctions and identity check on a new client',
            'Preparing the engagement letter from the standard template',
            'Opening matter {n} in the billing system after approval',
            'Logging billing rules from a new set of outside counsel guidelines'
          ] },
          { id: 'intake_proposal', title: 'Proposal Specialist', level: 'staff', sizes: [0, 1, 5], reportsTo: 'intake_bd_mgr', tasks: [
            'Pulling relevant deal experience for an RFP from {co}',
            'Updating partner biographies for a pitch document',
            'Formatting a {count}-page proposal to the client template',
            'Checking which past matters can be named in a credentials list',
            'Filling in the staffing and rate tables of a panel RFP'
          ] },
          { id: 'intake_reception', title: 'Receptionist', level: 'staff', sizes: [1, 1, 2], station: 'counter', reportsTo: 'intake_head', tasks: [
            'Greeting a client arriving for a {time} meeting',
            'Booking the main conference room for a deposition',
            'Signing in a court reporter and opposing counsel',
            'Printing visitor badges for a closing with {count} attendees',
            'Routing a call from a prospective client to the intake team'
          ] }
        ],
        workflows: [
          {
            id: 'conflict_check',
            name: 'Conflict check and client onboarding',
            trigger: 'A partner asks to open a new matter for a new or existing client.',
            manual: {
              steps: [
                'Collect the client, affiliates and adverse parties from the partner by email',
                'Search every name in the conflicts database and research corporate family trees',
                'Read hundreds of name hits and rule out the unrelated ones',
                'Write the conflict report and chase partners for a decision on each real hit',
                'Run identity and sanctions checks and prepare the engagement letter',
                'Open the matter in the billing and document systems by hand'
              ],
              time: { value: 3.5, unit: 'h', per: 'new client matter' },
              pain: 'Lawyers cannot start until the matter is cleared, and a missed conflict can cost the client and the fee.'
            },
            ai: {
              summary: 'Agents fill the intake form from the partner email, run and triage the conflict searches and draft the report for an analyst.',
              tools: ['Intapp Conflicts with Celeste agents', 'Intapp Intake', 'Aderant Expert Sierra'],
              steps: [
                { by: 'ai', text: 'Intake form is filled from the partner email and missing parties are flagged' },
                { by: 'ai', text: 'Corporate family trees are mapped and every name is searched' },
                { by: 'ai', text: 'Hits are triaged and a draft conflict report explains each real one' },
                { by: 'human', text: 'Conflicts analyst checks the triage and confirms the report' },
                { by: 'human', text: 'Partner and General Counsel decide on waivers, walls and whether to take the matter' }
              ],
              time: { value: 1.3, unit: 'h', per: 'new client matter' }
            },
            saving: { pct: 63, perWeek: 'about 12 hours per conflicts analyst' },
            basis: 'Estimate. Intapp reports up to 60% fewer potential conflicts needing manual review with AI-assisted clearance (vendor-reported, undated). The rest rests on the share of intake steps its Celeste agents cover; decisions stay with people.',
            flows: [
              { doc: 'New engagement request', from: 'sh_client', to: 'corp_partner', what: 'A company asks the firm to act for it on a planned acquisition and names the target.' },
              { doc: 'New matter request', from: 'corp_partner', to: 'intake_specialist', what: 'Client, adverse parties, scope and fee arrangement for the matter the partner wants to open.' },
              { doc: 'Conflict search request', from: 'intake_specialist', to: 'intake_conflicts_analyst', what: 'All party names and affiliates to be searched against current and former clients.' },
              { doc: 'Conflict report', from: 'intake_conflicts_analyst', to: 'corp_partner', what: 'Each real hit with the related matter and a recommendation to clear, waive or decline.' },
              { doc: 'Conflict waiver request', from: 'corp_partner', to: 'gc', what: 'Asks whether the firm may act against the affiliate of an existing client, with consent.' },
              { doc: 'Engagement letter', from: 'corp_partner', to: 'sh_client', what: 'Scope of work, fee terms and conflict consents for the client to countersign.' },
              { doc: 'Matter opening notice', from: 'intake_specialist', to: 'fin_billing', what: 'New client and matter numbers, billing partner and rates so time can be recorded.' }
            ]
          },
          {
            id: 'pitch_rfp',
            name: 'Pitch and RFP response',
            trigger: 'A company invites the firm to bid for a place on its panel of outside law firms.',
            manual: {
              steps: [
                'Read the RFP and list every question, form and deadline',
                'Ask the conflicts team whether the firm may bid for this company at all',
                'Search past proposals and ask partners by email for relevant experience',
                'Collect biographies, rates and staffing from three systems',
                'Write the answers and tailor the credentials to the sector the client works in',
                'Format the document and circulate drafts to partners for comment'
              ],
              time: { value: 20, unit: 'h', per: 'proposal' },
              pain: 'Most of the week goes on finding past matters and reformatting, not on why this client should pick the firm.'
            },
            ai: {
              summary: 'AI answers the RFP questions from past proposals and the experience database. The team edits the strategy and the price.',
              tools: ['Litera Foundation', 'Intapp DealCloud', 'Microsoft 365 Copilot', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'RFP is broken into questions with owners and deadlines' },
                { by: 'ai', text: 'Matching matters, deal lists and biographies are pulled from the experience database' },
                { by: 'ai', text: 'First draft answers are written in the house style with sources linked' },
                { by: 'human', text: 'Business development manager sharpens the win themes and checks every credential' },
                { by: 'human', text: 'Partners set the fee proposal and approve what can be said about past clients' }
              ],
              time: { value: 8, unit: 'h', per: 'proposal' }
            },
            saving: { pct: 60, perWeek: 'about 10 hours per proposal specialist' },
            basis: 'Estimate. No audited figure for law firm proposals was found. Based on the share of steps automated: search, assembly and first drafts are machine work, while strategy, pricing and client confidentiality checks stay manual.',
            flows: [
              { doc: 'Request for proposal', from: 'sh_client', to: 'intake_head', what: 'The questions, forms and deadline for law firms bidding to join the panel of approved firms.' },
              { doc: 'Pitch conflict clearance', from: 'intake_conflicts_mgr', to: 'intake_bd_mgr', what: 'Whether the firm may bid at all, which current clients stand on the other side and who must stay off the team.' },
              { doc: 'Pitch strategy brief', from: 'intake_bd_mgr', to: 'intake_proposal', what: 'The win themes, the team to field and the questions that matter most to this client.' },
              { doc: 'Experience request', from: 'intake_proposal', to: 'corp_partner', what: 'Asks which recent deals match the RFP and whether the clients may be named.' },
              { doc: 'Fee proposal', from: 'fin_pricing', to: 'intake_proposal', what: 'Hourly rates, volume discounts and a capped fee option modeled for this client.' },
              { doc: 'Draft proposal', from: 'intake_proposal', to: 'intake_head', what: 'The assembled answers, credentials and team, for review before partners see it.' },
              { doc: 'Proposal', from: 'intake_head', to: 'sh_client', what: 'The response to the RFP: team, experience, approach and fees.' }
            ]
          },
          {
            id: 'ocg_review',
            name: 'Outside counsel guidelines review',
            trigger: 'A client sends its outside counsel guidelines with a new engagement.',
            manual: {
              steps: [
                'Read 40 to 80 pages of client guidelines line by line',
                'Compare each term with firm policy on rates, staffing, travel and data security',
                'Send unusual terms to the General Counsel, IT security and finance by email',
                'Negotiate exceptions with the client through the relationship partner',
                'Type the billing rules into the time and billing systems',
                'Brief the matter team on what they may and may not bill'
              ],
              time: { value: 5, unit: 'h', per: 'set of guidelines' },
              pain: 'Rules nobody remembers at billing time come back months later as rejected invoices and write-offs.'
            },
            ai: {
              summary: 'AI reads the guidelines, extracts each obligation, flags departures from firm policy and loads the billing rules.',
              tools: ['Intapp Terms with Celeste agents', 'Aderant Onyx', 'Harvey'],
              steps: [
                { by: 'ai', text: 'Guidelines are read and matched to the right client and matters' },
                { by: 'ai', text: 'Each obligation is extracted: rates, staffing limits, task codes, travel, security, AI use' },
                { by: 'ai', text: 'Terms that depart from firm policy are flagged with the clause quoted' },
                { by: 'human', text: 'General Counsel and the relationship partner decide which terms to accept or push back on' },
                { by: 'human', text: 'Billing manager confirms the rules before they go live in time entry' }
              ],
              time: { value: 1.5, unit: 'h', per: 'set of guidelines' }
            },
            saving: { pct: 70, perWeek: 'about 7 hours across the intake and billing teams' },
            basis: 'Estimate. Intapp says its Celeste agents read guidelines, match them to the client and record the key terms (August 2026) but published no time figures. Based on the share of reading and data entry automated; negotiation stays manual.',
            flows: [
              { doc: 'Outside counsel guidelines', from: 'sh_client', to: 'intake_specialist', what: 'Rules the client sets on rates, staffing, expenses, data security and how invoices are submitted.' },
              { doc: 'Client affiliate list', from: 'intake_specialist', to: 'intake_conflicts_mgr', what: 'Every subsidiary the client wants treated as the same client, to load into the conflicts database.' },
              { doc: 'Guideline exception memo', from: 'intake_specialist', to: 'gc', what: 'Terms that depart from firm policy, such as indemnities, audit rights or limits on AI use.' },
              { doc: 'AI restriction notice', from: 'intake_specialist', to: 'cko', what: 'The exact words with which a client limits or forbids AI on its matters, so the tools can be switched off there.' },
              { doc: 'Accepted terms summary', from: 'gc', to: 'corp_partner', what: 'Which client terms the firm accepts and which the partner must renegotiate.' },
              { doc: 'Rates and terms letter', from: 'mp', to: 'sh_client', what: 'Which billing rules the firm accepts, which ones it asks to change and the hourly rates for next year.' },
              { doc: 'Billing rules sheet', from: 'intake_specialist', to: 'fin_billing_mgr', what: 'Rate caps, banned charges, task codes and invoice format to enforce for this client.' }
            ]
          }
        ]
      },

      {
        id: 'litigation',
        name: 'Litigation',
        purpose: 'Represents clients in lawsuits, arbitrations and investigations, from the first complaint to trial and appeal.',
        exec: 'mp',
        kind: 'legal',
        meetings: ['Case strategy meeting', 'Litigation practice group lunch', 'Trial team stand-up', 'Deposition preparation session'],
        roles: [
          { id: 'lit_head', title: 'Partner and Head of Litigation', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing the litigation budget against fees billed on matter {n}',
            'Deciding with the client whether to settle or go to trial',
            'Assigning a new antitrust case to a partner and two associates',
            'Preparing the opening statement for a jury trial next month',
            'Reviewing associate workloads across {count} active cases'
          ] },
          { id: 'lit_partner', title: 'Litigation Partner', level: 'manager', sizes: [1, 2, 5], station: 'office', reportsTo: 'lit_head', tasks: [
            'Editing a motion to dismiss drafted by an associate',
            'Rehearsing oral argument for a summary judgment hearing',
            'Calling the general counsel of {co} with a case update',
            'Preparing a client executive for a deposition at {time}',
            'Approving the pre-bill for matter {n} before it goes to the client',
            'Negotiating settlement terms with opposing counsel by phone'
          ] },
          { id: 'lit_counsel', title: 'Litigation Counsel', level: 'manager', sizes: [0, 0, 2], reportsTo: 'lit_head', tasks: [
            'Drafting the appeal brief on a contract interpretation issue',
            'Advising the trial team on whether an expert report will be admitted',
            'Reviewing privilege calls escalated from the review team',
            'Supervising the response to a regulator subpoena served on {co}',
            'Mentoring two associates before their first depositions'
          ] },
          { id: 'lit_sr_assoc', title: 'Senior Litigation Associate', level: 'senior', sizes: [1, 2, 8], reportsTo: 'lit_partner', tasks: [
            'Outlining the deposition of {name}, a former sales director',
            'Drafting the summary judgment brief on matter {n}',
            'Writing the review protocol for a production of 180,000 documents',
            'Negotiating search terms with opposing counsel',
            'Checking second-level privilege calls before a production goes out',
            'Preparing the expert witness for cross-examination'
          ] },
          { id: 'lit_assoc', title: 'Litigation Associate', level: 'staff', sizes: [2, 4, 14], reportsTo: 'lit_partner', tasks: [
            'Researching the statute of limitations for a fraud claim',
            'Drafting responses to {count} interrogatories',
            'Summarizing a 300-page deposition transcript by page and line',
            'Checking every citation in a brief before the {time} filing deadline',
            'Building a chronology of key emails for the case team',
            'Recording 7.4 hours of time across three matters'
          ] },
          { id: 'lit_secretary', title: 'Legal Secretary', level: 'staff', sizes: [1, 1, 4], reportsTo: 'lit_partner', tasks: [
            'Formatting a brief to the local court rules and building the table of authorities',
            'Filing a motion through the court electronic filing system',
            'Entering handwritten time notes from a partner for last week',
            'Scheduling a deposition with the court reporter for {time}',
            'Preparing a binder of {count} exhibits for a hearing'
          ] },
          { id: 'lit_summer', title: 'Litigation Summer Associate', level: 'intern', sizes: [0, 1, 3], reportsTo: 'lit_sr_assoc', tasks: [
            'Researching a venue question on matter {n}',
            'Drafting a short memo on a new appellate decision',
            'Observing a deposition from the back of the conference room',
            'Checking quotations in a brief against the record'
          ] }
        ],
        workflows: [
          {
            id: 'pleading_draft',
            name: 'First draft of a motion or pleading',
            trigger: 'A complaint is served on a client and the answer or motion to dismiss is due in 21 days.',
            manual: {
              steps: [
                'Read the complaint and list each claim and its legal elements',
                'Search the brief bank and the document system for a similar motion',
                'Research current case law for every argument and read the key cases',
                'Write the statement of facts and the argument sections',
                'Check every authority and quotation by hand',
                'Format to court rules and build the tables of contents and authorities'
              ],
              time: { value: 30, unit: 'h', per: 'motion' },
              pain: 'Associates spend days on a first draft that the partner rewrites, and a single wrong citation can mean sanctions.'
            },
            ai: {
              summary: 'AI drafts the motion from the complaint, firm precedents and verified case law. Lawyers set the strategy and check every cite.',
              tools: ['Westlaw Brief Builder in CoCounsel Legal', 'Lexis+ with Protégé', 'Harvey'],
              steps: [
                { by: 'ai', text: 'Complaint is broken into claims and elements with the weak points flagged' },
                { by: 'ai', text: 'Similar briefs from the brief bank and current authorities are found and summarized' },
                { by: 'ai', text: 'First draft is written with every citation linked to its source and checked in KeyCite' },
                { by: 'human', text: 'Associate reads each cited case, fixes the argument and confirms nothing is invented' },
                { by: 'human', text: 'Partner decides which arguments to run and signs the filing' }
              ],
              time: { value: 14, unit: 'h', per: 'motion' }
            },
            saving: { pct: 53, perWeek: 'about 6 hours per litigation associate' },
            basis: 'Estimate. A 2025 randomized trial of law students using AI tools measured productivity gains of 34% to 140% on five of six legal tasks, with mid-2024 models. Full human cite-checking is kept because courts sanction invented citations.',
            flows: [
              { doc: 'Served complaint', from: 'sh_client', to: 'lit_partner', what: 'The client forwards the lawsuit it was just served with and asks the firm to defend it.' },
              { doc: 'Motion assignment', from: 'lit_partner', to: 'lit_assoc', what: 'Which arguments to make in the motion to dismiss and when the draft is due.' },
              { doc: 'Brief bank request', from: 'lit_assoc', to: 'know_km_attorney', what: 'Asks for the best past motions to dismiss on the same type of claim.' },
              { doc: 'Draft motion to dismiss', from: 'lit_assoc', to: 'lit_sr_assoc', what: 'First full draft with facts, argument and authorities, for a senior review.' },
              { doc: 'Partner markup', from: 'lit_partner', to: 'lit_assoc', what: 'Edits that reorder the arguments, cut weak points and sharpen the opening.' },
              { doc: 'Final brief for filing', from: 'lit_assoc', to: 'lit_secretary', what: 'The approved motion, to be formatted to court rules and filed before the deadline.' },
              { doc: 'Motion to dismiss', from: 'lit_secretary', to: 'sh_court', what: 'The motion and supporting brief as filed through the court electronic filing system.' }
            ]
          },
          {
            id: 'case_chronology',
            name: 'Case chronology and fact development',
            trigger: 'The case team needs the full story of what happened before depositions begin.',
            manual: {
              steps: [
                'Read the hot documents, pleadings and interview notes',
                'Type each fact, date, source and witness into a chronology table',
                'Link every entry to its document number and quote',
                'Mark which facts help or hurt each claim and defense',
                'Get a ruling on privileged or doubtful entries before the table is shared',
                'Update the table by hand as new productions and transcripts arrive'
              ],
              time: { value: 40, unit: 'h', per: 'chronology' },
              pain: 'The chronology is always behind the latest production, so the team argues from memory.'
            },
            ai: {
              summary: 'AI extracts dated facts from the key documents, links each to its source and rates it against the case theory.',
              tools: ['Relativity aiR for Case Strategy', 'Everlaw Storybuilder', 'LexisNexis CaseMap+ AI'],
              steps: [
                { by: 'ai', text: 'Facts, dates and people are extracted from up to 5,000 documents per run' },
                { by: 'ai', text: 'Each fact is linked to the source passage and tagged helpful or harmful' },
                { by: 'ai', text: 'Chronology is refreshed when new productions and transcripts are loaded' },
                { by: 'human', text: 'Associate verifies key facts against the documents and removes wrong inferences' },
                { by: 'human', text: 'Partner decides the case theory the facts are measured against' }
              ],
              time: { value: 14, unit: 'h', per: 'chronology' }
            },
            saving: { pct: 65, perWeek: 'about 4 hours per associate on an active case' },
            basis: 'Estimate. Relativity says early users of aiR for Case Strategy pulled facts together up to 70% faster (vendor-reported; generally available since January 2026). Discounted here for attorney verification of every key fact.',
            flows: [
              { doc: 'Hot documents set', from: 'disc_reviewer', to: 'lit_assoc', what: 'The few hundred documents tagged as key during review, with coding notes.' },
              { doc: 'Privilege ruling', from: 'lit_counsel', to: 'lit_assoc', what: 'Which of the key documents are privileged and must stay out of anything an expert or a witness will read.' },
              { doc: 'Witness interview memo', from: 'lit_sr_assoc', to: 'lit_assoc', what: 'What a client employee said in an interview, to be added to the chronology.' },
              { doc: 'Case chronology', from: 'lit_assoc', to: 'lit_sr_assoc', what: 'Dated facts with sources, each marked as helping or hurting the defense.' },
              { doc: 'Admissibility memo', from: 'lit_counsel', to: 'lit_partner', what: 'Which facts in the chronology rest on hearsay or weak sources and could be kept out at trial.' },
              { doc: 'Case theory memo', from: 'lit_sr_assoc', to: 'lit_partner', what: 'The story the evidence supports, the gaps and the witnesses needed to fill them.' },
              { doc: 'Case assessment letter', from: 'lit_partner', to: 'sh_client', what: 'An early view of strengths, risks, likely cost and a settlement range.' }
            ]
          },
          {
            id: 'depo_prep',
            name: 'Deposition and hearing preparation',
            trigger: 'A deposition or hearing is scheduled and the witness file must be ready.',
            manual: {
              steps: [
                'Search the review platform for every document the witness wrote or received',
                'Read prior testimony and summarize it by page and line',
                'Pick the exhibits and put them in order',
                'Write the question outline tied to each claim and exhibit',
                'Print and tab binders for the witness, counsel and the court reporter',
                'Summarize the new transcript afterwards for the case team'
              ],
              time: { value: 24, unit: 'h', per: 'deposition' },
              pain: 'A senior associate spends two or three days per witness, and the best document is often found too late.'
            },
            ai: {
              summary: 'AI assembles the witness file, drafts the outline and summarizes testimony. The lawyer chooses the questions and takes the deposition.',
              tools: ['Relativity aiR for Case Strategy', 'Everlaw Storybuilder and Deep Dive', 'Thomson Reuters CoCounsel Legal', 'LexisNexis CaseMap+ AI'],
              steps: [
                { by: 'ai', text: 'Witness kit is built: key documents, prior statements and a profile of the witness' },
                { by: 'ai', text: 'Draft outline is proposed with exhibits linked to each topic' },
                { by: 'ai', text: 'Transcript is summarized by page and line and checked against earlier testimony' },
                { by: 'human', text: 'Senior associate picks the exhibits, rewrites the questions and prepares the witness' },
                { by: 'human', text: 'Lawyer takes or defends the deposition and decides what to follow up' }
              ],
              time: { value: 10, unit: 'h', per: 'deposition' }
            },
            saving: { pct: 58, perWeek: 'about 7 hours per senior associate in deposition season' },
            basis: 'Estimate. Based on the witness kits, outlines and transcript summaries now built into Relativity, Everlaw and CoCounsel, and on bar guidance that a lawyer still checks each summary against the transcript. No independent time study was found.',
            flows: [
              { doc: 'Deposition notice', from: 'lit_sr_assoc', to: 'sh_opposing', what: 'Formal notice of who will be deposed, when and where, served on the other side.' },
              { doc: 'Hearing room request', from: 'lit_secretary', to: 'it_office_mgr', what: 'Conference rooms, screens and a separate room for the witness, with the dates and the number of people.' },
              { doc: 'Witness kit', from: 'disc_paralegal', to: 'lit_sr_assoc', what: 'Key documents, prior testimony and background on the witness, tabbed in order.' },
              { doc: 'Deposition outline', from: 'lit_sr_assoc', to: 'lit_partner', what: 'Topics, questions and exhibits in the order the lawyer plans to use them.' },
              { doc: 'Deposition transcript', from: 'sh_reporter', to: 'lit_assoc', what: 'The certified word-for-word record of the testimony, delivered days after the deposition.' },
              { doc: 'Transcript summary', from: 'lit_assoc', to: 'lit_sr_assoc', what: 'Page and line digest of the testimony with admissions and contradictions flagged.' },
              { doc: 'Expert report', from: 'sh_expert', to: 'lit_sr_assoc', what: 'The expert opinion on damages, which the other side will test at deposition.' }
            ]
          }
        ]
      },

      {
        id: 'corporate',
        name: 'Corporate and M&A',
        purpose: 'Advises companies and investors on buying, selling, financing and governing businesses, and papers every deal.',
        exec: 'mp',
        kind: 'legal',
        meetings: ['Deal pipeline meeting', 'Due diligence check-in', 'Closing checklist call', 'Corporate practice group meeting'],
        roles: [
          { id: 'corp_head', title: 'Partner and Head of Corporate and M&A', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Negotiating the indemnity cap with opposing counsel on a {bigamt} deal',
            'Pitching to represent a family-owned manufacturer in its sale',
            'Reviewing deal staffing across {count} live transactions',
            'Signing the legal opinion for a closing tomorrow',
            'Agreeing on a capped fee for due diligence with the client'
          ] },
          { id: 'corp_partner', title: 'Corporate Partner', level: 'manager', sizes: [1, 2, 4], station: 'office', reportsTo: 'corp_head', tasks: [
            'Marking up the purchase agreement on the acquisition of {co}',
            'Walking the client board through the key risks in the due diligence report',
            'Negotiating representations and warranties on a call with opposing counsel',
            'Reviewing the disclosure schedules before signing',
            'Approving the engagement letter and fee estimate for a new deal'
          ] },
          { id: 'corp_mng_assoc', title: 'Managing Associate', level: 'manager', sizes: [0, 0, 2], reportsTo: 'corp_head', tasks: [
            'Running the daily checklist call on a {bigamt} acquisition',
            'Allocating due diligence workstreams to {count} associates',
            'Reviewing the draft disclosure schedules against the data room',
            'Coordinating tax, employment and real estate specialists on a deal',
            'Resolving open points on the escrow agreement with opposing counsel'
          ] },
          { id: 'corp_sr_assoc', title: 'Senior Corporate Associate', level: 'senior', sizes: [1, 2, 7], reportsTo: 'corp_partner', tasks: [
            'Drafting the purchase agreement from the signed letter of intent',
            'Turning opposing counsel comments on the purchase agreement overnight',
            'Writing the red flag section of the due diligence report',
            'Checking change of control clauses flagged in {count} customer contracts',
            'Preparing the closing checklist and signature packets'
          ] },
          { id: 'corp_assoc', title: 'Corporate Associate', level: 'staff', sizes: [1, 3, 12], reportsTo: 'corp_partner', tasks: [
            'Reviewing supplier contracts in the data room for assignment restrictions',
            'Filling the due diligence table for contract {n}',
            'Drafting board resolutions approving the transaction',
            'Comparing two versions of the disclosure schedules',
            'Preparing a nondisclosure agreement for {co}',
            'Updating the closing conditions tracker before the checklist call'
          ] },
          { id: 'corp_paralegal', title: 'Corporate Paralegal', level: 'staff', sizes: [0, 1, 4], reportsTo: 'corp_partner', tasks: [
            'Ordering good standing certificates for {count} subsidiaries',
            'Assembling signature packets for the closing on {co}',
            'Filing a certificate of merger with the Secretary of State',
            'Compiling the closing binder after funds are released',
            'Updating the minute book and stock ledger after a share issue'
          ] },
          { id: 'corp_summer', title: 'Corporate Summer Associate', level: 'intern', sizes: [0, 1, 2], reportsTo: 'corp_sr_assoc', tasks: [
            'Summarizing a shareholders agreement for a senior associate',
            'Checking {count} defined terms in a draft purchase agreement',
            'Sitting in on a negotiation call with opposing counsel',
            'Researching appraisal rights under Delaware law for a deal memo'
          ] }
        ],
        workflows: [
          {
            id: 'due_diligence',
            name: 'Contract due diligence on an acquisition',
            trigger: 'A client signs a letter of intent and the seller opens a data room with thousands of contracts.',
            manual: {
              steps: [
                'Download the data room index and split the contracts among associates',
                'Read each contract for change of control, assignment, exclusivity and termination terms',
                'Type the findings into a diligence table, one row per contract',
                'Chase the seller for missing amendments and schedules',
                'Write the red flag report and tie each issue to the purchase agreement'
              ],
              time: { value: 25, unit: 'min', per: 'contract' },
              pain: 'Junior lawyers read thousands of routine contracts against a deadline, and tired readers miss the clause that matters.'
            },
            ai: {
              summary: 'AI reads every contract, extracts the deal-critical clauses into a cited table and ranks the risks. Lawyers verify and judge them.',
              tools: ['Kira (Litera)', 'Luminance', 'Harvey Vault', 'Legora Tabular Review'],
              steps: [
                { by: 'ai', text: 'Data room is ingested and each document is classified by type and counterparty' },
                { by: 'ai', text: 'Change of control, assignment, exclusivity and other clauses are extracted with citations' },
                { by: 'ai', text: 'Contracts are ranked by risk and missing amendments are listed' },
                { by: 'human', text: 'Associates check every flagged clause against the source and read the top contracts in full' },
                { by: 'human', text: 'Partner decides what is a red flag and how the purchase agreement should deal with it' }
              ],
              time: { value: 8, unit: 'min', per: 'contract' }
            },
            saving: { pct: 68, perWeek: 'about 15 hours per associate during a diligence sprint' },
            basis: 'Estimate. Harvey reports 96% extraction accuracy and a 95% cut in review time on one customer contract set; Kira lists over 1,000 trained clause fields (all vendor-reported). Discounted for lawyer checks of every flagged clause.',
            flows: [
              { doc: 'Data room index', from: 'sh_opposing', to: 'corp_assoc', what: 'The index of every contract and record the seller has made available for review.' },
              { doc: 'Diligence request list', from: 'corp_sr_assoc', to: 'sh_opposing', what: 'Documents and answers the buyer still needs, such as missing amendments.' },
              { doc: 'Contract summary', from: 'corp_summer', to: 'corp_assoc', what: 'A plain summary of one long supply agreement, checked by the associate before it is used.' },
              { doc: 'Contract review table', from: 'corp_assoc', to: 'corp_sr_assoc', what: 'One row per contract with the key clauses, citations and a risk rating.' },
              { doc: 'Lease review request', from: 'corp_sr_assoc', to: 're_assoc', what: 'Asks the real estate team to abstract every lease the target company holds.' },
              { doc: 'Due diligence report', from: 'corp_sr_assoc', to: 'corp_partner', what: 'Red flags, their likely cost and the protection to seek in the purchase agreement.' },
              { doc: 'Red flag summary', from: 'corp_partner', to: 'sh_client', what: 'The handful of issues that could change the price or stop the deal.' }
            ]
          },
          {
            id: 'contract_draft',
            name: 'First draft of the purchase agreement',
            trigger: 'The parties sign a letter of intent and counsel for the buyer must circulate the first draft.',
            manual: {
              steps: [
                'Find the closest precedent agreement from a past deal',
                'Strip the old deal terms and insert parties, price and structure from the letter of intent',
                'Rewrite representations, covenants and indemnities for the diligence findings',
                'Check defined terms and cross-references across 90 pages',
                'Compare against market terms and the client playbook',
                'Review each markup from the other side and prepare an issues list'
              ],
              time: { value: 28, unit: 'h', per: 'agreement' },
              pain: 'Precedents carry the last deal hidden inside them, and every turn of the draft means another night of comparison.'
            },
            ai: {
              summary: 'AI builds the first draft from the letter of intent and firm precedents, then summarizes each markup. Lawyers negotiate the terms.',
              tools: ['Harvey', 'Legora Word add-in', 'Spellbook', 'Litera Check and Litera Compare'],
              steps: [
                { by: 'ai', text: 'Best precedent is selected and populated from the letter of intent' },
                { by: 'ai', text: 'Clauses are adapted to the diligence findings and compared with market terms' },
                { by: 'ai', text: 'Defined terms and cross-references are checked, and each markup is turned into an issues list' },
                { by: 'human', text: 'Senior associate rewrites the deal-specific provisions and reviews every clause' },
                { by: 'human', text: 'Partner negotiates risk allocation with opposing counsel and advises the client' }
              ],
              time: { value: 13, unit: 'h', per: 'agreement' }
            },
            saving: { pct: 54, perWeek: 'about 6 hours per senior corporate associate' },
            basis: 'Estimate. Based on the share of steps automated by drafting assistants inside Word, and on a 2025 randomized trial that measured productivity gains of 34% to 140% on legal drafting and analysis tasks. Negotiation and client advice are unchanged.',
            flows: [
              { doc: 'Signed letter of intent', from: 'sh_client', to: 'corp_partner', what: 'Price, structure and headline terms the parties agreed before the lawyers draft.' },
              { doc: 'Precedent request', from: 'corp_sr_assoc', to: 'know_km_attorney', what: 'Asks for the best model purchase agreement for a buyer in this industry.' },
              { doc: 'First draft purchase agreement', from: 'corp_sr_assoc', to: 'corp_partner', what: 'Full draft built from the letter of intent, for partner review before it goes out.' },
              { doc: 'Draft purchase agreement', from: 'corp_partner', to: 'sh_opposing', what: 'The buyer draft sent to counsel for the seller to start the negotiation.' },
              { doc: 'Seller markup', from: 'sh_opposing', to: 'corp_sr_assoc', what: 'The redline from the other side, pushing back on warranties, caps and conditions.' },
              { doc: 'Disclosure schedule gaps', from: 'corp_mng_assoc', to: 'corp_partner', what: 'Contracts found in the data room but missing from the schedules the seller attached, to raise before signing.' },
              { doc: 'Issues list', from: 'corp_sr_assoc', to: 'corp_partner', what: 'Open points from the latest markup with a recommended position on each.' }
            ]
          },
          {
            id: 'closing',
            name: 'Signing and closing checklist',
            trigger: 'The purchase agreement is agreed and the parties set a closing date.',
            manual: {
              steps: [
                'Build the closing checklist of every document, signature and condition',
                'Chase each party by email for drafts, approvals and signature pages',
                'Order good standing certificates and prepare officer certificates and resolutions',
                'Match every signature page to the final version of its document',
                'Confirm the conditions are met and release the signatures',
                'Assemble and index the closing binder'
              ],
              time: { value: 40, unit: 'h', per: 'closing' },
              pain: 'One missing signature page or stale certificate can delay a closing that hundreds of people are waiting on.'
            },
            ai: {
              summary: 'A deal platform tracks the checklist, builds signature packets and compiles the closing binder. Lawyers confirm the conditions.',
              tools: ['Litera Transact', 'iManage Closing Folders', 'Harvey'],
              steps: [
                { by: 'ai', text: 'Checklist is generated from the purchase agreement and updated as documents arrive' },
                { by: 'ai', text: 'Signature packets are built per signer and returned pages are matched to final versions' },
                { by: 'ai', text: 'Open conditions and stale certificates are flagged each morning' },
                { by: 'human', text: 'Associate confirms each closing condition is satisfied or waived' },
                { by: 'human', text: 'Partner releases the signatures and authorizes the funds flow' }
              ],
              time: { value: 18, unit: 'h', per: 'closing' }
            },
            saving: { pct: 55, perWeek: 'about 8 hours per corporate paralegal' },
            basis: 'Estimate. Based on the share of steps automated by transaction management tools (Litera Transact, iManage Closing Folders), which build signature packets and closing books automatically. Condition checks and release stay with lawyers.',
            flows: [
              { doc: 'Closing checklist', from: 'corp_sr_assoc', to: 'corp_paralegal', what: 'Every document, signature, certificate and condition needed to close, with an owner.' },
              { doc: 'Good standing certificate', from: 'sh_state', to: 'corp_paralegal', what: 'State confirmation that the target company exists and is current on its filings.' },
              { doc: 'Signature packet', from: 'corp_paralegal', to: 'sh_client', what: 'Only the pages each officer must sign, with instructions, held until release.' },
              { doc: 'Signed signature pages', from: 'sh_client', to: 'corp_paralegal', what: 'Executed pages returned by officers of the client, to be matched to the final documents.' },
              { doc: 'Closing conditions sign-off', from: 'corp_sr_assoc', to: 'corp_partner', what: 'Confirms every condition is met or waived so the signatures can be released.' },
              { doc: 'Funds flow memo', from: 'corp_sr_assoc', to: 'sh_client', what: 'Who wires how much to whom on the closing date, agreed by both sides.' },
              { doc: 'Closing binder', from: 'corp_paralegal', to: 'sh_client', what: 'The indexed set of every executed deal document, kept as the permanent record.' }
            ]
          }
        ]
      },

      {
        id: 'realestate',
        name: 'Real Estate and Finance',
        purpose: 'Handles property purchases, leases and the loans that fund them, for owners, tenants, developers and lenders.',
        exec: 'mp',
        kind: 'legal',
        meetings: ['Closing calendar review', 'Real estate practice group meeting', 'Lender call on loan documents', 'Title and survey review session'],
        roles: [
          { id: 're_head', title: 'Partner and Head of Real Estate and Finance', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Negotiating a ground lease for a logistics developer',
            'Reviewing the closing calendar: {count} closings this month',
            'Advising a lender on a {bigamt} construction loan',
            'Approving a title objection letter before it goes out',
            'Meeting a property fund about its portfolio sale'
          ] },
          { id: 're_partner', title: 'Real Estate Partner', level: 'manager', sizes: [0, 1, 3], station: 'office', reportsTo: 're_head', tasks: [
            'Marking up a purchase and sale agreement for an office building',
            'Negotiating tenant improvement terms in an anchor lease',
            'Explaining a zoning risk to the client on a call',
            'Reviewing the lease abstracts for a {count}-property portfolio',
            'Signing off on the loan documents for a closing on Friday'
          ] },
          { id: 're_counsel', title: 'Finance Counsel', level: 'manager', sizes: [0, 0, 2], reportsTo: 're_head', tasks: [
            'Drafting the intercreditor terms for a {bigamt} mezzanine loan',
            'Reviewing the borrower organizational documents and signing authority',
            'Preparing the enforceability opinion the firm will sign',
            'Negotiating loan covenants with counsel for the borrower',
            'Checking lien searches against the collateral schedule'
          ] },
          { id: 're_sr_assoc', title: 'Senior Real Estate Associate', level: 'senior', sizes: [0, 1, 4], reportsTo: 're_partner', tasks: [
            'Reviewing the title commitment and {count} exception documents',
            'Drafting the title objection letter to the seller',
            'Comparing the survey with the legal description',
            'Drafting the loan agreement from the lender term sheet',
            'Running the closing call with the title company and the lender'
          ] },
          { id: 're_assoc', title: 'Real Estate Associate', level: 'staff', sizes: [1, 2, 8], reportsTo: 're_partner', tasks: [
            'Abstracting a retail lease: rent steps, renewal options and co-tenancy',
            'Checking {count} tenant estoppel certificates against the rent roll',
            'Drafting a lease amendment for {co}',
            'Preparing the deed and transfer tax forms',
            'Reviewing a subordination agreement for a lender',
            'Summarizing an easement that crosses the parking lot'
          ] },
          { id: 're_paralegal', title: 'Real Estate Paralegal', level: 'staff', sizes: [0, 1, 5], reportsTo: 're_partner', tasks: [
            'Ordering the title commitment and survey for a new purchase',
            'Tracking {count} closing deliverables on the checklist',
            'Preparing the settlement statement with the title company',
            'Sending the deed and mortgage for recording after closing',
            'Filing a financing statement for a new loan'
          ] },
          { id: 're_clerk', title: 'Law Clerk', level: 'intern', sizes: [0, 0, 2], reportsTo: 're_sr_assoc', tasks: [
            'Pulling {count} recorded easements from the county records site',
            'Proofreading legal descriptions in a deed',
            'Checking lease dates against the rent roll for an associate',
            'Researching a recording tax question for a closing'
          ] }
        ],
        workflows: [
          {
            id: 'lease_abstract',
            name: 'Lease abstraction',
            trigger: 'A client buys or finances a property portfolio and every tenant lease must be summarized.',
            manual: {
              steps: [
                'Collect each lease with all its amendments and side letters',
                'Read 60 to 100 pages per lease and find the 40 key terms',
                'Type rent, term, options, expenses and restrictions into the abstract form',
                'Reconcile dates and rent with the rent roll and estoppel certificates',
                'Have a second lawyer review the abstract against the lease'
              ],
              time: { value: 4, unit: 'h', per: 'lease' },
              pain: 'Amendments quietly change the original lease, and one missed option or termination right changes the property value.'
            },
            ai: {
              summary: 'AI reads each lease with its amendments, fills the abstract with page citations and flags conflicts with the rent roll.',
              tools: ['Kira (Litera)', 'Luminance', 'Orbital', 'V7 Go'],
              steps: [
                { by: 'ai', text: 'Lease and amendments are ordered by date and the terms now in force are worked out' },
                { by: 'ai', text: 'About 40 fields are filled, each linked to the clause it came from' },
                { by: 'ai', text: 'Mismatches with the rent roll and estoppel certificates are flagged' },
                { by: 'human', text: 'Associate checks every field against the cited clause and resolves unclear drafting' },
                { by: 'human', text: 'Partner advises the client on what the unusual terms mean for the deal' }
              ],
              time: { value: 1.2, unit: 'h', per: 'lease' }
            },
            saving: { pct: 70, perWeek: 'about 14 hours per associate on a portfolio deal' },
            basis: 'Estimate. Kira lists over 67 trained lease provision models, and V7 reports one customer processing leases 21 times faster with 54% fewer errors (vendor-reported, single customer). Discounted for a full lawyer check of every field.',
            flows: [
              { doc: 'Leases and amendments', from: 'sh_client', to: 're_paralegal', what: 'Signed leases, amendments and side letters for every tenant in the portfolio.' },
              { doc: 'Rent roll', from: 'sh_client', to: 're_assoc', what: 'The list of tenants, rents and lease dates kept by the owner, to be checked against the leases.' },
              { doc: 'Abstraction template', from: 'know_engineer', to: 're_assoc', what: 'The tested AI extraction template with the 40 fields this client wants in each abstract.' },
              { doc: 'Lease date check', from: 're_clerk', to: 're_assoc', what: 'Start, end and option dates of each lease compared with the rent roll, with the mismatches marked.' },
              { doc: 'Lease abstract', from: 're_assoc', to: 're_sr_assoc', what: 'Two-page summary of one lease: rent, term, options, expenses and restrictions.' },
              { doc: 'Lease discrepancy list', from: 're_sr_assoc', to: 're_partner', what: 'Where leases, rent roll and estoppels disagree, with the money at stake.' },
              { doc: 'Lease abstract schedule', from: 're_sr_assoc', to: 'corp_sr_assoc', what: 'Abstracts of every lease the target company holds, for the due diligence report.' }
            ]
          },
          {
            id: 'title_review',
            name: 'Title and survey review',
            trigger: 'The title company issues a title commitment for a property under contract.',
            manual: {
              steps: [
                'Read the commitment and list every exception in Schedule B',
                'Open and read each recorded easement, covenant and lien behind the exceptions',
                'Plot each exception against the survey to see what it touches',
                'Summarize the effect of each item on the intended use',
                'Draft the title objection letter and negotiate cures and endorsements'
              ],
              time: { value: 9, unit: 'h', per: 'property' },
              pain: 'Decades of recorded documents must be read for each property before the objection deadline in the contract runs out.'
            },
            ai: {
              summary: 'AI reads the commitment and every recorded document, summarizes each exception and drafts the objection letter for review.',
              tools: ['Orbital', 'Harvey', 'Legora'],
              steps: [
                { by: 'ai', text: 'Commitment is parsed and each exception is linked to its recorded document' },
                { by: 'ai', text: 'Easements, covenants and liens are summarized and located on the survey' },
                { by: 'ai', text: 'Draft objection letter lists items to cure and endorsements to request' },
                { by: 'human', text: 'Senior associate reads the exceptions that affect use, access or value' },
                { by: 'human', text: 'Partner decides which defects the client can accept and signs the letter' }
              ],
              time: { value: 4, unit: 'h', per: 'property' }
            },
            saving: { pct: 56, perWeek: 'about 5 hours per real estate associate' },
            basis: 'Estimate. Based on the share of reading and summarizing automated by real estate tools such as Orbital, which reports more than 5,000 users (vendor-reported) but publishes no time figures. Legal judgment on each defect stays manual.',
            flows: [
              { doc: 'Title commitment', from: 'sh_title', to: 're_paralegal', what: 'The offer by the title company to insure the property, listing every exception found in the records.' },
              { doc: 'Exception documents', from: 're_paralegal', to: 're_sr_assoc', what: 'Copies of each recorded easement, covenant and lien behind the exceptions.' },
              { doc: 'Legal description check', from: 're_clerk', to: 're_sr_assoc', what: 'The property description in the deed read against the survey line by line, with every difference marked.' },
              { doc: 'Title and survey summary', from: 're_sr_assoc', to: 're_partner', what: 'What each exception means for access, use and value, with a recommendation.' },
              { doc: 'Title objection letter', from: 're_partner', to: 'sh_opposing', what: 'Tells counsel for the seller which title defects must be cured before closing.' },
              { doc: 'Endorsement request', from: 're_sr_assoc', to: 'sh_title', what: 'Asks the title company to add coverage, such as access and zoning endorsements.' }
            ]
          },
          {
            id: 'loan_docs',
            name: 'Loan document package',
            trigger: 'A lender client approves a commercial mortgage loan and issues the term sheet.',
            manual: {
              steps: [
                'Pull the standard lender forms: loan agreement, note, mortgage and guaranty',
                'Insert parties, amounts, rates, covenants and dates from the term sheet into each document',
                'Check that defined terms and numbers match across all documents',
                'Review the borrower entity documents, authority and lien searches',
                'Build the closing checklist and chase every deliverable',
                'Review the opinion from counsel for the borrower and prepare the closing statement'
              ],
              time: { value: 26, unit: 'h', per: 'loan' },
              pain: 'The same deal terms are retyped into ten documents, and one inconsistent number can cloud the lien.'
            },
            ai: {
              summary: 'AI populates the full document set from the term sheet, checks consistency across documents and tracks deliverables.',
              tools: ['Harvey', 'Legora', 'Litera Check', 'Litera Transact'],
              steps: [
                { by: 'ai', text: 'Term sheet is read and all loan documents are populated from the lender forms' },
                { by: 'ai', text: 'Amounts, dates and defined terms are cross-checked across the set' },
                { by: 'ai', text: 'Borrower documents and lien searches are summarized and gaps are listed' },
                { by: 'human', text: 'Senior associate drafts the negotiated covenants and reviews each document' },
                { by: 'human', text: 'Partner approves the final documents and clears the loan to fund' }
              ],
              time: { value: 12, unit: 'h', per: 'loan' }
            },
            saving: { pct: 54, perWeek: 'about 5 hours per senior real estate associate' },
            basis: 'Estimate. No published time study was found. Based on the share of steps automated: populating forms, cross-document checks and checklist tracking are machine work; negotiated terms and the decision to fund stay with lawyers.',
            flows: [
              { doc: 'Loan term sheet', from: 'sh_client', to: 're_partner', what: 'Amount, rate, term, collateral and covenants approved by the lender credit committee.' },
              { doc: 'Draft loan documents', from: 're_sr_assoc', to: 're_partner', what: 'Loan agreement, note, mortgage and guaranty populated from the term sheet.' },
              { doc: 'Borrower comments', from: 'sh_opposing', to: 're_sr_assoc', what: 'The markup from counsel for the borrower on covenants, cure periods and carve-outs.' },
              { doc: 'Lien search report', from: 're_paralegal', to: 're_sr_assoc', what: 'Existing liens and judgments against the borrower and the property.' },
              { doc: 'Borrower authority and lien review', from: 're_counsel', to: 're_partner', what: 'Who may sign for the borrower, which resolutions are missing and which liens must be released before funding.' },
              { doc: 'Mortgage for recording', from: 're_paralegal', to: 'sh_title', what: 'The signed mortgage sent to the title company to record and insure.' },
              { doc: 'Closing cost invoice', from: 're_paralegal', to: 'fin_ap', what: 'Recording fees and search charges to be paid and billed to the matter.' }
            ]
          }
        ]
      },

      {
        id: 'discovery',
        name: 'Paralegal and Discovery Center',
        purpose: 'Collects and reviews evidence, tracks court deadlines and prepares the binders and exhibits lawyers take to court.',
        exec: 'coo',
        kind: 'office',
        meetings: ['Review team daily stand-up', 'Docket review meeting', 'Production quality control check', 'Trial logistics meeting'],
        roles: [
          { id: 'disc_head', title: 'Director of Litigation Support', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Comparing review speed and cost per document across {count} active matters',
            'Negotiating hosting rates with the eDiscovery platform vendor',
            'Presenting AI review validation results to the litigation partners',
            'Staffing a review team of {count} attorneys for an antitrust second request',
            'Checking the docket report for deadlines in the next 14 days'
          ] },
          { id: 'disc_pm', title: 'eDiscovery Project Manager', level: 'manager', sizes: [0, 1, 3], reportsTo: 'disc_head', tasks: [
            'Planning the collection from {count} custodians at {co}',
            'Estimating the review cost for a set of 180,000 documents',
            'Checking recall and precision on the validation sample',
            'Preparing production volume PROD-{n} for delivery to opposing counsel',
            'Explaining the review workflow to the case team'
          ] },
          { id: 'disc_paralegal_mgr', title: 'Paralegal Manager', level: 'manager', sizes: [0, 0, 1], reportsTo: 'disc_head', tasks: [
            'Assigning paralegals to a trial starting in three weeks',
            'Approving {count} hours of overtime before a filing deadline',
            'Training paralegals on the new exhibit management tool',
            'Interviewing a candidate for a litigation paralegal role'
          ] },
          { id: 'disc_analyst', title: 'Senior eDiscovery Analyst', level: 'senior', sizes: [0, 1, 3], reportsTo: 'disc_pm', tasks: [
            'Processing a 40 GB mailbox export and removing duplicates',
            'Running {count} search terms and reporting hit counts by custodian',
            'Tuning the AI review prompt after the first validation round',
            'Fixing load file errors in a production from opposing counsel',
            'Applying redactions and Bates numbers to a production set'
          ] },
          { id: 'disc_paralegal', title: 'Litigation Paralegal', level: 'staff', sizes: [2, 3, 10], reportsTo: 'disc_paralegal_mgr', tasks: [
            'Assembling the witness kit for the deposition of {name}',
            'Building the exhibit list for a trial with {count} witnesses',
            'Checking record references in a summary judgment brief',
            'Preparing deposition designations from three transcripts',
            'Tabbing and indexing hearing binders for the trial team',
            'Serving discovery requests on opposing counsel'
          ] },
          { id: 'disc_reviewer', title: 'Document Review Attorney', level: 'staff', sizes: [0, 2, 12], reportsTo: 'disc_pm', tasks: [
            'Coding documents for responsiveness in batch {n}',
            'Checking AI relevance calls on a sample of 500 documents',
            'Flagging an email chain with in-house counsel as privileged',
            'Writing privilege log descriptions for {count} withheld documents',
            'Escalating a hot document to the case associate'
          ] },
          { id: 'disc_docket', title: 'Docketing Specialist', level: 'staff', sizes: [0, 1, 3], reportsTo: 'disc_head', tasks: [
            'Calculating the response deadline from a scheduling order',
            'Entering {count} dates from a case management order into the docket',
            'Sending the Monday deadline report to every litigation partner',
            'Checking the court docket for new filings in case {n}',
            'Confirming that a brief was accepted by the court filing system'
          ] }
        ],
        workflows: [
          {
            id: 'doc_review',
            name: 'Document review in discovery',
            trigger: 'The other side serves document requests and the client data has been collected.',
            manual: {
              steps: [
                'Process the collected data and cut it down with search terms and date ranges',
                'Write the review protocol and train a team of contract attorneys',
                'Read each document and code it for responsiveness, privilege and key issues',
                'Run second-level review on privileged and hot documents',
                'Write a privilege log entry for every withheld document',
                'Apply redactions and Bates numbers and produce the set'
              ],
              time: { value: 200, unit: 'h', per: '10,000 documents' },
              pain: 'Review is the biggest cost in most lawsuits, and human first-pass review can still miss a third of what matters.'
            },
            ai: {
              summary: 'AI codes every document against the review protocol with a written reason. Attorneys validate samples and make privilege calls.',
              tools: ['Relativity aiR for Review', 'Everlaw Coding Suggestions', 'DISCO Cecilia Auto Review'],
              steps: [
                { by: 'human', text: 'Senior associate writes the protocol and tunes the prompt on test samples' },
                { by: 'ai', text: 'Every document is coded for responsiveness and issues with a written rationale and citations' },
                { by: 'ai', text: 'Likely privileged documents are flagged and draft log descriptions are written' },
                { by: 'human', text: 'Review attorneys validate statistical samples and check all privilege calls' },
                { by: 'human', text: 'Partner certifies the production and defends the method if the court asks' }
              ],
              time: { value: 50, unit: 'h', per: '10,000 documents' }
            },
            saving: { pct: 75, perWeek: 'about 30 hours per review attorney, so review teams shrink' },
            basis: 'Estimate. An independent 2026 study published by Relativity found aiR for Review reached 88% recall against 64% for managed review, using about 18 attorney hours instead of 1,123 on 45,000 documents. Discounted for validation and privilege review.',
            flows: [
              { doc: 'Document requests', from: 'sh_opposing', to: 'lit_sr_assoc', what: 'The other side lists the categories of documents the client must search for and produce.' },
              { doc: 'Collected custodian data', from: 'sh_client', to: 'disc_analyst', what: 'Mailboxes, chats and shared drives of the employees involved, with chain of custody.' },
              { doc: 'Review protocol', from: 'lit_sr_assoc', to: 'disc_pm', what: 'What counts as responsive, privileged or hot, with examples for the review team.' },
              { doc: 'Review batch', from: 'disc_pm', to: 'disc_reviewer', what: 'A set of documents to code, or an AI-coded sample to validate.' },
              { doc: 'Privilege log', from: 'disc_reviewer', to: 'lit_sr_assoc', what: 'Each withheld document with date, author, recipients and the basis for privilege.' },
              { doc: 'Validation report', from: 'disc_pm', to: 'lit_partner', what: 'Recall, precision and elusion on the sample, to show the review is defensible.' },
              { doc: 'Document production', from: 'disc_pm', to: 'sh_opposing', what: 'Bates-numbered responsive documents with a load file, delivered to the other side.' }
            ]
          },
          {
            id: 'docketing',
            name: 'Court filing and deadline docketing',
            trigger: 'The court enters an order or a party files a document in an active case.',
            manual: {
              steps: [
                'Open each court email notice and download the filing',
                'Read the order and find every date and triggering event',
                'Look up the federal, state and local rules and count the days by hand',
                'Enter each deadline and reminder in the docket system',
                'Email the case team and have a second person check the dates',
                'Confirm outgoing filings were accepted and save the stamped copies'
              ],
              time: { value: 30, unit: 'min', per: 'court notice' },
              pain: 'Missed deadlines are a leading cause of malpractice claims, so every date is read and counted twice by hand.'
            },
            ai: {
              summary: 'AI reads each notice and order, proposes the deadlines from the court rules engine and drafts the calendar entries for review.',
              tools: ['Aderant Milana', 'Clio Docket', 'Claude Opus 5.6 for reading orders'],
              steps: [
                { by: 'ai', text: 'Dockets are monitored and new filings and orders arrive already matched to the matter' },
                { by: 'ai', text: 'Dates and triggering events are extracted from the order' },
                { by: 'ai', text: 'Deadlines are calculated by the court rules engine and drafted as calendar entries' },
                { by: 'human', text: 'Docketing specialist checks every date against the order and the rules before release' },
                { by: 'human', text: 'Responsible attorney confirms the deadline and owns it' }
              ],
              time: { value: 11, unit: 'min', per: 'court notice' }
            },
            saving: { pct: 63, perWeek: 'about 12 hours per docketing specialist' },
            basis: 'Estimate. Mitratech reports up to 66% less manual docketing effort for its ARIES AI docketing in corporate legal teams (vendor-reported, no method published). The human check of every date is kept because a wrong deadline is malpractice.',
            flows: [
              { doc: 'Scheduling order', from: 'sh_court', to: 'disc_docket', what: 'The judge sets dates for discovery, motions and trial that drive every later deadline.' },
              { doc: 'Deadline confirmation request', from: 'disc_docket', to: 'lit_assoc', what: 'Calculated dates and the rule behind each, for the attorney to confirm.' },
              { doc: 'Weekly docket report', from: 'disc_docket', to: 'lit_partner', what: 'Every deadline in the next 30 days on cases the partner supervises, with the responsible lawyer.' },
              { doc: 'Filing and trial calendar', from: 'disc_docket', to: 'disc_paralegal_mgr', what: 'Filings and trials due in the next six weeks, so paralegals and overtime can be planned.' },
              { doc: 'Paralegal assignment sheet', from: 'disc_paralegal_mgr', to: 'disc_paralegal', what: 'Who covers which filing and which trial team, with the overtime already approved.' },
              { doc: 'Notice of electronic filing', from: 'sh_court', to: 'disc_docket', what: 'Court receipt showing a filing was accepted, with the time stamp and docket number.' },
              { doc: 'Unconfirmed deadline alert', from: 'disc_docket', to: 'lit_head', what: 'A deadline within three days that no attorney has acknowledged.' }
            ]
          },
          {
            id: 'trial_binder',
            name: 'Exhibit list and trial binder assembly',
            trigger: 'The pretrial order sets the date for exchanging exhibit lists and deposition designations.',
            manual: {
              steps: [
                'Collect candidate exhibits from the chronology, depositions and motions',
                'Number each exhibit and type the exhibit list with dates, descriptions and Bates ranges',
                'Mark deposition designations by page and line from every transcript',
                'Track objections from the other side against each exhibit and designation',
                'Print, tab and index binders for each witness, the judge and counsel'
              ],
              time: { value: 60, unit: 'h', per: 'trial' },
              pain: 'Every late change to one exhibit ripples through the list, the binders and the outlines days before trial.'
            },
            ai: {
              summary: 'AI builds the exhibit list and designations from the case record and keeps binders in sync. The trial team chooses the evidence.',
              tools: ['Everlaw Storybuilder', 'Opus 2', 'Relativity aiR for Case Strategy'],
              steps: [
                { by: 'ai', text: 'Exhibit list is generated from tagged documents with descriptions and Bates ranges' },
                { by: 'ai', text: 'Testimony supporting each fact is proposed as page and line designations' },
                { by: 'ai', text: 'Electronic binders are rebuilt and relinked whenever an exhibit changes' },
                { by: 'human', text: 'Trial team chooses the exhibits and designations and decides what to hold back' },
                { by: 'human', text: 'Paralegal checks every exhibit against the list and prepares the courtroom copies' }
              ],
              time: { value: 26, unit: 'h', per: 'trial' }
            },
            saving: { pct: 57, perWeek: 'about 8 hours per paralegal in the month before trial' },
            basis: 'Estimate. Based on the share of steps automated by trial preparation platforms (Everlaw Storybuilder, Opus 2), which link exhibits, transcripts and binders. No independent time study was found; evidence choices stay with the trial team.',
            flows: [
              { doc: 'Trial support plan', from: 'disc_head', to: 'lit_partner', what: 'Which paralegals, technology and war room support the trial team will get.' },
              { doc: 'Exhibit selection memo', from: 'lit_sr_assoc', to: 'disc_paralegal', what: 'The documents and testimony the trial team wants to use, by witness.' },
              { doc: 'Draft exhibit list', from: 'disc_paralegal', to: 'lit_sr_assoc', what: 'Numbered exhibits with dates, descriptions and Bates ranges, for attorney review.' },
              { doc: 'Deposition designations', from: 'disc_paralegal', to: 'lit_partner', what: 'Page and line excerpts of testimony the firm plans to read to the jury.' },
              { doc: 'Trial exhibit list', from: 'lit_sr_assoc', to: 'sh_opposing', what: 'The final exhibit list served on the other side, who may object to each item.' },
              { doc: 'Objections to exhibits', from: 'sh_opposing', to: 'lit_sr_assoc', what: 'Objections from the other side to specific exhibits, to be argued before trial.' },
              { doc: 'Trial binder', from: 'disc_paralegal', to: 'lit_partner', what: 'Tabbed exhibits, outlines and designations for each witness, ready for the courtroom.' }
            ]
          }
        ]
      },

      {
        id: 'knowledge',
        name: 'Knowledge and Research',
        purpose: 'Answers legal research questions, keeps model documents and precedents current and runs the legal AI tools lawyers use.',
        exec: 'cko',
        kind: 'legal',
        meetings: ['Research desk triage', 'Model forms editorial meeting', 'Legal AI steering group', 'New case law roundup'],
        roles: [
          { id: 'know_head', title: 'Director of Knowledge and Research', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Reviewing research desk turnaround: {count} open requests',
            'Agreeing on the model form priorities with the practice group heads',
            'Comparing renewal quotes for two legal research platforms',
            'Reporting AI tool adoption by practice to the management committee',
            'Approving the test plan for a new drafting assistant'
          ] },
          { id: 'know_research_mgr', title: 'Research Services Manager', level: 'manager', sizes: [0, 0, 1], reportsTo: 'know_head', tasks: [
            'Assigning {count} research requests from the litigation floor',
            'Checking an AI research answer before it goes to a partner',
            'Negotiating access to a specialist tax database',
            'Training summer associates on verifying citations',
            'Tracking research costs to recover from client matters'
          ] },
          { id: 'know_km_attorney', title: 'Knowledge Management Attorney', level: 'senior', sizes: [0, 1, 3], reportsTo: 'know_head', tasks: [
            'Updating the model purchase agreement after a new court ruling',
            'Writing a practice note on earnout disputes',
            'Reviewing the {co} deal file for clauses worth adding to the clause bank',
            'Drafting a client alert on a new state privacy law',
            'Answering a question from an associate on the standard indemnity cap'
          ] },
          { id: 'know_engineer', title: 'Legal Engineer', level: 'senior', sizes: [0, 1, 2], reportsTo: 'know_head', tasks: [
            'Building a due diligence review workflow in the firm AI platform',
            'Testing a lease abstraction prompt on {count} sample leases',
            'Measuring citation accuracy of two research tools on a test set',
            'Writing the prompt library for the corporate group',
            'Running a training session on AI drafting for the real estate group'
          ] },
          { id: 'know_librarian', title: 'Research Librarian', level: 'staff', sizes: [0, 1, 4], station: 'counter', reportsTo: 'know_research_mgr', tasks: [
            'Finding appellate decisions on a non-compete question for an associate',
            'Pulling the legislative history of a state statute',
            'Running a company background search on {co}',
            'Verifying every citation in an AI research report',
            'Setting up a docket alert for a lawsuit against a competitor'
          ] },
          { id: 'know_analyst', title: 'Knowledge Management Analyst', level: 'staff', sizes: [0, 0, 3], reportsTo: 'know_research_mgr', tasks: [
            'Tagging {count} closed-matter documents by deal type and industry',
            'Removing client names from a precedent before it is published',
            'Updating the experience database with deals that closed last month',
            'Fixing broken links in the model form library'
          ] },
          { id: 'know_intern', title: 'Library Intern', level: 'intern', sizes: [0, 0, 1], reportsTo: 'know_librarian', tasks: [
            'Shelving the new court rules supplements',
            'Checking a list of {count} citations for the research team',
            'Logging research requests in the tracking system',
            'Scanning a treatise chapter requested by a partner'
          ] }
        ],
        workflows: [
          {
            id: 'research_memo',
            name: 'Legal research memo',
            trigger: 'A partner needs to know how courts treat a legal question before advising a client.',
            manual: {
              steps: [
                'Turn the question into search terms and identify the jurisdictions',
                'Search case law databases, statutes and secondary sources',
                'Read the leading cases and check that each is still good law',
                'Write the memo with the question, short answer and analysis',
                'Check every citation and send the memo to the partner'
              ],
              time: { value: 9, unit: 'h', per: 'memo' },
              pain: 'A junior lawyer bills a full day to answer one question, and clients increasingly refuse to pay for it.'
            },
            ai: {
              summary: 'An AI research agent plans the research, reads the authorities and drafts a cited memo. A lawyer verifies every source.',
              tools: ['Thomson Reuters CoCounsel Legal Deep Research', 'Lexis+ with Protégé', 'Harvey', 'Legora Legal Research'],
              steps: [
                { by: 'ai', text: 'Research plan is drawn up and run across case law, statutes and practice guides' },
                { by: 'ai', text: 'Authorities are read and each one is checked for negative treatment' },
                { by: 'ai', text: 'Memo is drafted with a short answer and every statement linked to its source' },
                { by: 'human', text: 'Associate or librarian opens each cited case and confirms it says what the memo claims' },
                { by: 'human', text: 'Partner applies the answer to the facts at hand and gives the advice' }
              ],
              time: { value: 3.5, unit: 'h', per: 'memo' }
            },
            saving: { pct: 61, perWeek: 'about 5 hours per junior associate' },
            basis: 'Estimate. Based on the share of steps automated by research agents grounded in Westlaw and Lexis content. Verification stays at full cost: a peer-reviewed 2025 study found legal research tools gave wrong or unsupported answers to 17% to 33% of queries.',
            flows: [
              { doc: 'Client question', from: 'sh_client', to: 'lit_partner', what: 'Asks whether a non-compete clause can be enforced against a departing executive.' },
              { doc: 'Research assignment', from: 'lit_partner', to: 'lit_assoc', what: 'The legal question, the jurisdiction and when the answer is needed.' },
              { doc: 'Research request', from: 'lit_assoc', to: 'know_librarian', what: 'Asks for recent decisions and secondary sources on one part of the question.' },
              { doc: 'Source pack', from: 'know_librarian', to: 'lit_assoc', what: 'Verified cases, statutes and treatise sections, each checked as still good law.' },
              { doc: 'Summer associate memo', from: 'lit_summer', to: 'lit_assoc', what: 'A first memo on one narrow issue, written by a summer associate and checked line by line.' },
              { doc: 'Research memo', from: 'lit_assoc', to: 'lit_partner', what: 'Question, short answer and analysis with every authority cited.' },
              { doc: 'Advice letter', from: 'lit_partner', to: 'sh_client', what: 'The legal answer applied to the facts the client faces, with the risk and a recommendation.' }
            ]
          },
          {
            id: 'precedent_bank',
            name: 'Model form and clause bank update',
            trigger: 'A deal closes or the law changes and the model documents need updating.',
            manual: {
              steps: [
                'Ask partners by email which closed deals had clauses worth keeping',
                'Find the final signed versions in the document system',
                'Remove client names and deal terms by hand',
                'Compare the new clauses with the current model form and decide what to change',
                'Write drafting notes and publish the update to the form library'
              ],
              time: { value: 12, unit: 'h', per: 'model form update' },
              pain: 'Knowledge lawyers cannot keep up, so associates copy from whatever deal they did last.'
            },
            ai: {
              summary: 'AI finds the final versions of closed deals, anonymizes them, compares clauses with the model form and drafts the update.',
              tools: ['iManage Insight+', 'Litera Foundation', 'Harvey', 'Legora'],
              steps: [
                { by: 'ai', text: 'Final signed versions are identified among the drafts and tagged by deal type' },
                { by: 'ai', text: 'Client names, prices and other deal specifics are stripped out' },
                { by: 'ai', text: 'Clauses are compared with the model form and differences are ranked by how often they recur' },
                { by: 'human', text: 'Knowledge management attorney decides what becomes firm standard and writes the drafting note' },
                { by: 'human', text: 'Practice group head approves the new model form' }
              ],
              time: { value: 5, unit: 'h', per: 'model form update' }
            },
            saving: { pct: 58, perWeek: 'about 7 hours per knowledge management attorney' },
            basis: 'Estimate. No published figures were found. Based on the share of steps automated: finding final versions, anonymizing and clause comparison are machine work, while deciding the firm position and approval stay with lawyers.',
            flows: [
              { doc: 'Model form priorities', from: 'know_head', to: 'corp_head', what: 'The standard documents due for an update this quarter, for the practice head to rank.' },
              { doc: 'Closed deal documents', from: 'corp_paralegal', to: 'know_km_attorney', what: 'Final signed agreements from a completed deal, offered for the precedent bank.' },
              { doc: 'Anonymized precedent', from: 'know_analyst', to: 'know_km_attorney', what: 'A closed-deal agreement with client names, prices and signatures removed, ready to compare with the model form.' },
              { doc: 'Clause comparison', from: 'know_km_attorney', to: 'corp_partner', what: 'How recent deals departed from the model form, with a proposed new standard.' },
              { doc: 'Model form approval', from: 'corp_head', to: 'know_km_attorney', what: 'The practice head signs off on the updated model purchase agreement.' },
              { doc: 'Model form update notice', from: 'know_km_attorney', to: 'corp_sr_assoc', what: 'Tells the group what changed in the standard document and why.' },
              { doc: 'Experience database update', from: 'know_analyst', to: 'intake_proposal', what: 'Deals closed last month with value, industry and lead partner, for the pitch team to search.' }
            ]
          },
          {
            id: 'client_alert',
            name: 'Legal update and client alert',
            trigger: 'A court, legislature or regulator issues a decision that affects many clients.',
            manual: {
              steps: [
                'Scan court, agency and legislative feeds each morning',
                'Read the new decision or statute in full',
                'Decide which clients and industries are affected',
                'Write a two-page alert, check every citation and get a partner to review it',
                'Build the mailing list by hand and send the alert'
              ],
              time: { value: 7, unit: 'h', per: 'client alert' },
              pain: 'By the time the alert is approved, three competitors have already sent theirs.'
            },
            ai: {
              summary: 'AI monitors the sources, summarizes what changed, drafts the alert and proposes which clients should receive it.',
              tools: ['Harvey Horizon Scanning', 'Legora Monitors', 'Lexis+ with Protégé'],
              steps: [
                { by: 'ai', text: 'Courts, agencies and legislatures are monitored and relevant changes are flagged' },
                { by: 'ai', text: 'Decision is summarized and a draft alert is written in the house style' },
                { by: 'ai', text: 'Clients with matching industries and open matters are proposed as recipients' },
                { by: 'human', text: 'Knowledge management attorney checks the summary against the source and edits the draft' },
                { by: 'human', text: 'Partner approves the legal position before anything is sent to clients' }
              ],
              time: { value: 2.5, unit: 'h', per: 'client alert' }
            },
            saving: { pct: 64, perWeek: 'about 4 hours per knowledge management attorney' },
            basis: 'Estimate. Based on the share of steps automated by the monitoring and drafting features of legal AI platforms (Harvey, Legora, Lexis+ with Protégé). No independent time study was found; a partner always approves the legal position.',
            flows: [
              { doc: 'New decision notice', from: 'know_librarian', to: 'know_km_attorney', what: 'A court ruling or new rule that may affect clients, with the full text.' },
              { doc: 'Citation check list', from: 'know_intern', to: 'know_librarian', what: 'Every case cited in the alert looked up in the database, with the ones that do not match marked.' },
              { doc: 'Verified authorities note', from: 'know_research_mgr', to: 'know_km_attorney', what: 'Confirms that every case in the alert says what the draft claims and is still good law.' },
              { doc: 'Draft client alert', from: 'know_km_attorney', to: 're_head', what: 'Two-page summary of the change and what clients should do, for approval by the practice head.' },
              { doc: 'Alert recipient list', from: 'know_km_attorney', to: 'intake_proposal', what: 'Clients and contacts who should receive the alert, to be loaded for mailing.' },
              { doc: 'Client alert', from: 'intake_proposal', to: 'sh_client', what: 'A short summary of a legal change and what the client should do about it.' }
            ]
          }
        ]
      },

      {
        id: 'finance',
        name: 'Finance and Billing',
        purpose: 'Turns recorded time into invoices clients will pay, collects the cash and keeps client trust money separate.',
        exec: 'cfo',
        kind: 'office',
        meetings: ['Month-end billing meeting', 'Collections review', 'Unbilled time review', 'Rate and pricing committee'],
        roles: [
          { id: 'fin_head', title: 'Director of Finance', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing unbilled time older than 60 days with each practice head',
            'Preparing the monthly realization and collection report',
            'Approving the billing run for {count} matters',
            'Reconciling the client trust account with the bank statement',
            'Forecasting cash for the quarterly partner distribution'
          ] },
          { id: 'fin_billing_mgr', title: 'Billing Manager', level: 'manager', sizes: [0, 1, 2], reportsTo: 'fin_head', tasks: [
            'Assigning month-end pre-bills across the billing team',
            'Resolving an invoice rejected by the e-billing portal of {co}',
            'Checking that a new client billing rule is set up correctly',
            'Reviewing write-downs above {pct}% before invoices go out',
            'Chasing partners who have not returned their pre-bills'
          ] },
          { id: 'fin_pricing', title: 'Senior Pricing Analyst', level: 'senior', sizes: [0, 0, 2], reportsTo: 'fin_head', tasks: [
            'Modeling a fixed fee for a portfolio of employment cases',
            'Comparing budget to actual fees on matter {n}',
            'Preparing rate options for a panel proposal',
            'Analyzing profitability by client for the annual rate review',
            'Building a matter budget by phase and task code'
          ] },
          { id: 'fin_trust', title: 'Trust Accountant', level: 'senior', sizes: [0, 0, 2], reportsTo: 'fin_head', tasks: [
            'Recording a client retainer of {amt} in the trust ledger',
            'Reconciling the three-way trust balance for the month',
            'Releasing escrow funds after written partner approval',
            'Checking that no client ledger has gone negative',
            'Preparing the annual trust account compliance filing'
          ] },
          { id: 'fin_billing', title: 'Billing Specialist', level: 'staff', sizes: [1, 3, 9], reportsTo: 'fin_billing_mgr', tasks: [
            'Generating the pre-bill for matter {n} for the billing partner',
            'Fixing task codes on {count} time entries before e-billing',
            'Applying a {pct}% volume discount to an invoice',
            'Splitting block-billed entries the client guidelines do not allow',
            'Submitting a LEDES invoice file to the client e-billing portal',
            'Correcting time narratives that reveal privileged detail'
          ] },
          { id: 'fin_collections', title: 'Collections Specialist', level: 'staff', sizes: [0, 1, 3], reportsTo: 'fin_billing_mgr', tasks: [
            'Calling the accounts payable team at {co} about an invoice 75 days overdue',
            'Sending the weekly aged receivables list to partners',
            'Applying a wire payment of {amt} to three invoices',
            'Agreeing on a payment plan with a client in arrears',
            'Asking a partner to call a client about an unpaid bill'
          ] },
          { id: 'fin_ap', title: 'Accounts Payable Specialist', level: 'staff', sizes: [0, 1, 3], reportsTo: 'fin_head', tasks: [
            'Coding a court reporter invoice to client matter {n}',
            'Paying an expert witness invoice of {amt}',
            'Matching filing fee receipts to the firm credit card statement',
            'Setting up a new eDiscovery vendor in the payment system',
            'Checking whether a travel expense can be billed under client guidelines'
          ] }
        ],
        workflows: [
          {
            id: 'time_entry',
            name: 'Daily time entry',
            trigger: 'A lawyer finishes a working day spread across several client matters.',
            manual: {
              steps: [
                'Reconstruct the day from memory, calendar, sent emails and call logs',
                'Split the work into six-minute units per client matter',
                'Write a narrative for each entry that fits the client billing rules',
                'Pick phase and task codes for clients that require them',
                'Submit the entries, often days late, and fix the ones billing sends back'
              ],
              time: { value: 25, unit: 'min', per: 'lawyer per day' },
              pain: 'Time entered late from memory leaks billable hours, and vague narratives get invoices rejected.'
            },
            ai: {
              summary: 'AI watches the work as it happens, drafts each entry with matter, duration and narrative, and checks it against client rules.',
              tools: ['Laurel', 'PointOne', 'Intapp Time with Celeste', 'Aderant Expert Sierra'],
              steps: [
                { by: 'ai', text: 'Emails, documents, calls and meetings are captured and matched to the right matter' },
                { by: 'ai', text: 'Draft entries are written with duration, task code and a compliant narrative' },
                { by: 'ai', text: 'Block billing and entries that break client guidelines are flagged before submission' },
                { by: 'human', text: 'Lawyer reviews the draft day, corrects what the tool cannot see and releases it' }
              ],
              time: { value: 8, unit: 'min', per: 'lawyer per day' }
            },
            saving: { pct: 68, perWeek: 'about 1.4 hours per lawyer, before counting recovered billable time' },
            basis: 'Estimate. Laurel reports up to 30 minutes recovered per lawyer per day and PointOne 2.3 more billable hours per attorney per week (both vendor-reported). The saving shown is entry time only, not the extra hours captured.',
            flows: [
              { doc: 'Handwritten time notes', from: 'lit_partner', to: 'lit_secretary', what: 'A week of time scribbled on paper by a partner, for the secretary to enter.' },
              { doc: 'Daily time entries', from: 'lit_assoc', to: 'fin_billing', what: 'Hours by client matter in six-minute units, each with a narrative and task code.' },
              { doc: 'Time entry correction request', from: 'fin_billing', to: 'lit_assoc', what: 'Entries that break client rules: block billing, a vague narrative or a wrong code.' },
              { doc: 'Missing time report', from: 'fin_billing_mgr', to: 'lit_head', what: 'Lawyers with unrecorded days this month, sent before the billing run.' },
              { doc: 'Unbilled time report', from: 'fin_head', to: 'cfo', what: 'Recorded time still not billed after 90 days, by partner, with the reason for each hold.' }
            ]
          },
          {
            id: 'prebill',
            name: 'Pre-bill review and invoicing',
            trigger: 'At month end every active matter gets a pre-bill for the billing partner to review.',
            manual: {
              steps: [
                'Generate a pre-bill per matter and send it to the billing partner',
                'Read every time entry and check it against the client guidelines',
                'Rewrite vague narratives and move or split wrong entries',
                'Mark write-downs and discounts and return the edits to billing',
                'Key the changes, build the invoice and convert it to the client e-billing format',
                'Fix and resubmit the invoices the client portal rejects'
              ],
              time: { value: 50, unit: 'min', per: 'pre-bill' },
              pain: 'Partners sit on pre-bills for weeks, and each rejected invoice delays the cash by a month or more.'
            },
            ai: {
              summary: 'AI checks every entry against the client rules, fixes narratives, proposes write-downs and builds a compliant invoice for approval.',
              tools: ['PointOne', 'Intapp Time with Celeste', 'Aderant Onyx', 'Aderant BillBlast'],
              steps: [
                { by: 'ai', text: 'Each entry is tested against the client guidelines and the matter budget' },
                { by: 'ai', text: 'Narratives are cleaned up and block-billed or miscoded entries are corrected' },
                { by: 'ai', text: 'Likely rejections and suggested write-downs are listed with reasons' },
                { by: 'human', text: 'Billing partner decides the write-downs and approves the bill' },
                { by: 'human', text: 'Billing specialist handles disputes and anything the client portal still rejects' }
              ],
              time: { value: 18, unit: 'min', per: 'pre-bill' }
            },
            saving: { pct: 64, perWeek: 'about 8 hours per billing specialist and 1 per billing partner' },
            basis: 'Estimate. Based on the share of checks automated by billing compliance tools (PointOne, Intapp Time with Celeste, Aderant Onyx); vendors publish no audited figures. Write-down decisions and client disputes stay with the billing partner.',
            flows: [
              { doc: 'Pre-bill', from: 'fin_billing', to: 'lit_partner', what: 'Draft invoice listing every time entry and cost on the matter, for partner edits.' },
              { doc: 'Pre-bill markup', from: 'lit_partner', to: 'fin_billing', what: 'Edited narratives, transfers and write-downs the partner wants before billing.' },
              { doc: 'Write-off approval request', from: 'fin_billing_mgr', to: 'fin_head', what: 'A write-down above the partner limit, with the reason and the client history.' },
              { doc: 'Client invoice', from: 'fin_billing', to: 'sh_client', what: 'The final bill in the client e-billing format, with task codes on every line.' },
              { doc: 'Invoice rejection', from: 'sh_client', to: 'fin_billing', what: 'The client system refuses lines that break its guidelines, such as block billing.' },
              { doc: 'Payment remittance', from: 'sh_client', to: 'fin_collections', what: 'Notice of which invoices a wire payment covers, so the cash can be applied.' },
              { doc: 'Aged receivables report', from: 'fin_collections', to: 'lit_partner', what: 'Unpaid invoices by age for clients the partner manages, with a request to call.' }
            ]
          },
          {
            id: 'cost_recovery',
            name: 'Vendor invoices and client costs',
            trigger: 'An expert, court reporter or filing service sends an invoice for work on a client matter.',
            manual: {
              steps: [
                'Open the invoice from email or mail and key it into the accounting system',
                'Work out which client matter it belongs to and ask the lawyer if unclear',
                'Check the charge against the engagement terms and the client expense rules',
                'Route it for approval by the responsible partner',
                'Pay the vendor and post the cost to the matter so it reaches the next bill'
              ],
              time: { value: 14, unit: 'min', per: 'invoice' },
              pain: 'Costs coded to the wrong matter are never billed, and the firm ends up funding its clients.'
            },
            ai: {
              summary: 'AI reads each invoice, finds the client matter, checks the client expense rules and routes it for one-click approval.',
              tools: ['Vic.ai', 'Stampli', 'Tipalti', 'Aderant Expert Sierra'],
              steps: [
                { by: 'ai', text: 'Invoice is read and coded to the client matter from the caption, case number or reference' },
                { by: 'ai', text: 'Charge is checked against client expense rules and duplicate invoices are caught' },
                { by: 'ai', text: 'Approval is routed to the responsible lawyer and payment is scheduled' },
                { by: 'human', text: 'Lawyer confirms the work was done and the amount is right' },
                { by: 'human', text: 'Accounts payable specialist resolves exceptions and releases the payment run' }
              ],
              time: { value: 4, unit: 'min', per: 'invoice' }
            },
            saving: { pct: 71, perWeek: 'about 10 hours per accounts payable specialist' },
            basis: 'Estimate. Based on touchless processing rates reported by accounts payable AI vendors such as Vic.ai and Stampli (vendor-reported), reduced because matching an invoice to the right client matter often needs a lawyer.',
            flows: [
              { doc: 'Expert invoice', from: 'sh_expert', to: 'fin_ap', what: 'Hours and expenses for the expert analysis and report on a client matter.' },
              { doc: 'Court reporter invoice', from: 'sh_reporter', to: 'fin_ap', what: 'Charges for attendance and the certified transcript of a deposition.' },
              { doc: 'Cost approval request', from: 'fin_ap', to: 'lit_sr_assoc', what: 'Asks the lawyer to confirm the work was done and which matter it belongs to.' },
              { doc: 'Trust disbursement request', from: 'fin_ap', to: 'fin_trust', what: 'Asks to pay an expert from the cost deposit the client placed in the trust account.' },
              { doc: 'Research charges report', from: 'know_research_mgr', to: 'fin_ap', what: 'Database charges of the month matched to client matters, so they can be billed on instead of absorbed.' },
              { doc: 'Disbursement posting', from: 'fin_ap', to: 'fin_billing', what: 'Approved costs added to the matter so they appear on the next pre-bill.' }
            ]
          }
        ]
      },

      {
        id: 'it_ops',
        name: 'IT and Operations',
        purpose: 'Runs the document, billing and AI systems lawyers work in, protects client data and handles mail and records.',
        exec: 'coo',
        kind: 'engineering',
        meetings: ['Change advisory board', 'Security incident review', 'Service desk stand-up', 'AI tool rollout check-in'],
        roles: [
          { id: 'it_head', title: 'Director of IT and Operations', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing the findings of a security audit by the client {co}',
            'Presenting the legal AI platform costs to the Chief Operating Officer',
            'Planning the document management system upgrade',
            'Approving access to a new AI drafting tool for the corporate group',
            'Checking service desk response times: {count} tickets open'
          ] },
          { id: 'it_service_mgr', title: 'IT Service Delivery Manager', level: 'manager', sizes: [0, 0, 1], reportsTo: 'it_head', tasks: [
            'Reviewing tickets that breached the four-hour response target',
            'Scheduling laptop replacements for {count} lawyers',
            'Updating the knowledge base article on document recovery',
            'Planning support cover for a trial team working the weekend'
          ] },
          { id: 'it_office_mgr', title: 'Office Services Manager', level: 'manager', sizes: [0, 0, 1], reportsTo: 'it_head', tasks: [
            'Agreeing on the offsite storage contract for closed matter files',
            'Planning the destruction of {count} boxes of records past their retention date',
            'Organizing conference rooms for a three-day arbitration hearing',
            'Reviewing mailroom scanning volumes with the records team'
          ] },
          { id: 'it_security', title: 'Information Security Analyst', level: 'senior', sizes: [0, 1, 2], reportsTo: 'it_head', tasks: [
            'Answering a {count}-page security questionnaire from a bank client',
            'Setting up an ethical wall around a new matter',
            'Reviewing the data handling terms of an AI vendor',
            'Investigating a phishing email reported by a partner',
            'Testing that client data is excluded from AI model training'
          ] },
          { id: 'it_engineer', title: 'Legal Applications Engineer', level: 'senior', sizes: [0, 1, 3], reportsTo: 'it_head', tasks: [
            'Connecting the document management system to the AI assistant',
            'Fixing a failed sync between the time entry and billing systems',
            'Rolling out the Word drafting add-in to the real estate group',
            'Restoring the deleted workspace for matter {n} from backup',
            'Testing single sign-on for the eDiscovery platform'
          ] },
          { id: 'it_helpdesk', title: 'Service Desk Technician', level: 'staff', sizes: [0, 1, 6], station: 'counter', reportsTo: 'it_service_mgr', tasks: [
            'Resetting a password for {name}',
            'Recovering an unsaved brief from a crashed laptop',
            'Setting up a laptop and phone for {name}, a new associate',
            'Fixing the video link in the deposition conference room',
            'Unlocking a document checked out by a lawyer on vacation'
          ] },
          { id: 'it_records', title: 'Records and Mail Clerk', level: 'staff', sizes: [1, 1, 6], station: 'floor', reportsTo: 'it_office_mgr', tasks: [
            'Scanning the morning mail and routing it to the right matter',
            'Delivering a court notice by hand to the docketing team',
            'Pulling a closed file from offsite storage for a partner',
            'Boxing {count} files for a matter that just closed',
            'Logging original signed deeds into the vault'
          ] }
        ],
        workflows: [
          {
            id: 'service_desk',
            name: 'IT service desk requests',
            trigger: 'A lawyer cannot open a document, forgot a password or needs access to a matter.',
            manual: {
              steps: [
                'Take the call or email and log a ticket',
                'Ask follow-up questions to understand the problem',
                'Search the knowledge base or ask a colleague for the fix',
                'Check with the matter partner before granting access to restricted files',
                'Apply the fix remotely and close the ticket'
              ],
              time: { value: 18, unit: 'min', per: 'ticket' },
              pain: 'A lawyer billing by the hour waits on hold while the same ten problems are solved again and again.'
            },
            ai: {
              summary: 'An AI agent resolves routine requests in chat and prepares the rest for a technician with the diagnosis done.',
              tools: ['ServiceNow Now Assist', 'Atlassian Rovo in Jira Service Management', 'Freshworks Freddy AI Agent'],
              steps: [
                { by: 'ai', text: 'Agent answers in chat, resets passwords and restores document versions on its own' },
                { by: 'ai', text: 'Access requests are checked against ethical walls before anything is granted' },
                { by: 'ai', text: 'Other tickets are classified, enriched with device data and routed' },
                { by: 'human', text: 'Technician handles hardware, outages and anything touching restricted matters' }
              ],
              time: { value: 7, unit: 'min', per: 'ticket' }
            },
            saving: { pct: 61, perWeek: 'about 13 hours per service desk technician' },
            basis: 'Estimate. Freshworks reports about 66% ticket deflection for its AI agent (vendor-reported). Reduced here because law firm tickets often involve matter security, which a person must approve.',
            flows: [
              { doc: 'Support ticket', from: 'corp_assoc', to: 'it_helpdesk', what: 'A lawyer cannot open the data room export an hour before a client call.' },
              { doc: 'Matter access request', from: 'it_helpdesk', to: 'corp_partner', what: 'Asks the matter partner to approve adding a lawyer to a restricted workspace.' },
              { doc: 'Access approval', from: 'corp_partner', to: 'it_helpdesk', what: 'The partner confirms the lawyer may see the restricted matter files.' },
              { doc: 'Escalated incident', from: 'it_helpdesk', to: 'it_engineer', what: 'A problem the desk cannot fix, with logs and the steps already tried.' },
              { doc: 'Breached ticket list', from: 'it_helpdesk', to: 'it_service_mgr', what: 'Tickets that passed the four-hour response target, with the cause and the lawyer who was waiting.' },
              { doc: 'Weekend support plan', from: 'it_service_mgr', to: 'lit_partner', what: 'Who is on call for a trial team working the weekend, at which hours and on which number.' }
            ]
          },
          {
            id: 'security_questionnaire',
            name: 'Client security questionnaire response',
            trigger: 'A bank or healthcare client sends its annual information security questionnaire.',
            manual: {
              steps: [
                'Read 200 to 400 questions in the client spreadsheet or portal',
                'Search the previous answers and the policy library for each one',
                'Ask IT, records and the General Counsel for answers nobody has written down',
                'Write each answer and attach the policy or audit report as evidence',
                'Get sign-off and submit before the client deadline'
              ],
              time: { value: 20, unit: 'h', per: 'questionnaire' },
              pain: 'Clients now audit their law firms like any other vendor, and one analyst answers the same questions fifty ways.'
            },
            ai: {
              summary: 'AI answers each question from approved policies and past responses with the evidence attached. The analyst reviews the gaps.',
              tools: ['Conveyor', 'Microsoft 365 Copilot', 'Claude Opus 5.6 over the policy library'],
              steps: [
                { by: 'ai', text: 'Questionnaire is parsed in whatever spreadsheet or portal format the client uses' },
                { by: 'ai', text: 'Each answer is drafted from approved policies and past responses with a confidence score' },
                { by: 'ai', text: 'Questions with no approved source are listed for the right owner' },
                { by: 'human', text: 'Security analyst reviews low-confidence answers and anything about incidents or AI use' },
                { by: 'human', text: 'General Counsel approves commitments that go beyond current firm policy' }
              ],
              time: { value: 6, unit: 'h', per: 'questionnaire' }
            },
            saving: { pct: 70, perWeek: 'about 6 hours per information security analyst' },
            basis: 'Estimate. Conveyor reports 95% answer accuracy and three times the review capacity on security questionnaires (vendor-reported, mostly software companies). Reduced here because law firm answers must match what each client contract promises.',
            flows: [
              { doc: 'Security questionnaire', from: 'sh_client', to: 'it_security', what: 'Hundreds of questions on encryption, access, incidents and how the firm uses AI.' },
              { doc: 'Evidence request', from: 'it_security', to: 'it_engineer', what: 'Asks for backup test results and access logs to attach as proof.' },
              { doc: 'AI use statement', from: 'cko', to: 'it_security', what: 'Which AI tools may touch client documents, what the vendors keep and how lawyers check the answers.' },
              { doc: 'Records retention statement', from: 'it_office_mgr', to: 'it_security', what: 'How long closed files are kept, where the boxes are stored and how they are destroyed, to attach as proof.' },
              { doc: 'Security commitment review', from: 'it_security', to: 'gc', what: 'Answers that would promise more than firm policy, such as breach notice in 24 hours.' },
              { doc: 'Questionnaire sign-off', from: 'it_security', to: 'it_head', what: 'The completed answers and open risks, for the director to approve.' },
              { doc: 'Completed security questionnaire', from: 'it_head', to: 'sh_client', what: 'Signed answers with policies and audit reports attached as evidence.' }
            ]
          },
          {
            id: 'mail_filing',
            name: 'Incoming mail and records filing',
            trigger: 'The morning mail and courier deliveries arrive at the mailroom.',
            manual: {
              steps: [
                'Open and date-stamp each item',
                'Work out the client matter from the caption, reference or addressee',
                'Scan the document and name the file by hand',
                'Save it to the matter workspace and email the lawyer',
                'Walk court papers and original documents to docketing or the vault'
              ],
              time: { value: 6, unit: 'min', per: 'mail item' },
              pain: 'A court notice that sits in the wrong inbox for a day can turn into a missed deadline.'
            },
            ai: {
              summary: 'AI reads each scanned item, finds the matter, files it to the workspace and alerts docketing when it carries a deadline.',
              tools: ['iManage Work with AI Enrichment', 'NetDocuments', 'Claude Sonnet 5.6 for classification'],
              steps: [
                { by: 'ai', text: 'Scanned item is classified: court paper, contract, check, invoice or correspondence' },
                { by: 'ai', text: 'Client matter is identified from the caption, case number or names and the file is profiled' },
                { by: 'ai', text: 'Court papers and letters that carry a deadline are flagged to docketing at once' },
                { by: 'human', text: 'Mail clerk scans, checks low-confidence matches and handles originals and checks' }
              ],
              time: { value: 2, unit: 'min', per: 'mail item' }
            },
            saving: { pct: 67, perWeek: 'about 8 hours per records and mail clerk' },
            basis: 'Estimate. Based on the share of steps automated: classification, matter matching and filing are machine work, while opening, scanning and handling originals stay manual. No law firm benchmark was found.',
            flows: [
              { doc: 'Mailed court notice', from: 'sh_court', to: 'it_records', what: 'A paper notice from a state court that still serves by mail, starting a deadline.' },
              { doc: 'Scanned court notice', from: 'it_records', to: 'disc_docket', what: 'The scanned notice, routed to docketing the same morning it arrives.' },
              { doc: 'Hand-served papers', from: 'sh_opposing', to: 'intake_reception', what: 'Discovery requests or a subpoena delivered by hand to the front desk.' },
              { doc: 'Front desk delivery', from: 'intake_reception', to: 'it_records', what: 'Papers received at reception, passed to the mailroom for scanning within the hour.' },
              { doc: 'Original signed documents', from: 'sh_client', to: 'it_records', what: 'Wet-ink originals such as deeds and notes, to be logged into the vault.' },
              { doc: 'Client check', from: 'it_records', to: 'fin_collections', what: 'A payment received by mail, logged and passed on for deposit and posting.' },
              { doc: 'Matter mail notice', from: 'it_records', to: 're_paralegal', what: 'Tells the team that an item was scanned and filed to their matter workspace.' }
            ]
          }
        ]
      },

      {
        id: 'management',
        name: 'Management Committee',
        purpose: 'Sets firm strategy, admits and pays partners, manages risk and answers to the partnership.',
        exec: 'mp',
        kind: 'exec',
        meetings: ['Management committee meeting', 'Partner compensation committee', 'Quarterly partners meeting', 'Risk and ethics review'],
        roles: [
          { id: 'exec_cos', title: 'Chief of Staff', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Drafting the agenda for the management committee meeting',
            'Tracking {count} actions from the last partners meeting',
            'Preparing the Managing Partner for a client relationship review',
            'Coordinating the due diligence on a lateral partner group',
            'Editing the firm strategy update for the partnership'
          ] },
          { id: 'exec_risk', title: 'Risk and Ethics Counsel', level: 'manager', sizes: [0, 0, 1], reportsTo: 'exec_cos', tasks: [
            'Advising a partner on whether a waiver letter is enough',
            'Reviewing the AI use disclosure wording for engagement letters',
            'Logging a potential malpractice claim on matter {n} for the insurer',
            'Updating the firm policy on client confidentiality',
            'Answering an ethics question on fee sharing'
          ] },
          { id: 'exec_talent', title: 'Talent and Recruiting Manager', level: 'manager', sizes: [0, 1, 1], reportsTo: 'exec_cos', tasks: [
            'Planning the summer associate program for {count} students',
            'Scheduling partner interviews for a lateral candidate',
            'Reviewing associate evaluations before the compensation round',
            'Negotiating a placement fee with a legal recruiter',
            'Checking the lateral partner questionnaire from {name}'
          ] },
          { id: 'exec_analyst', title: 'Senior Strategy Analyst', level: 'senior', sizes: [0, 1, 2], reportsTo: 'exec_cos', tasks: [
            'Building the practice group profitability dashboard',
            'Modeling the book of business of a lateral candidate',
            'Benchmarking billing rates against {count} peer firms',
            'Analyzing realization by client for the annual rate review'
          ] },
          { id: 'exec_ea', title: 'Executive Assistant', level: 'staff', sizes: [0, 1, 3], reportsTo: 'exec_cos', tasks: [
            'Scheduling the partners meeting for {time}',
            'Collecting practice group reports for the committee pack',
            'Booking travel for a client visit',
            'Preparing the boardroom for the management committee'
          ] },
          { id: 'exec_recruit', title: 'Legal Recruiting Coordinator', level: 'staff', sizes: [0, 0, 2], reportsTo: 'exec_talent', tasks: [
            'Booking campus interviews at {count} law schools',
            'Sending offer letters to summer associates',
            'Collecting conflict forms from a lateral associate',
            'Organizing the summer associate welcome week'
          ] }
        ],
        workflows: [
          {
            id: 'mgmt_pack',
            name: 'Management committee pack',
            trigger: 'The monthly management committee meeting is one week away.',
            manual: {
              steps: [
                'Export hours, billings, collections and unbilled time from the billing system',
                'Rebuild the practice group and partner tables in spreadsheets',
                'Ask each practice head for commentary on pipeline and staffing',
                'Write the summary of what changed and why',
                'Format the pack and circulate it to the committee'
              ],
              time: { value: 22, unit: 'h', per: 'monthly pack' },
              pain: 'The numbers are a week old by the time they are formatted, and nobody has time to ask what they mean.'
            },
            ai: {
              summary: 'AI pulls the figures from the billing system, explains the variances and drafts the summary. People decide what to do.',
              tools: ['Aderant Expert Sierra', 'Workday Adaptive Planning', 'Microsoft 365 Copilot', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Hours, realization, collections and unbilled time are pulled with their source noted' },
                { by: 'ai', text: 'Variances by practice, partner and client are explained in plain language' },
                { by: 'ai', text: 'First draft of the summary and the charts is produced' },
                { by: 'human', text: 'Director of Finance checks the figures and the Chief of Staff edits the message' },
                { by: 'human', text: 'Managing Partner decides what goes to the committee' }
              ],
              time: { value: 8, unit: 'h', per: 'monthly pack' }
            },
            saving: { pct: 64, perWeek: 'about 3 hours across finance and the executive office' },
            basis: 'Estimate. Based on finance teams reporting forecast and reporting cycles cut from weeks to days with planning AI (vendor-reported by Workday), applied to a 22-hour manual pack. Review and judgment time is unchanged.',
            flows: [
              { doc: 'Practice report request', from: 'exec_ea', to: 'lit_head', what: 'Asks for the monthly commentary on pipeline, staffing and client issues.' },
              { doc: 'Practice group report', from: 'lit_head', to: 'exec_analyst', what: 'Pipeline, staffing and client issues in the practice this month.' },
              { doc: 'Monthly financial report', from: 'fin_head', to: 'exec_analyst', what: 'Hours, realization, collections and unbilled time by practice and partner.' },
              { doc: 'Cash collection forecast', from: 'cfo', to: 'exec_analyst', what: 'Expected collections to year end and what they leave for the quarterly partner distribution.' },
              { doc: 'Operations report', from: 'coo', to: 'exec_analyst', what: 'Intake times, utilization and project status for the committee pack.' },
              { doc: 'Draft committee pack', from: 'exec_analyst', to: 'exec_cos', what: 'Figures, charts and commentary assembled for editing.' },
              { doc: 'Management committee pack', from: 'exec_cos', to: 'mp', what: 'The approved monthly pack that goes to the committee members.' }
            ]
          },
          {
            id: 'lateral_dd',
            name: 'Lateral partner due diligence',
            trigger: 'A partner at another firm wants to join and bring clients along.',
            manual: {
              steps: [
                'Send the lateral partner questionnaire and chase the answers',
                'Run conflict searches on every client and matter the candidate lists',
                'Check bar records, references and any malpractice or disciplinary history',
                'Model the fees likely to follow from three years of billing figures',
                'Write the recommendation memo for the partnership vote'
              ],
              time: { value: 30, unit: 'h', per: 'lateral candidate' },
              pain: 'A bad lateral hire costs years of profit, yet the checks are run in a hurry between client work.'
            },
            ai: {
              summary: 'AI reads the questionnaire, runs the conflict searches, checks public records and drafts the memo. Partners judge fit and risk.',
              tools: ['Intapp Conflicts with Celeste agents', 'Microsoft 365 Copilot', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Questionnaire answers are extracted and gaps or inconsistencies are flagged' },
                { by: 'ai', text: 'Every listed client is searched for conflicts and the hits are triaged' },
                { by: 'ai', text: 'Bar records and public court filings are checked and a draft memo is written' },
                { by: 'human', text: 'General Counsel decides which conflicts can be waived or walled off' },
                { by: 'human', text: 'Management committee interviews the candidate and the partners vote' }
              ],
              time: { value: 13, unit: 'h', per: 'lateral candidate' }
            },
            saving: { pct: 57, perWeek: 'about 2 hours across the hiring team, more in hiring season' },
            basis: 'Estimate. No published figures exist for this process. Based on the share of steps automated: extraction, conflict searches and record checks are machine work, while references, interviews and the vote stay human.',
            flows: [
              { doc: 'Lateral partner questionnaire', from: 'exec_talent', to: 'intake_conflicts_analyst', what: 'Clients, matters, billings and history listed by the candidate, sent for conflict searches.' },
              { doc: 'Conflict disclosure form', from: 'exec_recruit', to: 'intake_conflicts_mgr', what: 'Past clients and matters of an associate who would move with the partner, collected for the conflicts team.' },
              { doc: 'Lateral conflict report', from: 'intake_conflicts_analyst', to: 'gc', what: 'Conflicts between clients the candidate would bring and existing clients, with possible fixes.' },
              { doc: 'Ethics clearance note', from: 'exec_risk', to: 'gc', what: 'Bar standing, discipline history and any open claims against the candidate.' },
              { doc: 'Book of business analysis', from: 'exec_analyst', to: 'exec_talent', what: 'Likely fees, rates and collections if the clients follow the candidate to the firm.' },
              { doc: 'Lateral hire recommendation', from: 'exec_talent', to: 'mp', what: 'Findings on conflicts, finances and references, for the partnership vote.' }
            ]
          },
          {
            id: 'summer_recruiting',
            name: 'Summer associate recruiting',
            trigger: 'Law schools open the campus interview season and the firm has to choose its next summer class.',
            manual: {
              steps: [
                'Ask each practice how many summer associates it can train and supervise',
                'Book interview slots with the law schools and match them to partner calendars by email',
                'Send resumes and transcripts to the interviewers and chase them for evaluation forms',
                'Rank the students in a spreadsheet and agree on the offers with the partners',
                'Write the offer letters one by one and track who has accepted',
                'Assign mentors and plan the welcome week'
              ],
              time: { value: 24, unit: 'h', per: 'summer associate hired' },
              pain: 'Every slot takes a chain of emails, and good students accept elsewhere while evaluation forms are missing.'
            },
            ai: {
              summary: 'Scheduling, reminders and offer letters run from the candidate record. Partners interview the students and decide on every offer.',
              tools: ['Flo (formerly Flo Recruit)', 'Workday Recruiting agents (HiredScore, Paradox)', 'Microsoft 365 Copilot'],
              steps: [
                { by: 'ai', text: 'Interview slots are matched to partner calendars and rebooked when a hearing moves' },
                { by: 'ai', text: 'Evaluation forms are requested after each interview and chased until they arrive' },
                { by: 'ai', text: 'Offer letters are drafted from the approved list and acceptances are tracked' },
                { by: 'human', text: 'Partners interview the students and write their own evaluations' },
                { by: 'human', text: 'Talent manager and partners decide every offer, and no student is ranked by a model' }
              ],
              time: { value: 12, unit: 'h', per: 'summer associate hired' }
            },
            saving: { pct: 50, perWeek: 'about 6 hours per recruiting coordinator during interview season' },
            basis: 'Estimate. No published law firm figure was used. Based on the steps automated: booking interviews, chasing forms and writing letters are about half of the hands-on hours. Interviews, decisions and the welcome week keep their full time.',
            flows: [
              { doc: 'Summer class request', from: 'lit_head', to: 'exec_talent', what: 'How many summer associates the practice can train next year and which seniors will supervise them.' },
              { doc: 'Summer hiring plan', from: 'exec_talent', to: 'mp', what: 'Number of offers, weekly salary and the law schools to visit, for the managing partner to approve.' },
              { doc: 'Campus interview schedule', from: 'exec_recruit', to: 'lit_partner', what: 'The students a partner meets on campus, with times, resumes and transcripts.' },
              { doc: 'Interview evaluation form', from: 'lit_partner', to: 'exec_recruit', what: 'Scores and comments on each student, due the same day so that second interviews can be booked.' },
              { doc: 'Offer recommendation list', from: 'exec_recruit', to: 'exec_talent', what: 'Students the interviewers want to hire, their evaluations side by side and the forms still missing.' },
              { doc: 'Welcome week schedule', from: 'exec_recruit', to: 'lit_summer', what: 'First-week program for a new summer associate: badge, training sessions, mentor and first assignment.' },
              { doc: 'Summer associate review', from: 'lit_sr_assoc', to: 'exec_talent', what: 'What the summer associate wrote and learned, and whether to offer a permanent position.' }
            ]
          }
        ]
      }
    ],

    quests: [
      {
        id: 'lawsuit_journey',
        title: 'Follow a lawsuit from client intake to the trial binder',
        intro: 'A client has just been sued. Trace the case through the building, from the conflict check to the binder the partner carries into court.',
        xp: 150,
        steps: [
          { type: 'doc', doc: 'Served complaint', text: 'Turn on satellite view and catch a Served complaint arriving from the Client.', learn: 'A lawsuit reaches the firm when a client is served and the clock to respond starts running.' },
          { type: 'role', role: 'intake_conflicts_analyst', text: 'Find a Senior Conflicts Analyst on the intake floor and click them.', learn: 'No lawyer may start work until the firm confirms it does not act for the other side.' },
          { type: 'workflow', workflow: 'pleading_draft', text: 'Open the First draft of a motion or pleading workflow and compare manual with AI.', learn: 'AI writes a first draft fast, but a lawyer must read every cited case before filing.' },
          { type: 'dept', dept: 'discovery', text: 'Go to the Paralegal and Discovery Center.', learn: 'Evidence review and court deadlines are run by specialists, not by the partners.' },
          { type: 'workflow', workflow: 'doc_review', text: 'Open the Document review in discovery workflow and compare manual with AI.', learn: 'Review is the biggest cost of a lawsuit and the first place firms put AI to work.' },
          { type: 'stakeholder', stakeholder: 'sh_opposing', text: 'Find Opposing Counsel at a deposition on the Litigation floor.', learn: 'Depositions are often held at the firm, with the other side and a court reporter in the room.' },
          { type: 'doc', doc: 'Deposition transcript', text: 'Catch a Deposition transcript arriving from the Court Reporter.', learn: 'Testimony under oath is recorded word for word and quoted later at trial.' },
          { type: 'doc', doc: 'Trial binder', text: 'Catch the Trial binder on its way to the litigation partner.', learn: 'Months of work end in a tabbed set of exhibits, outlines and testimony for the courtroom.' }
        ]
      },
      {
        id: 'deal_journey',
        title: 'Follow an acquisition from engagement letter to closing',
        intro: 'A client wants to buy a company. Follow the deal from the day the firm is hired to the day the money moves.',
        xp: 150,
        steps: [
          { type: 'stakeholder', stakeholder: 'sh_client', text: 'Find the Client in the ground floor lobby: a company that wants to buy a competitor.', learn: 'The client decides the deal. The firm advises, drafts and negotiates on its behalf.' },
          { type: 'doc', doc: 'Engagement letter', text: 'Turn on satellite view and catch an Engagement letter going out to the Client.', learn: 'The engagement letter fixes the scope and the fee terms before any work is billed.' },
          { type: 'dept', dept: 'corporate', text: 'Go to the Corporate and M&A floor.', learn: 'Deal lawyers work in teams: a partner, a senior associate and several associates.' },
          { type: 'role', role: 'corp_assoc', text: 'Find a Corporate Associate and click them.', learn: 'Associates do the reading: thousands of contracts in the data room the seller opened.' },
          { type: 'workflow', workflow: 'due_diligence', text: 'Open the Contract due diligence on an acquisition workflow and compare manual with AI.', learn: 'AI extracts the clauses. Lawyers decide which ones are a problem.' },
          { type: 'doc', doc: 'Lease abstract', text: 'Catch a Lease abstract on the Real Estate and Finance floor.', learn: 'Specialist teams feed the deal: each lease of the target is summarized on two pages.' },
          { type: 'workflow', workflow: 'closing', text: 'Open the Signing and closing checklist workflow and compare manual with AI.', learn: 'Closing is logistics: every signature and certificate must be in place on one day.' },
          { type: 'doc', doc: 'Closing binder', text: 'Catch the Closing binder on its way to the Client.', learn: 'The closing binder is the permanent record of everything that was signed.' }
        ]
      },
      {
        id: 'billing_journey',
        title: 'Follow a billable hour from time entry to cash',
        intro: 'A law firm sells hours. Follow one of them from the lawyer who worked it to the payment that arrives months later.',
        xp: 120,
        steps: [
          { type: 'role', role: 'lit_assoc', text: 'Find a Litigation Associate and click them.', learn: 'Associates record their day in six-minute units against client matters.' },
          { type: 'workflow', workflow: 'time_entry', text: 'Open the Daily time entry workflow and compare manual with AI.', learn: 'Time written down late is time lost. AI capture recovers hours nobody remembered.' },
          { type: 'dept', dept: 'finance', text: 'Go to the Finance and Billing floor.', learn: 'Billing turns recorded time into an invoice the client will accept.' },
          { type: 'doc', doc: 'Pre-bill', text: 'Catch a Pre-bill on its way to the billing partner.', learn: 'The partner edits and writes down time before the client ever sees a bill.' },
          { type: 'workflow', workflow: 'prebill', text: 'Open the Pre-bill review and invoicing workflow and compare manual with AI.', learn: 'Client guidelines decide what can be billed. Breaking them gets the invoice rejected.' },
          { type: 'doc', doc: 'Client invoice', text: 'Catch a Client invoice leaving for the Client.', learn: 'Realization is the share of recorded time that ends up billed and paid.' },
          { type: 'role', role: 'fin_collections', text: 'Find a Collections Specialist and click them.', learn: 'A bill is not revenue until it is collected. Large clients often pay after 60 days or more.' },
          { type: 'stakeholder', stakeholder: 'sh_client', text: 'Find the Client, whose payment ends the journey.', learn: 'Clients check each invoice against their own guidelines, often with billing software, before they pay.' }
        ]
      }
    ],

    quiz: [
      { q: 'What must happen before a law firm can start work on a new matter?', options: ['A conflict check must clear', 'The first invoice must be paid', 'The court must approve the firm', 'A paralegal must be assigned'], answer: 0, why: 'A firm may not act against the interests of a current client, so every new matter is checked for conflicts first.' },
      { q: 'How does a commercial law firm mainly earn its revenue?', options: ['Fees awarded by courts', 'Lawyer time billed to clients', 'Commissions on deals closed', 'Annual retainers from the state'], answer: 1, why: 'Most work is still billed by the hour, so recorded and collected time drives revenue.' },
      { q: 'What is a privilege log for?', options: ['Tracking billable hours by partner', 'Recording who may enter the building', 'Listing documents withheld from the other side and why', 'Logging court deadlines'], answer: 2, why: 'Privileged documents are withheld from production, but each one must be listed with the basis for the claim.' },
      { q: 'Who is responsible for a court deadline once it is on the docket?', options: ['The docketing specialist', 'The court clerk', 'The client', 'The responsible attorney'], answer: 3, why: 'Docketing calculates and reminds, but the attorney on the case answers for meeting the deadline.' },
      { q: 'In an acquisition, what is contract due diligence meant to find?', options: ['Typing errors in the purchase agreement', 'Contract terms that could change the price or stop the deal', 'The best law firm for the seller', 'The tax rate of the buyer'], answer: 1, why: 'Clauses such as change of control or exclusivity can destroy value, so the buyer needs to know before signing.' },
      { q: 'What does realization measure in a law firm?', options: ['How many cases the firm wins', 'How fast associates become partners', 'The share of recorded time that is billed and collected', 'The number of new clients per year'], answer: 2, why: 'Write-downs, discounts and unpaid bills mean a firm collects less than the standard value of the hours worked.' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
