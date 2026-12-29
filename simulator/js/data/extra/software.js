/* Per-role extras for the software company (Loomstack): what each person says when the player shadows them,
   what is on their screen, what the position earns in Portugal and how many hours a week current AI could take over.
   Format and rules: docs/DATA_EXTRA.md. Salaries are gross base per year (no bonus, commission or stock), calibrated
   on the Landing.Jobs and Damia Tech Talent Trends Report 2026, Levels.fyi for Lisbon, Payscale and Michael Page 2026. */
(function (root) {
  root.ORGSIM_EXTRA = root.ORGSIM_EXTRA || {};
  root.ORGSIM_EXTRA['software'] = {
    roles: {
      ceo: {
        salary: [135000, 215000],
        about: 'I set the direction of Loomstack and answer to the board for growth, retention and cash. I decide where we bet and who leads each part.',
        day: [
          'I start with net revenue retention and cash runway, the two numbers the board asks about first.',
          'Mornings go to the executive team meeting, one-to-ones and interviews for leadership roles.',
          'After lunch I am usually on a customer call, helping an account executive close a stalled deal.',
          'I end the day writing: the monthly investor update, or my rewrite of the draft board deck.'
        ],
        pain: 'Before I can write a word to investors I collect numbers from five people, and they rarely agree on the first pass.',
        tools: ['Board deck in Google Slides', 'Weekly business review', 'Gmail', 'Google Calendar'],
        ai: { hours: 4, first: 'The monthly investor update drafted from the flash report and the board deck metrics' }
      },
      cto: {
        salary: [120000, 185000],
        about: 'I own the technology: architecture, reliability, security and the cloud bill. I decide what we rebuild and where coding agents work unsupervised.',
        day: [
          'I read last night\'s postmortem first, then any risk acceptance request from Security.',
          'Mid-morning is architecture: right now, whether to rebuild the workflow engine or extend it.',
          'After lunch I check the cloud bill against our gross margin target and agree hiring with the VP of Engineering.',
          'Most weeks I also join a sales call to answer a buyer\'s security questions myself.'
        ],
        pain: 'Postmortems, risk requests and cloud invoices reach me as long documents, and I read each one to find the single decision in it.',
        tools: ['Postmortems in Google Docs', 'Datadog', 'Cloud cost dashboard', 'Slack'],
        ai: { hours: 5, first: 'Postmortems and risk requests summarized down to the decision I have to make' }
      },
      cpo: {
        salary: [110000, 165000],
        about: 'I decide what Loomstack becomes over the next two years: the product strategy, the big roadmap bets and how we price and package them.',
        day: [
          'I read the monthly digest of churn reasons and lost deals before anything else.',
          'Late morning the Director of Product brings me two roadmap bets and I pick one.',
          'Afternoons go to pricing and packaging for the new automation tier, or to the customer advisory board.',
          'Each quarter I turn it all into the product strategy I present to the board.'
        ],
        pain: 'The digest of churn reasons and lost deals is compiled by hand once a month, so it reaches me after the roadmap is already set.',
        tools: ['Productboard', 'Product analytics dashboard', 'Google Slides', 'Slack'],
        ai: { hours: 5, first: 'A weekly digest of churn reasons and lost deals with the revenue behind each theme' }
      },
      cro: {
        salary: [110000, 170000],
        about: 'I am accountable for new revenue. Sales and Marketing report to me, and I commit the quarterly bookings forecast to the CEO.',
        day: [
          'Monday opens with the commit forecast from the VP of Sales, deal by deal.',
          'I challenge the pipeline coverage, then agree next quarter\'s lead targets with the VP of Marketing.',
          'Afternoons I am in deals, lately the final negotiation of a three-year contract.',
          'Late in the year my evenings go to redrawing sales territories for the new fiscal year.'
        ],
        pain: 'I commit a number built on close dates typed in by optimists, and I learn which were wrong in the last week of the quarter.',
        tools: ['Salesforce dashboards', 'Gong', 'Google Sheets', 'Gmail'],
        ai: { hours: 6, first: 'Risk notes on every deal behind the commit, taken from calls and emails rather than CRM fields' }
      },
      cco: {
        salary: [100000, 150000],
        about: 'I own everything after the signature: support, onboarding, adoption and renewals. I am judged on gross and net revenue retention.',
        day: [
          'I compare gross and net revenue retention with the plan for the quarter.',
          'Then support satisfaction and backlog with the Director of Customer Support.',
          'Most afternoons I call the sponsor of a renewal at risk, or join a strategic business review.',
          'On Mondays I present the top churn risks to the executive team and we agree who gets a named success manager.'
        ],
        pain: 'By the time an account turns red on my list, the warning signs have been sitting in tickets and call notes for months.',
        tools: ['Gainsight', 'Zendesk dashboards', 'Salesforce', 'Google Slides'],
        ai: { hours: 6, first: 'The top churn risks list with the evidence from usage, tickets and calls attached' }
      },
      cfo: {
        salary: [115000, 175000],
        about: 'I look after the cash and the credibility of our numbers. I sign off the close, the forecast and everything the board and the auditor see.',
        day: [
          'In close week I read the sign-off memo and the deferred revenue balance before I put my name to them.',
          'I update the cash runway forecast whenever the hiring plan moves.',
          'Afternoons are often outside: the bank about a credit line, the auditor about revenue on multi-year deals.',
          'Before each board meeting I rehearse the quarterly results and the cash forecast.'
        ],
        pain: 'Every change to the hiring plan means rebuilding the runway forecast by hand before I can answer the board.',
        tools: ['Cash runway forecast in Google Sheets', 'NetSuite', 'Board deck in Google Slides', 'Gmail'],
        ai: { hours: 7, first: 'Runway scenarios rerun on every hiring plan change, with the variance explained' }
      },
      sup_head: {
        salary: [62000, 90000],
        about: 'I run Customer Support: how fast we answer, how good the answers are and how much the AI agent resolves without a person.',
        day: [
          'I open the Zendesk dashboard: median first response time against our one-hour target.',
          'Next is the AI agent\'s resolution rate by topic, and the lowest-rated conversations of the month.',
          'After the weekly escalation review I approve service credits where we missed a response target.',
          'I close on the top contact drivers report for the Director of Product, and staffing for release week.'
        ],
        pain: 'The contact drivers report rests on tags my team applies by hand, so Product gets a blurry picture a month late.',
        tools: ['Zendesk dashboards', 'Intercom Fin reports', 'Google Sheets', 'Slack'],
        ai: { hours: 7, first: 'Contact drivers classified from every conversation instead of hand-applied tags' }
      },
      sup_mgr: {
        salary: [34000, 48000],
        about: 'I lead a team of support specialists and engineers. I balance the queue, approve refunds and coach people through hard conversations.',
        day: [
          'I run the morning queue stand-up and move tickets that have waited more than four hours.',
          'Before lunch I score five closed conversations against the quality rubric.',
          'Afternoons are coaching, most recently on tone in a billing dispute, plus refund approvals.',
          'Before a big release I arrange who covers the weekend shifts.'
        ],
        pain: 'I can score five conversations a week, so my coaching rests on a tiny sample of what my team writes to customers.',
        tools: ['Zendesk', 'Quality rubric in Google Sheets', 'Shift schedule', 'Slack'],
        ai: { hours: 8, first: 'Every closed conversation scored against the quality rubric, with coaching moments flagged' }
      },
      sup_tse: {
        salary: [28000, 41000],
        about: 'I take the tickets the first line cannot solve. I reproduce the bug, find it in the logs and give Engineering a report they can act on.',
        day: [
          'I pick up the escalated tickets and check the tracker for a known issue before I touch anything.',
          'Most of the morning I reproduce problems in a test workspace and read API logs for the failing request.',
          'I write up the bug with reproduction steps, then post a known issue notice so the first line stops escalating it.',
          'Afternoons bring bug triage with Engineering, or a call to explain a rate limit to a customer\'s developer.'
        ],
        pain: 'Reports arrive without steps or a workspace ID, and I spend an hour hunting for the matching error before I can start.',
        tools: ['Zendesk', 'Loomstack admin console and API logs', 'Sentry', 'Linear'],
        ai: { hours: 10, first: 'Each report matched to the production error and to duplicate issues already in the tracker' }
      },
      sup_specialist: {
        salary: [18000, 26000],
        about: 'I am the first person a customer reaches. I answer their questions, fix account problems and escalate what I cannot solve.',
        day: [
          'Chats start the moment I log in: a workflow that stopped running, an admin who needs more seats.',
          'For each one I look up the account and plan, check the workspace settings and search the help center.',
          'In between I reset two-factor authentication for verified owners and route billing disputes to Finance.',
          'Before I log off I follow up on tickets that have waited two days for the customer.'
        ],
        pain: 'Half the tickets that reach me are still questions a help article answers, and the hard ones wait behind them in the same queue.',
        tools: ['Zendesk', 'Loomstack admin console', 'Help center', 'Slack'],
        ai: { hours: 12, first: 'How-to and account questions answered from the help center, with simple actions run by API' }
      },
      sup_ops: {
        salary: [26000, 38000],
        about: 'I look after the machinery of support: the help center, the AI agent, the routing rules and the weekly numbers.',
        day: [
          'I review the AI agent answers customers marked as wrong and trace each one to its source article.',
          'After a release I rewrite the affected help articles from the technical writer\'s briefing.',
          'Before any content change goes live I test the agent against our saved questions.',
          'On Fridays I build the weekly support report: contact reasons, automation rate and satisfaction.'
        ],
        pain: 'Every release makes some help articles wrong, and I find out which ones when the AI agent starts giving bad answers.',
        tools: ['Zendesk Guide', 'Intercom Fin', 'Google Sheets', 'Slack'],
        ai: { hours: 9, first: 'Help articles flagged and redrafted when a release changes the behavior they describe' }
      },
      sales_head: {
        salary: [80000, 120000],
        about: 'I run Sales and own the bookings number. I decide which deals get a discount and what we commit to the Chief Revenue Officer.',
        day: [
          'I read the pipeline snapshot from Revenue Operations and mark the deals I do not believe.',
          'The weekly forecast call takes the middle of the morning, and then I send up the commit forecast.',
          'Afternoons I join late-stage calls with buying committees and decide whether to match a competitor\'s price.',
          'I keep an hour for interviews, since we are hiring enterprise account executives.'
        ],
        pain: 'On every forecast call I ask the same questions deal by deal, because the CRM shows what reps hope and not what buyers said.',
        tools: ['Salesforce forecast', 'Gong', 'Google Sheets', 'Gmail'],
        ai: { hours: 5, first: 'The weekly roll-up with every deal that moved and why, ready before the forecast call' }
      },
      sales_mgr: {
        salary: [50000, 72000],
        about: 'I manage a team of account executives. I inspect their deals, approve discounts within my limit and coach them through stuck ones.',
        day: [
          'I run deal reviews on our largest open opportunities, one account executive at a time.',
          'I listen to a recorded discovery call in Gong and score it against the playbook.',
          'At deal desk I approve or push back on discounts, usually on two-year contracts.',
          'Before the forecast call I check that close dates in Salesforce match what buyers said on calls.'
        ],
        pain: 'I can listen to maybe three calls a week, so I coach on the deals I happen to hear and not the ones that need it.',
        tools: ['Salesforce', 'Gong', 'Google Sheets', 'Slack'],
        ai: { hours: 8, first: 'Calls scored against the playbook, and close dates checked against what the buyer said' }
      },
      sales_sdr_mgr: {
        salary: [40000, 56000],
        about: 'I lead the sales development team. I decide which accounts they work, what they say and whether a booked meeting counts.',
        day: [
          'I compare reply rates by email sequence and retire the ones that stopped working.',
          'I listen in on live calls and coach on the pricing objection straight afterwards.',
          'After lunch I assign new target accounts and rewrite the cold call opener for the logistics segment.',
          'At month end I audit meetings booked against meetings actually held.'
        ],
        pain: 'Auditing booked against held meetings means checking calendars and call logs one representative at a time.',
        tools: ['Gong Engage', 'Salesforce reports', 'Google Sheets', 'Slack'],
        ai: { hours: 6, first: 'Booked versus held meetings reconciled automatically, with reply rates by sequence' }
      },
      sales_ae: {
        salary: [32000, 50000],
        about: 'I take a qualified buyer from the first discovery call to a signed order form. The quota is mine, and so is every promise I make.',
        day: [
          'I prepare for the day\'s discovery calls from the handoff notes the development reps leave me.',
          'After each demo I write the follow-up, update the opportunity and brief a solutions engineer.',
          'Afternoons I build quotes, request discount approval and write mutual action plans for trials.',
          'I finish by chasing procurement for signed order forms.'
        ],
        pain: 'Every call costs me an hour of notes, CRM fields and follow-up, so I either do admin at night or let the deal cool.',
        tools: ['Salesforce', 'Gong call recordings', 'Quote sheet in Google Sheets', 'DocuSign'],
        ai: { hours: 9, first: 'Call notes, CRM updates and the follow-up email written within minutes of each demo' }
      },
      sales_sdr: {
        salary: [20000, 28000],
        about: 'I open doors. I research target accounts, then write and call until someone agrees to a meeting with an account executive.',
        day: [
          'I pick the day\'s accounts from my target list and research each company before I write a word.',
          'I send the first emails, then spend late morning on the phone following up webinar sign-ups.',
          'Inbound demo requests arrive all day, and I qualify each against our ideal customer profile.',
          'I book the meetings, write the handoff notes and log every call in Salesforce before I leave.'
        ],
        pain: 'I spend most of the day researching companies and logging touches, and maybe an hour actually talking to buyers.',
        tools: ['Salesforce', 'Gong Engage sequences', 'LinkedIn', 'Gmail'],
        ai: { hours: 15, first: 'Account research, verified contacts and a first draft of every cold email' }
      },
      sales_se: {
        salary: [45000, 68000],
        about: 'I am the technical half of the sale. I build the demo, answer the hard questions and make sure we promise only what the product does.',
        day: [
          'I read the demo brief and build a workspace that mirrors the buyer\'s own approval process.',
          'In the demo I take the questions on the API and single sign-on.',
          'Afterwards I scope the proof of concept: success criteria and an end date.',
          'I end on paperwork: the technical section of a request for proposal, or a security questionnaire to hand to Compliance.'
        ],
        pain: 'I rebuild a demo workspace from scratch for every buyer so it looks like their process, and each one takes half a day.',
        tools: ['Loomstack demo workspace', 'API documentation', 'Salesforce', 'Google Docs'],
        ai: { hours: 7, first: 'A demo workspace generated from the discovery call, and first drafts of proposal answers' }
      },
      sales_revops: {
        salary: [27000, 40000],
        about: 'I keep the sales machine honest: the CRM data, the territories, the quote approvals and the pipeline numbers everyone quotes.',
        day: [
          'Monday I refresh the pipeline dashboard for the sales stand-up.',
          'Through the day I check non-standard quotes against the discount approval matrix.',
          'Before the forecast call I clean the opportunities with missing close dates and send the pipeline snapshot.',
          'At month end I reconcile closed-won bookings with Finance, line by line.'
        ],
        pain: 'Every week before the forecast call I chase account executives to fill in close dates and next steps.',
        tools: ['Salesforce reports', 'Forecast roll-up in Google Sheets', 'Discount approval matrix', 'Slack'],
        ai: { hours: 11, first: 'Opportunity fields filled from calls and emails, so the weekly cleanup goes away' }
      },
      mkt_head: {
        salary: [70000, 100000],
        about: 'I run Marketing. I am measured on the pipeline we create for Sales, and I decide where the budget and the message go.',
        day: [
          'I check pipeline sourced by Marketing against the quarterly target.',
          'In campaign planning I move paid budget away from channels where cost per lead climbed.',
          'I approve launch messaging, at the moment for conditional approvals.',
          'I settle lead quality rules with the VP of Sales, and each quarter I write our slide for the board deck.'
        ],
        pain: 'I wait for a monthly attribution report to learn which campaigns worked, long after I could have moved the money.',
        tools: ['HubSpot dashboards', 'Salesforce', 'Google Slides', 'Slack'],
        ai: { hours: 5, first: 'Pipeline contribution by campaign refreshed daily, and a first draft of the board slide' }
      },
      mkt_demand: {
        salary: [40000, 58000],
        about: 'I turn budget into qualified leads. I plan the campaigns, choose the channels and answer for the cost of every opportunity.',
        day: [
          'I look at cost per qualified lead by channel and pause what is not earning its keep.',
          'I plan the next webinar, aimed at operations leaders in logistics, and brief the content team.',
          'I build retargeting audiences, most recently from pricing page visitors.',
          'For the monthly review I trace which campaigns produced our newest opportunities.'
        ],
        pain: 'Tracing an opportunity back to the campaign that produced it means joining three exports by hand.',
        tools: ['HubSpot', 'Google Ads and LinkedIn Ads', 'Salesforce campaign reports', 'Google Sheets'],
        ai: { hours: 6, first: 'Campaign-to-opportunity attribution without manual exports' }
      },
      mkt_pmm: {
        salary: [38000, 55000],
        about: 'I decide how we talk about the product. I write the positioning, arm Sales against competitors and run every launch.',
        day: [
          'I start from the launch brief Product sends me and write the positioning for the release.',
          'I update a battlecard whenever a competitor changes its pricing.',
          'After lunch I interview a customer for a case study or train account executives on a new pitch.',
          'I check every product claim in the content team\'s drafts before anything is published.'
        ],
        pain: 'I hear that a competitor changed its pricing when a rep loses a deal, and then I rewrite the battlecard overnight.',
        tools: ['Google Docs', 'Competitive battlecards', 'Gong call library', 'Google Slides'],
        ai: { hours: 7, first: 'Competitor changes monitored and battlecards redrafted, plus first drafts of launch emails' }
      },
      mkt_content: {
        salary: [22000, 32000],
        about: 'I write what brings buyers to us: articles, landing pages and comparison pages, each with a point of view.',
        day: [
          'I take a content brief and research the topic, the search terms and what competitors already published.',
          'I interview someone who knows the subject, then write and edit the draft.',
          'I send it for a product accuracy review and ask the brand designer for a cover and charts.',
          'Then I cut it into email, social and sales versions and publish it in the CMS.'
        ],
        pain: 'One article takes me more than a day, so the calendar slips and our two-year-old pages go stale.',
        tools: ['Google Docs', 'CMS editor', 'Search keyword tool', 'Content calendar'],
        ai: { hours: 10, first: 'Topic research, the first draft and the email, social and sales versions of each piece' }
      },
      mkt_ops: {
        salary: [25000, 36000],
        about: 'I run the plumbing between Marketing and Sales: lead scoring, routing, the contact database and the attribution numbers.',
        day: [
          'I check that the night\'s demo requests reached the right territory and fix any rule that misfired.',
          'I score and load new leads, today a trade show badge scan.',
          'I read the rejection reasons Sales sends back and correct the scoring rules.',
          'Before the newsletter I remove duplicate contacts, and at month end I build the attribution report.'
        ],
        pain: 'I look up company size and industry for each new lead by hand, so the good ones wait in line with students and spam.',
        tools: ['HubSpot', 'Salesforce', 'Google Sheets', 'Lead routing rules'],
        ai: { hours: 11, first: 'Every new lead enriched, scored and deduplicated within seconds of the form fill' }
      },
      mkt_designer: {
        salary: [23000, 34000],
        about: 'I make Loomstack look like one company: campaign visuals, report covers, case studies and the slide template.',
        day: [
          'I pick up the design requests that arrived with finished drafts.',
          'Mornings are for real design work, such as the cover and charts of the annual workflow report.',
          'After lunch I resize the approved campaign visual into every ad format the channels need.',
          'I finish with layouts: a case study as a two-page PDF, new product screenshots in the slide template.'
        ],
        pain: 'One approved visual turns into twenty ad sizes, and I export them one by one.',
        tools: ['Figma', 'Canva', 'Brand asset library', 'Google Slides'],
        ai: { hours: 9, first: 'One approved visual resized into every ad format, and screenshots refreshed in templates' }
      },
      mkt_growth: {
        salary: [26000, 38000],
        about: 'I run the experiments that turn visitors into trials and trials into teams: paid search, forms and nurture emails.',
        day: [
          'I check yesterday\'s paid search numbers and launch tests on new keywords.',
          'I dig into trial sign-ups that never invited a second user.',
          'I set up a test, such as a shorter demo request form against the current one.',
          'On Fridays I report cost per trial by channel to the Demand Generation Manager.'
        ],
        pain: 'Each test needs its own ad copy, page variant and tracking, so I run three a month when I have ideas for ten.',
        tools: ['Google Ads', 'Product analytics', 'HubSpot', 'Google Sheets'],
        ai: { hours: 8, first: 'Ad copy and page variants for each test, and the weekly cost per trial report' }
      },
      cs_head: {
        salary: [72000, 105000],
        about: 'I run Customer Success and answer for gross retention. I decide which accounts get a named manager and which renewals we fight for.',
        day: [
          'I review gross retention for the quarter against our 90% target.',
          'At the at-risk account review I read the save plans and decide where I step in myself.',
          'I call the sponsor of any large account whose health score turned red.',
          'Before the executive meeting I go through the largest renewals due next quarter.'
        ],
        pain: 'My renewal forecast is stitched together from each manager\'s spreadsheet, so I recheck the big accounts myself.',
        tools: ['Gainsight', 'Salesforce renewal reports', 'Google Sheets', 'Slack'],
        ai: { hours: 5, first: 'The renewal forecast rolled up from live account data, with the reason for each red score' }
      },
      cs_mgr: {
        salary: [42000, 60000],
        about: 'I lead a team of success managers. I make sure every account has an owner, a plan and no surprise at renewal.',
        day: [
          'I check that every renewal within 90 days has a named owner.',
          'I review account plans for accounts with falling usage, one success manager at a time.',
          'I join the renewal calls where a customer asks for a discount.',
          'When a new hire starts I rebalance the book of business, and I coach on running executive reviews.'
        ],
        pain: 'I find the accounts with falling usage by opening them one by one, since nothing tells me which plans are out of date.',
        tools: ['Gainsight', 'Salesforce', 'Gong', 'Google Sheets'],
        ai: { hours: 6, first: 'A daily list of accounts with falling usage or a renewal without an owner' }
      },
      cs_csm_sr: {
        salary: [38000, 54000],
        about: 'I look after our largest customers. I know their executives, prove the value they get and find where they can grow.',
        day: [
          'I build the quarterly business review for a strategic account from usage exports and open issues.',
          'I rehearse the deck with my VP and ask the Chief Customer Officer to join as sponsor.',
          'I present to the customer\'s operations team and take their feature requests back to Product.',
          'In between I remap stakeholders when a champion leaves, and build the case for more seats.'
        ],
        pain: 'Each business review costs me four hours of exports, charts and slides before I think about what to recommend.',
        tools: ['Gainsight', 'Google Slides', 'Gong', 'Salesforce'],
        ai: { hours: 8, first: 'Usage charts, the value estimate and a first draft of each business review deck' }
      },
      cs_csm: {
        salary: [27000, 39000],
        about: 'I manage a book of mid-sized customers. I watch their usage, train their people and raise the alarm before a renewal goes wrong.',
        day: [
          'I check health scores for my accounts renewing in the next 90 days.',
          'I write to admins whose logins dropped, and log feature requests for the product team.',
          'After lunch I run a training session for new users or prepare usage charts for a review.',
          'When a renewal gets close I write the risk brief for the Renewals Manager.'
        ],
        pain: 'To judge a single account I read usage, tickets, call notes and emails in five different tools.',
        tools: ['Gainsight', 'Product analytics', 'Zendesk', 'Gmail'],
        ai: { hours: 9, first: 'One health read per account from usage, tickets, calls and email, with the renewal brief drafted' }
      },
      cs_onboard: {
        salary: [26000, 37000],
        about: 'I get new customers live. From kickoff to go-live I configure their workspace and teach their admin to build workflows.',
        day: [
          'I read the closed-won handoff from Sales and run the kickoff call.',
          'I set up single sign-on with the customer\'s IT contact and import their approval templates.',
          'I build the first three workflows together with their admin, so they can build the fourth alone.',
          'At the onboarding stand-up I go through my go-live checklists: who is on track for Friday.'
        ],
        pain: 'Customers send their approval rules as spreadsheets and PDFs, and I rebuild each one by hand in the workflow builder.',
        tools: ['Loomstack workflow builder', 'Go-live checklist', 'Gainsight', 'Google Meet'],
        ai: { hours: 7, first: 'Approval templates imported and first workflows drafted from the customer\'s own documents' }
      },
      cs_renewals: {
        salary: [35000, 50000],
        about: 'I own the commercial side of every renewal: the quote, the price increase, the negotiation and the signed order form.',
        day: [
          'I check seat usage against the contract for the renewals coming up.',
          'I send each renewal quote 60 days before the term ends.',
          'Afternoons are negotiation calls, often about a price increase on a two-year term.',
          'I pass signed renewals to Finance for invoicing and update the renewal forecast.'
        ],
        pain: 'Before each renewal call I compare the contract, the seat count and the invoices by hand to see what the customer really uses.',
        tools: ['Salesforce', 'Renewal quote sheet', 'Gainsight', 'DocuSign'],
        ai: { hours: 10, first: 'Renewal quotes prepared from the contract and current seat usage, 60 days ahead' }
      },
      prod_head: {
        salary: [80000, 115000],
        about: 'I run product management and design. I decide what goes on the roadmap, in what order, and what has to wait.',
        day: [
          'I rank next quarter\'s roadmap against the revenue at risk behind each theme.',
          'I walk the engineering leads through a spec, currently conditional approvals.',
          'I check activation and retention for the features we shipped last quarter.',
          'Then the roadmap goes to the Chief Product Officer for approval, with the trade-offs spelled out.'
        ],
        pain: 'Requests reach me from six tools, so the loudest customer wins unless someone counts the revenue behind each theme by hand.',
        tools: ['Productboard', 'Product analytics', 'Linear roadmap', 'Google Slides'],
        ai: { hours: 6, first: 'Feedback themes sized by customers and revenue at risk before each roadmap review' }
      },
      prod_design_mgr: {
        salary: [52000, 72000],
        about: 'I lead the designers and researchers. I keep the product consistent and decide which squad gets design time.',
        day: [
          'I balance the week\'s design requests across the product squads.',
          'I run the weekly design critique, lately on the new workflow builder.',
          'I review prototypes against the design system before they go to testing.',
          'I plan usability tests with the researchers, and look at portfolios when we are hiring.'
        ],
        pain: 'I check every prototype against the design system by eye, and I still miss an old component or a wrong spacing.',
        tools: ['Figma', 'Design request board in Linear', 'Design system library', 'Slack'],
        ai: { hours: 5, first: 'Design system checks on every prototype before the critique' }
      },
      prod_pm_sr: {
        salary: [55000, 78000],
        about: 'I own a product area end to end. I decide which customer problem is worth solving and write the spec Engineering builds from.',
        day: [
          'I interview a customer, for instance an operations manager with audit needs.',
          'I size the requests behind a theme: how many customers asked, and how much revenue they represent.',
          'I write the product spec for conditional approval steps and brief the designer.',
          'Before sprint planning I agree scope cuts with the engineering manager.'
        ],
        pain: 'Before I can write one line of a spec I spend days collecting requests from tickets, call notes and CRM fields.',
        tools: ['Productboard', 'Google Docs', 'Dovetail', 'Linear'],
        ai: { hours: 8, first: 'Requests from every channel grouped by theme and sized, then a first draft of the spec' }
      },
      prod_pm: {
        salary: [38000, 55000],
        about: 'I run a product squad day to day. I turn the roadmap into stories engineers can build, and I check that what ships gets used.',
        day: [
          'I read the new feature requests from Support and Customer Success.',
          'I write acceptance criteria for the next story and answer engineers on edge cases.',
          'After lunch I check the funnel of something we shipped, like the onboarding checklist.',
          'I approve the release notes, prepare the Friday release demo and update the public roadmap.'
        ],
        pain: 'Engineers stop work to ask me about edge cases the spec missed, and each answer waits until I am out of a meeting.',
        tools: ['Linear', 'Productboard', 'Product analytics', 'Slack'],
        ai: { hours: 9, first: 'Acceptance criteria and edge cases drafted from the spec before the sprint starts' }
      },
      prod_designer: {
        salary: [30000, 46000],
        about: 'I design how a feature works and looks, test it with customers and hand engineers something they can build without guessing.',
        day: [
          'I start from the design brief and sketch the flow before I open any components.',
          'I build the screens and wire them into a clickable prototype, right now the approval inbox.',
          'I test two layouts with customers and note where each person got stuck.',
          'After the handoff I sit with an engineer and compare the built screen with my file.'
        ],
        pain: 'Wiring screens into a prototype with believable data takes me longer than designing them did.',
        tools: ['Figma', 'Design system library', 'Google Meet', 'Linear'],
        ai: { hours: 7, first: 'A clickable prototype built from my frames, with real components and sample data' }
      },
      prod_researcher: {
        salary: [37000, 53000],
        about: 'I find out what customers actually do and why. I run the studies and turn hours of interviews into findings a squad can act on.',
        day: [
          'I recruit participants for next week, this round finance managers.',
          'I run a usability session on the new report builder and record it.',
          'Afternoons I tag themes across the interview transcripts in Dovetail.',
          'I write the findings report, the latest on why admins abandon setup, and present it to the squad.'
        ],
        pain: 'For every hour I spend with a customer I spend three transcribing, tagging and cutting clips.',
        tools: ['Dovetail', 'Google Meet recordings', 'Figma prototypes', 'Google Docs'],
        ai: { hours: 10, first: 'Session transcripts tagged by theme, with the supporting quotes pulled out' }
      },
      prod_writer: {
        salary: [27000, 39000],
        about: 'I explain the product in writing: release notes, help articles, the API reference and the words inside the app.',
        day: [
          'I read the release candidate summary and ask engineers what each change means for customers.',
          'I write the release notes for Thursday and capture new screenshots.',
          'I update the help articles and the API reference for anything that changed.',
          'Once the product manager approves, I publish the changelog and brief Support on what is new.'
        ],
        pain: 'I piece the release notes together from pull request titles the day before we ship, and the help articles fall behind.',
        tools: ['LaunchNotes', 'Help center editor', 'GitHub', 'Linear'],
        ai: { hours: 14, first: 'Release notes drafted from merged pull requests, with the affected help articles flagged' }
      },
      eng_head: {
        salary: [95000, 135000],
        about: 'I run Engineering. I answer for what ships and when, how healthy the code base is, and what our coding agents cost.',
        day: [
          'I review delivery against the quarterly roadmap with the Director of Product.',
          'I read the design document for the new rules engine before the architecture review.',
          'I look at cycle time, change failure rate and coding agent spend per merged pull request, team by team.',
          'The rest is people: staff engineer interviews, and how much of next quarter goes to reliability.'
        ],
        pain: 'Delivery reports reach me as prose from each manager, so comparing teams means rereading five different formats.',
        tools: ['Linear', 'GitHub insights', 'Datadog', 'Google Docs'],
        ai: { hours: 5, first: 'Delivery reports built from tickets and pull requests, in one format across teams' }
      },
      eng_mgr: {
        salary: [66000, 92000],
        about: 'I lead a team of engineers. I plan the sprints, set bug priorities and decide what ships as a hotfix.',
        day: [
          'After stand-up I unblock whatever is stuck, often a pull request that waited two days for review.',
          'I split the next spec into sprint tickets and assign new bugs to whoever owns that service.',
          'Afternoons are one-to-ones, one of them about a promotion case, and candidate interviews.',
          'At the end of the sprint I write the delivery report: what shipped, what slipped and why.'
        ],
        pain: 'Splitting a spec into well-sized tickets and chasing reviewers takes hours I would rather spend with my engineers.',
        tools: ['Linear', 'GitHub', 'Slack', 'Ashby scorecards'],
        ai: { hours: 8, first: 'Specs split into draft tickets with estimates, and new bugs routed to the owning engineer' }
      },
      eng_staff: {
        salary: [76000, 100000],
        about: 'I am responsible for how the system fits together. I design the risky changes and write the rules our coding agents follow.',
        day: [
          'I work on a design document, currently for moving workflow runs to a queue.',
          'I review the pull requests that change shared interfaces, such as the permissions model.',
          'I chase a regression, at the moment why the nightly sync has run slower since Tuesday.',
          'I update the instructions file our coding agents read, and advise a team on splitting a risky migration.'
        ],
        pain: 'A framework upgrade is weeks of mechanical edits across the code base, so we put it off until a deadline forces us.',
        tools: ['GitHub', 'Claude Code', 'Datadog', 'Google Docs'],
        ai: { hours: 7, first: 'The mechanical rewrites of a framework upgrade, applied as small pull requests' }
      },
      eng_sr: {
        salary: [52000, 78000],
        about: 'I build the hard parts of a feature and review most of my team\'s code. When I approve a pull request, I answer for it.',
        day: [
          'I clear my review queue first: several pull requests, more and more of them written by agents.',
          'Then my own work, such as the API endpoint for conditional approval steps.',
          'I pair with a junior engineer on a failing integration test.',
          'Before a release I run the database migration against a copy of production data.'
        ],
        pain: 'Coding agents multiplied the pull requests in my queue, and reading every changed line is still my job.',
        tools: ['GitHub pull requests', 'Cursor', 'Claude Code', 'Linear'],
        ai: { hours: 9, first: 'A first review pass on every pull request for bugs, security issues and missing tests' }
      },
      eng_swe: {
        salary: [30000, 50000],
        about: 'I turn tickets into working software: backend, frontend and tests. My change is mine until it is merged and live.',
        day: [
          'I read the ticket and the spec, then write a failing test for the bug or the missing behavior.',
          'I direct a coding agent through the change, read the diff and fix what it got wrong.',
          'I open the pull request and work through the review comments.',
          'When the build is green I merge, check it in staging and release behind a feature flag.'
        ],
        pain: 'I lose hours every week waiting: for a build to finish, for a review to come back, for an answer about the spec.',
        tools: ['Claude Code', 'Cursor', 'GitHub', 'Linear'],
        ai: { hours: 10, first: 'Boilerplate, database migrations and tests written and run on a branch' }
      },
      eng_qa: {
        salary: [28000, 42000],
        about: 'I decide whether a release is safe to ship. I run the regression suite, write the end-to-end tests and chase whatever fails.',
        day: [
          'I run the regression suite against the release candidate and sort real failures from noise.',
          'I verify bug fixes in staging against the original reproduction steps.',
          'After lunch I write end-to-end tests from the engineers\' test plans, for example for the approval chain.',
          'I finish on device checks for the mobile approval screen, or on a test that fails one run in ten.'
        ],
        pain: 'A test that fails one run in ten can cost me a day of reruns before I know whether the test or the product is wrong.',
        tools: ['End-to-end test runner', 'CI pipeline results', 'Staging environment', 'Linear'],
        ai: { hours: 11, first: 'End-to-end tests written from the test plan, and flaky failures diagnosed from run logs' }
      },
      eng_intern: {
        salary: [13500, 17500],
        about: 'I am learning how a real product gets built. I fix small bugs, add tests and ask my senior engineer a lot of questions.',
        day: [
          'I read a chapter of the onboarding guide for the workflow engine before stand-up.',
          'I work on a starter ticket: a layout bug in the notification settings.',
          'After lunch I add unit tests to the date formatting helpers and open a pull request.',
          'I shadow my senior engineer during a code review, and on Fridays I demo what I merged.'
        ],
        pain: 'Finding where a piece of code lives and how to run it takes me longer than the fix itself.',
        tools: ['Cursor', 'GitHub', 'Onboarding guide', 'Slack'],
        ai: { hours: 12, first: 'Unit tests and small layout fixes, the starter tickets I am given to learn on' }
      },
      plat_head: {
        salary: [88000, 125000],
        about: 'I answer for uptime, security and the audit. I decide when we freeze releases and how much we spend on the cloud.',
        day: [
          'I check uptime for the quarter against our 99.9% commitment.',
          'At the postmortem review I approve the write-up and make sure every action has an owner.',
          'At the capacity and cost review I explain why the cloud bill came in above plan.',
          'In audit season I assign evidence owners for SOC 2 and decide whether a release waits for the freeze.'
        ],
        pain: 'Explaining a cloud bill that came in over plan means days of tagging spend by service after the fact.',
        tools: ['Datadog', 'Cloud cost dashboard', 'Vanta', 'PagerDuty'],
        ai: { hours: 5, first: 'Cloud cost changes explained by service and by release before the monthly review' }
      },
      plat_sre_mgr: {
        salary: [68000, 94000],
        about: 'I lead the reliability engineers. I decide who is on call, which risks we fix first and when we test a failover.',
        day: [
          'I open with the on-call handoff: what paged overnight and what is still fragile.',
          'I check the error budgets for the workflow engine and the API.',
          'I chase the action items still open from past postmortems.',
          'I plan ahead: the holiday on-call schedule, the database failover test on Saturday.'
        ],
        pain: 'Postmortem action items sit in other teams\' backlogs, and I chase the same owners week after week.',
        tools: ['PagerDuty schedules', 'Datadog', 'Linear', 'incident.io'],
        ai: { hours: 6, first: 'Open postmortem actions tracked and chased, and the on-call schedule drafted' }
      },
      plat_sre_sr: {
        salary: [56000, 80000],
        about: 'I lead the response when something serious breaks, and afterwards I make sure we understand why it happened.',
        day: [
          'If an incident is running I lead it: assign roles, confirm the cause, decide on the rollback.',
          'Otherwise I trace a slow path, like API responses that turned out to need a database index.',
          'I write the postmortem timeline and send it to the CTO.',
          'I tune alerts that paged without cause and review rollout plans, next up the queue migration.'
        ],
        pain: 'I write the postmortem days later, scrolling the incident channel and matching it to graphs from memory.',
        tools: ['incident.io', 'Datadog', 'PagerDuty', 'Status page'],
        ai: { hours: 7, first: 'The incident timeline and a first postmortem draft, built from the channel and the graphs' }
      },
      plat_sre: {
        salary: [38000, 56000],
        about: 'I keep the service running. On call I am the first to respond, and I can roll back a release on my own authority.',
        day: [
          'On call, a page for high API latency can start my day at any hour.',
          'I search dashboards, logs and recent releases for what changed, and roll back if a release did it.',
          'Quiet days go to the backlog: a queue depth dashboard, rotating database credentials.',
          'I update the runbook for whatever bit us last, and resize clusters after the cost review.'
        ],
        pain: 'The first hour of any incident goes to finding what changed, across dashboards, logs and the release history.',
        tools: ['Datadog', 'PagerDuty', 'Cloud console', 'Runbooks'],
        ai: { hours: 8, first: 'A first investigation of every alert: what changed, where, and the likely cause' }
      },
      plat_sec: {
        salary: [54000, 78000],
        about: 'I find and close the holes before someone else does. I decide which findings are real, and I sign off what we tell buyers.',
        day: [
          'I triage the night\'s findings from the dependency and code scanners.',
          'I review pull requests that touch authentication or session handling.',
          'I look into anything odd, like an admin login from an unusual country.',
          'I answer the compliance analyst\'s control questions and sign off questionnaires before they go out.'
        ],
        pain: 'The scanners report hundreds of findings, and I check each by hand to see whether our code can even reach it.',
        tools: ['Snyk', 'Semgrep', 'GitHub pull requests', 'Datadog logs'],
        ai: { hours: 9, first: 'Scanner findings filtered to the reachable ones, each with a tested fix pull request' }
      },
      plat_grc: {
        salary: [29000, 43000],
        about: 'I prove to buyers and auditors that we are secure. I answer the questionnaires and collect the evidence for the SOC 2 audit.',
        day: [
          'A solutions engineer hands me a questionnaire, often 280 questions with a due date tied to a deal.',
          'I search past answers and policies for each question and ask the security engineer about the new ones.',
          'After lunch I collect access review evidence for the auditor and check a new vendor.',
          'I update the trust center and chase the people who have not finished security training.'
        ],
        pain: 'Every questionnaire asks the same 200 things in new words, and I paste our answers in one cell at a time.',
        tools: ['Vanta', 'Buyer questionnaires in Google Sheets', 'Trust center', 'Policy library'],
        ai: { hours: 16, first: 'Questionnaire answers drafted from policies and past responses, with sources cited' }
      },
      plat_it: {
        salary: [24000, 35000],
        about: 'I give people the laptops, accounts and access they need, and I take all of it back the day someone leaves.',
        day: [
          'I prepare laptops and accounts for the new hires starting Monday.',
          'People come to my counter all day: a locked account, single sign-on broken on the expense tool.',
          'I handle access requests, such as admin rights to the billing system, and keep the approval on record.',
          'I remove access for leavers and renew the licenses that expire this month.'
        ],
        pain: 'Each new hire needs accounts in a dozen systems, and I create and later remove every one of them by hand.',
        tools: ['Identity and single sign-on admin', 'Device management console', 'IT request queue', 'License tracker'],
        ai: { hours: 10, first: 'Accounts created and removed across all systems from the new hire or leaver request' }
      },
      fin_head: {
        salary: [78000, 112000],
        about: 'I run Finance and People. I approve headcount and spending, and I sign the memo that says the books are closed.',
        day: [
          'I review the monthly flash report, then send it to the CEO: revenue, burn and cash runway.',
          'At headcount planning I approve or push back on hiring requests for next quarter.',
          'I sign off the week\'s payment run and negotiate the big contracts, such as the cloud renewal.',
          'Near quarter end I write the finance section of the board deck.'
        ],
        pain: 'I rebuild the same finance pages for the board deck every quarter from exports that never quite match.',
        tools: ['Flash report in Google Sheets', 'NetSuite', 'Pigment', 'Gmail'],
        ai: { hours: 6, first: 'The flash report and the finance pages of the board deck drafted from the closed books' }
      },
      fin_controller: {
        salary: [46000, 65000],
        about: 'I own the close and the accuracy of the ledger. I make the accounting judgments and answer to the auditor for them.',
        day: [
          'In close week I review the balance sheet reconciliations, by day three at the latest.',
          'I approve the deferred revenue roll-forward and the revenue schedules for unusual contracts.',
          'I check accruals, such as unbilled contractor work, and answer the auditor\'s questions.',
          'On Thursdays I release the supplier payment run.'
        ],
        pain: 'I spend the first week of every month reading reconciliations line by line to find the few items that matter.',
        tools: ['NetSuite', 'Reconciliations in Google Sheets', 'Close checklist', 'Bank portal'],
        ai: { hours: 8, first: 'Reconciliations that arrive matched, with only the exceptions left for me to review' }
      },
      fin_rev_acct: {
        salary: [33000, 47000],
        about: 'I decide when a signed contract becomes revenue. I read every order form and build the schedule that recognizes it month by month.',
        day: [
          'I read the new signed order forms for non-standard terms: ramps, termination clauses, paid implementation.',
          'I build the revenue schedule for each one, such as a three-year contract with a price ramp.',
          'I reconcile billed amounts with the subscription system and tie out the bookings report.',
          'For anything unusual I document the treatment and send the schedule to the Controller.'
        ],
        pain: 'I copy terms from each order form into a schedule by hand, and one missed clause changes revenue for three years.',
        tools: ['NetSuite', 'Revenue schedules in Google Sheets', 'Stripe Billing', 'Signed order forms'],
        ai: { hours: 11, first: 'Order forms read into revenue schedules, with non-standard terms flagged for me' }
      },
      fin_acct: {
        salary: [21000, 30000],
        about: 'I keep the day-to-day books: supplier invoices in, customer invoices out, and every bank line matched to something.',
        day: [
          'I open the invoices inbox, key each supplier invoice into the ledger and code it to a cost center.',
          'I match yesterday\'s bank transactions to open customer invoices.',
          'I issue first invoices for new subscriptions and send reminders on anything 30 days overdue.',
          'In close week I prepare the reconciliations, and I am always chasing a missing card receipt.'
        ],
        pain: 'I key invoices from PDFs and chase budget owners for approval by email, and a wrong code comes back to me at close.',
        tools: ['NetSuite', 'Invoices inbox in Gmail', 'Stripe Billing', 'Bank portal'],
        ai: { hours: 13, first: 'Supplier invoices read, coded and routed for approval without keying' }
      },
      fin_fpa: {
        salary: [40000, 57000],
        about: 'I own the forecast and the budget. I explain why the numbers moved and what a decision would do to our cash.',
        day: [
          'After the close I update the annual recurring revenue bridge for the month.',
          'I build the budget versus actuals pack and write the variance commentary for each department head.',
          'I model whatever is on the table, right now the hiring plan against our remaining cash.',
          'I confirm headcount budget for People and send the financial summary for the board deck.'
        ],
        pain: 'To write variance commentary I ask each department why a number moved, and half of them answer after the review.',
        tools: ['Pigment', 'Google Sheets', 'NetSuite reports', 'Google Slides'],
        ai: { hours: 9, first: 'The budget versus actuals pack with first-draft commentary on every variance' }
      },
      fin_people_mgr: {
        salary: [41000, 58000],
        about: 'I look after hiring and the people who work here: offers, onboarding, performance reviews and every question in between.',
        day: [
          'I start with the weekly hiring sync and the offers waiting for my approval.',
          'I check each offer against the salary band and look twice at anything above the midpoint.',
          'I plan onboarding for next month\'s starters and send IT the setup requests.',
          'In review season I calibrate ratings with the engineering managers.'
        ],
        pain: 'I answer the same policy and relocation questions again and again, and build the time-to-hire report by hand.',
        tools: ['Ashby', 'HR information system', 'Google Sheets', 'Slack'],
        ai: { hours: 7, first: 'Routine policy questions answered from the handbook, and the time-to-hire report' }
      },
      fin_recruiter: {
        salary: [25000, 37000],
        about: 'I fill our open roles, most of them in engineering. I find people, screen them and keep both the candidate and the hiring manager moving.',
        day: [
          'I screen new applications for the senior backend role and message engineers who did not apply.',
          'Late morning is phone screens with the promising ones.',
          'After lunch I schedule interview loops: four interviews across three time zones.',
          'I collect scorecards before each debrief and call finalists to talk through the offer.'
        ],
        pain: 'Scheduling one interview loop can take twenty messages, and then I chase interviewers for their scorecards.',
        tools: ['Ashby', 'LinkedIn Recruiter', 'Google Calendar', 'Gmail'],
        ai: { hours: 12, first: 'Applications ranked against the role criteria and interview loops scheduled' }
      },
      exec_cos: {
        salary: [65000, 95000],
        about: 'I make the executive team run. I set the agenda, track what we said we would do and get the board meeting ready.',
        day: [
          'I draft the agenda for the Monday executive team meeting.',
          'I check progress on the company objectives and chase the owners who went quiet.',
          'Three weeks before a board meeting I write its agenda and start chasing department heads for slides.',
          'I prepare the CEO for calls with our lead investor and write the all-hands update.'
        ],
        pain: 'I spend two weeks a quarter chasing slides and status updates that already exist somewhere in a system.',
        tools: ['Google Docs', 'Objectives tracker', 'Google Slides', 'Slack'],
        ai: { hours: 8, first: 'Progress on each company objective pulled from source systems, without chasing owners' }
      },
      exec_bizops: {
        salary: [41000, 59000],
        about: 'I am the analyst for the executive team. I build the weekly business review and the board deck, and I model the big decisions.',
        day: [
          'Monday I build the weekly business review: pipeline, activation, churn and cash.',
          'I chase down any number that Finance and the CRM report differently.',
          'Then the question of the week, such as what a price increase on the business plan would do.',
          'In board season I assemble the deck from department inputs and send the draft to the CEO.'
        ],
        pain: 'Sales, Finance and Product each report a slightly different revenue number, and I reconcile them before every review.',
        tools: ['Google Sheets', 'Google Slides', 'BI dashboards', 'Salesforce reports'],
        ai: { hours: 9, first: 'Metrics pulled from source systems with mismatches flagged, and first-draft slides' }
      },
      exec_data: {
        salary: [30000, 44000],
        about: 'I turn our data into answers. I write the queries, keep the dashboards right and settle arguments about whose number is correct.',
        day: [
          'I work through my request queue, such as usage by customer segment for a success manager.',
          'I write the SQL, check it against a number I trust and send the chart.',
          'Something breaks most weeks, like the churn dashboard after a field changed in the CRM.',
          'I end on longer work, such as a cohort chart of retention by sign-up month.'
        ],
        pain: 'Half my requests are the same question with a different filter, and each one waits its turn in my queue.',
        tools: ['SQL editor on the data warehouse', 'BI dashboards', 'Google Sheets', 'Slack'],
        ai: { hours: 12, first: 'Routine data requests answered with a checked query, without waiting in my queue' }
      },
      exec_counsel: {
        salary: [50000, 75000],
        about: 'I negotiate our customer and vendor contracts. I decide what we accept on liability, indemnity and data protection.',
        day: [
          'I open the contract review requests from account executives, sorted by close date.',
          'I read each redlined agreement clause by clause against our standard terms and the playbook.',
          'I check unusual terms with Finance and Security, then send the counter-redline.',
          'Afternoons I negotiate by phone, draft data processing addenda and update the playbook.'
        ],
        pain: 'At quarter end every deal waits on me, and most of the redlines are the same five clauses I have answered before.',
        tools: ['Ironclad', 'Microsoft Word', 'Contract playbook', 'Gmail'],
        ai: { hours: 10, first: 'Redlines compared with the playbook, each change rated, and counter-language drafted' }
      },
      exec_ea: {
        salary: [22000, 31000],
        about: 'I manage the executives\' time. I run their calendars, their travel and the logistics of every big meeting.',
        day: [
          'I rebuild the CEO\'s calendar around whatever moved overnight, today an investor call.',
          'I collect the pre-read documents for the executive team meeting and send them out.',
          'I book travel, at the moment for the customer conference in Chicago.',
          'Before the all-hands I set up the room and test the video link.'
        ],
        pain: 'Finding one date for the quarterly board meeting takes weeks of emails with every director\'s office.',
        tools: ['Google Calendar', 'Gmail', 'Travel booking tool', 'Google Meet'],
        ai: { hours: 11, first: 'Finding slots across calendars and time zones, and collecting pre-reads' }
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
