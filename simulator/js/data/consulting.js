/* Consulting firm dataset: Brightwater Advisory, a management consulting firm
   that sells strategy, operations and data projects by the day or by fixed fee. */
(function (root) {
  root.ORGSIM_DATA = root.ORGSIM_DATA || {};
  root.ORGSIM_DATA['consulting'] = {
    id: 'consulting',
    label: 'Consulting firm',
    company: 'Brightwater Advisory',
    sector: 'Strategy, operations and data consulting',
    summary: 'Sells the time and judgment of its consultants by the day or for a fixed fee. Proposals win engagements, teams turn research, interviews and data into recommendations, and approved hours and milestones become invoices.',
    valueChain: ['Win the proposal', 'Sign statement of work', 'Staff the team', 'Research and analyze', 'Deliver the report', 'Invoice and collect'],

    stakeholders: [
      { id: 'sh_sponsor', name: 'Client Sponsor', kind: 'customer', site: 'office',
        about: 'The client executive who owns the problem and the budget, chairs the steering committee and signs off the deliverables.',
        onsite: { dept: 'strategy', place: 'meeting', count: [1, 1, 2], doing: [
          'Challenging the recommendation in a steering committee rehearsal',
          'Asking a partner whether a savings target of {bigamt} is realistic',
          'Signing off the phase one deliverable',
          'Explaining what the board really wants from this project',
          'Pushing for the final report one week earlier'
        ] } },
      { id: 'sh_client_team', name: 'Client Working Team', kind: 'customer', site: 'factory',
        about: 'Client managers and analysts who supply data, join workshops and have to live with the recommendations.',
        onsite: { dept: 'ops', place: 'meeting', count: [1, 2, 4], doing: [
          'Walking a consultant through how an order is really processed',
          'Sticking pain points on the wall in a process mapping workshop',
          'Correcting a draft process map step by step',
          'Promising the missing data extract by {time}',
          'Arguing about who owns action {count} on the log'
        ] } },
      { id: 'sh_procurement', name: 'Client Procurement', kind: 'payer', site: 'office',
        about: 'The buying and accounts payable side of the client: issues requests for proposal and purchase orders, and pays the invoices.' },
      { id: 'sh_expert', name: 'Industry Expert', kind: 'supplier', site: 'home',
        about: 'A former executive or specialist who sells an hour of industry knowledge at a time through an expert network.' },
      { id: 'sh_freelancer', name: 'Independent Consultant', kind: 'partner',
        about: 'A freelance specialist or small partner firm hired by the day when the firm lacks a skill or spare capacity.' },
      { id: 'sh_data_vendor', name: 'Market Data Provider', kind: 'supplier',
        about: 'Licenses the market reports, company databases and benchmarks that research and models are built on.' },
      { id: 'sh_candidate', name: 'Candidate', kind: 'supplier',
        about: 'Applies to join the firm. People are the one input a consulting firm cannot work without, so hiring is its supply chain.',
        onsite: { dept: 'talent', place: 'waiting', count: [0, 1, 3], doing: [
          'Waiting for a first-round case interview at {time}',
          'Practicing a market sizing question in their head',
          'Reading the case notes one more time before the final round',
          'Asking the recruiter when a decision will come'
        ] } }
    ],

    execs: [
      { id: 'mp', title: 'Managing Partner', short: 'MP', sizes: [1, 1, 1], tasks: [
        'Studying firm utilization and the pipeline before the partners meeting',
        'Calling the chief executive of {co} about a transformation program',
        'Deciding which partner leads the pursuit of a {bigamt} proposal',
        'Reading client feedback on a finished engagement',
        'Settling a staffing dispute between two practice leads',
        'Interviewing a candidate for principal'
      ] },
      { id: 'coo', title: 'Chief Operating Officer', short: 'COO', sizes: [0, 1, 1], tasks: [
        'Scanning the bench list: {count} consultants unassigned next week',
        'Approving a high-risk engagement on condition of a separate team',
        'Discussing the rollout of AI tools with the Head of IT and Workplace',
        'Signing a client security attestation',
        'Negotiating the expert network contract with {co}'
      ] },
      { id: 'cfo', title: 'Chief Financial Officer', short: 'CFO', sizes: [0, 1, 1], tasks: [
        'Questioning {bigamt} of unbilled work older than 30 days',
        'Approving a write-off of {amt} on a fixed-fee project that overran',
        'Comparing days sales outstanding with the target of 45 days',
        'Updating the rate card for next year',
        'Forecasting partner distributions for the quarter'
      ] },
      { id: 'cpo', title: 'Chief People Officer', short: 'CPO', sizes: [0, 0, 1], tasks: [
        'Calibrating promotion cases with the practice leads',
        'Investigating attrition of {pct}% among second-year consultants',
        'Setting campus hiring targets: {count} analysts for the autumn intake',
        'Approving the training curriculum for new engagement managers',
        'Reading exit interview themes for the quarter'
      ] },
      { id: 'cgo', title: 'Chief Growth Officer', short: 'CGO', sizes: [0, 0, 1], tasks: [
        'Reviewing the win rate on proposals above {bigamt}',
        'Planning account coverage for the top 20 clients',
        'Coaching a principal before a pitch to {co}',
        'Approving the thought leadership calendar for the quarter',
        'Debriefing a lost proposal with the procurement lead of the client'
      ] }
    ],

    departments: [
      {
        id: 'bd',
        name: 'Business Development',
        purpose: 'Finds opportunities, writes proposals and statements of work and keeps the pipeline honest.',
        exec: 'cgo',
        kind: 'studio',
        meetings: ['Monday pipeline call', 'Go or no-go review', 'Proposal kickoff', 'Win and loss debrief'],
        roles: [
          { id: 'bd_head', title: 'Director of Business Development', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Prioritizing the proposal calendar: {count} live pursuits this month',
            'Deciding which requests for proposal are worth answering',
            'Analyzing why the firm lost three public sector bids',
            'Agreeing key account plans with the Chief Growth Officer',
            'Comparing the win rate by practice for the quarter'
          ] },
          { id: 'bd_pursuit_mgr', title: 'Pursuit Manager', level: 'manager', sizes: [0, 1, 2], reportsTo: 'bd_head', tasks: [
            'Running the kickoff call for the {co} proposal',
            'Building the compliance matrix for a 60-page request for proposal',
            'Chasing a partner for the approach section due at {time}',
            'Checking the fee table against the rate card',
            'Submitting a proposal through the client procurement portal',
            'Collecting debrief feedback on a lost bid'
          ] },
          { id: 'bd_marketing_mgr', title: 'Marketing Manager', level: 'manager', sizes: [0, 0, 1], reportsTo: 'bd_head', tasks: [
            'Editing a thought leadership article on supply chain resilience',
            'Planning a client roundtable for {count} chief financial officers',
            'Qualifying {count} website leads from the latest report download',
            'Briefing a designer on the annual industry outlook',
            'Preparing the partner speaking schedule for conference season'
          ] },
          { id: 'bd_writer', title: 'Senior Proposal Writer', level: 'senior', sizes: [0, 1, 2], reportsTo: 'bd_pursuit_mgr', tasks: [
            'Rewriting the executive summary of the {co} proposal',
            'Tailoring three case studies to a retail banking client',
            'Turning a partner voice note into the approach section',
            'Updating the CV of {name} to the proposal format',
            'Proofreading a statement of work before it goes to Contracts'
          ] },
          { id: 'bd_designer', title: 'Presentation Designer', level: 'staff', sizes: [0, 1, 3], reportsTo: 'bd_pursuit_mgr', tasks: [
            'Redrawing a hand-sketched framework as a clean slide',
            'Laying out a {count}-page proposal in the firm template',
            'Building an infographic for a market study',
            'Fixing fonts and alignment on a deck that is due at {time}',
            'Designing the cover and dividers for a final report'
          ] },
          { id: 'bd_crm', title: 'CRM and Pipeline Analyst', level: 'staff', sizes: [0, 1, 2], reportsTo: 'bd_marketing_mgr', tasks: [
            'Updating opportunity stages after the Monday pipeline call',
            'Chasing a principal for the value of the {co} opportunity',
            'Building the weighted pipeline chart by practice',
            'Merging {count} duplicate client contacts in the CRM',
            'Listing proposals with no next step for more than 30 days'
          ] },
          { id: 'bd_coord', title: 'Proposal Coordinator', level: 'staff', sizes: [0, 0, 2], reportsTo: 'bd_pursuit_mgr', tasks: [
            'Booking the review meeting for proposal PR-{n}',
            'Collecting signed forms and certificates for a public tender',
            'Formatting {count} consultant CVs for a bid',
            'Printing and binding copies for a pitch presentation',
            'Filing the submitted proposal in the library'
          ] }
        ],
        workflows: [
          {
            id: 'rfp_proposal',
            name: 'Request for proposal response',
            trigger: 'A client procurement team issues a request for proposal with a two-week deadline.',
            manual: {
              steps: [
                'Read the request, list every requirement and hold a go or no-go call with the partner',
                'Search old proposals and ask around for matching case studies and consultant CVs',
                'Write the approach, work plan and team sections from a blank page',
                'Build the fee table in a spreadsheet from day rates and planned days',
                'Format the document in the firm template and bring every CV to the same layout',
                'Check each requirement is answered, collect partner edits and submit on the client portal'
              ],
              time: { value: 40, unit: 'h', per: 'proposal' },
              pain: 'Most hours go into finding and reformatting old material, so the thinking about this client gets squeezed.'
            },
            ai: {
              summary: 'An agent reads the request, builds the compliance matrix and drafts each section from past proposals. People set the approach and the price.',
              tools: ['AutogenAI', 'Loopio', 'Responsive', 'Claude Opus 5.6 over the proposal library'],
              steps: [
                { by: 'ai', text: 'Request is parsed into a compliance matrix with every requirement and deadline' },
                { by: 'ai', text: 'Past proposals, case studies and CVs that fit are found and tailored to the client' },
                { by: 'ai', text: 'First draft of each section is written in the firm voice with sources linked' },
                { by: 'human', text: 'Partner and principal decide the approach, the team and the price' },
                { by: 'human', text: 'Pursuit manager checks every claim and credential before submission' }
              ],
              time: { value: 18, unit: 'h', per: 'proposal' }
            },
            saving: { pct: 55, perWeek: 'about 8 hours per pursuit manager and proposal writer' },
            basis: 'Estimate. Vendors report 42% time saved (Loopio) and 70% less drafting time (AutogenAI); discounted because approach, pricing and partner review stay manual. Manual hours assume a competitive response of about 30 pages.',
            flows: [
              { doc: 'Request for proposal', from: 'sh_procurement', to: 'bd_pursuit_mgr', what: 'Scope, scoring rules, forms and the submission deadline for a new piece of work.' },
              { doc: 'Go or no-go recommendation', from: 'bd_pursuit_mgr', to: 'strat_head', what: 'Win chances, competitors, conflicts and the effort needed to bid.' },
              { doc: 'Credentials request', from: 'bd_pursuit_mgr', to: 'res_analyst', what: 'Asks for sanitized case studies and benchmarks that match the client and topic.' },
              { doc: 'Proposal draft', from: 'bd_writer', to: 'strat_principal', what: 'Approach, work plan, team and fees for the practice to correct.' },
              { doc: 'Proposal layout brief', from: 'bd_writer', to: 'bd_designer', what: 'Approved text, charts and CVs to set in the firm template.' },
              { doc: 'Final proposal', from: 'bd_pursuit_mgr', to: 'sh_procurement', what: 'The signed-off offer, submitted on the client portal: approach, team, timeline and price.' },
              { doc: 'Pitch presentation', from: 'strat_head', to: 'sh_sponsor', what: 'The partner and the proposed team present the offer and answer the client in person.' }
            ]
          },
          {
            id: 'sow_draft',
            name: 'Statement of work and fee estimate',
            trigger: 'A client accepts a proposal and asks for the paperwork so the team can start.',
            manual: {
              steps: [
                'Copy the last similar statement of work and strip out the old client details',
                'Rewrite scope, deliverables, milestones and assumptions from the proposal and call notes',
                'Build the fee estimate from the staffing plan, day rates and expected expenses',
                'Check the terms against the client master services agreement clause by clause',
                'Email drafts between partner, Finance and Contracts until everyone agrees',
                'Send to the client and track changes through two or three rounds'
              ],
              time: { value: 6, unit: 'h', per: 'statement of work' },
              pain: 'Vague scope and copied clauses written in a hurry are where fixed-fee projects later lose their margin.'
            },
            ai: {
              summary: 'AI drafts scope, milestones and fees from the proposal and flags terms that clash with the master agreement. People own scope and price.',
              tools: ['Certinia Veda AI (SOW Drafter agent)', 'Claude for Word', 'Ironclad'],
              steps: [
                { by: 'ai', text: 'Scope, deliverables and milestones are drafted from the proposal and meeting notes' },
                { by: 'ai', text: 'Fee estimate is built from the staffing plan and rate card, with margin shown' },
                { by: 'ai', text: 'Terms that conflict with the master agreement or firm policy are flagged' },
                { by: 'human', text: 'Principal tightens the scope, the assumptions and what is out of scope' },
                { by: 'human', text: 'Contracts manager and partner approve liability, payment terms and the final price' }
              ],
              time: { value: 2.5, unit: 'h', per: 'statement of work' }
            },
            saving: { pct: 58, perWeek: 'about 3 hours per principal in a week with a new engagement' },
            basis: 'Estimate. Drafting and cross-checking are about two thirds of the manual hours and are mostly automated; negotiation and approval are not. Certinia reports proposal creation cut from about eight hours to one (vendor-reported).',
            flows: [
              { doc: 'Award notice', from: 'sh_sponsor', to: 'strat_principal', what: 'The client confirms the firm has won and asks for a statement of work.' },
              { doc: 'Scope and staffing outline', from: 'strat_principal', to: 'bd_pursuit_mgr', what: 'Deliverables, timeline, team shape and assumptions agreed with the client.' },
              { doc: 'Fee estimate', from: 'bd_pursuit_mgr', to: 'fin_proj_acct', what: 'Planned days by grade at the rate card, expenses and expected margin, for a pricing check.' },
              { doc: 'Draft statement of work', from: 'bd_pursuit_mgr', to: 'fin_contracts_mgr', what: 'Scope, milestones, fees and terms, to check against the master agreement.' },
              { doc: 'Statement of work', from: 'strat_head', to: 'sh_sponsor', what: 'The contract for this engagement: scope, deliverables, milestones, team and fees, for signature.' },
              { doc: 'Signed statement of work', from: 'bd_coord', to: 'fin_contracts_spec', what: 'The copy signed by both sides, with the client order details, to file in the contract system.' },
              { doc: 'Purchase order', from: 'sh_procurement', to: 'fin_billing', what: 'The client order number that every invoice must quote before it can be paid.' }
            ]
          },
          {
            id: 'pipeline_update',
            name: 'Weekly pipeline update',
            trigger: 'The pipeline call is on Monday morning and the CRM is out of date again.',
            manual: {
              steps: [
                'Email every partner and principal asking for changes to their opportunities',
                'Read call notes and email threads to work out what really happened with each client',
                'Update stage, value, close date and next step in the CRM by hand',
                'Chase the people who did not answer before the call',
                'Build the pipeline slide with weighted value by practice and by stage'
              ],
              time: { value: 5, unit: 'h', per: 'weekly update' },
              pain: 'Partners sell but rarely type, so the forecast that drives hiring and staffing rests on stale data.'
            },
            ai: {
              summary: 'Call and email capture keeps each opportunity current and an agent prepares the forecast. Partners only confirm.',
              tools: ['Salesforce Agentforce', 'HubSpot Breeze agents', 'Gong'],
              steps: [
                { by: 'ai', text: 'Client calls and emails are summarized and matched to the right opportunity' },
                { by: 'ai', text: 'Stage, value, next step and close date are proposed for the owner to accept' },
                { by: 'ai', text: 'Stalled deals and missing next steps are flagged before the call' },
                { by: 'human', text: 'Partner confirms the stage and the real chance of winning' },
                { by: 'human', text: 'CRM analyst checks the totals and presents the forecast' }
              ],
              time: { value: 1.5, unit: 'h', per: 'weekly update' }
            },
            saving: { pct: 70, perWeek: 'about 3.5 hours per CRM analyst' },
            basis: 'Estimate. Chasing and rekeying are about 70% of the manual hours and are automated by call capture and CRM agents; judging each deal stays with the partner. No independent figure for consulting firms was found.',
            flows: [
              { doc: 'Client meeting notes', from: 'strat_principal', to: 'bd_crm', what: 'Who was met, what they need, the budget and the timing after a client conversation.' },
              { doc: 'Marketing qualified leads', from: 'bd_marketing_mgr', to: 'bd_crm', what: 'Contacts from report downloads and roundtables who asked for a conversation, to open as opportunities.' },
              { doc: 'Opportunity update request', from: 'bd_crm', to: 'ops_principal', what: 'Asks an owner to confirm stage, value and close date on deals that look stale.' },
              { doc: 'Proposal calendar', from: 'bd_pursuit_mgr', to: 'bd_head', what: 'Live bids with deadlines, expected value and the people each one ties up.' },
              { doc: 'Weekly pipeline report', from: 'bd_crm', to: 'mp', what: 'Weighted pipeline by practice and stage, with wins, losses and stalled deals.' },
              { doc: 'Pursuit priority list', from: 'bd_head', to: 'cgo', what: 'Which bids to chase, which to drop and where a partner is needed, ranked by value and win chance.' },
              { doc: 'Pipeline demand forecast', from: 'bd_crm', to: 'tal_staffing_mgr', what: 'Likely new engagements with start dates, size and the skills they will need.' }
            ]
          }
        ]
      },

      {
        id: 'strategy',
        name: 'Strategy Practice',
        purpose: 'Answers the big questions for client leadership: where to compete, what to buy and how to grow.',
        exec: 'mp',
        kind: 'office',
        meetings: ['Problem-solving session', 'Partner storyline review', 'Team check-in', 'Steering committee rehearsal'],
        roles: [
          { id: 'strat_head', title: 'Partner, Strategy Practice Lead', level: 'director', sizes: [1, 1, 1], station: 'office', tasks: [
            'Presenting the final recommendation to the board of {co}',
            'Challenging the storyline of a growth strategy deck',
            'Pricing a {bigamt} fixed-fee proposal',
            'Forecasting practice utilization and demand for next quarter',
            'Calling a client sponsor about a delayed decision',
            'Writing a promotion case for an engagement manager'
          ] },
          { id: 'strat_principal', title: 'Principal, Strategy', level: 'manager', sizes: [0, 1, 3], reportsTo: 'strat_head', tasks: [
            'Drafting the scope and staffing outline for a new engagement',
            'Leading a problem-solving session on a market entry case',
            'Editing a commercial due diligence report before it goes to the fund',
            'Meeting the strategy director of {co} to scope follow-on work',
            'Interviewing {name}, a consultant candidate, with a profitability case'
          ] },
          { id: 'strat_em', title: 'Engagement Manager, Strategy', level: 'manager', sizes: [1, 2, 5], reportsTo: 'strat_head', tasks: [
            'Rewriting action titles on the steering committee deck',
            'Agreeing the work plan for next week with the client team',
            'Testing the assumptions in the market model built by a consultant',
            'Giving feedback to {name} on their first client page',
            'Updating the partner on a finding that changes the answer',
            'Approving time sheets and expenses for the team'
          ] },
          { id: 'strat_sr', title: 'Senior Strategy Consultant', level: 'senior', sizes: [1, 2, 8], reportsTo: 'strat_principal', tasks: [
            'Synthesizing {count} expert interviews into three key findings',
            'Structuring the competitor analysis workstream',
            'Presenting a price increase of {pct}% to the client working team',
            'Coaching a business analyst on an issue tree',
            'Drafting the recommendation pages for the final report'
          ] },
          { id: 'strat_consultant', title: 'Strategy Consultant', level: 'staff', sizes: [2, 5, 12], reportsTo: 'strat_em', tasks: [
            'Building a market sizing model for {co}',
            'Interviewing a former industry executive about pricing',
            'Turning the analysis into {count} slides for Thursday',
            'Checking every number on the deck against the model',
            'Writing the interview guide for customer calls',
            'Filling in the time sheet for engagement EN-{n}'
          ] },
          { id: 'strat_analyst', title: 'Business Analyst', level: 'staff', sizes: [1, 3, 8], reportsTo: 'strat_em', tasks: [
            'Pulling five years of financials for eight competitors',
            'Taking notes on an expert call at {time}',
            'Building a benchmark chart in think-cell',
            'Cleaning a customer survey export with {count} columns',
            'Formatting the appendix of the final report'
          ] },
          { id: 'strat_intern', title: 'Graduate Analyst', level: 'intern', sizes: [0, 1, 3], reportsTo: 'strat_sr', tasks: [
            'Shadowing {name} on a client interview',
            'Summarizing three industry reports for the team',
            'Practicing a case with a senior consultant',
            'Verifying sources and footnotes on a draft deck'
          ] }
        ],
        workflows: [
          {
            id: 'interview_synthesis',
            name: 'Expert and customer interview synthesis',
            trigger: 'An engagement needs 15 to 25 interviews in three weeks to test its hypotheses.',
            manual: {
              steps: [
                'Brief the expert network and screen proposed experts for fit and conflicts',
                'Write the interview guide and schedule each one-hour call',
                'Run the call with one person asking and one typing notes',
                'Clean up the notes the same evening and file them',
                'Tag quotes by theme across all interviews in a spreadsheet',
                'Write the synthesis page: where experts agree and where they differ'
              ],
              time: { value: 3.5, unit: 'h', per: 'interview' },
              pain: 'Two people sit on every call and the best quotes still get lost between notebooks.'
            },
            ai: {
              summary: 'Calls are recorded, transcribed and tagged against the hypotheses, and routine calls can be run by an AI interviewer.',
              tools: ['AlphaSense AI-Led Expert Calls', 'Granola', 'Dovetail', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Routine fact-finding calls are run by an AI interviewer from the approved question guide' },
                { by: 'ai', text: 'Human-led calls are transcribed, so one consultant can run the interview alone' },
                { by: 'ai', text: 'Quotes are tagged by hypothesis across all transcripts, each linked to its source' },
                { by: 'human', text: 'Consultant leads the important calls, probes and judges how far to trust each expert' },
                { by: 'human', text: 'Engagement manager decides what the evidence means for the answer' }
              ],
              time: { value: 1.5, unit: 'h', per: 'interview' }
            },
            saving: { pct: 57, perWeek: 'about 8 hours per consultant during an interview phase' },
            basis: 'Estimate. Note taking, clean-up and tagging are about half of the manual hours and are automated; the conversation and the judgment are not. AlphaSense launched AI-led expert calls in 2026 and publishes no time figure.',
            flows: [
              { doc: 'Expert request', from: 'strat_consultant', to: 'res_sr', what: 'Profiles wanted, screening questions, companies to exclude and the deadline.' },
              { doc: 'Screening questions', from: 'res_sr', to: 'sh_expert', what: 'Short questions that test whether the expert knows the topic, plus the compliance terms.' },
              { doc: 'Expert compliance declaration', from: 'sh_expert', to: 'res_expert', what: 'The expert confirms no recent work for a competitor of the client and agrees not to share confidential facts.' },
              { doc: 'Expert call confirmation', from: 'res_expert', to: 'strat_consultant', what: 'Date, dial-in and expert profile for the call, with the compliance rules the team must follow.' },
              { doc: 'Expert call', from: 'sh_expert', to: 'strat_consultant', what: 'An hour of paid answers from a former industry insider, recorded with consent.' },
              { doc: 'Interview notes', from: 'strat_analyst', to: 'strat_consultant', what: 'Cleaned notes with the key quotes, filed the same day.' },
              { doc: 'Interview synthesis', from: 'strat_sr', to: 'strat_em', what: 'What the experts agree on, where they split and the quotes behind each point.' }
            ]
          },
          {
            id: 'client_deck',
            name: 'Client deck build',
            trigger: 'The steering committee meets on Thursday and the storyline was agreed on Monday.',
            manual: {
              steps: [
                'Write the storyline as one action title per page and agree it with the manager',
                'Sketch each page by hand, then build the charts in think-cell from the analysis files',
                'Align boxes, fonts and colors to the firm template page by page',
                'Check every number against the source model and add footnotes',
                'Take partner comments on a printout and redo pages late at night',
                'Send to the design team for polish and proofread before sending'
              ],
              time: { value: 40, unit: 'h', per: '30-page deck' },
              pain: 'Smart people spend nights nudging boxes, and number errors slip in during the last rush.'
            },
            ai: {
              summary: 'AI builds draft pages in the firm template from the storyline and the workbook and checks every number. People own the argument.',
              tools: ['Claude for PowerPoint', 'Microsoft 365 Copilot in PowerPoint', 'think-cell'],
              steps: [
                { by: 'ai', text: 'Draft pages are built in the firm template from the agreed storyline and the analysis' },
                { by: 'ai', text: 'Charts are created as native, editable objects from the source numbers' },
                { by: 'ai', text: 'Every figure is traced to its source and mismatches between pages are flagged' },
                { by: 'human', text: 'Engagement manager owns the storyline and rewrites the action titles' },
                { by: 'human', text: 'Partner decides the recommendation and how hard to push it' }
              ],
              time: { value: 22, unit: 'h', per: '30-page deck' }
            },
            saving: { pct: 45, perWeek: 'about 6 hours per team member in a week with a major deck' },
            basis: 'Estimate. Formatting, charting and number checks are about half the hours on a 30-page deck and are mostly automated; storyline and partner review are not. A 2023 field experiment with 758 consultants found suitable tasks done 25% faster with AI.',
            flows: [
              { doc: 'Storyline', from: 'strat_em', to: 'strat_head', what: 'One sentence per page that together make the argument, for the partner to challenge.' },
              { doc: 'Draft deck', from: 'strat_consultant', to: 'strat_em', what: 'Pages built from the storyline with charts, sources and open questions marked.' },
              { doc: 'Source and footnote check', from: 'strat_intern', to: 'strat_sr', what: 'Every number on the draft deck traced to its source, with the mismatches marked for a senior to settle.' },
              { doc: 'Design polish request', from: 'strat_consultant', to: 'bd_designer', what: 'Pages that need a proper visual: a framework, a map or a process graphic.' },
              { doc: 'Partner comments', from: 'strat_head', to: 'strat_em', what: 'Edits on the draft: sharper titles, missing proof and pages to cut.' },
              { doc: 'Final report', from: 'strat_head', to: 'sh_sponsor', what: 'The deliverable the client keeps: findings, recommendation and next steps.' }
            ]
          },
          {
            id: 'market_model',
            name: 'Market sizing model',
            trigger: 'A client asks how big a market is and how much of it they could win.',
            manual: {
              steps: [
                'Agree the market definition and the sizing logic with the engagement manager',
                'Collect inputs from reports, public filings and expert calls into a spreadsheet',
                'Build the model bottom-up by segment and cross-check it top-down',
                'Run scenarios by changing assumptions cell by cell',
                'Hunt for broken formulas and hard-coded numbers before the review',
                'Write the assumptions page and the list of sources'
              ],
              time: { value: 14, unit: 'h', per: 'model' },
              pain: 'Half the time goes into spreadsheet plumbing, and one hard-coded cell can sink trust in the answer.'
            },
            ai: {
              summary: 'A spreadsheet agent builds the model structure from a written brief, fills sourced inputs and audits the formulas.',
              tools: ['Claude for Excel', 'Agent Mode in Excel (Microsoft 365 Copilot)', 'AlphaSense'],
              steps: [
                { by: 'ai', text: 'Model is built from a written brief, with inputs, calculations and outputs on separate tabs' },
                { by: 'ai', text: 'Inputs are pulled from reports and filings, each with a cited source' },
                { by: 'ai', text: 'Formulas are audited for hard-coded numbers, broken links and unit errors' },
                { by: 'human', text: 'Consultant chooses the market definition and defends every key assumption' },
                { by: 'human', text: 'Engagement manager checks the answer against what experts said' }
              ],
              time: { value: 7, unit: 'h', per: 'model' }
            },
            saving: { pct: 50, perWeek: 'about 7 hours per consultant in a week spent modeling' },
            basis: 'Estimate. Scaffolding, input collection and formula audit are about half the hours; choosing and defending assumptions is not automated. Agent Mode in Excel scored about 57% on a spreadsheet benchmark at its 2025 launch (Microsoft-reported), so review stays.',
            flows: [
              { doc: 'Market data request', from: 'strat_consultant', to: 'res_analyst', what: 'Segments, countries and years needed, with the reports already checked.' },
              { doc: 'Market data export', from: 'sh_data_vendor', to: 'res_analyst', what: 'Licensed market sizes, company financials and forecasts from a paid database.' },
              { doc: 'Input data pack', from: 'res_analyst', to: 'strat_consultant', what: 'Market figures by segment with the source and date for each one.' },
              { doc: 'Market model', from: 'strat_consultant', to: 'strat_em', what: 'The spreadsheet with assumptions, scenarios and the answer.' },
              { doc: 'Model review notes', from: 'strat_em', to: 'strat_consultant', what: 'Assumptions to change, checks that fail and questions the client will ask.' }
            ]
          }
        ]
      },

      {
        id: 'ops',
        name: 'Operations and Transformation',
        purpose: 'Finds cost and performance gains in client operations and runs the programs that deliver them.',
        exec: 'mp',
        kind: 'office',
        meetings: ['Weekly program review', 'Steering committee', 'Workstream stand-up', 'Savings validation session'],
        roles: [
          { id: 'ops_head', title: 'Partner, Operations Practice Lead', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Chairing the steering committee of a cost reduction program',
            'Tracking savings delivered against the {bigamt} target',
            'Negotiating a success fee with the chief operating officer of {co}',
            'Deciding whether to extend a team by one month',
            'Signing off a proposal for a shared services redesign'
          ] },
          { id: 'ops_principal', title: 'Principal, Transformation', level: 'manager', sizes: [0, 1, 3], reportsTo: 'ops_head', tasks: [
            'Designing the governance of a two-year transformation',
            'Resolving a dispute between two client workstream leads',
            'Challenging a {bigamt} business case for automating order processing',
            'Scoping a procurement savings diagnostic for {co}',
            'Preparing the sponsor for a difficult steering committee'
          ] },
          { id: 'ops_em', title: 'Engagement Manager, Operations', level: 'manager', sizes: [1, 2, 5], reportsTo: 'ops_head', tasks: [
            'Setting a workstream to amber and writing down why',
            'Running the weekly program review with client workstream leads',
            'Checking that savings of {bigamt} are counted only once',
            'Escalating a delayed system release to the sponsor',
            'Planning the next four weeks of site visits',
            'Confirming a milestone acceptance so Finance can invoice'
          ] },
          { id: 'ops_sr', title: 'Senior Operations Consultant', level: 'senior', sizes: [1, 2, 8], reportsTo: 'ops_principal', tasks: [
            'Sizing the saving from cutting invoice rework by {pct}%',
            'Leading a process mapping workshop with {count} client staff',
            'Designing the target process for order to cash',
            'Validating baseline costs with the client finance team',
            'Writing the diagnostic findings for the operations director'
          ] },
          { id: 'ops_change', title: 'Change Management Lead', level: 'senior', sizes: [0, 1, 3], reportsTo: 'ops_principal', tasks: [
            'Mapping which teams are affected by the new process and how much',
            'Drafting talking points for {count} client managers',
            'Planning training sessions for the go-live in six weeks',
            'Running a readiness survey and reading the comments',
            'Coaching a client sponsor before a town hall at {time}'
          ] },
          { id: 'ops_consultant', title: 'Operations Consultant', level: 'staff', sizes: [2, 5, 12], reportsTo: 'ops_em', tasks: [
            'Timing each step of the returns process at the client warehouse',
            'Drawing the current-state process map for purchase to pay',
            'Analyzing {count} weeks of order data for bottlenecks',
            'Interviewing a team leader about daily workarounds',
            'Updating the initiative tracker before the weekly review',
            'Submitting travel expenses of {amt} for a client site visit'
          ] },
          { id: 'ops_pmo', title: 'PMO Analyst', level: 'staff', sizes: [0, 2, 8], reportsTo: 'ops_em', tasks: [
            'Chasing {count} workstream updates for the Friday status report',
            'Updating the risk and issue log after the program review',
            'Comparing milestone dates in the plan with what leads reported',
            'Preparing the agenda for the steering committee at {time}',
            'Tracking actions from the last workshop to closure'
          ] }
        ],
        workflows: [
          {
            id: 'status_report',
            name: 'Weekly status report',
            trigger: 'Every Friday the client sponsor expects a one-page update on the transformation program.',
            manual: {
              steps: [
                'Ask each workstream lead for progress, risks and next steps by email or chat',
                'Chase the late ones and rewrite everything into the same format',
                'Update the plan, the milestone tracker and the risk and issue log by hand',
                'Set each workstream to red, amber or green and write the reasons',
                'Draft the summary, have the engagement manager edit it and send it to the client'
              ],
              time: { value: 4, unit: 'h', per: 'weekly report' },
              pain: 'Half a day a week goes on collecting updates that were already said in meetings and chats.'
            },
            ai: {
              summary: 'AI assembles the draft from meeting recaps, the tracker and chat. People check the facts and set the ratings.',
              tools: ['Microsoft 365 Copilot', 'Atlassian Rovo', 'Fireflies.ai', 'Claude Sonnet 5.6'],
              steps: [
                { by: 'ai', text: 'Meeting recaps, tracker changes and chat threads are gathered for each workstream' },
                { by: 'ai', text: 'Draft status lists milestones hit, dates slipped, new risks and decisions needed' },
                { by: 'ai', text: 'Items that contradict the plan or stayed green without progress are flagged' },
                { by: 'human', text: 'PMO analyst checks the facts with the workstream leads' },
                { by: 'human', text: 'Engagement manager sets the ratings and the message to the sponsor' }
              ],
              time: { value: 1.2, unit: 'h', per: 'weekly report' }
            },
            saving: { pct: 70, perWeek: 'about 3 hours per PMO analyst for each program' },
            basis: 'Estimate. Collecting, chasing and reformatting are about three quarters of the manual time and are automated; ratings and the message stay human. Certinia reports its agents save 5 to 10 hours per person per month (vendor-reported).',
            flows: [
              { doc: 'Workstream update', from: 'ops_consultant', to: 'ops_pmo', what: 'Progress against plan, risks, issues and help needed for one workstream.' },
              { doc: 'Action log update', from: 'sh_client_team', to: 'ops_pmo', what: 'The client team reports which actions are closed and which are stuck.' },
              { doc: 'Budget burn report', from: 'fin_proj_acct', to: 'ops_em', what: 'Fees used against the engagement budget, with a forecast to complete.' },
              { doc: 'Risk and issue log', from: 'ops_pmo', to: 'ops_em', what: 'Open risks and issues with an owner, a due date and a rating for each.' },
              { doc: 'Weekly status report', from: 'ops_em', to: 'sh_sponsor', what: 'One page: overall rating, milestones, risks and the decisions needed from the sponsor.' }
            ]
          },
          {
            id: 'process_mapping',
            name: 'Current-state process mapping',
            trigger: 'A diagnostic starts and nobody at the client can show how the process really runs.',
            manual: {
              steps: [
                'Interview 10 to 20 process owners and frontline staff and take notes',
                'Run a workshop and capture the steps on sticky notes or brown paper',
                'Redraw the process as a swimlane diagram in Visio or PowerPoint',
                'Pull volumes, cycle times and error rates from system exports',
                'List the pain points and size each improvement opportunity',
                'Walk the client team through the map and correct it'
              ],
              time: { value: 24, unit: 'h', per: 'process' },
              pain: 'Redrawing and retyping take longer than the interviews, and the map shows what people say, not what the system did.'
            },
            ai: {
              summary: 'Recordings become a draft map, and process mining on client event logs shows the real paths and waiting times.',
              tools: ['Celonis Process Mining', 'Miro AI', 'Granola', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Interview and workshop recordings become a draft step list with roles and systems' },
                { by: 'ai', text: 'Swimlane diagram is generated from the step list and photos of the workshop wall' },
                { by: 'ai', text: 'Event logs from the client system show real paths, volumes and waiting times' },
                { by: 'human', text: 'Consultant walks the floor and validates the map with the people who do the work' },
                { by: 'human', text: 'Senior consultant judges which pain points matter and sizes the opportunity' }
              ],
              time: { value: 12, unit: 'h', per: 'process' }
            },
            saving: { pct: 50, perWeek: 'about 6 hours per consultant during a diagnostic' },
            basis: 'Estimate. Note taking, diagramming and data pulls are about half the hours and are automated; interviews, validation and sizing stay human. Process mining needs clean event logs, which many clients cannot supply.',
            flows: [
              { doc: 'System data request', from: 'ops_consultant', to: 'sh_client_team', what: 'Asks for event logs, volumes and cycle times from the client systems.' },
              { doc: 'Event log extract', from: 'sh_client_team', to: 'data_eng', what: 'Raw timestamps of every case and step, exported from the client system.' },
              { doc: 'Workshop booking request', from: 'ops_consultant', to: 'it_workplace', what: 'Room, wall space and catering for a mapping workshop, with the client visitors who need badges.' },
              { doc: 'Process walkthrough notes', from: 'ops_consultant', to: 'ops_sr', what: 'What staff said and showed, step by step, including the workarounds.' },
              { doc: 'Current-state process map', from: 'ops_consultant', to: 'sh_client_team', what: 'Swimlane diagram of how work really flows, sent for the client team to correct.' },
              { doc: 'Opportunity list', from: 'ops_sr', to: 'ops_em', what: 'Pain points ranked by size, with the estimated saving and effort for each.' }
            ]
          },
          {
            id: 'change_comms',
            name: 'Change communications and training',
            trigger: 'A new process goes live in six weeks and 400 client employees need to know what changes.',
            manual: {
              steps: [
                'Map who is affected and how much, team by team, in a spreadsheet',
                'Write the announcement, manager talking points and a questions and answers page',
                'Write step-by-step training guides with screenshots of the new system',
                'Adapt each message for different sites, roles and languages',
                'Collect client comments and rework every document'
              ],
              time: { value: 30, unit: 'h', per: 'change pack' },
              pain: 'Dozens of near-identical documents are written by hand, so training is often late or generic.'
            },
            ai: {
              summary: 'AI drafts the messages and builds guides and short videos from one recording of the new process. People decide the message.',
              tools: ['Microsoft 365 Copilot', 'Scribe', 'Synthesia', 'Claude Sonnet 5.6'],
              steps: [
                { by: 'ai', text: 'Impact assessment is drafted from the process design and the organization chart' },
                { by: 'ai', text: 'Announcements, talking points and answers are drafted in the tone of the client' },
                { by: 'ai', text: 'Guides with screenshots and short videos are generated from one recording of the process' },
                { by: 'human', text: 'Change lead decides the message, the timing and who should deliver it' },
                { by: 'human', text: 'Client sponsor and managers approve every communication before it goes out' }
              ],
              time: { value: 13, unit: 'h', per: 'change pack' }
            },
            saving: { pct: 57, perWeek: 'about 4 hours per change management lead' },
            basis: 'Estimate. Drafting and adapting are about 60% of the manual hours. Scribe reports documentation 12 times faster and Synthesia up to 90% less video production time (both vendor-reported); decisions and client approvals are unchanged.',
            flows: [
              { doc: 'Process design document', from: 'ops_sr', to: 'ops_change', what: 'The new process, roles and system steps that the materials must explain.' },
              { doc: 'Change impact assessment', from: 'ops_change', to: 'ops_em', what: 'Which teams are affected, how much and what each must do differently.' },
              { doc: 'Communications plan', from: 'ops_change', to: 'sh_sponsor', what: 'Who hears what, when and from whom, for the sponsor to approve.' },
              { doc: 'Training guide', from: 'ops_change', to: 'sh_client_team', what: 'Step-by-step instructions with screenshots for the new way of working.' }
            ]
          }
        ]
      },

      {
        id: 'data',
        name: 'Data and AI Practice',
        purpose: 'Cleans and analyzes client data and builds the models, dashboards and AI prototypes behind the advice.',
        exec: 'mp',
        kind: 'engineering',
        meetings: ['Sprint planning', 'Model review', 'Data quality stand-up', 'Demo day'],
        roles: [
          { id: 'data_head', title: 'Partner, Data and AI Practice Lead', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Presenting an AI opportunity scan to the executive team of {co}',
            'Deciding which prototype is ready to become a production build',
            'Assessing model risk on a pricing engine before client release',
            'Agreeing data access terms with a client chief data officer',
            'Pricing a {bigamt} data platform program'
          ] },
          { id: 'data_em', title: 'Engagement Manager, Data and AI', level: 'manager', sizes: [0, 1, 4], reportsTo: 'data_head', tasks: [
            'Turning ten business questions into an analysis plan',
            'Reviewing an evaluation report on a document reading agent',
            'Negotiating data extract deadlines with the IT team of {co}',
            'Planning the sprint for a forecasting model',
            'Explaining model accuracy to a client sponsor in plain words'
          ] },
          { id: 'data_sr_ds', title: 'Senior Data Scientist', level: 'senior', sizes: [1, 2, 7], reportsTo: 'data_em', tasks: [
            'Auditing the joins in an analysis notebook before charts go out',
            'Building a demand forecast that beats the client baseline by {pct}%',
            'Designing the test set for an AI prototype',
            'Checking whether a surprising result is real or a data error',
            'Coaching {name} on customer segmentation'
          ] },
          { id: 'data_ai_eng', title: 'AI Engineer', level: 'staff', sizes: [0, 2, 8], reportsTo: 'data_em', tasks: [
            'Building a retrieval pipeline over {count} thousand client contracts',
            'Reviewing code written by a coding agent before merging',
            'Reading failed test cases one by one to find the pattern',
            'Measuring cost and speed per run of an invoice reading agent',
            'Writing the handover note for the engineering team of {co}'
          ] },
          { id: 'data_eng', title: 'Data Engineer', level: 'staff', sizes: [0, 1, 7], reportsTo: 'data_em', tasks: [
            'Loading {count} client extracts into the project workspace',
            'Profiling a customer table where {pct}% of account numbers are duplicates',
            'Writing a pipeline that rebuilds the dataset every night',
            'Fixing date formats that changed halfway through the history',
            'Setting up a secure transfer folder with client IT'
          ] },
          { id: 'data_analyst', title: 'Data Analyst', level: 'staff', sizes: [1, 2, 10], reportsTo: 'data_em', tasks: [
            'Reconciling cleaned sales totals to the client finance report',
            'Writing the data request list for engagement EN-{n}',
            'Cutting margin by product and region for the strategy team',
            'Building a dashboard page on delivery performance',
            'Asking the client what status code {n} means',
            'Documenting every cleaning rule in the data quality log'
          ] },
          { id: 'data_intern', title: 'Data Science Intern', level: 'intern', sizes: [0, 1, 3], reportsTo: 'data_sr_ds', tasks: [
            'Labeling {count} sample documents for an evaluation set',
            'Comparing a chart pack with the source tables',
            'Writing unit tests for a data cleaning script',
            'Learning the client data model from the data dictionary'
          ] }
        ],
        workflows: [
          {
            id: 'data_cleaning',
            name: 'Client data intake and cleaning',
            trigger: 'The client sends its first extracts: 14 files in four formats with no documentation.',
            manual: {
              steps: [
                'Write the data request list and chase the client team for each extract',
                'Open every file, guess what each column means and note the gaps',
                'Fix dates, currencies, duplicates and codes that changed over the years',
                'Join the tables and reconcile totals to the client finance reports',
                'Write up what was changed and what is still missing'
              ],
              time: { value: 30, unit: 'h', per: 'dataset' },
              pain: 'Weeks pass before the first real analysis, and undocumented fixes make results hard to defend.'
            },
            ai: {
              summary: 'A coding agent profiles every file, writes and runs the cleaning code and logs each rule. Analysts confirm meaning with the client.',
              tools: ['Claude Code', 'OpenAI Codex', 'Hex Notebook Agent', 'Agent Mode in Excel (Microsoft 365 Copilot)'],
              steps: [
                { by: 'ai', text: 'Every file is profiled: column meanings, types, ranges, gaps and likely keys' },
                { by: 'ai', text: 'Cleaning code is written and run, with each rule logged and reversible' },
                { by: 'ai', text: 'Totals are reconciled to control figures and the differences are explained' },
                { by: 'human', text: 'Data analyst confirms business meaning with the client and decides on odd cases' },
                { by: 'human', text: 'Senior data scientist signs off that the dataset is fit for the analysis' }
              ],
              time: { value: 12, unit: 'h', per: 'dataset' }
            },
            saving: { pct: 60, perWeek: 'about 9 hours per data analyst in the first weeks of an engagement' },
            basis: 'Estimate. Profiling and writing cleaning code are most of the manual hours and coding agents do them fast; learning what the data means and reconciling with the client stay human. No independent benchmark exists for this task.',
            flows: [
              { doc: 'Data sharing agreement', from: 'data_head', to: 'sh_sponsor', what: 'Which client data the team may take, where it is stored, who may see it and when it is deleted.' },
              { doc: 'Data request list', from: 'data_analyst', to: 'sh_client_team', what: 'Tables, fields, time period and format the team needs, with a deadline.' },
              { doc: 'Raw data extract', from: 'sh_client_team', to: 'data_eng', what: 'System exports as sent: order lines, customer master and cost centers.' },
              { doc: 'Data quality log', from: 'data_eng', to: 'data_analyst', what: 'Gaps, duplicates and odd values found, with the fix applied to each.' },
              { doc: 'Reconciliation memo', from: 'data_analyst', to: 'data_sr_ds', what: 'Shows that cleaned totals match the client finance report within tolerance.' },
              { doc: 'Clean dataset', from: 'data_sr_ds', to: 'ops_sr', what: 'Analysis-ready tables with a data dictionary and known limits.' }
            ]
          },
          {
            id: 'analysis_dashboard',
            name: 'Analysis and dashboard build',
            trigger: 'The engagement team has a clean dataset and ten questions to answer by Friday.',
            manual: {
              steps: [
                'Translate each business question into queries and write the SQL or Python',
                'Run the cuts, check them and run them again when the question changes',
                'Build charts and paste them into slides one at a time',
                'Build the dashboard pages and filters the client will keep using',
                'Document the logic so someone else can repeat it'
              ],
              time: { value: 6, unit: 'h', per: 'analysis' },
              pain: 'Every new question from the partner means another evening of queries and repasted charts.'
            },
            ai: {
              summary: 'A data agent turns questions into queries and charts on the governed dataset. Data scientists check the logic.',
              tools: ['Hex Notebook Agent', 'Databricks Genie', 'Julius', 'Microsoft Power BI'],
              steps: [
                { by: 'ai', text: 'Questions in plain language become queries that run on the governed dataset' },
                { by: 'ai', text: 'Charts and a first reading of the result are produced, with the code visible' },
                { by: 'ai', text: 'Dashboard pages are drafted from the approved cuts' },
                { by: 'human', text: 'Data scientist checks the joins and whether a result is real or an artifact' },
                { by: 'human', text: 'Engagement manager decides which findings matter for the client' }
              ],
              time: { value: 2.5, unit: 'h', per: 'analysis' }
            },
            saving: { pct: 58, perWeek: 'about 10 hours per data analyst' },
            basis: 'Estimate. Query writing and charting are over half the hours and are automated; validation and interpretation are not. Vendor benchmarks exist (Databricks, Microsoft) but no independent time study, so the figure rests on the share of steps automated.',
            flows: [
              { doc: 'Analysis request', from: 'strat_em', to: 'data_em', what: 'The business questions, the cuts wanted and the deadline.' },
              { doc: 'Analysis notebook', from: 'data_analyst', to: 'data_sr_ds', what: 'Queries, results and charts for review before anything goes on a slide.' },
              { doc: 'Chart tie-out check', from: 'data_intern', to: 'data_analyst', what: 'Each chart compared with its source table, listing the figures that do not match.' },
              { doc: 'Chart pack', from: 'data_analyst', to: 'strat_consultant', what: 'Checked charts with footnotes and sources, ready for the deck.' },
              { doc: 'Client dashboard', from: 'data_em', to: 'sh_client_team', what: 'An interactive view the client keeps using after the project ends.' }
            ]
          },
          {
            id: 'ai_prototype',
            name: 'AI use case prototype',
            trigger: 'A client picks one use case from the AI opportunity scan and wants a working demo in four weeks.',
            manual: {
              steps: [
                'Write the use case brief: users, inputs, outputs, success measure and risks',
                'Collect and label sample documents and build a test set by hand',
                'Code the pipeline: retrieval, prompts, tool calls and a simple interface',
                'Test against the cases, read failures one by one and adjust',
                'Write the handover: architecture, costs, risks and what production would need'
              ],
              time: { value: 20, unit: 'days', per: 'prototype' },
              pain: 'Four weeks pass before the client sees anything, and most of that is plumbing rather than learning.'
            },
            ai: {
              summary: 'Coding agents build the pipeline and the tests from the brief, so the team spends its time on evaluation and the client.',
              tools: ['Claude Code', 'Cursor', 'OpenAI Codex', 'Claude Opus 5.6 or GPT-6.3 as the model'],
              steps: [
                { by: 'ai', text: 'Coding agent scaffolds the pipeline, the interface and the tests from the brief' },
                { by: 'ai', text: 'Test set is extended with synthetic cases and every run is scored automatically' },
                { by: 'ai', text: 'Failures are grouped by cause and fixes are proposed' },
                { by: 'human', text: 'AI engineer decides the architecture, reviews every change and owns security' },
                { by: 'human', text: 'Client and partner judge whether the measured quality is good enough to go on' }
              ],
              time: { value: 9, unit: 'days', per: 'prototype' }
            },
            saving: { pct: 55, perWeek: 'about 2 days per AI engineer' },
            basis: 'Estimate. Coding is about half of a prototype and agents write most of it; discovery, data access and evaluation are unchanged. Controlled studies range from 19% slower (experts in familiar code, 2025) to 56% faster (GitHub Copilot trial, 2023).',
            flows: [
              { doc: 'Use case brief', from: 'data_em', to: 'data_ai_eng', what: 'Users, inputs, outputs, the success measure and the risks for one AI use case.' },
              { doc: 'Sample documents', from: 'sh_client_team', to: 'data_ai_eng', what: 'Real examples of what the tool must read, with the right answers marked.' },
              { doc: 'Labeled evaluation set', from: 'data_intern', to: 'data_sr_ds', what: 'Sample documents with the expected answer marked on each, for a spot check before the prototype is scored.' },
              { doc: 'Data handling review', from: 'data_ai_eng', to: 'it_sec', what: 'Where client data goes, which model sees it and how long it is kept.' },
              { doc: 'Evaluation report', from: 'data_ai_eng', to: 'data_sr_ds', what: 'Accuracy on the test set by failure type, with cost and speed per run.' },
              { doc: 'Production readiness memo', from: 'data_em', to: 'data_head', what: 'Measured quality, open risks and running cost, for the partner to decide if a production build is justified.' },
              { doc: 'Prototype handover', from: 'data_em', to: 'sh_sponsor', what: 'Working demo, measured quality, risks and what a production build would take.' }
            ]
          }
        ]
      },

      {
        id: 'research',
        name: 'Research and Knowledge',
        purpose: 'Supplies the facts: market research, expert access, benchmarks and the memory of past engagements.',
        exec: 'coo',
        kind: 'legal',
        meetings: ['Request triage stand-up', 'Source and license review', 'Knowledge library review'],
        roles: [
          { id: 'res_head', title: 'Director of Research and Knowledge', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Renewing the market data license with {co}',
            'Analyzing which research requests took longest last month',
            'Setting the rules for what goes into the AI knowledge assistant',
            'Agreeing expert call compliance rules with the Risk and Quality Manager',
            'Presenting research usage by practice to the COO'
          ] },
          { id: 'res_mgr', title: 'Research Manager', level: 'manager', sizes: [0, 1, 2], reportsTo: 'res_head', tasks: [
            'Assigning {count} open research requests across the team',
            'Checking the quality of a research brief before it goes to a partner',
            'Approving a sanitized deck for the knowledge library',
            'Training new consultants on the research databases',
            'Disputing an expert network invoice of {amt}'
          ] },
          { id: 'res_sr', title: 'Senior Research Specialist', level: 'senior', sizes: [0, 1, 4], reportsTo: 'res_mgr', tasks: [
            'Verifying a market size against a second source',
            'Screening expert profiles for conflicts and relevance',
            'Building a competitor profile of {co}',
            'Advising a team on how reliable a growth forecast is',
            'Finding the original source behind a widely quoted number'
          ] },
          { id: 'res_analyst', title: 'Research Analyst', level: 'staff', sizes: [0, 1, 6], reportsTo: 'res_mgr', tasks: [
            'Running a deep research query on the cold chain logistics market',
            'Pulling company financials for request RQ-{n}',
            'Summarizing {count} expert call transcripts on pricing',
            'Removing client names from a deck before filing it',
            'Writing a one-page case summary of a finished engagement',
            'Answering a benchmark question from an operations consultant'
          ] },
          { id: 'res_expert', title: 'Expert Network Coordinator', level: 'staff', sizes: [0, 0, 2], reportsTo: 'res_mgr', tasks: [
            'Briefing the expert network on a search for former plant managers',
            'Scheduling an expert call for {time}',
            'Confirming that an expert has not worked for a competitor of the client this year',
            'Tracking expert call credits used on engagement EN-{n}',
            'Sending compliance rules to a team before its first call'
          ] },
          { id: 'res_km', title: 'Knowledge Management Specialist', level: 'staff', sizes: [0, 0, 2], reportsTo: 'res_mgr', tasks: [
            'Tagging {count} final deliverables by industry, topic and method',
            'Chasing an engagement manager for a close-out pack',
            'Fixing search results that surface an outdated benchmark',
            'Archiving documents past their retention date',
            'Updating the list of who to call on pricing topics'
          ] },
          { id: 'res_intern', title: 'Research Intern', level: 'intern', sizes: [0, 0, 1], reportsTo: 'res_sr', tasks: [
            'Collecting {count} annual reports for a competitor review',
            'Checking links and sources in a research brief',
            'Updating a spreadsheet of industry growth rates',
            'Learning to search the expert transcript library'
          ] }
        ],
        workflows: [
          {
            id: 'market_research',
            name: 'Market and company research brief',
            trigger: 'A team needs a fact base on a market and its top eight competitors by Wednesday.',
            manual: {
              steps: [
                'Clarify the question, the geography and what the team already knows',
                'Search databases, broker reports, filings and news one source at a time',
                'Copy figures into a spreadsheet and note where each came from',
                'Read expert call transcripts for what the reports do not say',
                'Write the brief: market size, growth, players and open questions',
                'Check each key number against a second source'
              ],
              time: { value: 12, unit: 'h', per: 'research brief' },
              pain: 'Most of the time goes into finding and copying, and little into judging which sources deserve trust.'
            },
            ai: {
              summary: 'A research agent searches licensed and public sources and drafts a cited brief. A specialist checks the numbers that matter.',
              tools: ['AlphaSense Deep Research', 'ChatGPT deep research', 'Gemini Deep Research', 'Claude Research'],
              steps: [
                { by: 'ai', text: 'Research agent plans the search and reads hundreds of licensed and public sources' },
                { by: 'ai', text: 'Cited brief is drafted with size, growth and players, and conflicting figures side by side' },
                { by: 'ai', text: 'Expert transcripts are searched for evidence for and against each claim' },
                { by: 'human', text: 'Research specialist checks key numbers at the source and removes weak sources' },
                { by: 'human', text: 'Specialist tells the team how confident to be and what is still unknown' }
              ],
              time: { value: 4, unit: 'h', per: 'research brief' }
            },
            saving: { pct: 67, perWeek: 'about 16 hours per research analyst' },
            basis: 'Estimate. Search and first draft fall from about 9 hours to 1; source checking stays. One global consulting firm reports up to 30% less time searching and synthesizing with its internal assistant (self-reported). Research agents still make citation errors.',
            flows: [
              { doc: 'Research request', from: 'strat_consultant', to: 'res_analyst', what: 'The question, the scope, the deadline and what the team already has.' },
              { doc: 'Report purchase request', from: 'res_mgr', to: 'res_head', what: 'A report the license does not cover, its price and the engagement that needs it, for approval to buy.' },
              { doc: 'Industry report', from: 'sh_data_vendor', to: 'res_analyst', what: 'A paid market report or database export covered by the firm license.' },
              { doc: 'Competitor filings pack', from: 'res_intern', to: 'res_sr', what: 'Annual reports of the eight competitors with revenue, margin and headcount pulled into one sheet.' },
              { doc: 'Draft research brief', from: 'res_analyst', to: 'res_sr', what: 'Fact base with sources, for a quality check before release.' },
              { doc: 'Citation permission request', from: 'res_sr', to: 'sh_data_vendor', what: 'Asks the provider for permission to quote its figures in a client deliverable.' },
              { doc: 'Research brief', from: 'res_sr', to: 'strat_consultant', what: 'Checked fact base with a confidence note on each key number.' }
            ]
          },
          {
            id: 'knowledge_search',
            name: 'Benchmark and past-work search',
            trigger: 'A consultant asks whether the firm has done this before and what the benchmark is.',
            manual: {
              steps: [
                'Search the document library by keyword and open dozens of old decks',
                'Email partners and the knowledge team asking who has worked on something similar',
                'Find the benchmark, then check which year and which companies it covers',
                'Remove client names from the pages that can be reused',
                'Send a list of documents and people to call'
              ],
              time: { value: 90, unit: 'min', per: 'request' },
              pain: 'The firm has usually solved the problem before, but nobody can find where or who did it.'
            },
            ai: {
              summary: 'A permission-aware assistant searches all past work and answers with documents, benchmarks and the people to call.',
              tools: ['Glean', 'Microsoft 365 Copilot', 'Claude Opus 5.6 with document connectors'],
              steps: [
                { by: 'ai', text: 'Assistant searches every deliverable, proposal and benchmark the user may see' },
                { by: 'ai', text: 'Answer names the most relevant documents and the people who wrote them' },
                { by: 'ai', text: 'Benchmark figures are quoted with the year, the sample and the source page' },
                { by: 'human', text: 'Research specialist confirms the benchmark still holds and may be shared' },
                { by: 'human', text: 'Consultant calls the author for context before reusing anything' }
              ],
              time: { value: 25, unit: 'min', per: 'request' }
            },
            saving: { pct: 72, perWeek: 'about 2 hours per consultant' },
            basis: 'Estimate. One global consulting firm reports up to 30% less time searching and synthesizing with its internal assistant (self-reported) and Glean reports 110 hours saved per user a year (vendor-reported). A single search saves more than that average.',
            flows: [
              { doc: 'Knowledge request', from: 'ops_consultant', to: 'res_analyst', what: 'Asks for past work, people who know the topic and benchmarks.' },
              { doc: 'Benchmark dataset', from: 'sh_data_vendor', to: 'res_sr', what: 'Peer cost and performance figures bought from a benchmarking provider.' },
              { doc: 'Outdated benchmark flag', from: 'res_sr', to: 'res_km', what: 'A library benchmark that the new dataset replaces, to retire from the search results.' },
              { doc: 'Reuse approval', from: 'res_mgr', to: 'res_analyst', what: 'Confirms a past deliverable is sanitized and cleared for reuse.' },
              { doc: 'Past-work shortlist', from: 'res_analyst', to: 'ops_consultant', what: 'Sanitized decks, the authors to call and the benchmark with its source.' }
            ]
          },
          {
            id: 'sanitize_case',
            name: 'Deliverable sanitization and case write-up',
            trigger: 'An engagement closes and its deliverables must be filed for reuse within two weeks.',
            manual: {
              steps: [
                'Chase the engagement manager for the final documents and a one-page summary',
                'Remove client names, logos, people and identifying numbers page by page',
                'Write the case summary: situation, approach, result and who to call',
                'Tag the documents by industry, topic and method and upload them',
                'Ask the partner what the contract allows the firm to reuse and cite'
              ],
              time: { value: 6, unit: 'h', per: 'engagement' },
              pain: 'Nobody enjoys this job after a project ends, so much finished work never reaches the library.'
            },
            ai: {
              summary: 'AI masks client identity, drafts the case summary and files the documents. A specialist checks that nothing gives the client away.',
              tools: ['Claude Opus 5.6', 'Microsoft 365 Copilot', 'Glean'],
              steps: [
                { by: 'ai', text: 'Client names, logos, people and telltale numbers are found and masked on every page' },
                { by: 'ai', text: 'Case summary is drafted from the proposal, the final report and the status reports' },
                { by: 'ai', text: 'Documents are tagged by industry, topic and method and filed in the library' },
                { by: 'human', text: 'Knowledge specialist checks that nothing identifies the client, including charts and notes' },
                { by: 'human', text: 'Partner confirms what the confidentiality terms allow the firm to reuse and cite' }
              ],
              time: { value: 1.5, unit: 'h', per: 'engagement' }
            },
            saving: { pct: 75, perWeek: 'about 9 hours per knowledge specialist' },
            basis: 'Estimate. Masking, summarizing and tagging are about three quarters of the manual time and are automated; the confidentiality check stays human because one missed name breaches the contract. No published benchmark.',
            flows: [
              { doc: 'Close-out pack reminder', from: 'res_km', to: 'strat_em', what: 'Asks for the final report, proposal and models of a closed engagement before the filing deadline.' },
              { doc: 'Engagement close-out pack', from: 'strat_em', to: 'res_analyst', what: 'Final report, proposal and models from a finished engagement.' },
              { doc: 'Sanitized deliverable', from: 'res_analyst', to: 'res_sr', what: 'The final deck with the client identity removed, for a second check.' },
              { doc: 'Reference permission request', from: 'strat_head', to: 'sh_sponsor', what: 'Asks the client whether the firm may name them or quote results in future proposals.' },
              { doc: 'Case summary', from: 'res_sr', to: 'bd_writer', what: 'Situation, approach and result on one page, ready to reuse in proposals.' },
              { doc: 'Library filing request', from: 'res_sr', to: 'res_km', what: 'The cleared deck and its case summary, to tag by industry, topic and method and publish in the library.' }
            ]
          }
        ]
      },

      {
        id: 'talent',
        name: 'Staffing and Talent',
        purpose: 'Decides who works on what, hires and develops consultants and keeps utilization on target.',
        exec: 'cpo',
        kind: 'office',
        meetings: ['Monday staffing meeting', 'Hiring committee', 'Promotion calibration', 'Bench review'],
        roles: [
          { id: 'tal_head', title: 'Director of Talent and Staffing', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Deciding who gets the one free engagement manager next month',
            'Explaining utilization by grade to the COO',
            'Approving an offer {pct}% above the salary band',
            'Planning the promotion round with the practice leads',
            'Counting how many weeks each consultant has spent away from home'
          ] },
          { id: 'tal_staffing_mgr', title: 'Staffing Manager', level: 'manager', sizes: [0, 1, 2], reportsTo: 'tal_head', tasks: [
            'Matching {count} open roles to consultants rolling off this month',
            'Calling a consultant about a six-month engagement abroad',
            'Negotiating with two partners who want the same senior consultant',
            'Updating the eight-week utilization forecast',
            'Booking an independent specialist for {count} days',
            'Finding a development project for someone on the bench'
          ] },
          { id: 'tal_recruit_mgr', title: 'Recruiting Manager', level: 'manager', sizes: [0, 0, 1], reportsTo: 'tal_head', tasks: [
            'Planning the autumn campus round at {count} universities',
            'Training new interviewers to score case interviews the same way',
            'Comparing offer acceptance rates with competitors',
            'Agreeing the hiring plan by grade with the practice leads'
          ] },
          { id: 'tal_people_partner', title: 'People Partner', level: 'senior', sizes: [0, 0, 2], reportsTo: 'tal_head', tasks: [
            'Preparing a performance review discussion for a struggling consultant',
            'Collecting engagement feedback for the mid-year reviews',
            'Advising a principal on a parental leave return plan',
            'Analyzing why {count} second-year consultants left'
          ] },
          { id: 'tal_ld', title: 'Learning and Development Specialist', level: 'senior', sizes: [0, 0, 2], reportsTo: 'tal_head', tasks: [
            'Running the training week for {count} new analysts',
            'Building a course on using AI tools with client data safely',
            'Booking facilitators for the engagement manager program',
            'Tracking who has finished the mandatory confidentiality training'
          ] },
          { id: 'tal_recruiter', title: 'Recruiter', level: 'staff', sizes: [0, 1, 4], reportsTo: 'tal_recruit_mgr', tasks: [
            'Screening applications for the analyst intake',
            'Scheduling {count} first-round case interviews',
            'Calling {name} with an offer',
            'Chasing an interviewer for a late scorecard',
            'Answering a candidate who asks about visa sponsorship'
          ] },
          { id: 'tal_coord', title: 'Staffing Coordinator', level: 'staff', sizes: [0, 0, 3], reportsTo: 'tal_staffing_mgr', tasks: [
            'Entering team bookings for engagement EN-{n}',
            'Updating roll-off dates after a project extension',
            'Sending the Friday availability list to all partners',
            'Checking vacation requests against client commitments'
          ] }
        ],
        workflows: [
          {
            id: 'staffing_request',
            name: 'Staffing request and allocation',
            trigger: 'A signed engagement needs a manager, two consultants and an analyst in ten days.',
            manual: {
              steps: [
                'Read the staffing request and ask the partner which skills really matter',
                'Check who rolls off when in the staffing spreadsheet and the calendars',
                'Search CVs and ask around for industry and language experience',
                'Weigh utilization targets, development goals, travel limits and partner wishes',
                'Propose names, negotiate with competing partners and confirm with each consultant',
                'Book the team in the system and brief them'
              ],
              time: { value: 3, unit: 'h', per: 'staffing request' },
              pain: 'Staffing runs on memory and favors, so the same few people are overbooked while others sit on the bench.'
            },
            ai: {
              summary: 'An agent reads the statement of work and ranks people by skills, availability and development needs. A person makes the call.',
              tools: ['Kantata Expertise Agent', 'Certinia Veda AI', 'Workday HCM'],
              steps: [
                { by: 'ai', text: 'Roles, skills, dates and budget are read from the statement of work' },
                { by: 'ai', text: 'People are ranked by skills, availability, utilization, cost and development goals' },
                { by: 'ai', text: 'Knock-on effects are shown: who rolls off early and which other request loses out' },
                { by: 'human', text: 'Staffing manager weighs fit, fairness and development, then talks to the people' },
                { by: 'human', text: 'Partners settle conflicts over the same consultant' }
              ],
              time: { value: 1.2, unit: 'h', per: 'staffing request' }
            },
            saving: { pct: 60, perWeek: 'about 7 hours per staffing manager' },
            basis: 'Estimate. Searching skills and availability is about 60% of the manual time and is automated; the conversations are not. Certinia reports a 90% shorter allocation cycle (vendor-reported), which is treated here as an upper bound.',
            flows: [
              { doc: 'Staffing request', from: 'strat_principal', to: 'tal_staffing_mgr', what: 'Roles, grades, skills, start date, duration and location for a new engagement.' },
              { doc: 'Staffing proposal', from: 'tal_staffing_mgr', to: 'strat_principal', what: 'Ranked options for each role with availability and trade-offs.' },
              { doc: 'Staffing confirmation', from: 'tal_staffing_mgr', to: 'strat_consultant', what: 'Tells a consultant the engagement, role, dates, manager and location.' },
              { doc: 'Subcontractor work order', from: 'tal_staffing_mgr', to: 'sh_freelancer', what: 'Books an independent specialist for a set number of days at an agreed rate.' },
              { doc: 'Project team booking', from: 'tal_staffing_mgr', to: 'fin_proj_acct', what: 'Names, grades and planned days so Finance can open the budget and time codes.' }
            ]
          },
          {
            id: 'utilization_forecast',
            name: 'Weekly utilization and capacity forecast',
            trigger: 'Every Monday leadership asks who is on the bench and who is overbooked for the next eight weeks.',
            manual: {
              steps: [
                'Export bookings from the staffing tool and hours from the time sheet system',
                'Fix mismatches between booked and actual hours by asking managers',
                'Add likely new engagements from the pipeline with rough start dates',
                'Calculate utilization by grade and practice in a spreadsheet',
                'List people on the bench, people over 100% and hiring or subcontractor needs'
              ],
              time: { value: 6, unit: 'h', per: 'weekly forecast' },
              pain: 'By the time the spreadsheet is right it is Wednesday, and the bench has already cost the firm a week.'
            },
            ai: {
              summary: 'Bookings, hours and pipeline are combined every night into a forecast with scenarios. People act on it.',
              tools: ['Kantata Agentic Business Intelligence', 'Certinia Veda AI', 'Pigment'],
              steps: [
                { by: 'ai', text: 'Bookings, actual hours and pipeline are combined into one forecast every night' },
                { by: 'ai', text: 'Bench time, overbooking and skill shortages are flagged eight weeks ahead' },
                { by: 'ai', text: 'Scenarios show the effect of winning or losing each large proposal' },
                { by: 'human', text: 'Staffing manager adds what no system knows: verbal promises, leave, burnout risk' },
                { by: 'human', text: 'COO decides on hiring, subcontractors or moving people between practices' }
              ],
              time: { value: 1.5, unit: 'h', per: 'weekly forecast' }
            },
            saving: { pct: 75, perWeek: 'about 4.5 hours per staffing manager' },
            basis: 'Estimate. Exporting, matching and recalculating are about three quarters of the manual time and are automated; reading the forecast and acting on it are not. Kantata and Certinia publish no time figure for this step.',
            flows: [
              { doc: 'Engagement extension notice', from: 'ops_em', to: 'tal_coord', what: 'New end date and the people who stay on, so roll-off dates in the staffing system can be corrected.' },
              { doc: 'Booked versus actual hours', from: 'fin_proj_acct', to: 'tal_staffing_mgr', what: 'Where time sheets differ from bookings, by person and engagement.' },
              { doc: 'Leave conflict list', from: 'tal_coord', to: 'tal_staffing_mgr', what: 'Approved and requested leave that overlaps with client commitments in the next eight weeks.' },
              { doc: 'Training calendar', from: 'tal_ld', to: 'tal_staffing_mgr', what: 'Dates on which new joiners and course participants are in training and cannot be booked on client work.' },
              { doc: 'Utilization forecast', from: 'tal_staffing_mgr', to: 'coo', what: 'Utilization by practice and grade for eight weeks, with bench and overbooked names.' },
              { doc: 'Bench list', from: 'tal_staffing_mgr', to: 'bd_pursuit_mgr', what: 'People free in the next two weeks who can help on proposals.' },
              { doc: 'Hiring need', from: 'tal_staffing_mgr', to: 'tal_recruiter', what: 'Grades and skills the forecast shows the firm will be short of next quarter.' }
            ]
          },
          {
            id: 'case_interviews',
            name: 'Case interview recruiting round',
            trigger: 'The firm opens 12 analyst and consultant positions and 900 applications arrive.',
            manual: {
              steps: [
                'Screen every CV and cover letter against grades, degree and experience',
                'Schedule first-round case interviews around the client travel of interviewers',
                'Run each 45-minute case and a fit interview, taking notes by hand',
                'Write the scorecard afterwards from memory and chase the late ones',
                'Hold the decision meeting, then send offers and rejections'
              ],
              time: { value: 7.5, unit: 'h', per: 'candidate interviewed' },
              pain: 'Interviewers are billable consultants, so every hour of scheduling and write-up comes out of client time.'
            },
            ai: {
              summary: 'AI ranks applications, books interviews and drafts scorecards from the conversation. Every interview and decision stays human.',
              tools: ['Workday Recruiting agents (HiredScore, Paradox)', 'Metaview', 'LinkedIn Hiring Assistant'],
              steps: [
                { by: 'ai', text: 'Applications are ranked against the criteria, with reasons a recruiter can audit' },
                { by: 'ai', text: 'Interviews are booked around interviewer calendars and candidates rebook themselves' },
                { by: 'ai', text: 'Interview notes are captured and a draft scorecard is ready when the call ends' },
                { by: 'human', text: 'Consultants and principals run every case interview and judge the candidate' },
                { by: 'human', text: 'Hiring committee decides; nobody is rejected by a model alone' }
              ],
              time: { value: 5, unit: 'h', per: 'candidate interviewed' }
            },
            saving: { pct: 33, perWeek: 'about 10 hours per recruiter during a hiring round' },
            basis: 'Estimate. Interviews are more than half of the hours and stay human, so the saving is modest. Workday reports 57% less screening time and a Metaview customer reports 2 to 6 hours saved per recruiter a week (both vendor-reported).',
            flows: [
              { doc: 'Campus hiring targets', from: 'cpo', to: 'tal_recruit_mgr', what: 'How many analysts and consultants each practice may hire this round, and at which universities.' },
              { doc: 'Job application', from: 'sh_candidate', to: 'tal_recruiter', what: 'CV, cover letter and grades for an analyst or consultant position.' },
              { doc: 'Interview shortlist', from: 'tal_recruiter', to: 'strat_principal', what: 'Candidates invited to the first round, with the reasons each was picked.' },
              { doc: 'Interviewer scoring guide', from: 'tal_recruit_mgr', to: 'strat_em', what: 'The case, the scoring scale and example answers, so every interviewer marks candidates the same way.' },
              { doc: 'Case interview scorecard', from: 'strat_em', to: 'tal_recruiter', what: 'Scores for structure, numbers, insight and communication, with a hire or no-hire vote.' },
              { doc: 'Hiring recommendation', from: 'tal_recruiter', to: 'tal_head', what: 'Votes, scorecards and the proposed grade and salary for each finalist.' },
              { doc: 'Offer letter', from: 'tal_head', to: 'sh_candidate', what: 'Grade, salary, start date and office for a candidate the firm wants to hire.' }
            ]
          }
        ]
      },

      {
        id: 'finance',
        name: 'Finance and Contracts',
        purpose: 'Turns hours and milestones into invoices and cash, and reviews every contract the firm signs.',
        exec: 'cfo',
        kind: 'office',
        meetings: ['Month-end close', 'Billing run review', 'Unbilled and overdue review', 'Contract risk review'],
        roles: [
          { id: 'fin_head', title: 'Financial Controller', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Closing the month and reviewing revenue recognition on fixed-fee work',
            'Investigating why the margin on engagement EN-{n} is {pct}% under budget',
            'Preparing the cash forecast for the CFO',
            'Reviewing overdue invoices above {amt}',
            'Answering auditor questions about work in progress'
          ] },
          { id: 'fin_billing_mgr', title: 'Billing and Revenue Manager', level: 'manager', sizes: [0, 1, 1], reportsTo: 'fin_head', tasks: [
            'Reviewing the monthly billing run of {count} invoices',
            'Resolving a disputed invoice with the procurement team of {co}',
            'Confirming that every active engagement has a purchase order',
            'Approving a credit note of {amt}',
            'Reporting unbilled work by partner'
          ] },
          { id: 'fin_contracts_mgr', title: 'Contracts Manager', level: 'manager', sizes: [0, 1, 1], reportsTo: 'fin_head', tasks: [
            'Marking up the liability clause in a client master services agreement',
            'Explaining an exclusivity clause to a partner',
            'Negotiating payment terms down from 90 to 45 days',
            'Reviewing a nondisclosure agreement from {co}',
            'Comparing a statement of work with the master agreement'
          ] },
          { id: 'fin_proj_acct', title: 'Project Accountant', level: 'senior', sizes: [0, 1, 3], reportsTo: 'fin_billing_mgr', tasks: [
            'Comparing fees used with the budget on engagement EN-{n}',
            'Forecasting cost to complete on a fixed-fee project',
            'Opening a new engagement code and time codes',
            'Matching a subcontractor invoice to the work order',
            'Warning an engagement manager that the budget is {pct}% over plan'
          ] },
          { id: 'fin_billing', title: 'Billing Analyst', level: 'staff', sizes: [1, 1, 4], reportsTo: 'fin_billing_mgr', tasks: [
            'Building invoice IN-{n} from approved time and expenses',
            'Uploading an invoice to the client payment portal',
            'Adding the purchase order number the client asked for',
            'Chasing payment of {amt} that is 30 days overdue',
            'Sending the Friday reminder for missing time sheets'
          ] },
          { id: 'fin_te', title: 'Time and Expense Analyst', level: 'staff', sizes: [0, 0, 3], reportsTo: 'fin_billing_mgr', tasks: [
            'Auditing {count} expense reports against the client travel policy',
            'Rejecting a hotel receipt that is {pct}% above the nightly limit',
            'Listing consultants with missing time sheets',
            'Moving hours booked to the wrong engagement code',
            'Matching corporate card transactions to receipts'
          ] },
          { id: 'fin_contracts_spec', title: 'Contracts Specialist', level: 'staff', sizes: [0, 0, 2], reportsTo: 'fin_contracts_mgr', tasks: [
            'Filing a signed statement of work in the contract system',
            'Preparing a nondisclosure agreement from the firm template',
            'Tracking {count} contracts that expire in the next 90 days',
            'Drafting a subcontractor agreement for an independent specialist'
          ] }
        ],
        workflows: [
          {
            id: 'time_expenses',
            name: 'Weekly time sheet and expenses',
            trigger: 'It is Friday at 5 pm and every consultant owes a time sheet and the travel receipts of the week.',
            manual: {
              steps: [
                'Rebuild the week from calendar and memory and split the hours by engagement code',
                'Type hours and a description for each day into the time sheet system',
                'Photograph receipts, key in the amounts and attach them to an expense report',
                'Engagement manager approves time and expenses line by line',
                'Finance chases missing time sheets and rejects expenses outside client policy'
              ],
              time: { value: 60, unit: 'min', per: 'consultant per week' },
              pain: 'Late and guessed time sheets delay invoices, and forgotten hours are revenue the firm never bills.'
            },
            ai: {
              summary: 'Time is captured from the tools people already use and expenses are matched to card transactions. People correct and approve.',
              tools: ['Laurel', 'Navan Expense', 'Ramp', 'Kantata'],
              steps: [
                { by: 'ai', text: 'Time is captured from calendar, documents, email and calls and assigned to engagement codes' },
                { by: 'ai', text: 'Draft time sheet with descriptions is ready on Friday for a quick check' },
                { by: 'ai', text: 'Card transactions are matched to receipts and checked against firm and client policy' },
                { by: 'human', text: 'Consultant corrects and submits; the hours remain their responsibility' },
                { by: 'human', text: 'Engagement manager approves and decides what is billable to the client' }
              ],
              time: { value: 18, unit: 'min', per: 'consultant per week' }
            },
            saving: { pct: 70, perWeek: 'about 40 minutes per consultant, every week' },
            basis: 'Estimate. Rebuilding the week and data entry are most of the manual time and are automated. Laurel reports up to 30 minutes of billable time recovered per person per day and a Navan customer reports 15 to 20 hours a month saved (both vendor-reported).',
            flows: [
              { doc: 'Time sheet', from: 'strat_consultant', to: 'strat_em', what: 'Hours by day and engagement code with a short description of the work.' },
              { doc: 'Expense report', from: 'ops_consultant', to: 'ops_em', what: 'Travel, hotel and meal costs with receipts, split into billable and firm-paid.' },
              { doc: 'Partner expense claim', from: 'exec_ea', to: 'fin_te', what: 'Receipts and the card statement of a partner for the month, coded to engagements and firm costs.' },
              { doc: 'Approved time and expenses', from: 'strat_em', to: 'fin_billing', what: 'Signed-off hours and costs for the week, ready to bill.' },
              { doc: 'Expense policy query', from: 'fin_te', to: 'ops_consultant', what: 'Returns a hotel or meal receipt above the client travel limit and asks for a reason or a correction.' },
              { doc: 'Missing time sheet reminder', from: 'fin_billing', to: 'data_analyst', what: 'Friday reminder that the hours for last week have not been submitted.' },
              { doc: 'Subcontractor time sheet', from: 'sh_freelancer', to: 'fin_proj_acct', what: 'Days worked by an independent specialist, checked against the work order.' }
            ]
          },
          {
            id: 'milestone_invoice',
            name: 'Invoicing against milestones',
            trigger: 'A deliverable is accepted or the month ends, and a client invoice is due.',
            manual: {
              steps: [
                'Read the statement of work to see what can be billed now and on what terms',
                'Pull approved hours and expenses and compare them with the fee cap',
                'Ask the engagement manager whether the milestone was really accepted',
                'Build the invoice with the purchase order number and the backup the client wants',
                'Get partner approval for any write-off, then upload to the client payment portal',
                'Chase unpaid invoices by email and phone'
              ],
              time: { value: 75, unit: 'min', per: 'invoice' },
              pain: 'Every client has its own rules and portal, so invoices go out late and bounce for small errors.'
            },
            ai: {
              summary: 'AI reads the billing terms from the contract and assembles the invoice from approved time and milestone status. People approve.',
              tools: ['Certinia Veda AI', 'Kantata', 'NetSuite', 'Claude Sonnet 5.6 to read the statement of work'],
              steps: [
                { by: 'ai', text: 'Billing terms, milestones, caps and purchase order rules are read from the signed contract' },
                { by: 'ai', text: 'Draft invoice is assembled from approved time, expenses and milestone status' },
                { by: 'ai', text: 'Overruns against the fee cap and unbilled work older than 30 days are flagged' },
                { by: 'human', text: 'Engagement manager confirms that the client accepted the deliverable' },
                { by: 'human', text: 'Partner decides write-offs; billing analyst handles disputes and client portals' }
              ],
              time: { value: 25, unit: 'min', per: 'invoice' }
            },
            saving: { pct: 67, perWeek: 'about 7 hours per billing analyst' },
            basis: 'Estimate. Reading terms and assembling the invoice with its backup are about two thirds of the manual time and are automated; acceptance, write-offs and disputes stay human. No vendor figure specific to consulting invoices was found.',
            flows: [
              { doc: 'Deliverable acceptance', from: 'sh_sponsor', to: 'ops_em', what: 'The client confirms in writing that a milestone deliverable is accepted.' },
              { doc: 'Milestone completion notice', from: 'ops_em', to: 'fin_billing', what: 'Tells Finance a billing milestone is met, with the acceptance attached.' },
              { doc: 'Work in progress report', from: 'fin_proj_acct', to: 'fin_billing_mgr', what: 'Unbilled hours and expenses by engagement and by age.' },
              { doc: 'Revenue recognition schedule', from: 'fin_billing_mgr', to: 'fin_head', what: 'Fixed-fee engagements with percent complete and the revenue to book this month, for sign-off at close.' },
              { doc: 'Draft invoice', from: 'fin_billing', to: 'ops_head', what: 'Fees and expenses for the period, with any proposed write-off, for partner approval.' },
              { doc: 'Client invoice', from: 'fin_billing', to: 'sh_procurement', what: 'Fees and expenses due, quoting the purchase order and the milestone.' },
              { doc: 'Payment remittance', from: 'sh_procurement', to: 'fin_billing', what: 'The client confirms payment and lists the invoices it covers.' }
            ]
          },
          {
            id: 'contract_review',
            name: 'Client contract review',
            trigger: 'A new client sends its own master services agreement and wants it signed this week.',
            manual: {
              steps: [
                'Read the full agreement and compare each clause with the standard positions of the firm',
                'Mark up liability, indemnity, intellectual property, data and payment terms',
                'Look for non-solicitation, exclusivity and audit clauses that limit the firm',
                'Explain the risks to the partner and agree the fallback positions',
                'Negotiate changes with the client legal team over several rounds'
              ],
              time: { value: 5, unit: 'h', per: 'contract' },
              pain: 'Work cannot start until the contract is signed, and a small contracts team is the bottleneck for every new client.'
            },
            ai: {
              summary: 'Contract AI compares the agreement with the firm playbook and proposes redlines. The contracts manager decides what to accept.',
              tools: ['Ironclad', 'Spellbook', 'Harvey', 'Luminance'],
              steps: [
                { by: 'ai', text: 'Agreement is compared with the firm playbook and every deviation is listed by risk' },
                { by: 'ai', text: 'Redlines and fallback wording are proposed in the document' },
                { by: 'ai', text: 'Clauses that clash with existing client agreements, such as exclusivity, are flagged' },
                { by: 'human', text: 'Contracts manager decides what to accept, push back on or escalate' },
                { by: 'human', text: 'Partner and CFO approve any uncapped liability or unusual payment terms' }
              ],
              time: { value: 2, unit: 'h', per: 'contract' }
            },
            saving: { pct: 60, perWeek: 'about 9 hours per contracts manager' },
            basis: 'Estimate. First read and markup are about 60% of the manual hours and contract AI drafts them; negotiation and risk decisions stay human. Vendor figures for faster review vary widely and were not independently verified.',
            flows: [
              { doc: 'Client master services agreement', from: 'sh_procurement', to: 'fin_contracts_mgr', what: 'The client terms that will govern every engagement, sent for signature.' },
              { doc: 'Contract risk summary', from: 'fin_contracts_mgr', to: 'strat_head', what: 'The clauses that differ from firm standards and what each could cost.' },
              { doc: 'Liability exception request', from: 'fin_contracts_mgr', to: 'cfo', what: 'Asks for approval to accept liability above the usual cap of the firm.' },
              { doc: 'Redlined agreement', from: 'fin_contracts_mgr', to: 'sh_procurement', what: 'Proposed changes to liability, intellectual property and payment terms.' },
              { doc: 'Draft subcontractor agreement', from: 'fin_contracts_spec', to: 'fin_contracts_mgr', what: 'Prepared from the firm template with the day rate and the client terms that must pass down, for review.' },
              { doc: 'Subcontractor agreement', from: 'fin_contracts_mgr', to: 'sh_freelancer', what: 'Terms for an independent specialist: rate, confidentiality and ownership of work.' },
              { doc: 'Contract summary sheet', from: 'fin_contracts_mgr', to: 'fin_billing_mgr', what: 'Payment terms, rate card, expense rules and invoicing instructions for billing.' }
            ]
          }
        ]
      },

      {
        id: 'it',
        name: 'IT and Workplace',
        purpose: 'Runs laptops, secure client workspaces, AI tools and the offices, and answers client security checks.',
        exec: 'coo',
        kind: 'engineering',
        meetings: ['Change advisory board', 'Security incident review', 'AI tool approval board'],
        roles: [
          { id: 'it_head', title: 'Head of IT and Workplace', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Deciding which AI tools are approved for client data',
            'Presenting the security audit results to the COO',
            'Negotiating the renewal of collaboration software licenses with {co}',
            'Planning desk bookings for a week when every team is in the office',
            'Investigating an incident where a laptop was lost on a train'
          ] },
          { id: 'it_sec', title: 'Security and Compliance Analyst', level: 'senior', sizes: [0, 1, 2], reportsTo: 'it_head', tasks: [
            'Answering a client security questionnaire with 250 questions',
            'Collecting evidence for the annual ISO 27001 audit',
            'Assessing how an AI prototype handles client data',
            'Verifying that a closed engagement workspace was deleted on time',
            'Running a phishing test in which {pct}% of staff clicked the link'
          ] },
          { id: 'it_sysadmin', title: 'Systems Administrator', level: 'senior', sizes: [0, 1, 2], reportsTo: 'it_head', tasks: [
            'Creating the secure workspace for engagement EN-{n}',
            'Removing access for {count} consultants who rolled off',
            'Adding a client guest to a project site',
            'Patching laptops before Monday',
            'Setting up single sign-on for a new research database'
          ] },
          { id: 'it_ai', title: 'AI Enablement Lead', level: 'senior', sizes: [0, 0, 1], reportsTo: 'it_head', tasks: [
            'Rolling out a slide drafting assistant to the Strategy Practice',
            'Connecting the knowledge assistant to the proposal library',
            'Measuring how many consultants used the AI tools this week',
            'Running a prompt clinic on interview synthesis for {count} consultants',
            'Testing a new model against the firm evaluation set'
          ] },
          { id: 'it_support', title: 'IT Support Specialist', level: 'staff', sizes: [0, 0, 3], station: 'counter', reportsTo: 'it_sysadmin', tasks: [
            'Replacing a laptop for a consultant flying at {time}',
            'Resetting a password for {name}',
            'Fixing the video system in a client meeting room',
            'Setting up equipment for {count} new joiners',
            'Helping a partner open a file from a client data room'
          ] },
          { id: 'it_workplace', title: 'Workplace Coordinator', level: 'staff', sizes: [0, 0, 2], station: 'counter', reportsTo: 'it_head', tasks: [
            'Handing out visitor badges to a client team',
            'Booking a workshop room for {count} people',
            'Ordering catering for a full-day steering committee',
            'Arranging a courier for printed final reports',
            'Greeting {name}, a candidate who arrived early for an interview'
          ] }
        ],
        workflows: [
          {
            id: 'security_questionnaire',
            name: 'Client security questionnaire',
            trigger: 'A bank procurement team sends a 250-question security assessment before it will share data.',
            manual: {
              steps: [
                'Read all the questions and split them by topic owner',
                'Search past questionnaires and policies for answers that still hold',
                'Collect evidence: certificates, penetration test summary, device reports, AI tool statement',
                'Write answers for the questions that are new or specific to this client',
                'Get sign-off, fill in the client spreadsheet or portal and submit'
              ],
              time: { value: 16, unit: 'h', per: 'questionnaire' },
              pain: 'The same 200 questions arrive in a new format each time, and the engagement cannot start until they are answered.'
            },
            ai: {
              summary: 'AI answers most questions from the policy library and past questionnaires, with sources. The security analyst writes the rest.',
              tools: ['Vanta Questionnaire Automation', 'Loopio', 'Responsive'],
              steps: [
                { by: 'ai', text: 'Questions are answered from the policy library and past approved questionnaires' },
                { by: 'ai', text: 'Each answer cites its source, and stale or conflicting answers are flagged' },
                { by: 'ai', text: 'Evidence such as certificates and device reports is attached automatically' },
                { by: 'human', text: 'Security analyst writes new answers and never claims a control that is not in place' },
                { by: 'human', text: 'COO signs the attestation before it goes back to the client' }
              ],
              time: { value: 4, unit: 'h', per: 'questionnaire' }
            },
            saving: { pct: 75, perWeek: 'about 6 hours per security analyst' },
            basis: 'Estimate. Vanta reports that its AI answers 80% or more of questions and an analyst paper it sponsored found security reviews completed 81% faster (vendor-reported); discounted for new questions, evidence and sign-off.',
            flows: [
              { doc: 'Client security questionnaire', from: 'sh_procurement', to: 'it_sec', what: 'Hundreds of questions on how the firm protects client data, due before onboarding.' },
              { doc: 'Evidence request', from: 'it_sec', to: 'it_sysadmin', what: 'Asks for current device encryption, patching and access review reports.' },
              { doc: 'AI tool usage statement', from: 'it_ai', to: 'it_sec', what: 'Which AI tools may touch client data, where they run and whether inputs are kept or used for training.' },
              { doc: 'Data handling confirmation', from: 'strat_em', to: 'it_sec', what: 'Which client data the team will hold, where and for how long.' },
              { doc: 'Control gap escalation', from: 'it_sec', to: 'it_head', what: 'Questions the firm cannot answer with a yes, with the cost of closing each gap, for a decision.' },
              { doc: 'Security attestation', from: 'it_sec', to: 'coo', what: 'The completed answers and a statement that they are true, for signature.' },
              { doc: 'Completed security questionnaire', from: 'it_sec', to: 'sh_procurement', what: 'Answers with evidence attached, returned through the client vendor portal.' }
            ]
          },
          {
            id: 'workspace_setup',
            name: 'Engagement workspace setup and close-out',
            trigger: 'A statement of work is signed and the team needs a secure workspace before the first client file arrives.',
            manual: {
              steps: [
                'Create the project site, channels and folders from a checklist',
                'Add each team member and client guest by hand and set permissions',
                'Apply the client data rules: storage region, retention, AI tools allowed and who may see what',
                'Request accounts on client systems and track who has them',
                'At close, remove access, archive deliverables and delete client data on the agreed date'
              ],
              time: { value: 5, unit: 'h', per: 'engagement' },
              pain: 'Access is added by hand and rarely removed, so people keep client files long after they left the project.'
            },
            ai: {
              summary: 'The workspace is created from the signed contract and access follows the staffing system. People approve exceptions.',
              tools: ['ServiceNow Now Assist AI agents', 'Atlassian Rovo in Jira Service Management', 'Microsoft Entra ID Governance', 'Microsoft Purview'],
              steps: [
                { by: 'ai', text: 'Workspace is created from the signed statement of work with the right template and labels' },
                { by: 'ai', text: 'Access follows the staffing system: added on joining, removed on roll-off' },
                { by: 'ai', text: 'Close-out runs itself: archive, retention label, deletion date and access review' },
                { by: 'human', text: 'Systems administrator approves guest access and anything outside the template' },
                { by: 'human', text: 'Engagement manager confirms what must be returned or destroyed under the contract' }
              ],
              time: { value: 1.5, unit: 'h', per: 'engagement' }
            },
            saving: { pct: 70, perWeek: 'about 8 hours per systems administrator' },
            basis: 'Estimate. Checklist steps are about 70% of the manual time and are automated by service desk agents and identity rules; exceptions and the contract check stay human. Based on the share of steps automated, not on a published study.',
            flows: [
              { doc: 'Workspace request', from: 'strat_em', to: 'it_sysadmin', what: 'Engagement code, team list, client guests and the data rules from the contract.' },
              { doc: 'AI tool clearance', from: 'it_ai', to: 'strat_em', what: 'Which AI assistants the client contract allows on its data and which are switched off in this workspace.' },
              { doc: 'Client system access request', from: 'it_sysadmin', to: 'sh_client_team', what: 'Asks the client IT contact for accounts and a secure transfer folder for the team.' },
              { doc: 'Access confirmation', from: 'it_sysadmin', to: 'strat_em', what: 'The workspace is ready: who has access, where files go and what not to store.' },
              { doc: 'Access support ticket', from: 'strat_consultant', to: 'it_support', what: 'A consultant cannot open the client data room or the workspace and needs it fixed before a meeting.' },
              { doc: 'Roll-off notice', from: 'tal_staffing_mgr', to: 'it_sysadmin', what: 'A consultant has left the engagement, so their access must end today.' },
              { doc: 'Data deletion certificate', from: 'it_sec', to: 'sh_sponsor', what: 'Confirms at close that client data was returned or destroyed as the contract requires.' }
            ]
          }
        ]
      },

      {
        id: 'exec_office',
        name: 'Partners and Executive Office',
        purpose: 'Sets direction, accepts or declines engagements and answers to the partners for the results.',
        exec: 'mp',
        kind: 'exec',
        meetings: ['Partners meeting', 'Monday leadership call', 'Engagement risk committee', 'Annual partner offsite'],
        roles: [
          { id: 'exec_cos', title: 'Chief of Staff', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Drafting the agenda for the partners meeting',
            'Tracking actions from the last leadership offsite',
            'Preparing the Managing Partner for dinner with the chief executive of {co}',
            'Coordinating the annual partner election process',
            'Aligning practice plans with the three-year firm strategy'
          ] },
          { id: 'exec_risk', title: 'Risk and Quality Manager', level: 'manager', sizes: [0, 1, 1], reportsTo: 'exec_cos', tasks: [
            'Running a conflict check on a proposal for {co}',
            'Screening a new client and its owners against sanctions lists',
            'Writing the risk memo for an engagement in a new country',
            'Reviewing a finished engagement for quality lessons',
            'Confirming professional indemnity cover for a {bigamt} contract'
          ] },
          { id: 'exec_perf', title: 'Business Performance Analyst', level: 'senior', sizes: [0, 1, 2], reportsTo: 'exec_cos', tasks: [
            'Reconciling utilization figures from the staffing and finance systems',
            'Building the revenue and margin pages of the partner pack',
            'Analyzing why realization fell {pct}% below the rate card',
            'Listing the {count} engagements that are over budget this month',
            'Updating the firm dashboard before the Monday leadership call'
          ] },
          { id: 'exec_ea', title: 'Executive Assistant', level: 'staff', sizes: [1, 2, 5], reportsTo: 'exec_cos', tasks: [
            'Moving the partners meeting to {time}',
            'Booking flights for a client visit next week',
            'Collecting agenda items from the practice leads',
            'Preparing the boardroom for a client steering committee',
            'Filing partner expenses of {amt} for the month'
          ] }
        ],
        workflows: [
          {
            id: 'partner_pack',
            name: 'Monthly partner meeting pack',
            trigger: 'The partners meet on the second Tuesday and want the numbers of last month and the outlook.',
            manual: {
              steps: [
                'Ask Finance, Staffing and Business Development for their numbers by email',
                'Reconcile revenue, utilization and pipeline figures that disagree',
                'Build pages on revenue, margin, utilization, realization, unbilled work and overdue invoices',
                'Write commentary on each engagement that is over budget',
                'Send the draft to the COO and CFO and merge their changes'
              ],
              time: { value: 24, unit: 'h', per: 'pack' },
              pain: 'The pack takes two weeks to build, so partners debate whose numbers are right instead of what to do.'
            },
            ai: {
              summary: 'AI pulls the figures from finance, staffing and CRM systems, drafts the commentary and flags numbers that disagree.',
              tools: ['Kantata Agentic Business Intelligence', 'Pigment', 'Microsoft 365 Copilot', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Figures are pulled from the finance, staffing and CRM systems with the source noted' },
                { by: 'ai', text: 'Variance commentary is drafted for each practice and each engagement over budget' },
                { by: 'ai', text: 'Numbers that disagree between systems are flagged before anyone sees the pack' },
                { by: 'human', text: 'Performance analyst checks the story behind each variance with the engagement manager' },
                { by: 'human', text: 'Managing partner, COO and CFO decide what to raise and what to do about it' }
              ],
              time: { value: 9, unit: 'h', per: 'pack' }
            },
            saving: { pct: 63, perWeek: 'about 4 hours per performance analyst, averaged over the month' },
            basis: 'Estimate. Collecting and reconciling numbers are about 60% of the manual hours and are automated; commentary is checked by a person and decisions stay with the partners. Based on the share of steps automated, with no independent study.',
            flows: [
              { doc: 'Agenda items', from: 'strat_head', to: 'exec_ea', what: 'Topics a practice lead wants on the partners meeting agenda, with the time and the decision needed.' },
              { doc: 'Utilization report', from: 'tal_staffing_mgr', to: 'exec_perf', what: 'Billable share of time by practice and grade for the month.' },
              { doc: 'Revenue and margin report', from: 'fin_billing_mgr', to: 'exec_perf', what: 'Fees, margin, realization, unbilled work and overdue invoices by engagement.' },
              { doc: 'Pipeline snapshot', from: 'bd_crm', to: 'exec_perf', what: 'Open proposals and expected wins by practice at month end.' },
              { doc: 'Draft partner pack', from: 'exec_perf', to: 'coo', what: 'The assembled numbers and commentary, for the COO and CFO to correct.' },
              { doc: 'Partners meeting agenda', from: 'exec_cos', to: 'mp', what: 'Topics, time slots and the decisions the partners must take, for the managing partner to approve.' },
              { doc: 'Partner meeting pack', from: 'exec_perf', to: 'mp', what: 'The approved monthly view of revenue, margin, utilization and pipeline.' }
            ]
          },
          {
            id: 'engagement_acceptance',
            name: 'Engagement acceptance and conflict check',
            trigger: 'A partner wants to bid for a new client that competes with an existing one.',
            manual: {
              steps: [
                'Fill in the new engagement form with client, scope, fees and team',
                'Search the CRM and old contracts for conflicts, exclusivity and non-compete clauses',
                'Search news and sanctions lists for the client, its owners and its executives',
                'Write the risk memo: conflicts, reputation, delivery risk and payment risk',
                'Get approval from the COO, or from the managing partner for high-risk work'
              ],
              time: { value: 3, unit: 'h', per: 'new engagement' },
              pain: 'Checks depend on who remembers which client, and a missed exclusivity clause can cost a key account.'
            },
            ai: {
              summary: 'An agent searches past work, contracts and public records and drafts the risk memo. Leadership judges and decides.',
              tools: ['Glean', 'Ironclad', 'AlphaSense', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Past and current engagements, contracts and proposals are searched for conflicts' },
                { by: 'ai', text: 'News, sanctions lists and ownership records are screened for the client and its leaders' },
                { by: 'ai', text: 'Draft risk memo lists each finding with its source and a suggested rating' },
                { by: 'human', text: 'Risk and quality manager judges whether a conflict is real and which safeguards work' },
                { by: 'human', text: 'COO or managing partner accepts, sets conditions such as separate teams, or declines' }
              ],
              time: { value: 1, unit: 'h', per: 'new engagement' }
            },
            saving: { pct: 67, perWeek: 'about 6 hours per risk and quality manager' },
            basis: 'Estimate. Searching and drafting the memo are about two thirds of the manual hours and are automated; judging conflicts and reputation stays human. Based on the share of steps automated.',
            flows: [
              { doc: 'New engagement form', from: 'strat_principal', to: 'exec_risk', what: 'Client, scope, fees, team and known relationships for a proposed engagement.' },
              { doc: 'Exclusivity check', from: 'exec_risk', to: 'fin_contracts_mgr', what: 'Asks whether any signed contract stops the firm from serving this client or sector.' },
              { doc: 'Engagement risk memo', from: 'exec_risk', to: 'coo', what: 'Conflicts, reputation, delivery and payment risks with a recommended decision.' },
              { doc: 'Engagement acceptance decision', from: 'coo', to: 'strat_principal', what: 'Approved, approved with conditions such as separate teams, or declined.' },
              { doc: 'Conflict consent request', from: 'mp', to: 'sh_sponsor', what: 'Asks an existing client to agree that a separate team may serve a competitor.' }
            ]
          },
          {
            id: 'review_round',
            name: 'Performance review and promotion round',
            trigger: 'The half-year review round opens and every consultant is due a rating, feedback and a promotion decision.',
            manual: {
              steps: [
                'Chase engagement managers for a feedback form on every team member',
                'Read all the forms on one consultant and write the review summary by hand',
                'Practice leads write promotion cases from memory, old emails and decks',
                'Build the calibration pack: ratings by grade and practice, with the outliers',
                'Hold the calibration meetings and put the principal and partner slate to a vote',
                'Write each outcome letter and brief the career counselor who delivers it'
              ],
              time: { value: 3, unit: 'h', per: 'consultant reviewed' },
              pain: 'Feedback arrives late and uneven, so ratings lean on who wrote the most and who argues best in the room.'
            },
            ai: {
              summary: 'Feedback is requested on a schedule and summarized per person with its sources. People still rate, calibrate and decide.',
              tools: ['Workday HCM', 'Lattice AI', 'Microsoft 365 Copilot'],
              steps: [
                { by: 'ai', text: 'Feedback forms are requested when an engagement ends and chased until they arrive' },
                { by: 'ai', text: 'Review summary is drafted per consultant, with every statement linked to a form' },
                { by: 'ai', text: 'Calibration pack shows the spread of ratings by grade, practice and reviewer' },
                { by: 'human', text: 'Career counselor and people partner agree the rating and the message' },
                { by: 'human', text: 'Partners decide every promotion; no rating is set by a model' }
              ],
              time: { value: 1.25, unit: 'h', per: 'consultant reviewed' }
            },
            saving: { pct: 58, perWeek: 'about 8 hours per people partner in review season' },
            basis: 'Estimate. Chasing forms, summarizing them and building the pack are about 60% of the manual hours; the conversations and the decisions are not shortened. No independent figure for consulting review rounds was found.',
            flows: [
              { doc: 'Engagement feedback form', from: 'strat_em', to: 'tal_people_partner', what: 'Ratings and written comments on each team member when an engagement ends or the round opens.' },
              { doc: 'Draft review summary', from: 'tal_people_partner', to: 'strat_principal', what: 'All feedback on one consultant with a proposed rating, for the career counselor to correct.' },
              { doc: 'Promotion case', from: 'strat_head', to: 'tal_head', what: 'Evidence that an engagement manager already works at the next grade, for the calibration meeting.' },
              { doc: 'Calibration pack', from: 'tal_head', to: 'cpo', what: 'Proposed ratings and promotions by grade and practice, with the outliers to discuss.' },
              { doc: 'Promotion slate', from: 'cpo', to: 'exec_cos', what: 'Candidates for principal and partner who passed calibration, to put to the partners for a vote.' },
              { doc: 'Review outcome letter', from: 'tal_people_partner', to: 'strat_consultant', what: 'Rating, promotion decision, new salary and the two things to work on before the next round.' },
              { doc: 'Development needs summary', from: 'tal_people_partner', to: 'tal_ld', what: 'Skill gaps named most often in the reviews, by grade, to plan the courses of next year.' }
            ]
          }
        ]
      }
    ],

    quests: [
      {
        id: 'engagement_journey',
        title: 'Follow an engagement from proposal to final report',
        intro: 'A client has a problem and a deadline. Trace the work from the request for proposal to the report the client keeps.',
        xp: 150,
        steps: [
          { type: 'stakeholder', stakeholder: 'sh_sponsor', text: 'Find the Client Sponsor, the executive who is buying the project.', learn: 'Every engagement starts with one client executive who owns the problem and the budget.' },
          { type: 'dept', dept: 'bd', text: 'Go to the Business Development floor.', learn: 'Proposals are how a consulting firm sells. No proposal, no engagement.' },
          { type: 'doc', doc: 'Request for proposal', text: 'Turn on satellite view and catch a Request for proposal coming in from the client.', learn: 'The request sets the scope, the scoring rules and the deadline. The proposal must answer all of it.' },
          { type: 'workflow', workflow: 'rfp_proposal', text: 'Open the Request for proposal response workflow and compare manual with AI.', learn: 'AI drafts from past proposals. The approach, the team and the price stay with the partner.' },
          { type: 'role', role: 'strat_em', text: 'Go up to the Strategy Practice and find an Engagement Manager.', learn: 'The engagement manager runs the team day to day and owns the storyline of the deck.' },
          { type: 'workflow', workflow: 'client_deck', text: 'Open the Client deck build workflow and compare manual with AI.', learn: 'Slides get faster to build. Deciding what the pages should say does not.' },
          { type: 'doc', doc: 'Final report', text: 'Catch the Final report on its way to the Client Sponsor.', learn: 'The final report is what the client keeps: findings, a recommendation and next steps.' }
        ]
      },
      {
        id: 'consultant_journey',
        title: 'Follow a consultant from staffing request to client invoice',
        intro: 'A signed statement of work needs people. Follow one consultant from being staffed to the invoice that bills their time.',
        xp: 150,
        steps: [
          { type: 'doc', doc: 'Staffing request', text: 'Turn on satellite view and catch a Staffing request leaving the Strategy Practice.', learn: 'A staffing request lists roles, skills and dates. It turns a signed contract into named people.' },
          { type: 'dept', dept: 'talent', text: 'Go to the Staffing and Talent floor.', learn: 'Utilization, the share of time billed to clients, drives the profit of the firm. Staffing manages it.' },
          { type: 'role', role: 'tal_staffing_mgr', text: 'Find the Staffing Manager and click them.', learn: 'The staffing manager balances client needs, utilization and the development of each person.' },
          { type: 'workflow', workflow: 'staffing_request', text: 'Open the Staffing request and allocation workflow and compare manual with AI.', learn: 'AI ranks who is free and fits. A person still makes the call and has the conversation.' },
          { type: 'role', role: 'strat_consultant', text: 'Find a Strategy Consultant, now booked on the engagement.', learn: 'Consultants record every hour against an engagement code. Those hours become the invoice.' },
          { type: 'workflow', workflow: 'time_expenses', text: 'Open the Weekly time sheet and expenses workflow on the Finance floor.', learn: 'Late or wrong time sheets delay invoices and cash. That is why Finance chases them every Friday.' },
          { type: 'doc', doc: 'Client invoice', text: 'Catch a Client invoice leaving Finance and Contracts.', learn: 'Invoices follow the contract: by milestone for fixed fees, by approved days for daily rates.' },
          { type: 'stakeholder', stakeholder: 'sh_procurement', text: 'Find Client Procurement, where the invoice lands and the payment comes from.', learn: 'Without the purchase order number of the client on the invoice, it will not be paid.' }
        ]
      },
      {
        id: 'evidence_journey',
        title: 'Follow a hypothesis from first guess to proof',
        intro: 'The team believes the market of the client is shrinking. Follow how research, experts and data turn that guess into evidence.',
        xp: 130,
        steps: [
          { type: 'dept', dept: 'research', text: 'Go to the Research and Knowledge floor.', learn: 'Consultants start with a hypothesis. Research finds out fast whether the facts support it.' },
          { type: 'doc', doc: 'Research request', text: 'Catch a Research request arriving from a consultant.', learn: 'A good request states the question, the scope and what the team already knows.' },
          { type: 'workflow', workflow: 'market_research', text: 'Open the Market and company research brief workflow and compare manual with AI.', learn: 'Research agents read hundreds of sources in minutes. A specialist still checks the key numbers.' },
          { type: 'stakeholder', stakeholder: 'sh_expert', text: 'Find the Industry Expert, who answers by phone from outside the firm.', learn: 'Experts are paid by the hour for what reports do not say. Compliance rules limit who may be asked what.' },
          { type: 'doc', doc: 'Expert call', text: 'Catch an Expert call coming in to a Strategy Consultant.', learn: 'An expert view counts as evidence only when it is recorded, attributed and checked against other calls.' },
          { type: 'dept', dept: 'data', text: 'Go to the Data and AI Practice floor.', learn: 'Client data is the strongest evidence and the messiest. Most of the effort goes into cleaning it.' },
          { type: 'role', role: 'data_analyst', text: 'Find a Data Analyst and click them.', learn: 'Analysts reconcile cleaned data to the client finance reports before anyone trusts a chart.' },
          { type: 'doc', doc: 'Chart pack', text: 'Catch a Chart pack on its way to the Strategy Practice.', learn: 'A hypothesis is proven when the data, the sources and the experts all point the same way.' }
        ]
      }
    ],

    quiz: [
      { q: 'What does utilization measure in a consulting firm?', options: ['The share of working time billed to clients', 'The share of proposals that are won', 'The profit left after partners are paid', 'The number of consultants per partner'], answer: 0, why: 'Utilization is billable hours divided by available hours. Together with day rates it sets revenue per consultant.' },
      { q: 'Which document sets the scope, deliverables and fees of one engagement?', options: ['The master services agreement', 'The statement of work', 'The request for proposal', 'The purchase order'], answer: 1, why: 'The statement of work defines one engagement. The master services agreement holds the general legal terms for all of them.' },
      { q: 'On a fixed-fee engagement, who pays when the work takes longer than planned?', options: ['The client', 'The consulting firm', 'The subcontractors', 'Client and firm always split it'], answer: 1, why: 'The price is agreed up front, so extra days come out of the margin of the firm unless the scope is formally changed.' },
      { q: 'A partner wants to work for a competitor of an existing client. What happens first?', options: ['The team starts and tells the old client later', 'A conflict check and a leadership decision', 'The staffing manager picks the team', 'Finance raises a purchase order'], answer: 1, why: 'Conflicts and exclusivity clauses are checked before bidding. Leadership then accepts, sets conditions or declines.' },
      { q: 'What does realization compare?', options: ['Fees billed with the rate-card value of hours worked', 'Hours worked with hours planned', 'Proposals won with proposals sent', 'Invoices paid with invoices sent'], answer: 0, why: 'Realization shows how much of the time worked turns into fees after discounts, overruns and write-offs.' },
      { q: 'Why are deliverables sanitized before they enter the knowledge library?', options: ['To make the files smaller', 'To remove anything that identifies the client', 'To translate them into one language', 'To hide which consultant wrote them'], answer: 1, why: 'Client work is confidential, so names, logos and telltale numbers are removed before anyone reuses it.' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
