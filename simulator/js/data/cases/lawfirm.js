/* The workflows of Ashby Corrin LLP (lawfirm) in depth: what happens in each step, one invented case from start
   to finish, what goes wrong, the words, and documented cases of real organizations.
   js/ui/workflows.js loads this file when the first workflow of the company is opened.
   Format and rules: handoff/cases/WRITING.md. Sources of the real cases: handoff/cases/SOURCES-lawfirm.md.
   Check: node tools/test-cases.js lawfirm */
(function (root) {
  root.ORGSIM_CASES = root.ORGSIM_CASES || {};
  root.ORGSIM_CASES['lawfirm'] = {
    conflict_check: {
      about: [
        'A partner wants to take on a new client. First the firm must know who is on every side: client, other party, owners, subsidiaries. Each name is searched against everyone the firm has acted for. The answer is clear, waive, or decline.',
        'The judgment is in the hits. A shared word in two company names means nothing, while a quiet trademark file can make somebody a current client. Miss that, and the firm may lose both the matter and its fees.'
      ],
      hand: [
        'The partner\'s email usually names two companies. Owners and lenders arrive later, and each late name restarts the search.',
        'Each name is searched with its old names and spellings. Ownership comes from registries, which can lag a year behind a sale.',
        'Most hits are noise: the same word in another company\'s name, a witness from years ago. Each still has to be opened and ruled out with a reason.',
        'Every real hit goes to the partner who holds that relationship. The report waits for the slowest one.',
        'Identity and sanctions checks, then the letter. A waiver changes the letter, so a late conflict means writing it twice.',
        'No matter number, no time entry. Lawyers who started early keep their hours in notebooks.'
      ],
      ai: [
        'The form is filled from the partner\'s email. A missing owner or lender becomes a question, never a guess.',
        'It draws the family tree and notes the source of each link. A sale no registry shows yet stays invisible.',
        'It sorts hits into likely real and likely noise and says why. It reads billing dates well, but a client\'s belief that the firm is still theirs is not a data field.',
        'For every hit called closed, the analyst opens the engagement letter, any closing letter and the docket. That is where a sleeping client shows.',
        'Whether to ask for consent, build a wall or turn the work down is a matter of professional duty. The person who signs can be disciplined for it. Software cannot.'
      ],
      example: {
        title: 'The client nobody had billed since 2024',
        start: 'On Tuesday, September 15, a corporate partner asks to act for Brindlemere Foods, which wants to buy Quennell Cider Works. The seller, Hartquist Orchard Holdings, once had the firm register its trademarks. The last time entry is from March 2024.',
        hand: [
          { at: 'Tue Sep 15, 09:10', who: 'corp_partner', text: 'Emails the names of the client and the target and wants the letter this week.', doc: 'New matter request' },
          { at: '11:00', who: 'intake_specialist', spent: 0.3, text: 'Gets the seller\'s name from the partner and lists 14 names.', doc: 'Conflict search request' },
          { at: 'Wed Sep 16, 09:00', who: 'intake_conflicts_analyst', spent: 0.6, text: 'Searches all 14 names and finds that Hartquist owns Quennell outright.' },
          { at: '13:00', who: 'intake_conflicts_analyst', spent: 1, text: 'Works through 212 hits. The Hartquist file has no closing letter, and the firm still dockets a renewal for June 2027.' },
          { at: 'Thu Sep 17, 10:00', who: 'intake_conflicts_analyst', spent: 0.3, text: 'Reports that the seller is a current client and recommends asking both sides for consent.', doc: 'Conflict report' },
          { at: '11:30', who: 'corp_partner', spent: 0.2, text: 'Disagrees at first, then asks the General Counsel for a waiver.', doc: 'Conflict waiver request' },
          { at: '16:00', who: 'gc', spent: 0.3, text: 'Rules that Hartquist is a client and that both must consent in writing.' },
          { at: 'Tue Sep 22, 14:00', who: 'intake_specialist', spent: 0.5, text: 'With both consents in, runs identity and sanctions checks and writes the waiver into the letter.' },
          { at: '16:00', who: 'corp_partner', spent: 0.1, text: 'Signs it and mails it to Brindlemere.', doc: 'Engagement letter' },
          { at: 'Wed Sep 23, 09:00', who: 'intake_specialist', spent: 0.2, text: 'Opens the matter in billing and documents.', doc: 'Matter opening notice' }
        ],
        ai: [
          { at: 'Tue Sep 15, 09:10', who: 'corp_partner', text: 'Emails the names of the client and the target and wants the letter this week.', doc: 'New matter request' },
          { at: '09:12', who: 'ai', text: 'Fills the intake form and flags that no seller is named.' },
          { at: '09:20', who: 'intake_specialist', spent: 0.2, text: 'Gets the seller\'s name from the partner and completes the form.' },
          { at: '09:40', who: 'ai', text: 'Maps the owners, searches 14 names and sorts 212 hits. Marks Hartquist as a former client, last billed March 2024.' },
          { at: '14:00', who: 'intake_conflicts_analyst', spent: 0.5, text: 'Opens the Hartquist file, finds no closing letter and a renewal on the docket, and changes it to current.', doc: 'Conflict report' },
          { at: 'Wed Sep 16, 10:00', who: 'corp_partner', spent: 0.2, text: 'Asks the General Counsel for a waiver.', doc: 'Conflict waiver request' },
          { at: '15:00', who: 'gc', spent: 0.3, text: 'Requires written consent from both and a wall around the trademark lawyer.' },
          { at: 'Mon Sep 21, 11:00', who: 'intake_specialist', spent: 0.1, text: 'With both consents in, checks identity and sanctions, gets the partner\'s signature on the drafted letter and opens the matter.', doc: 'Matter opening notice' }
        ],
        decision: 'The firm takes the matter only with written consent from Brindlemere and Hartquist, and the trademark lawyer is shut out of the deal files. Billing dates did not decide it. The engagement was never ended and the firm still watches a deadline for Hartquist, so Hartquist may fairly think it has a lawyer here.',
        result: [
          ['Conflict report confirmed', 'two days after the request', 'the same afternoon'],
          ['Both consents in hand', 'Tue Sep 22', 'Mon Sep 21']
        ]
      },
      wrong: [
        { what: 'A file that was finished years ago was never closed, so the client still counts as current.', seen: 'The other side\'s lawyer writes that the firm also acts for their client.', then: 'The General Counsel asks for consent late, and may have to withdraw. Finished matters now get a closing letter.' },
        { what: 'A company was sold or renamed, and the search used the old family tree.', seen: 'A new subsidiary turns up in the deal documents weeks after clearance.', then: 'The analyst runs the search again with the new names before anybody goes on working.' }
      ],
      words: [
        ['Adverse party', 'Somebody whose interests run against the client\'s in the matter.'],
        ['Waiver', 'A client\'s informed, written agreement to let the firm act despite a conflict.'],
        ['Ethical wall', 'A block that keeps certain lawyers away from a matter and its files.'],
        ['Closing letter', 'The letter that tells a client the work, and with it the engagement, has ended.']
      ],
      real: [
        {
          who: 'Sheppard Mullin',
          year: '2018',
          went: 'badly',
          did: 'This large American law firm took on a manufacturer in a lawsuit while doing occasional employment work for one of the public agencies suing it, and did not tell the manufacturer.',
          result: 'California\'s Supreme Court held that the agency was still a current client between assignments, and voided the engagement agreement. An award of $1.3 million in fees and interest fell with it.',
          by: 'California Supreme Court, explained in the American Bar Association\'s Business Law Today',
          kind: 'court',
          url: 'https://businesslawtoday.org/2019/05/requisite-disclosures-enforceable-advance-conflict-waivers/'
        }
      ]
    },

    pitch_rfp: {
      about: [
        'A company that buys a lot of legal work asks several firms to bid for its panel, the short list it will hire from. It sends a questionnaire with a deadline. The firm answers who it would put on the work, what it has done that looks similar and what it would charge.',
        'A proposal is a set of claims that a buyer can check. The pressure is to sound big, and the evidence sits in partners\' memories and an experience database that rarely says who may be named, or where the work was really done.'
      ],
      hand: [
        'Questions hide in the cover letter and in appendices. One missed signature form can put a finished proposal out of the race.',
        'A firm that acts against this company today may be barred from bidding. The answer also says which partners must stay off the team.',
        'The fastest source is a partner\'s memory. The specialist writes to nine of them, and the best examples arrive the day before the deadline.',
        'Biographies sit in one system, rates in another, hours in a third. Half the biographies were last updated at the previous pitch.',
        'A food company wants food work, not the firm\'s whole history. Every example is rewritten for the sector.',
        'Partners comment on separate copies. Somebody merges them at night, and a number that was cut can creep back in.'
      ],
      ai: [
        'It lists each question, form and date and suggests an owner. The person in charge still reads the cover letter.',
        'It pulls matching matters and biographies. It returns whatever the database says, including work done elsewhere and clients who never agreed to be named.',
        'Each answer links to its source. A link proves where a sentence came from, not that the firm may say it.',
        'The manager picks three reasons to hire the firm and tests every credential against billing and closing records.',
        'Price and client names are promises the firm must keep. Only partners know what a client allowed over lunch.'
      ],
      example: {
        title: 'Twelve acquisitions, of which nine',
        start: 'On Monday, October 5, Quillon Dairy Group asks firms to bid for its panel, due Friday, October 16. Question 14 reads: how many food company acquisitions has your firm completed since 2023? The experience database says twelve. The partner leading the bid wants the biggest true number.',
        hand: [
          { at: 'Mon Oct 5, 09:00', who: 'sh_client', text: 'Sends the questionnaire: 38 questions and four forms.', doc: 'Request for proposal' },
          { at: '10:00', who: 'intake_proposal', spent: 2, text: 'Lists every question, form and date.' },
          { at: '15:00', who: 'intake_conflicts_mgr', spent: 0.5, text: 'Confirms that the firm may bid.', doc: 'Pitch conflict clearance' },
          { at: 'Tue Oct 6, 09:00', who: 'intake_proposal', spent: 4, text: 'Searches old proposals and asks nine partners for deals.', doc: 'Experience request' },
          { at: 'Thu Oct 8, 10:00', who: 'intake_proposal', spent: 2.5, text: 'Collects biographies and staffing.' },
          { at: '14:00', who: 'fin_pricing', spent: 1, text: 'Models rates 8% under standard and a cap of $60,000 for deals under $25 million.', doc: 'Fee proposal' },
          { at: 'Fri Oct 9, 09:00', who: 'intake_proposal', spent: 6, text: 'Writes the answers. Question 14 says twelve.' },
          { at: 'Tue Oct 13, 11:00', who: 'corp_partner', spent: 2, text: 'Reads the list: three of the twelve were closed by a colleague at an earlier firm.' },
          { at: '16:00', who: 'intake_proposal', spent: 1, text: 'Changes twelve to nine and removes the names of four clients who gave no permission.' },
          { at: 'Thu Oct 15, 12:00', who: 'intake_head', spent: 1, text: 'Approves and sends it, a day before the deadline.', doc: 'Proposal' }
        ],
        ai: [
          { at: 'Mon Oct 5, 09:00', who: 'sh_client', text: 'Sends the questionnaire: 38 questions and four forms.', doc: 'Request for proposal' },
          { at: '09:15', who: 'ai', text: 'Splits it into tasks, pulls twelve matters and drafts the answer: twelve acquisitions since 2023.' },
          { at: '15:00', who: 'intake_conflicts_mgr', spent: 0.5, text: 'Confirms that the firm may bid.', doc: 'Pitch conflict clearance' },
          { at: 'Tue Oct 6, 09:00', who: 'intake_bd_mgr', spent: 3, text: 'Checks the twelve against billing records. Three were never billed here. Four of the other nine clients gave no permission.' },
          { at: 'Wed Oct 7, 10:00', who: 'corp_partner', spent: 2, text: 'Confirms nine, of which five may be named, and rewrites the answer.' },
          { at: '14:00', who: 'fin_pricing', spent: 1, text: 'Models rates 8% under standard and a $60,000 cap.', doc: 'Fee proposal' },
          { at: 'Thu Oct 8, 09:00', who: 'intake_proposal', spent: 1, text: 'Assembles the forms and the final text.', doc: 'Draft proposal' },
          { at: 'Fri Oct 9, 11:00', who: 'intake_head', spent: 0.5, text: 'Approves and sends it.', doc: 'Proposal' }
        ],
        decision: 'The answer is nine, with five clients named and four described only by size and product. The other three stay in the colleague\'s biography, marked as work at an earlier firm. A buyer who phones one of those sellers would hear another firm\'s name, and would then doubt every other line.',
        result: [
          ['Proposal sent', 'a day before the deadline', 'a week before'],
          ['Acquisitions claimed', 'nine', 'nine']
        ]
      },
      wrong: [
        { what: 'A client is named that never agreed to it.', seen: 'The client\'s general counsel hears about it from somebody at the other company.', then: 'The partner apologizes, the name leaves the database, and permission gets its own field.' },
        { what: 'A lawyer in the proposed team has left or is on another large matter.', seen: 'The company wins the firm over and asks for that person in week one.', then: 'The partner explains, offers a substitute and may lose the first instruction.' }
      ],
      words: [
        ['Panel', 'The short list of law firms a company has approved to hire.'],
        ['Credential', 'A past matter offered as proof that the firm can do similar work.'],
        ['Capped fee', 'Hourly billing with a ceiling the client never pays more than.'],
        ['Experience database', 'The firm\'s record of past matters, with lawyers, sector and size.']
      ],
      real: [
        {
          who: 'Ballard Spahr',
          year: '2025',
          went: 'well',
          did: 'This national American law firm built its own AI search over thousands of documents, to support answers to requests for proposals.',
          result: 'It reports about two hours saved on each proposal, and answers ready in days instead of weeks. The page does not say how this was measured.',
          by: 'A Microsoft customer story of July 2025, about its own and a partner\'s technology',
          kind: 'vendor',
          url: 'https://www.microsoft.com/en/customers/story/24650-ballard-spahr-azure-openai'
        }
      ]
    },

    ocg_review: {
      about: [
        'Large clients send their own rule book with the work: what a lawyer may charge, who may work, which travel counts, how data is kept, how an invoice must look. The firm reads it, argues about some of it and then has to obey the rest for years.',
        'The dangerous rules are not always the ones about money. A sentence on page 31 can forbid a tool the firm uses without thinking. And a rule nobody typed into the billing system is found again as a rejected invoice months later.'
      ],
      hand: [
        'A definition on page 3 can change the meaning of a ban on page 41. Read line by line, the two are a day apart.',
        'Rates and travel have a firm policy to compare against. New subjects, such as AI, often have none, so the reader has to guess what is unusual.',
        'Each specialist gets an extract by email and answers from memory of what the firm runs. Nobody sees the whole picture.',
        'The relationship partner negotiates while wanting the work to start. Every exception costs some goodwill.',
        'A rate cap typed as a discount, or a task code left out, repeats on every invoice until a client rejects one.',
        'A short meeting. Lawyers who join later were not there and bill what they always bill.'
      ],
      ai: [
        'It reads all pages in minutes and matches them to the client and the open matters.',
        'Every obligation becomes a row with its page and clause, so each can be checked against the source.',
        'It quotes the clause beside the firm\'s policy. It does not know which software in the building ranks or predicts things.',
        'Accepting a term binds the firm. Somebody with authority weighs the work against the risk of breaking it.',
        'The billing manager tests the rules on last month\'s entries before they block anybody\'s time.'
      ],
      example: {
        title: 'The AI ban that covered the spam filter',
        start: 'On Monday, November 2, Hartevelt Medical sends 62 pages of guidelines with a new dispute. Page 41 says no artificial intelligence may touch its data without written consent. Page 3 defines that as any software that ranks, predicts, summarizes or generates.',
        hand: [
          { at: 'Mon Nov 2, 09:00', who: 'sh_client', text: 'Sends the guidelines with the engagement.', doc: 'Outside counsel guidelines' },
          { at: '10:00', who: 'intake_specialist', spent: 2, text: 'Reads all 62 pages and marks the ban, not yet seeing page 3.' },
          { at: 'Tue Nov 3, 09:00', who: 'intake_specialist', spent: 1.3, text: 'Compares terms with policy, finds the definition and writes up eleven departures.', doc: 'Guideline exception memo' },
          { at: 'Wed Nov 4, 10:00', who: 'gc', spent: 0.4, text: 'Hears that three of the firm\'s systems fit the definition and lists what to renegotiate.', doc: 'Accepted terms summary' },
          { at: '14:00', who: 'cko', spent: 0.1, text: 'Switches off the drafting tools for this client.' },
          { at: 'Fri Nov 6, 09:00', who: 'corp_partner', spent: 0.5, text: 'Proposes a narrower definition: generative tools only, approved by name.' },
          { at: '15:00', who: 'mp', spent: 0.1, text: 'Signs the reply to the client.', doc: 'Rates and terms letter' },
          { at: 'Thu Nov 12, 10:00', who: 'sh_client', text: 'Accepts the narrower definition.' },
          { at: '14:00', who: 'intake_specialist', spent: 0.4, text: 'Types the rates, caps and task codes into billing.', doc: 'Billing rules sheet' },
          { at: 'Fri Nov 13, 11:00', who: 'corp_partner', spent: 0.2, text: 'Briefs the team on what they may bill and use.' }
        ],
        ai: [
          { at: 'Mon Nov 2, 09:00', who: 'sh_client', text: 'Sends the guidelines with the engagement.', doc: 'Outside counsel guidelines' },
          { at: '09:10', who: 'ai', text: 'Extracts 74 obligations and flags eleven departures, among them the ban and its wide definition.' },
          { at: '11:00', who: 'gc', spent: 0.5, text: 'Reads both clauses together and sees that the spam filter would break them on the first email.', doc: 'Accepted terms summary' },
          { at: '11:30', who: 'cko', spent: 0.1, text: 'Names three systems that fit and switches off the drafting tools for this client.' },
          { at: 'Tue Nov 3, 09:00', who: 'corp_partner', spent: 0.6, text: 'Proposes: generative tools only, approved by name. Security filtering is excluded.' },
          { at: '14:00', who: 'mp', spent: 0.1, text: 'Signs the reply to the client.', doc: 'Rates and terms letter' },
          { at: 'Wed Nov 4, 10:00', who: 'sh_client', text: 'Accepts the narrower definition.' },
          { at: 'Thu Nov 5, 09:00', who: 'fin_billing_mgr', spent: 0.2, text: 'Tests the billing rules on sample entries and puts them live.' }
        ],
        decision: 'The firm does not sign the ban as written. It could not have kept it for one hour, since its email security ranks every message. The General Counsel accepts a consent rule for generative tools with a named list, and keeps those tools off Hartevelt matters until the client has said yes.',
        result: [
          ['Narrower definition agreed', 'Thu Nov 12', 'Wed Nov 4'],
          ['Billing rules live', 'Thu Nov 12', 'Thu Nov 5']
        ]
      },
      wrong: [
        { what: 'A lawyer who joined late uses a banned tool on the client\'s files.', seen: 'A usage log, or the client\'s yearly audit.', then: 'The General Counsel tells the client, and the matter is added to the tool\'s block list.' },
        { what: 'A staffing limit never reaches time entry.', seen: 'The client\'s software rejects an invoice for a fourth lawyer at a hearing.', then: 'Billing writes the line off or asks for consent after the fact.' }
      ],
      words: [
        ['Outside counsel guidelines', 'A client\'s standing rules for the law firms it hires.'],
        ['Task code', 'A short code that says what kind of work a time entry was.'],
        ['Block billing', 'Several tasks lumped into one time entry, which many clients refuse.'],
        ['Relationship partner', 'The partner who looks after the whole client, across all its matters.']
      ],
      real: [
        {
          who: 'Federal Deposit Insurance Corporation',
          year: '2022',
          went: 'mixed',
          did: 'This American bank insurance agency holds its outside law firms to a billing rule book, checks invoices before paying and audits selected firms afterwards.',
          result: 'Its inspector general found that audit results came out 2.4 years on average after the last invoice examined, and that rejected charges were not analyzed for patterns. The agency accepted all eight recommendations.',
          by: 'FDIC Office of Inspector General, review of March 2022',
          kind: 'audit',
          url: 'https://www.fdicoig.gov/sites/default/files/reports/2022-08/REV-22-002.pdf'
        }
      ]
    },

    pleading_draft: {
      about: [
        'A client has been sued. The team has 21 days to answer, to ask the court to throw claims out, or to send the dispute somewhere else. An associate drafts the motion, and a partner decides what the court gets to read.',
        'The first filing is hard to take back. A defense left out, or an argument made in the wrong order, can be lost for good. A citation that does not hold up can bring sanctions on those who signed.'
      ],
      hand: [
        'Each count is broken into what the plaintiff has to show. Exhibits are read down to the footers, because a defense often sits in a paper the plaintiff only half quotes.',
        'A brief that won three years ago may rest on a case since limited, and the file rarely says so.',
        'Every argument needs authority from this court or the one above it. Reading the key cases takes most of a day, including the one that hurts.',
        'On a motion to dismiss, the facts in the complaint are taken as true. The client\'s own version, however good, has to wait.',
        'Each quotation is compared word for word and each pin cite with its page. It is dull work, done close to the deadline.',
        'A filing that breaks the court\'s page limit or layout can bounce. The last edit moves the pages, so the tables are built again.'
      ],
      ai: [
        'It marks weak points, such as a claim brought too late. Contracts the client signed but nobody loaded are invisible to it.',
        'A brief that argued the opposite side of the same question looks just as relevant, so somebody checks whom it was written for.',
        'Every citation is linked and run through the citator. A case can exist, be good law and still not say what the sentence claims.',
        'The associate opens each cited case and reads the passage relied on. Missing facts come from the client, not from the draft.',
        'The choice of arguments settles forum, cost and what the client must reveal later. The partner\'s signature promises the court that somebody looked.'
      ],
      example: {
        title: 'One line at the foot of a purchase order',
        start: 'On Monday, March 2, Marisol Duarte, general counsel of Stellbrook Pump Works, forwards a complaint: Marrowick Dairy wants $1.9 million for failed pumps. One purchase order is attached. Its small print reads "issued under MS-23-114", a number the complaint never mentions.',
        hand: [
          { at: 'Mon Mar 2, 09:00', who: 'sh_client', text: 'Marisol Duarte forwards the lawsuit, served that morning, and asks the firm to get it dismissed.', doc: 'Served complaint' },
          { at: 'Tue Mar 3, 09:00', who: 'lit_assoc', spent: 2.5, text: 'Reads the complaint and the exhibit, spots the number at the foot and asks Marisol what it is.' },
          { at: 'Wed Mar 4, 09:00', who: 'lit_assoc', spent: 2.5, text: 'Gets the master agreement, finds an arbitration clause and asks the brief bank for motions to compel arbitration.', doc: 'Brief bank request' },
          { at: 'Mar 5 to 6', who: 'lit_assoc', spent: 9, text: 'Researches waiver and the reach of the clause, and reads the leading cases.' },
          { at: 'Mar 9 to 12', who: 'lit_assoc', spent: 10, text: 'Writes the motion to compel arbitration and leaves the arguments on the four claims out.' },
          { at: 'Mon Mar 16', who: 'lit_assoc', spent: 3, text: 'Checks each authority and quotation against the report it comes from.' },
          { at: 'Tue Mar 17', who: 'lit_partner', spent: 1, text: 'Reorders the argument and approves the brief.', doc: 'Partner markup' },
          { at: 'Thu Mar 19', who: 'lit_secretary', spent: 2, text: 'Formats the brief, builds both tables and files it, four days early.', doc: 'Motion to dismiss' }
        ],
        ai: [
          { at: 'Mon Mar 2, 10:00', who: 'ai', text: 'Splits the complaint into four claims and finds two of them weak.' },
          { at: '10:40', who: 'ai', text: 'Drafts a motion to dismiss all four, with every citation linked and checked in the citator.' },
          { at: 'Tue Mar 3, 09:00', who: 'lit_assoc', spent: 6, text: 'Reads each cited case. They hold up.' },
          { at: '15:00', who: 'lit_assoc', spent: 0.5, text: 'Compares the draft with the exhibit, sees the number at the foot and asks Marisol what it is.' },
          { at: 'Wed Mar 4, 11:00', who: 'sh_client', text: 'Marisol sends the master agreement of 2023. Clause 18 sends every dispute to arbitration.' },
          { at: 'Thu Mar 5, 09:00', who: 'lit_assoc', spent: 4.5, text: 'Has the AI redraft it as a motion to compel arbitration, then checks the new authorities.' },
          { at: 'Fri Mar 6, 10:00', who: 'lit_partner', spent: 2, text: 'Chooses arbitration, holds the merits arguments back and approves the text.', doc: 'Partner markup' },
          { at: 'Thu Mar 12', who: 'lit_secretary', spent: 1, text: 'Formats and files the motion.', doc: 'Motion to dismiss' }
        ],
        decision: 'Stellbrook asks for arbitration and says nothing yet about the pumps. The draft on the four claims was sound, but arguing the merits in court can be read as giving up the right to arbitrate, even if the delay harmed nobody.',
        result: [
          ['Arbitration clause found', 'on day 2', 'on day 2'],
          ['Motion filed', 'March 19', 'March 12']
        ]
      },
      wrong: [
        { what: 'A defense is waived because the first motion did not raise it.', seen: 'Too late, when the other side points to the filing and the judge agrees.', then: 'The partner tells the client what was lost and informs the General Counsel that day.' },
        { what: 'A cited case does not say what the brief claims, or does not exist.', seen: 'By opposing counsel or a law clerk who looks it up.', then: 'The firm corrects the filing at once and says why. The judge may still consider sanctions.' }
      ],
      words: [
        ['Motion to dismiss', 'A request to throw out claims before any evidence is heard.'],
        ['Motion to compel arbitration', 'A request that the court send the dispute to private arbitrators, as a contract requires.'],
        ['Waiver', 'Losing a right by acting as if you did not have it, or by raising it too late.'],
        ['Citator', 'A service that shows whether later courts have overruled a case.'],
        ['Pin cite', 'The exact page of a case on which the point relied on stands.']
      ],
      real: [
        {
          who: 'Butler Snow',
          year: '2025',
          went: 'badly',
          did: 'A partner at this large American law firm put citations from generative AI into two motions for a former Alabama prison commissioner without checking them. The cases did not exist. Colleagues whose names were on the motions had not checked either.',
          result: 'The federal court publicly reprimanded three lawyers, removed them from the case and referred them to the state bar. The firm had warned its lawyers and had rules on AI use.',
          by: 'U.S. District Court for the Northern District of Alabama, order in Johnson v. Dunn, July 2025',
          kind: 'court',
          url: 'https://www.law.berkeley.edu/wp-content/uploads/archive/2025/12/Johnson-v-Dunn.pdf'
        }
      ]
    },

    case_chronology: {
      about: [
        'Before the depositions, the case team needs one table of who knew what, and when. It is built from a few hundred key documents, the pleadings and interview notes. Every row has a date, a fact, its source, and a mark for whether it helps or hurts the client.',
        'Lawyers plan questions and settlement figures on this table. A wrong order of two events can carry a whole case theory with it, and nobody sees it, because a neat table looks checked. The other side has the same documents and will check.'
      ],
      hand: [
        'The pleadings show what has to be proven, the interview notes what the client remembers. Memory and documents disagree often, and both versions are noted until something settles it.',
        'Each row is typed by hand: date, fact, people, source. Undated scans, forwarded chains and two time zones make "when" harder than it sounds.',
        'Every row gets its document number and the exact words. A fact without a quotation is an opinion and comes out before anybody relies on it.',
        'The same fact can help on one claim and hurt on another. The associate marks each against every claim and defense, not once for the case.',
        'An email with in-house counsel copied may be privileged, or merely copied. Counsel decides before an expert or a witness sees the table.',
        'New productions and transcripts arrive for months. Old rows have to be changed as well as new ones added, and the table is usually a few weeks behind.'
      ],
      ai: [
        'It pulls dated facts and names from up to 5,000 documents per run. A date inside a scanned note or a relative one, such as "last Tuesday", can come out wrong.',
        'Each fact links to its passage and is tagged helpful or harmful. A wrong date or a new case theory can turn the tag around.',
        'New material is read in as it is loaded and the table reorders itself. A row that moves can change an argument, so moved rows are listed for review.',
        'The associate opens the originals behind the facts that carry weight, including headers, and strikes inferences the document does not support.',
        'The partner decides what the story is: what the client must concede, what to fight. The software measures facts against that theory and does not choose it.'
      ],
      example: {
        title: 'Eighty minutes before the truck left',
        start: 'Mirrowfield Foods claims $2.4 million from the firm\'s client, Dravik Packaging, for film that did not seal. On June 9, 2025, the gate log shows the load leaving at 16:00 Chicago time. The warning email from a Dravik quality technician, Mira Sandoval, reads 19:40. That looks like three hours and forty minutes too late to stop it.',
        hand: [
          { at: 'Mon Aug 31', who: 'disc_reviewer', text: 'Hands over 340 key documents with coding notes.', doc: 'Hot documents set' },
          { at: 'Sep 1 to 2', who: 'lit_assoc', spent: 8, text: 'Reads the documents, both pleadings and the interview notes.' },
          { at: 'Sep 3 to 10', who: 'lit_assoc', spent: 20, text: 'Types and links the rows. The email goes in at 19:40, as printed on the review copy.' },
          { at: 'Fri Sep 11', who: 'lit_assoc', spent: 5, text: 'Marks the warning as helping: it came after the truck had gone.' },
          { at: 'Mon Sep 14, 10:00', who: 'lit_counsel', spent: 2, text: 'Rules on the doubtful entries. The warning is not privileged.', doc: 'Privilege ruling' },
          { at: 'Wed Sep 16', who: 'lit_assoc', text: 'Shares the table with the senior associate.', doc: 'Case chronology' },
          { at: 'Fri Oct 2', who: 'lit_sr_assoc', text: 'Sends new interview notes: Sandoval remembers writing right after lunch.', doc: 'Witness interview memo' },
          { at: 'Mon Oct 5', who: 'lit_assoc', spent: 5, text: 'Opens the original file. The header says 19:40 UTC, which is 14:40 in Chicago. The row is turned round.' }
        ],
        ai: [
          { at: 'Mon Aug 31, 15:00', who: 'ai', text: 'Extracts dated facts from the 340 documents and links each to its passage.' },
          { at: '15:30', who: 'ai', text: 'Places the warning after the departure and tags it as helpful.' },
          { at: 'Sep 1 to 2', who: 'lit_assoc', spent: 10, text: 'Checks the facts that carry weight, opens the email header and finds that 19:40 is UTC, 14:40 in Chicago.' },
          { at: 'Thu Sep 3, 09:00', who: 'lit_counsel', spent: 1, text: 'Rules that the warning is not privileged.', doc: 'Privilege ruling' },
          { at: '11:00', who: 'ai', text: 'Reorders the table with all times in Chicago time and retags the warning as harmful.' },
          { at: 'Fri Sep 4, 10:00', who: 'lit_partner', spent: 3, text: 'Reads the corrected sequence, drops the defense that nobody knew and sets a new theory.' }
        ],
        decision: 'The firm will not argue that Dravik learned too late. The warning reached the shift lead 80 minutes before the gate opened, and the other side holds the same header. The defense moves to what the warning said, a weak seal on one roll, and Dravik is told that its exposure has grown and that settlement talks should open now.',
        result: [
          ['True order of events known', 'October 5', 'September 2'],
          ['Client told of the bigger risk', 'in October', 'first week of September']
        ]
      },
      wrong: [
        { what: 'Times from different systems are sorted as if they shared one clock.', seen: 'When a witness says something happened before lunch and the table says evening.', then: 'One time zone is fixed for the whole matter and every row from an export is checked against its header.' },
        { what: 'A guess hardens into a fact.', seen: 'A row says "management knew", and the document behind it only shows that an email was sent.', then: 'The row is rewritten to say what the page says: sent, to whom, at what time.' }
      ],
      words: [
        ['Chronology', 'A table of dated facts, each tied to the document or witness that shows it.'],
        ['UTC', 'The world reference time. Many systems store times in it, whatever clock the writer saw.'],
        ['Case theory', 'The short account of what happened that the lawyers intend to prove.'],
        ['Privileged', 'Protected talk between lawyer and client, which the other side may not see.']
      ],
      real: [
        {
          who: 'Law In Order',
          year: 'undated',
          went: 'well',
          did: 'This legal services company in Sydney had a client hit by a late production of 29,000 documents. It removed duplicates and threaded emails first, then had Relativity\'s AI pull out the facts.',
          result: 'In three hours the tool went through nearly 10,000 documents and extracted 6,000 facts. Work that would normally take weeks was done in eight hours.',
          by: 'Relativity, the software supplier, in an undated customer story',
          kind: 'vendor',
          url: 'https://relativity.com/resources/customers/law-in-order-relativity-air'
        }
      ]
    },

    depo_prep: {
      about: [
        'A witness will answer questions under oath, with a court reporter taking down every word. Before that day the lawyer collects what the witness wrote and said before, picks the exhibits and writes an outline. For a friendly witness it also means an afternoon of practice questions.',
        'Testimony cannot be taken back. A witness who meets a damaging email for the first time across the table guesses, argues or contradicts an earlier statement. That page and line is then read aloud at trial.'
      ],
      hand: [
        'The search runs by name, email address and nickname. Duplicates and long chains make up much of the hits, and documents that only mention the witness are easy to miss.',
        'Earlier affidavits and transcripts are boiled down to page and line. The point is to know exactly what the witness has already sworn to.',
        'From hundreds of documents, perhaps 25 become exhibits, in the order the questions will come. The most awkward ones go in too, so that nobody is surprised.',
        'Questions are tied to the claims and to an exhibit each. Short ones work: one fact, one question, so that an answer cannot slide into a speech.',
        'Three sets of binders are printed and tabbed. A late exhibit means pulling tabs in each of them, often the evening before.',
        'The reporter\'s transcript arrives days later. The associate condenses it by page and line and marks what changed the case.'
      ],
      ai: [
        'The kit holds the key documents, earlier statements and a profile. It covers what was collected, so a private phone or a paper notebook does not exist for it.',
        'Topics come with suggested questions and exhibits. It cannot tell how this witness behaves under pressure, or which question a lawyer should leave unasked.',
        'The summary gives page and line and flags answers that clash with earlier ones. A clash may be two different dates or plants, so the lawyer reads both passages.',
        'The senior associate cuts and rewrites, then sits with the witness. What a person mentions over coffee is often not in any file.',
        'In the room the lawyer objects, listens and follows up. No outline foresees the answer that opens a new door.'
      ],
      example: {
        title: 'The photos on the other phone',
        start: 'The firm defends Marlstone Lift Service after an elevator dropped two floors in an office block. The plaintiff will question Marlstone\'s service supervisor, Devon Sallis, on April 21. The review platform holds 412 documents by or about Sallis: work orders, email, the company chat. The file looks complete.',
        hand: [
          { at: 'Apr 6 to 7', who: 'lit_sr_assoc', spent: 5, text: 'Searches the platform for everything Sallis wrote or received.' },
          { at: 'Wed Apr 8', who: 'lit_sr_assoc', spent: 4, text: 'Reads a 2023 transcript from another lawsuit and notes page and line.' },
          { at: 'Thu Apr 9', who: 'lit_sr_assoc', spent: 3, text: 'Picks 25 exhibits and puts them in order.' },
          { at: 'Apr 10 to 13', who: 'lit_sr_assoc', spent: 5, text: 'Writes the outline of likely questions.', doc: 'Deposition outline' },
          { at: 'Tue Apr 14', who: 'disc_paralegal', spent: 2, text: 'Prints and tabs the binders.', doc: 'Witness kit' },
          { at: 'Thu Apr 16, 14:00', who: 'lit_sr_assoc', spent: 1, text: 'Practices with Sallis, who says the mechanics sent brake photos to a private phone. The date is moved to May 5.' },
          { at: 'Mon May 11', who: 'sh_reporter', text: 'Delivers the certified transcript of May 5.', doc: 'Deposition transcript' },
          { at: 'Tue May 12', who: 'lit_assoc', spent: 4, text: 'Summarizes it by page and line.', doc: 'Transcript summary' }
        ],
        ai: [
          { at: 'Mon Apr 6, 10:00', who: 'ai', text: 'Builds the kit from the 412 documents and proposes an outline with exhibits.' },
          { at: 'Tue Apr 7, 09:00', who: 'lit_sr_assoc', spent: 3, text: 'Cuts the outline to 25 exhibits and rewrites the questions.', doc: 'Deposition outline' },
          { at: 'Thu Apr 9, 14:00', who: 'lit_sr_assoc', spent: 3, text: 'Practices with Sallis and asks where else the mechanics sent things. To a private phone. The date is moved to May 5.' },
          { at: 'Tue Apr 28, 09:00', who: 'lit_sr_assoc', spent: 3, text: 'Works through 31 messages now collected from the phone, adds two exhibits and prepares Sallis again.' },
          { at: 'Mon May 11, 11:00', who: 'ai', text: 'Summarizes the transcript by page and line and checks it against the 2023 testimony.', doc: 'Transcript summary' },
          { at: '15:00', who: 'lit_assoc', spent: 1, text: 'Checks the flagged passages against the transcript and sends the summary.', doc: 'Transcript summary' }
        ],
        decision: 'The firm asks for a new date instead of going ahead on April 21. The phone had to be copied and its messages produced, whatever they showed. One was a photo from January of a worn brake, another Sallis ordering the part the same afternoon. Sallis testified to both calmly. Had the photo surfaced at trial without the order, it would have looked like concealment.',
        result: [
          ['Private phone discovered', 'April 16', 'April 9'],
          ['Summary to the team', 'May 12', 'May 11']
        ]
      },
      wrong: [
        { what: 'A source of messages is never collected.', seen: 'When the witness mentions it in the deposition and the other side asks for it on the record.', then: 'The data is preserved and produced late, the witness may be called back, and the other side may ask the court for sanctions.' },
        { what: 'A summary turns a hedged answer into an admission.', seen: 'When somebody reads the page: the witness said "I would have seen it", not "I saw it".', then: 'Nothing is quoted in a brief or a letter until the lines themselves have been read.' }
      ],
      words: [
        ['Deposition', 'Questions answered under oath before trial, outside the courtroom, and written down word for word.'],
        ['Exhibit', 'A document or object that is marked and shown to the witness.'],
        ['Page and line', 'The address of an answer in a transcript, used to quote it exactly.'],
        ['Preserve', 'To stop anything relevant from being changed or deleted once a dispute is in sight.']
      ],
      real: [
        {
          who: 'Cummins Law',
          year: 'undated',
          went: 'well',
          did: 'This American law firm faced a large financial services case with thirty-two deposition transcripts of 200 pages and more. Two service firms ran them through Relativity\'s AI and checked its facts against the transcripts over several rounds.',
          result: 'According to one of those service firms, work that took hours per transcript now gave the key facts within minutes.',
          by: 'Relativity, the software supplier, in an undated customer story',
          kind: 'vendor',
          url: 'https://relativity.com/resources/customers/page-one-relativity-air'
        }
      ]
    },

    due_diligence: {
      about: [
        'A client has signed up to buy a company, subject to what the lawyers find. The seller fills a data room with customer, supplier, loan and license contracts. The firm has to find the few that let somebody walk away, demand money or block a change once the company has a new owner.',
        'What is missed is bought. A customer who may leave after the sale is worth far less than the price assumed, and the buyer learns it from a termination letter. Yet most contracts are routine, and they are read against a signing date.'
      ],
      hand: [
        'The index is only the seller\'s own list. Each associate takes a block of contracts, and a document filed under the wrong heading can fall between two blocks.',
        'Change of control and assignment sit in different sections and mean different things. A share sale may leave the contracting company the same, so an assignment ban alone does not catch it.',
        'One row per contract, with the clause number. Associates shorten differently, and "consent needed" can mean notice in one row and a right to terminate in the next.',
        'Amendments and schedules are often missing. Each one goes on the request list, and the seller answers when the seller answers.',
        'The partner does not want a thousand rows. Each red flag needs a likely cost and a protection: a consent before closing, a lower price or an indemnity.'
      ],
      ai: [
        'Each file gets a type and a counterparty. Scans without searchable text and two copies of one contract have to be caught here, or the count of what was reviewed is wrong.',
        'Every entry links to the sentence it came from. "No such clause" has no sentence to link to, and it is only as good as the set of documents the machine was given.',
        'The order follows term, exclusivity and termination rights. Missing amendments are found by their numbers: if there is a second and no first, somebody has to ask.',
        'A flag is opened at its source before it goes into any report. The largest contracts are read whole, because a sentence that points elsewhere raises no flag.',
        'Whether Fallowby or any other customer will really use a right to leave is not written in the contract. The partner asks the client what it knows, weighs it and picks the protection.'
      ],
      example: {
        title: 'The clause that lived somewhere else',
        start: 'Torvellan Foods is buying Kessmoor Packaging. Kessmoor\'s largest customer, Fallowby Dairies, brings in $6.2 million of its $24 million in yearly sales. The 31-page supply agreement runs to 2029. On Monday, October 5, the data room opens.',
        hand: [
          { at: 'Mon Oct 5, 09:00', who: 'corp_assoc', spent: 1, text: 'Downloads the index. The Fallowby agreement lands in their block.', doc: 'Data room index' },
          { at: 'Tue Oct 6, 14:00', who: 'corp_assoc', spent: 14, text: 'Reads all 31 pages. No change of control. Section 14 applies "General Terms of Supply, 2023 edition", which are not in the room.' },
          { at: '14:14', who: 'corp_assoc', spent: 4, text: 'Types the row and writes "general terms missing" instead of "no change of control".', doc: 'Contract review table' },
          { at: 'Wed Oct 7, 10:00', who: 'corp_sr_assoc', spent: 2, text: 'Puts the general terms on the request list and marks them urgent.', doc: 'Diligence request list' },
          { at: 'Mon Oct 12, 11:00', who: 'sh_opposing', text: 'Uploads 12 pages of general terms. Section 11.3 lets the customer leave on 60 days\' notice if control of the supplier changes.' },
          { at: 'Tue Oct 13, 09:00', who: 'corp_sr_assoc', spent: 4, text: 'Writes up the red flag with the sales at stake and a proposed condition.', doc: 'Due diligence report' }
        ],
        ai: [
          { at: 'Mon Oct 5, 09:00', who: 'ai', text: 'Sorts the room and files the Fallowby agreement as a supply contract.' },
          { at: '09:04', who: 'ai', text: 'Extracts an assignment ban and reports no change of control clause in this file, which is true.' },
          { at: '09:05', who: 'ai', text: 'Ranks the contract high for its long term. The general terms are no amendment, so its missing list leaves them out.' },
          { at: '10:30', who: 'corp_assoc', spent: 4, text: 'Reads the whole agreement because of the customer\'s size and stops at section 14.', doc: 'Contract review table' },
          { at: '10:40', who: 'corp_sr_assoc', spent: 1, text: 'Asks the seller for the general terms.', doc: 'Diligence request list' },
          { at: 'Mon Oct 12, 11:00', who: 'sh_opposing', text: 'Uploads the general terms.' },
          { at: '11:05', who: 'ai', text: 'Finds section 11.3 and adds it to the Fallowby row with a citation.' },
          { at: '15:00', who: 'corp_partner', spent: 3, text: 'Calls it a red flag and asks for the customer\'s written consent before closing.', doc: 'Due diligence report' }
        ],
        decision: 'Closing is made conditional on Fallowby\'s written consent. A price cut would have guessed at what the customer will do, while the consent settles it before the money moves. The agreement itself looked clean. The right to leave sat in a document that it only named.',
        result: [
          ['General terms requested', 'Wed Oct 7', 'Mon Oct 5'],
          ['Red flag in the report', 'Tue Oct 13', 'Mon Oct 12']
        ]
      },
      wrong: [
        { what: 'A row says "none" when the reviewer meant "none in what I saw".', seen: 'After closing, when a customer relies on a rider or side letter nobody had.', then: 'Every row now names the documents it rests on, and missing ones stay visibly open.' },
        { what: 'The table is right and the list of contracts built from it is wrong.', seen: 'When the schedule to the purchase agreement names contracts the client meant to leave behind.', then: 'The schedule is checked line by line against the source file, hidden rows included, before anybody signs.' }
      ],
      words: [
        ['Data room', 'The locked online folder where a seller shows its documents to buyers.'],
        ['Change of control', 'A clause that gives the other party rights when a company gets new owners.'],
        ['Assignment', 'Handing a contract over to a different company, often only with consent.'],
        ['Red flag', 'A finding serious enough to change the price, the terms or the deal.']
      ],
      real: [
        {
          who: 'Barclays and its law firm Cleary Gottlieb',
          year: '2008',
          went: 'badly',
          did: 'For the British bank\'s purchase of parts of the failed Lehman Brothers, the firm turned a spreadsheet of contracts into a court filing within hours. Rows that had been hidden in the file came back into view.',
          result: 'The firm had to ask the bankruptcy court to take out 179 contracts that Barclays had not meant to buy. It said a first-year associate had added them without knowing.',
          by: 'The firm\'s own court motion, reported by the ABA Journal, a lawyers\' magazine, on October 16, 2008',
          kind: 'press',
          url: 'https://abajournal.com/news/article/excel_error_by_a_cleary_gottlieb_associate_alters_lehman_asset_deal1'
        }
      ]
    },

    contract_draft: {
      about: [
        'Buyer and seller have signed a short letter with the price and the main terms. Now the buyer\'s lawyers turn it into an agreement of some 90 pages: what the seller promises to be true, what happens if it is not, and what must happen before the money moves.',
        'Nobody starts from a blank page. The draft grows out of an earlier deal, which brings tested wording and also that deal\'s compromises. A leftover or a broken link between two sections can move millions of dollars of risk, unnoticed until the first claim.'
      ],
      hand: [
        'The closest deal is rarely the best one. An agreement the firm wrote for a seller reads well and quietly favors the other side, so the associate asks who the client was.',
        'Parties, price and structure are quick. The slow part is what the old deal added for itself, such as a special promise about one leaking roof that means nothing here.',
        'Each diligence finding needs a home: a warranty, an indemnity or a condition. Disclosed problems are often excluded from warranty claims, so a known one needs its own indemnity.',
        'Every defined term and section number is followed. Numbers typed by hand do not move when a section is inserted above them.',
        'The playbook names the client\'s usual cap and its walk-away point. Departures go to the partner with a reason.',
        'The seller\'s redline is compared with the last version sent, since not every change is marked. Each change becomes a line with a proposed answer.'
      ],
      ai: [
        'It fills the parties, price and structure from the letter. Which precedent it picked and whom the firm acted for in it should be on the first page of its report.',
        'It writes warranties for the findings and shows where the draft is stricter or looser than usual. A market figure says what others accept, not what this client can live with.',
        'It catches references to sections that do not exist and terms never defined. A reference to the wrong existing section passes.',
        'The deal-specific parts are rewritten by hand and every clause is read for what it does, not only for whether it parses.',
        'How much risk the client takes for which price is bargaining. The partner knows what the client fears and what the other side needs.'
      ],
      example: {
        title: 'Section 9.4 pointed at the wrong warranty',
        start: 'Fennholt Logistics is buying Korrin Cold Storage for $18 million. The seller\'s liability cap is 15% of the price, $2.7 million, except claims that the seller did not own the shares or could not sell them. The letter of intent arrives on Monday, November 2.',
        hand: [
          { at: 'Mon Nov 2, 09:00', who: 'sh_client', text: 'Sends the signed letter to the partner.', doc: 'Signed letter of intent' },
          { at: '09:30', who: 'corp_sr_assoc', spent: 2, text: 'Asks for a model and takes a buyer-side agreement from a warehouse deal.', doc: 'Precedent request' },
          { at: '13:00', who: 'corp_sr_assoc', spent: 5, text: 'Takes out the old terms and puts in the parties and the $18 million.' },
          { at: 'Tue Nov 3, 09:00', who: 'corp_sr_assoc', spent: 8, text: 'Rewrites the warranties and adds one on sanctions as the new section 3.2. Title moves down to 3.3.' },
          { at: 'Wed Nov 4, 17:00', who: 'corp_sr_assoc', spent: 5, text: 'Opens every reference. Section 9.4 lifts the cap for "3.1 and 3.2", so title claims are now capped.' },
          { at: 'Thu Nov 5, 10:00', who: 'corp_sr_assoc', spent: 3, text: 'Checks the cap against the playbook and sends the partner the draft.', doc: 'First draft purchase agreement' },
          { at: 'Fri Nov 6, 09:00', who: 'corp_partner', text: 'Sends it to the seller\'s counsel.', doc: 'Draft purchase agreement' },
          { at: 'Wed Nov 11, 16:00', who: 'sh_opposing', text: 'Returns a redline that cuts the cap to 10%.', doc: 'Seller markup' },
          { at: 'Thu Nov 12, 09:00', who: 'corp_sr_assoc', spent: 5, text: 'Compares the versions and lists the open points.', doc: 'Issues list' }
        ],
        ai: [
          { at: 'Mon Nov 2, 09:10', who: 'ai', text: 'Picks the warehouse precedent and fills it from the letter of intent.' },
          { at: '09:20', who: 'ai', text: 'Adds the sanctions warranty as section 3.2 and notes that a 15% cap is usual.' },
          { at: '09:25', who: 'ai', text: 'Checks all references. Each one points to a section that exists, so it reports no errors.' },
          { at: '10:00', who: 'corp_sr_assoc', spent: 6, text: 'Reads clause by clause and finds that 9.4 now frees sanctions claims from the cap, not title claims.', doc: 'First draft purchase agreement' },
          { at: 'Tue Nov 3, 09:00', who: 'corp_partner', spent: 1, text: 'Sets title claims at up to the full price and sends the draft.', doc: 'Draft purchase agreement' },
          { at: 'Wed Nov 11, 16:00', who: 'sh_opposing', text: 'Cuts the cap to 10%.', doc: 'Seller markup' },
          { at: '16:05', who: 'ai', text: 'Turns the redline into a list, including one change the seller did not mark.' },
          { at: 'Thu Nov 12, 09:00', who: 'corp_sr_assoc', spent: 2, text: 'Adds a recommended answer to each point.', doc: 'Issues list' },
          { at: '14:00', who: 'corp_partner', spent: 4, text: 'Holds the cap at 15% and gives up a few months of the claim period instead.' }
        ],
        decision: 'Title and authority claims run to the full $18 million, everything else to $2.7 million, and the reference becomes an automatic one. A buyer who does not get the shares has bought nothing, so a 15% ceiling there would leave $15.3 million unprotected. The new reference survives later inserts.',
        result: [
          ['Wrong reference found', 'Wed Nov 4', 'Mon Nov 2'],
          ['First draft with the seller', 'Fri Nov 6', 'Tue Nov 3']
        ]
      },
      wrong: [
        { what: 'A term from the last deal stays in.', seen: 'The seller\'s counsel asks about a building that this company never had.', then: 'The draft is searched for the old parties, places and amounts, and the client hears why a new version follows.' },
        { what: 'The seller changes wording without marking it.', seen: 'Only when the returned file is compared with the one that was sent.', then: 'Every turn is compared by machine against the firm\'s own last copy, never against the other side\'s redline.' }
      ],
      words: [
        ['Precedent', 'An agreement from an earlier deal that serves as the starting text.'],
        ['Warranty', 'A statement of fact the seller promises is true, with money behind it.'],
        ['Cap', 'The most the seller ever has to pay for broken promises.'],
        ['Redline', 'A version that shows what was added and struck out.']
      ],
      real: [
        {
          who: 'A trial with law students in Minnesota and Michigan',
          year: 'undated',
          went: 'mixed',
          did: 'Researchers gave upper-level students six legal tasks, with a legal AI tool, a general reasoning model or no AI. One task was drafting a nondisclosure agreement from a sample form.',
          result: 'On other tasks the reasoning model raised productivity by 34% to 140%. On the agreement, the only transaction task, neither tool brought a statistically significant gain in quality or in time.',
          by: 'Schwarcz and others, "AI-Powered Lawyering"',
          kind: 'study',
          url: 'https://www.law.berkeley.edu/wp-content/uploads/archive/2025/12/AI-Powered-Lawyering.pdf'
        }
      ]
    },

    closing: {
      about: [
        'The agreement is agreed, and now it has to happen: dozens of documents signed by the right people, certificates that the company exists, consents, proof that loans will be paid off and a memo that says who wires how much to whom. Only then are the signatures released.',
        'A closing stops on small things: a page signed on an old version, a certificate dated too early, an officer on a plane. Money waits, banks have cutoff times, and figures that were right on the planned day can be wrong the day after.'
      ],
      hand: [
        'The agreement is read for every "deliver" and "at closing". Each item gets an owner and a status, and whatever is left off is discovered on the day.',
        'Most of the hours. The same officer gets the third reminder, and drafts and signature pages cross in one inbox under the same subject line.',
        'A good standing certificate speaks only for its date, and buyers often ask for one a few days old. Ordered too early, it has to be ordered again.',
        'Each page is matched to the final version by its footer. A page from version seven slipped behind version nine looks signed and binds nobody to the final text.',
        'A condition is met or waived in writing, never assumed. Payoff letters carry their own expiry and a daily interest figure, which the checklist rarely shows.',
        'Some 60 documents are renamed, ordered and indexed. It happens after the excitement, when everybody has a new deal.'
      ],
      ai: [
        'Items come from the agreement and tick over as files arrive. A ticked line says that a document is in, not what it says.',
        'Each signer gets only their own pages. A returned scan is matched to its version, and a page from an old one is rejected.',
        'Certificate dates are checked against the closing date each morning. A deadline written inside a letter is caught only if somebody set up that field.',
        'The associate reads each condition against the document itself and signs off. After a change of date, everything with a date is read again.',
        'Release cannot be taken back, so a named partner gives it, and only when the wires match the memo.'
      ],
      example: {
        title: 'All 64 items green',
        start: 'Tavrin Medical is buying the shares of Kolvett Labs, to close Friday, November 20. Part of the price pays off the Kolvett bank loan: $8,400,000 under a payoff letter good through that day, plus $1,260 for each day after it.',
        hand: [
          { at: 'Mon Nov 9, 09:00', who: 'corp_sr_assoc', spent: 6, text: 'Builds the checklist of 64 items. The payoff letter is number 41.', doc: 'Closing checklist' },
          { at: 'Tue Nov 10, 10:00', who: 'corp_paralegal', spent: 6, text: 'Orders certificates and drafts officer certificates and resolutions.' },
          { at: 'Nov 11 to Nov 18', who: 'corp_paralegal', spent: 12, text: 'Chases drafts, approvals and pages, and ticks off the payoff letter when it arrives.' },
          { at: 'Thu Nov 19, 09:00', who: 'corp_paralegal', spent: 8, text: 'Matches signature pages to final versions. One officer, Tamsin Kerrow, is traveling.' },
          { at: 'Fri Nov 20, 17:10', who: 'sh_client', text: 'Kerrow\'s page arrives, after the bank\'s wire cutoff.', doc: 'Signed signature pages' },
          { at: 'Mon Nov 23, 08:00', who: 'corp_sr_assoc', spent: 2, text: 'Rereads the payoff letter for the new date and raises the wire by $3,780.', doc: 'Funds flow memo' },
          { at: '10:00', who: 'corp_sr_assoc', spent: 2, text: 'Confirms the conditions and, with the partner\'s approval, releases the signatures.', doc: 'Closing conditions sign-off' },
          { at: 'Tue Nov 24, 09:00', who: 'corp_paralegal', spent: 4, text: 'Assembles and indexes the binder.', doc: 'Closing binder' }
        ],
        ai: [
          { at: 'Mon Nov 9, 09:00', who: 'ai', text: 'Builds the 64 items from the agreement and one signature packet per signer.' },
          { at: 'Thu Nov 19, 09:00', who: 'corp_sr_assoc', spent: 9, text: 'Reads certificates, consents and the payoff letter against their conditions. For Friday all is in order.' },
          { at: 'Fri Nov 20, 17:10', who: 'ai', text: 'Matches Kerrow\'s late page. All 64 items are now green.' },
          { at: 'Mon Nov 23, 07:00', who: 'ai', text: 'Raises no flag: the certificates are still fresh, and the payoff letter counts as received.' },
          { at: '07:40', who: 'corp_sr_assoc', spent: 5, text: 'Rereads everything with a date. The loan now needs $8,403,780.' },
          { at: '09:00', who: 'corp_partner', spent: 4, text: 'Holds the release until the memo and the client\'s wire show the new figure, then releases.', doc: 'Closing conditions sign-off' },
          { at: '11:05', who: 'ai', text: 'Compiles the indexed binder.', doc: 'Closing binder' }
        ],
        decision: 'No release on the green checklist. The partner waits for a wire of $8,403,780: short by $3,780, the bank would not release its lien, and Tavrin would own shares in a company whose assets were still pledged. The client adds the three days, since its own officer signed late.',
        result: [
          ['Signature pages matched by hand', '8 h', 'none'],
          ['Binder ready', 'Tue Nov 24', 'Mon Nov 23']
        ]
      },
      wrong: [
        { what: 'The filing that releases a lien names the wrong lien.', seen: 'Long afterward, often when the borrower gets into trouble and every filing is searched.', then: 'Each release is checked against the loan being repaid, not only against the list somebody else prepared.' },
        { what: 'A signature page is attached to a later text.', seen: 'When a party produces its copy in a dispute and the two differ.', then: 'Pages are sent with the full final document and returned with its version number in the footer.' }
      ],
      words: [
        ['Closing condition', 'Something that must be true or done before anybody has to close.'],
        ['Payoff letter', 'The lender\'s statement of what repays a loan on a given day.'],
        ['Good standing certificate', 'A state\'s confirmation that a company exists and has made its filings.'],
        ['Release', 'The moment the held signatures take effect.']
      ],
      real: [
        {
          who: 'General Motors and its lender group led by JPMorgan',
          year: '2008 to 2015',
          went: 'badly',
          did: 'While paying off a $300 million lease financing, the carmaker\'s lawyers prepared releases that by mistake also covered the security for an unrelated loan. The lender\'s side approved them, and one was filed.',
          result: 'In 2015 a federal appeals court held that the lender had authorized the filing. The security for a $1.5 billion loan was gone, although the loan had not been repaid.',
          by: 'A federal appeals court in New York, explained by the law firm Foley & Lardner in January 2015',
          kind: 'court',
          url: ['https://www.jdsupra.com/legalnews/mistakenly-filed-ucc-termination-stateme-67749/', 'https://www.reinhartlaw.com/pdf/entries/Avoiding-Nightmare-Mistakes-When-Releasing-Security-Interests.pdf']
        }
      ]
    },

    lease_abstract: {
      about: [
        'A client is buying or lending against a building, and its value is the rent that will come in. Every lease, often 60 to 100 pages with amendments, is boiled down to two pages: rent, term, renewal options, shared costs, restrictions and anything that lets the tenant leave early.',
        'The buyer will run the building from these pages and rarely reopens the leases. A wrong rent is paid for in the price. A missed exit right shows up years later as an empty unit, and then the question is who should have seen it.'
      ],
      hand: [
        'The lease is the easy part. Amendments, side letters and the memo that fixes the start date sit in other folders, and nobody can list what was never filed.',
        'A later amendment may replace one sentence on page 12. The reader has to carry all the changes in their head while reading the original.',
        'The form asks for one answer per field. "Rent: see third amendment, as adjusted" does not fit, so somebody must work out the number that applies today.',
        'The rent roll is the owner\'s own list, and an estoppel certificate is the tenant\'s signed statement. Where the three differ, one of them is wrong or a paper is missing.',
        'A second lawyer checks dates and money against the clauses. They can see a misread sentence, but not a document that neither of them was given.'
      ],
      ai: [
        'It sorts by signature date and builds the terms now in force. An undated letter or a poor scan has to be placed by a person.',
        'About 40 fields, each linked to its clause. Where two clauses conflict, it must show both instead of choosing quietly.',
        'It compares lease, rent roll and estoppel and marks each gap. Which paper is right, it cannot know.',
        'The associate opens each cited clause, asks the owner for what is referred to but absent, and decides what unclear drafting means.',
        'The partner tells the client what a term does to the price and the loan, and what to ask of the seller.'
      ],
      example: {
        title: 'The rent roll was not the typo',
        start: 'Korvat Properties is buying a shopping strip. Kestavo Fitness leases the biggest remaining unit. The lease and its third amendment say $26,000 a month. The owner\'s rent roll says $21,000. The abstract is due on Friday, September 18.',
        hand: [
          { at: 'Mon Sep 14, 09:00', who: 're_paralegal', spent: 0.3, text: 'Collects the lease and three amendments.', doc: 'Leases and amendments' },
          { at: 'Tue Sep 15, 09:00', who: 're_assoc', spent: 2.2, text: 'Reads 84 pages and follows each change through the amendments.' },
          { at: '14:00', who: 're_assoc', spent: 0.5, text: 'Types $312,000 a year into the abstract.' },
          { at: 'Wed Sep 16, 10:00', who: 're_assoc', spent: 0.6, text: 'Takes the rent roll for a typo until the estoppel shows $21,000 "under the letter of March 4, 2024".', doc: 'Rent roll' },
          { at: 'Thu Sep 17, 15:00', who: 'sh_client', text: 'Gets the letter from the seller: signed by its property manager, never filed with the lease.' },
          { at: 'Fri Sep 18, 09:00', who: 're_sr_assoc', spent: 0.4, text: 'Changes the rent to $252,000 and adds that the tenant may leave if the anchor unit is still empty on December 31.', doc: 'Lease discrepancy list' }
        ],
        ai: [
          { at: 'Mon Sep 14, 09:30', who: 'ai', text: 'Orders four documents and fills the abstract with $312,000 a year, each figure cited.' },
          { at: '09:33', who: 'ai', text: 'Flags two mismatches: the rent roll, and an estoppel that relies on a letter it does not have.' },
          { at: 'Tue Sep 15, 10:00', who: 're_assoc', spent: 0.9, text: 'Checks the fields against the clauses and asks the client for the letter.', doc: 'Lease abstract' },
          { at: 'Thu Sep 17, 15:00', who: 'sh_client', text: 'Forwards the letter. It cuts $5,000 a month while the anchor unit stands empty.' },
          { at: '15:05', who: 'ai', text: 'Reads it and adds the lower rent and the exit right, marked as signed by a manager only.' },
          { at: 'Fri Sep 18, 09:00', who: 're_partner', spent: 0.3, text: 'Advises that the buyer will be bound and should reprice.', doc: 'Lease discrepancy list' }
        ],
        decision: 'The abstract shows $252,000 and the exit right. The tenant has paid the lower rent openly for years and confirms the letter, so the partner will not rely on the manager lacking authority. At a 7.5% yield the missing $60,000 a year is worth $800,000 of price, which the client takes back to the seller.',
        result: [
          ['Mismatch noticed', 'Wed Sep 16', 'Mon Sep 14'],
          ['Yearly rent in the final abstract', '$252,000', '$252,000']
        ]
      },
      wrong: [
        { what: 'An option date is counted from the wrong start.', seen: 'When the tenant\'s notice arrives earlier or later than the abstract predicted.', then: 'The start date memo is pulled for every lease, and each option is recalculated from it.' },
        { what: 'The abstract states the original clause although an amendment replaced it.', seen: 'In the second review, or when the first invoice to the tenant is disputed.', then: 'Every field cites the latest document that touched it, with its date.' }
      ],
      words: [
        ['Lease abstract', 'A short, fixed summary of the terms of one lease.'],
        ['Rent roll', 'The owner\'s list of tenants, rents and lease dates.'],
        ['Estoppel certificate', 'A tenant\'s signed statement of the lease terms, which it cannot later deny.'],
        ['Side letter', 'A separate signed letter that changes how the lease works.']
      ],
      real: [
        {
          who: 'JLL',
          year: 'undated',
          went: 'well',
          did: 'This global property services firm has software from DealSumm and Databricks pull more than 2,500 data points from each lease, each linked to its source. A person still validates the output.',
          result: 'Accuracy before human review rose from 65% with earlier machine learning to more than 92%, and review time per lease fell from 130 to 85 minutes.',
          by: 'Databricks, the supplier, in an undated customer story',
          kind: 'vendor',
          url: 'https://www.databricks.com/customers/jll/dealsumm'
        },
        {
          who: 'Gateley',
          year: '2007 to 2016',
          went: 'badly',
          did: 'This British law firm reported to a lending bank on a property and failed to point out a lease clause that let the lease be forfeited if the tenant became insolvent.',
          result: 'The firm admitted negligence. A judge awarded £240,000, and the appeals court cut it to about £157,000, the cost of having the clause removed, which the claimant should have done.',
          by: 'The English Court of Appeal, explained by the law firm Walker Morris in June 2016',
          kind: 'court',
          url: 'https://www.walkermorris.co.uk/comment-opinion/calculating-non-crystallised-losses-in-professional-negligence-claims/'
        }
      ]
    },

    title_review: {
      about: [
        'Before a client buys land, a title company searches the public records and offers to insure the ownership. Its offer lists exceptions: old easements, restrictions and liens that the policy will not cover. The lawyers read each one and lay it on the survey to see what it does to the client\'s plans.',
        'The contract gives only days to object. After that the buyer usually takes the property as it is. A pipeline easement under the planned extension, or a rule against truck traffic, is then the client\'s problem.'
      ],
      hand: [
        'Schedule B is a list of book and page numbers, not of effects. Some entries are boilerplate that the title company will delete if somebody asks.',
        'A 1958 easement may exist only as a crooked scan that says "along the old fence". Each document can send the reader to another one.',
        'The exceptions are drawn against the survey, and the deed\'s description is read bearing by bearing. A boundary that does not close or stops short shows only here.',
        'Each item gets an answer to one question: does it touch access, the building, the planned use or the value? "Harmless" needs a reason too.',
        'The letter names what the seller must remove and what the title company must add. Whatever it leaves out counts as accepted.'
      ],
      ai: [
        'Each exception is linked to its recorded document. A missing or unreadable recording has to be shown as such, not summarized from its title.',
        'Summaries and places on the survey arrive in minutes. Descriptions that refer to fences and trees are placed by guess and marked for a person.',
        'The draft lists what the records show against the land. A right that the property needs and does not have is recorded nowhere, so no exception brings it up.',
        'The senior associate reads everything that affects use, access or value, and checks the boundary against the road and the gates.',
        'Accepting a defect is a business risk the client takes on advice. The partner gives that advice and signs.'
      ],
      example: {
        title: 'The truck gate on someone else\'s land',
        start: 'Kadrell Distribution is under contract to take over a warehouse for $7.4 million. Trucks leave through a gate onto Foundry Lane. The title commitment, with 14 exceptions, arrives on Monday, October 5. Objections are due by Tuesday, October 20.',
        hand: [
          { at: 'Mon Oct 5, 09:00', who: 'sh_title', text: 'Sends the commitment with its Schedule B.', doc: 'Title commitment' },
          { at: '10:00', who: 're_paralegal', spent: 1, text: 'Lists the 14 exceptions and pulls the recorded copies.', doc: 'Exception documents' },
          { at: 'Tue Oct 6, 09:00', who: 're_sr_assoc', spent: 4, text: 'Reads them all. A utility easement runs along the back and is harmless.' },
          { at: 'Wed Oct 7, 13:00', who: 're_clerk', spent: 1.5, text: 'Plots them and says the boundary ends 30 feet short of Foundry Lane.', doc: 'Legal description check' },
          { at: 'Thu Oct 8, 09:00', who: 're_sr_assoc', spent: 1.5, text: 'Confirms it: the gate opens onto a neighbor\'s strip with no recorded right to cross.', doc: 'Title and survey summary' },
          { at: 'Fri Oct 9, 11:00', who: 're_partner', spent: 1, text: 'Objects and requires a recorded access easement before closing.', doc: 'Title objection letter' }
        ],
        ai: [
          { at: 'Mon Oct 5, 09:00', who: 'ai', text: 'Links the 14 exceptions to their documents and places them on the survey.' },
          { at: '09:12', who: 'ai', text: 'Drafts objections to two old liens and requests a zoning endorsement. Access does not appear.' },
          { at: 'Tue Oct 6, 09:00', who: 're_clerk', spent: 1, text: 'Reads the deed description against the survey and finds the 30-foot gap.', doc: 'Legal description check' },
          { at: '11:00', who: 're_sr_assoc', spent: 2, text: 'Reads the exceptions, finds no right to cross and asks for an access endorsement.', doc: 'Endorsement request' },
          { at: 'Wed Oct 7, 10:00', who: 're_partner', spent: 1, text: 'Adds the access demand and signs.', doc: 'Title objection letter' }
        ],
        decision: 'The client does not close without a recorded easement over the strip. The seller answers that trucks have crossed it for years, but habit is not a right the next neighbor must honor. No exception warned of it, because Schedule B lists burdens on the land, not things the land lacks.',
        result: [
          ['Gap in access found', 'Wed Oct 7', 'Tue Oct 6'],
          ['Days left to object after the letter', '11', '13']
        ]
      },
      wrong: [
        { what: 'An easement is placed in the wrong spot on the survey.', seen: 'When the client\'s architect finds a pipe where the new loading dock should go.', then: 'The surveyor is asked to plot it on the ground, and the earlier advice is corrected in writing.' },
        { what: 'The objection date passes.', seen: 'When the seller refuses a late objection, with the contract on their side.', then: 'The date goes into the calendar the day the contract is signed, with a warning a week ahead.' }
      ],
      words: [
        ['Title commitment', 'The title company\'s offer to insure, with its conditions and exceptions.'],
        ['Easement', 'A right to use somebody else\'s land for a set purpose, such as access.'],
        ['Survey', 'A measured drawing of boundaries, buildings and visible uses of the land.'],
        ['Endorsement', 'Added coverage that changes what the title policy insures.']
      ],
      real: [
        {
          who: 'Bird & Bird',
          year: '2015 to 2017',
          went: 'badly',
          did: 'This international law firm held a planning search report about a London property of £26 million that its client was buying, but did not tell the client what it showed, including a major development nearby.',
          result: 'The High Court found the firm negligent, and the appeals court agreed in 2017 that a proper summary would have revealed the development and that the buyer would have pulled out.',
          by: 'England\'s appeals court, reported by the Law Gazette in May 2017',
          kind: 'court',
          url: 'https://www.lawgazette.co.uk/practice/bird-and-bird-loses-negligence-appeal-over-26m-property/5061010.article'
        }
      ]
    },

    loan_docs: {
      about: [
        'A lender has approved a commercial mortgage loan and written its terms on a few pages. The firm turns them into the loan agreement, the note, the mortgage and the guaranty, checks who may sign for the borrower and what already weighs on the property, and clears the money to go out.',
        'The lender will not read the documents again until something goes wrong. Then each word is tested by people who gain if it fails. A wrong amount or a wrong name can leave the lender holding a promise with no property behind it.'
      ],
      hand: [
        'The lender\'s own forms, in their current version. A copy saved from the last closing may miss a change the lender made since.',
        'One figure appears in several documents under different names: principal, maximum amount, guaranteed amount. Each is typed separately.',
        'Numbers and defined terms are read across the set. Matching shows that the documents agree with each other, not that they do what the lender wants.',
        'Resolutions, the company\'s exact registered name and searches for liens and judgments. A lien found late has to be paid or released before funding.',
        'Insurance, certificates, signatures and releases, each from a different person. Funding waits for the last one.',
        'The borrower\'s counsel states what they will stand behind. Exceptions buried in the opinion matter more than its first page.'
      ],
      ai: [
        'All documents are filled from the term sheet. A term that the form has no blank for can end up in one document and not in the others.',
        'Every amount and date is compared across the set. It reports conflicts, not a protection that is simply absent.',
        'Signing authority, missing resolutions and existing liens are summarized. A person opens each lien to see whether it was paid.',
        'Covenants and cure periods are bargained and drafted by hand, and each document is read for what it secures.',
        'The partner clears funding, because after the wire the borrower has no reason left to sign a correction.'
      ],
      example: {
        title: 'The roof money the mortgage left out',
        start: 'Kordell Savings lends Tessaro Holdings $4,800,000 against a warehouse and may advance $600,000 more for a new roof next spring. The term sheet arrives on Monday, November 16, and the closing is set for Tuesday, December 1.',
        hand: [
          { at: 'Mon Nov 16, 09:00', who: 'sh_client', text: 'Sends the approved terms to the partner.', doc: 'Loan term sheet' },
          { at: '10:00', who: 're_sr_assoc', spent: 1, text: 'Pulls the lender\'s four forms.' },
          { at: '11:00', who: 're_sr_assoc', spent: 6, text: 'Types in parties and terms. The roof advance goes into the loan agreement.' },
          { at: 'Tue Nov 17, 10:00', who: 're_sr_assoc', spent: 5, text: 'Checks amounts: note and mortgage both say $4,800,000.', doc: 'Draft loan documents' },
          { at: 'Wed Nov 18, 09:00', who: 're_paralegal', spent: 5, text: 'Runs searches and finds a contractor\'s lien.', doc: 'Lien search report' },
          { at: 'Nov 19 to Nov 27', who: 're_paralegal', spent: 6, text: 'Builds the checklist and chases deliverables, including the lien release.' },
          { at: 'Mon Nov 30, 09:00', who: 're_counsel', spent: 3, text: 'While preparing the closing statement, asks what secures the roof money. The mortgage secures only the note.', doc: 'Borrower authority and lien review' },
          { at: 'Tue Dec 1, 14:00', who: 're_paralegal', text: 'Sends the corrected, signed mortgage for recording.', doc: 'Mortgage for recording' }
        ],
        ai: [
          { at: 'Mon Nov 16, 10:00', who: 'ai', text: 'Fills all four documents and reports no conflicting amounts.' },
          { at: '10:20', who: 'ai', text: 'Summarizes the searches and lists the contractor\'s lien as open.' },
          { at: 'Tue Nov 17, 09:00', who: 're_sr_assoc', spent: 9, text: 'Reads what each document secures and adds future advances up to $5,400,000 to the mortgage.', doc: 'Draft loan documents' },
          { at: 'Wed Nov 25, 16:00', who: 'sh_opposing', text: 'Returns comments on covenants and cure periods.', doc: 'Borrower comments' },
          { at: 'Mon Nov 30, 14:00', who: 're_partner', spent: 3, text: 'Approves the set and clears funding once the lien release is in.' },
          { at: 'Tue Dec 1, 14:00', who: 're_paralegal', text: 'Sends the signed mortgage for recording.', doc: 'Mortgage for recording' }
        ],
        decision: 'The mortgage is changed to secure later advances up to $5,400,000 in total. Without that sentence the $600,000 for the roof could have ranked behind a lien filed in between, or gone unsecured. One sentence before closing costs little. After the wire, Kordell would have had to ask Tessaro for it as a favor.',
        result: [
          ['Gap in the security found', 'Mon Nov 30', 'Tue Nov 17'],
          ['First full draft set', 'Tue Nov 17', 'Mon Nov 16']
        ]
      },
      wrong: [
        { what: 'The borrower\'s name differs from the state register.', seen: 'When a later lender searches the register\'s exact name and does not find the earlier filing.', then: 'The name is copied from the state\'s certificate, and a test search is run after filing.' },
        { what: 'A document is signed by somebody without authority.', seen: 'When the borrower\'s counsel cannot give a clean opinion, or later in a dispute.', then: 'A resolution naming the signer is obtained before closing, never promised for afterward.' }
      ],
      words: [
        ['Note', 'The borrower\'s signed promise to repay, with rate and dates.'],
        ['Mortgage', 'The document that pledges the property for the debt.'],
        ['Future advance', 'Money lent later that the same mortgage is meant to secure.'],
        ['Lien', 'A claim against property that must be paid before others further back.']
      ],
      real: [
        {
          who: 'Hastings State Bank',
          year: '2010',
          went: 'badly',
          did: 'In this case decided in 2010, a Nebraska bank filed public notice of its security under the borrower\'s registered name followed by its trade name. Two later lenders filed under the registered name alone, and their searches did not show the bank.',
          result: 'The bankruptcy court and then the appeal panel held the added trade name seriously misleading. That left the bank\'s security unperfected, so it lost its place ahead of the later lenders.',
          by: 'Bankruptcy Appellate Panel of the Eighth Circuit, summarized by Iowa State University\'s Center for Agricultural Law and Taxation',
          kind: 'court',
          url: 'https://www.calt.iastate.edu/article/court-says-security-interest-seriously-misleading-even-though-filed-financing-statement'
        }
      ]
    },

    doc_review: {
      about: [
        'The other side has asked for documents, and the client has handed over mailboxes, chats and shared drives. Each document must be judged: does it answer a request, is it privileged, does it matter to the case? What answers and is not privileged gets a number and goes out.',
        'This is the largest bill in most lawsuits. Documents missed can end in court orders and a repeat review. A privileged memo or a list of social security numbers sent by mistake cannot really be called back.'
      ],
      hand: [
        'Search terms and date ranges cut the pile before anybody reads. A term nobody thought of, such as a nickname, removes documents that are then never seen.',
        'A written protocol says what counts, with examples. It is tried on a small batch first, and the questions from that round usually rewrite half a page.',
        'A contract attorney reads about one document a minute, for weeks. Fatigue and different habits mean two people can code the same chat in two ways.',
        'Privileged and hot documents are read again by somebody more senior. Forwarded chains are the trap: advice from counsel may sit three messages down.',
        'Every withheld document gets a line with date, author, recipients and reason, written so that the reason shows without giving away the advice.',
        'Redactions are drawn and checked, pages numbered and the load file built. A redaction that only covers the image can leave the text searchable underneath.'
      ],
      ai: [
        'The protocol becomes the instruction, tried on samples until lawyers agree with the answers. A word the crew uses and the protocol lacks is a word the software may not connect.',
        'Each document gets a code, a written reason and the passage behind it. A wrong reason reads as smoothly as a right one.',
        'It flags likely privilege and drafts log lines. Whether a manager with a law degree was giving legal advice is not something it may decide.',
        'Attorneys draw a random sample, also from the discarded pile, and count what was missed. Every privilege call is theirs.',
        'The partner signs that the search was reasonable, and may have to show a judge how it was tested and what was fixed.'
      ],
      example: {
        title: 'What the night shift called Line 2',
        start: 'A customer sues Selmont Adhesives over glue that failed, made on the second mixing line. After search terms, 10,000 messages and files remain. The protocol asks for anything about "Line 2" or "mixer 2". The night crew, it turns out, never calls it that in chat.',
        hand: [
          { at: 'Mon Mar 2', who: 'sh_client', text: 'Delivers the mailboxes, chats and drives of nine employees.', doc: 'Collected custodian data' },
          { at: 'Tue Mar 3', who: 'disc_analyst', spent: 8, text: 'Processes the data and cuts it to 10,000 documents.' },
          { at: 'Mar 4 to 5', who: 'lit_sr_assoc', spent: 16, text: 'Writes the protocol and trains the review team.', doc: 'Review protocol' },
          { at: 'Mar 9 to 31', who: 'disc_reviewer', spent: 130, text: 'Code every document. In the first week somebody asks who "the old lady" is, and learns it is Line 2.', doc: 'Review batch' },
          { at: 'Apr 1 to 3', who: 'disc_reviewer', spent: 22, text: 'Review the privileged and hot documents a second time.' },
          { at: 'Apr 6 to 7', who: 'disc_reviewer', spent: 16, text: 'Write the log of withheld documents.', doc: 'Privilege log' },
          { at: 'Wed Apr 8', who: 'disc_pm', spent: 8, text: 'Redacts, numbers and sends the set.', doc: 'Document production' }
        ],
        ai: [
          { at: 'Mar 3 to 4', who: 'lit_sr_assoc', spent: 8, text: 'Writes the protocol and tunes it on test samples.', doc: 'Review protocol' },
          { at: 'Thu Mar 5, 09:00', who: 'ai', text: 'Codes all 10,000: 1,900 responsive, 8,100 not. Chats about "the old lady" overheating are set aside as talk about a relative.' },
          { at: 'Fri Mar 6, 09:00', who: 'disc_reviewer', spent: 8, text: 'Reads a random 500 of the 8,100 and finds six that matter, every one about the old lady.', doc: 'Review batch' },
          { at: 'Mon Mar 9, 09:00', who: 'lit_sr_assoc', spent: 2, text: 'Confirms the nickname with the client and adds it to the protocol.', doc: 'Review protocol' },
          { at: '11:00', who: 'ai', text: 'Recodes the set, finds 88 more responsive documents and flags likely privilege.' },
          { at: 'Mar 10 to 11', who: 'disc_reviewer', spent: 8, text: 'Draws a fresh 500 from the discarded pile. One marginal document turns up.' },
          { at: 'Mar 12 to 17', who: 'disc_reviewer', spent: 20, text: 'Checks every privilege call and finishes the log.', doc: 'Privilege log' },
          { at: 'Wed Mar 18', who: 'disc_pm', spent: 2, text: 'Reports the two samples to the partner.', doc: 'Validation report' },
          { at: 'Thu Mar 19', who: 'lit_partner', spent: 2, text: 'Reads how the gap was found and closed, and certifies.', doc: 'Validation report' }
        ],
        decision: 'The partner does not certify the first run. Six misses in 500 point to roughly 100 across the discarded pile, and they all have one cause, so reading a few more would not fix it. The protocol gets the nickname, the whole set is coded again and a new sample is drawn before anything goes out.',
        result: [
          ['Nickname understood', 'in the first week', 'on the second day of checks'],
          ['Ready to produce', 'April 8', 'March 19']
        ]
      },
      wrong: [
        { what: 'A privileged document goes to the other side.', seen: 'When it shows up as an exhibit, or when a reviewer spots its twin later.', then: 'Counsel writes at once to claw it back under the court order or agreement, if there is one.' },
        { what: 'A whole kind of document is never reviewed: voice notes, pictures, an export that did not open.', seen: 'When the other side produces a copy the client should have had.', then: 'The source is processed, reviewed and produced late, with an explanation to the court if it asks.' }
      ],
      words: [
        ['Protocol', 'The written rules that say what reviewers look for and how to code it.'],
        ['Responsive', 'Falling under one of the other side\'s requests, whether it helps or hurts.'],
        ['Privilege log', 'The list of documents held back, with the legal reason for each.'],
        ['Claw back', 'To demand the return of a privileged document that was sent by mistake.']
      ],
      real: [
        {
          who: 'Serious Fraud Office',
          year: '2018',
          went: 'well',
          did: 'This British prosecutor used a software robot in its four-year bribery investigation of Rolls-Royce to search the documents for material protected by legal privilege.',
          result: 'The robot did this 2,000 times faster than a human could. The office then planned to widen its use of AI in document work.',
          by: 'Computer Weekly, April 2018',
          kind: 'press',
          url: 'https://www.computerweekly.com/news/252438919/SFO-expands-use-of-AI-after-successful-trial-in-Rolls-Royce-investigation'
        },
        {
          who: 'Wells Fargo',
          year: '2017',
          went: 'badly',
          did: 'An outside lawyer for this American bank answered a subpoena with documents reviewed in a vendor\'s software. In a sworn statement, the lawyer said the screen showed only part of the set and planned redactions were never made.',
          result: 'Confidential data on tens of thousands of the bank\'s wealthiest clients, including Social Security numbers, went out. Courts barred further release.',
          by: 'ABA Journal, July 2017',
          kind: 'press',
          url: 'https://www.abajournal.com/news/article/lawyers_e_discovery_error_led_to_release_of_confidential_wells_fargo_client'
        }
      ]
    },

    docketing: {
      about: [
        'Every time a court signs an order or a party files something, a notice lands by email. A docketing specialist reads it, works out which dates it creates, puts them on the calendar with reminders and gets a lawyer to confirm each one.',
        'Court dates do not forgive. A reply filed a day late may be ignored, an appeal filed late is usually lost for good. The trouble hides in the gap between what a rule normally says and what this judge wrote this time.'
      ],
      hand: [
        'The email has a one-line label and a link. The label is typed by a court clerk and is sometimes wrong, so the document itself is opened and saved.',
        'The whole order is read, footnotes included. Dates come as calendar days, or as "14 days after" something that has not happened yet.',
        'Federal rules, the court\'s local rules and the judge\'s standing orders all apply. Weekends, holidays and the way the paper was served move the result.',
        'Each date gets the matter, the rule behind it, the responsible lawyer and reminders, usually at two weeks and three days.',
        'A second person counts again without looking first at the answer. The case team gets the dates and often replies only when one is wrong.',
        'A filing counts when the court accepts it. The specialist matches the receipt with its time stamp and saves the stamped copy.'
      ],
      ai: [
        'It watches the dockets and matches each new filing to a matter. A notice that never came, or sits under an old case number, still needs a person to notice.',
        'It pulls out dates and triggering events. A sentence that changes a period without naming a date can slip past.',
        'The rules engine counts from the court\'s rules. It applies the usual period unless somebody or something tells it that this judge changed it.',
        'The specialist reads each entry against the order, footnotes and all, and against the judge\'s standing orders before releasing it.',
        'The attorney confirms the date and owns it. An unconfirmed date within three days goes to the Head of Litigation.'
      ],
      example: {
        title: 'Footnote two',
        start: 'On Wednesday, June 3, a federal judge grants the other side more time to oppose a motion that the firm filed for Mendicott Freight: until June 17. The local rule gives 14 days to reply. Footnote two of the order gives seven.',
        hand: [
          { at: 'Wed Jun 3, 16:12', who: 'sh_court', text: 'Enters the order. The email label reads "Order on motion for extension".', doc: 'Scheduling order' },
          { at: 'Thu Jun 4, 08:30', who: 'disc_docket', spent: 3, text: 'Opens the notice and saves the order.', doc: 'Scheduling order' },
          { at: '08:33', who: 'disc_docket', spent: 8, text: 'Reads all three pages and finds the footnote: reply within seven days.' },
          { at: '08:41', who: 'disc_docket', spent: 7, text: 'Counts from June 17: the reply is due Wednesday, June 24, not July 1.' },
          { at: '08:48', who: 'disc_docket', spent: 5, text: 'Enters the date with reminders.' },
          { at: '08:53', who: 'disc_docket', spent: 2, text: 'Emails the case team.', doc: 'Deadline confirmation request' },
          { at: '09:30', who: 'disc_paralegal_mgr', spent: 3, text: 'Counts the date a second time and agrees.' },
          { at: '09:35', who: 'disc_docket', spent: 2, text: 'Files the stamped copy of the order in the matter.' }
        ],
        ai: [
          { at: 'Wed Jun 3, 16:12', who: 'sh_court', text: 'Enters the order on the court docket.', doc: 'Scheduling order' },
          { at: '16:13', who: 'ai', text: 'Matches it to the Mendicott matter and reads the new date for the opposition, June 17.' },
          { at: '16:14', who: 'ai', text: 'Drafts two calendar entries, with the reply on July 1 under the local rule.' },
          { at: 'Thu Jun 4, 08:30', who: 'disc_docket', spent: 8, text: 'Reads the order against the drafts, finds footnote two and moves the reply to June 24.', doc: 'Deadline confirmation request' },
          { at: '09:15', who: 'lit_assoc', spent: 3, text: 'Opens the footnote and confirms June 24.', doc: 'Deadline confirmation request' }
        ],
        decision: 'June 24 goes on the calendar. A judge may set a shorter period than the local rule, and the order in the case wins over the general rule. The July 1 in the draft came from the local rule, which this order replaced for this one reply. Nobody asks the judge for the missing week: the reply can be written in time.',
        result: [
          ['First date drafted', 'June 24', 'July 1'],
          ['Right date confirmed', 'June 4, morning', 'June 4, morning']
        ]
      },
      wrong: [
        { what: 'A deadline is missed.', seen: 'When the other side points it out, or when somebody asks where the draft is.', then: 'The partner asks the court for more time at once, explains why, and tells the client and the firm\'s insurer as required.' },
        { what: 'A date moves and the calendar keeps the old one.', seen: 'At the weekly docket report, if somebody reads it against the newest order.', then: 'Every date that hangs on the old one is counted again, not only the one that moved.' }
      ],
      words: [
        ['Docket', 'The court\'s running list of everything filed and ordered in a case.'],
        ['Local rules', 'Extra rules of one court, on top of the national ones.'],
        ['Standing order', 'Instructions one judge applies to all cases on their list.'],
        ['Reply', 'The last written answer of the side that made the motion.']
      ],
      real: [
        {
          who: 'AT&T',
          year: '2015',
          went: 'badly',
          did: 'Lawyers for this American phone company relied on court email notices whose labels spoke of motions to seal. The orders behind the links had rejected all its requests after trial, which started the 30-day period to appeal.',
          result: 'The appeal of a $40 million judgment was lost. The appeals court noted that the notices went to 18 lawyers at two law firms, who could have opened the orders.',
          by: 'U.S. Court of Appeals for the Federal Circuit, reported by the ABA Journal in March 2015',
          kind: 'press',
          url: 'https://www.abajournal.com/news/article/oops_mislabeled_docket_notices_dont_excuse_blown_deadline_in_40m_appeal_app'
        }
      ]
    },

    trial_binder: {
      about: [
        'The pretrial order sets a day when both sides swap lists of the exhibits and the testimony they plan to use. Paralegals collect the documents, number them, describe them, mark passages from depositions and build binders for the witnesses, the judge and the lawyers.',
        'In court a number stands for exactly one document. If the list, the binder and the outline disagree, a lawyer hands a witness the wrong paper in front of the jury, or finds that the right one was never listed and may not come in.'
      ],
      hand: [
        'Candidates come from the chronology, the depositions and the motions. The same contract turns up as draft, signed scan and email attachment, and somebody has to pick.',
        'Numbers, dates, descriptions and Bates ranges are typed one line per exhibit. A description that argues the case draws an objection.',
        'Passages are marked by page and line from each transcript. A cut that starts after the question leaves an answer that means nothing.',
        'The other side objects exhibit by exhibit: hearsay, relevance, not authentic. A spreadsheet keeps track of what was answered, dropped or left for the judge.',
        'Each set is printed, tabbed and indexed. One swapped exhibit means opening every binder, and a missed one shows up in the courtroom.'
      ],
      ai: [
        'It builds the list from tagged documents and writes neutral descriptions. Two near copies of one contract look like one document, and the version cited most may win.',
        'It proposes passages for each fact. It does not know which answer counsel would rather not have read aloud.',
        'A change to one exhibit updates list and links at once. That spreads a wrong version as fast as a right one.',
        'What to show, what to hold back for cross-examination and which fight over admissibility is worth having are choices of the trial team.',
        'The paralegal opens every exhibit, looks at signatures, pages and redactions, and compares it with the list before anything is printed for court.'
      ],
      example: {
        title: 'Two contracts with one title',
        start: 'Drayholt Systems, the firm\'s client, is sued for ending a service contract on short notice. Trial is set for November 16. The record holds two files named "Services Agreement, final": one allows an exit on 30 days, the other on 90. Drayholt gave 45.',
        hand: [
          { at: 'Mon Sep 28, 09:00', who: 'lit_sr_assoc', spent: 4, text: 'Lists the documents and testimony wanted, witness by witness.', doc: 'Exhibit selection memo' },
          { at: 'Sep 29 to 30', who: 'disc_paralegal', spent: 8, text: 'Collects the candidates and finds both agreements.' },
          { at: 'Oct 1 to 5', who: 'disc_paralegal', spent: 16, text: 'Types the list. The 30-day file has no signatures, so the signed 90-day one goes in.', doc: 'Draft exhibit list' },
          { at: 'Oct 6 to 8', who: 'disc_paralegal', spent: 14, text: 'Marks testimony by page and line.', doc: 'Deposition designations' },
          { at: 'Fri Oct 16', who: 'lit_sr_assoc', text: 'Serves the exhibit list on the other side.', doc: 'Trial exhibit list' },
          { at: 'Fri Oct 30', who: 'sh_opposing', text: 'Objects to 37 items.', doc: 'Objections to exhibits' },
          { at: 'Nov 2 to 3', who: 'disc_paralegal', spent: 8, text: 'Logs each objection against its exhibit and pages.' },
          { at: 'Nov 9 to 11', who: 'disc_paralegal', spent: 10, text: 'Prints, tabs and indexes the binders.', doc: 'Trial binder' }
        ],
        ai: [
          { at: 'Mon Sep 28, 09:00', who: 'ai', text: 'Builds a list of 212 exhibits and proposes designations. Exhibit 14 is the 30-day file, cited most often in the chronology.' },
          { at: 'Sep 29 to 30', who: 'lit_sr_assoc', spent: 8, text: 'Chooses exhibits and passages and decides what to hold back.', doc: 'Exhibit selection memo' },
          { at: 'Oct 1 to 5', who: 'disc_paralegal', spent: 10, text: 'Opens every exhibit and sees that number 14 has no signatures, while a signed copy says 90 days.' },
          { at: 'Tue Oct 6, 09:00', who: 'lit_sr_assoc', spent: 1, text: 'Lists the signed agreement as number 14 and takes the draft off.' },
          { at: '10:05', who: 'ai', text: 'Replaces the file and relinks outlines and binders.' },
          { at: 'Mon Nov 2', who: 'lit_sr_assoc', spent: 3, text: 'Decides which objections to answer and which exhibits to drop.', doc: 'Objections to exhibits' },
          { at: 'Nov 9 to 10', who: 'disc_paralegal', spent: 4, text: 'Checks and prepares the courtroom copies.', doc: 'Trial binder' }
        ],
        decision: 'The signed agreement goes on the list, though it is the worse one for the client: 45 days is short of 90. The draft was never agreed. Listing it as the contract would mislead the court, and the other side holds the signed copy. The defense shifts to whether Drayholt had cause to leave early.',
        result: [
          ['Unsigned version caught', 'while typing the list', 'on the exhibit check'],
          ['Binders ready', 'November 11', 'November 10']
        ]
      },
      wrong: [
        { what: 'A redaction can still be read.', seen: 'By a reporter or the other side, once the exhibit is public.', then: 'The firm asks the court to seal or swap the file and tells the client, though what was read stays read.' },
        { what: 'An exhibit was left off the list.', seen: 'When the lawyer reaches for it and the other side objects.', then: 'The team asks leave to add it late, which the judge may refuse.' }
      ],
      words: [
        ['Exhibit list', 'The numbered list of documents and objects a side may show at trial.'],
        ['Designation', 'A marked passage of earlier testimony that a side plans to read in court.'],
        ['Bates range', 'The stamped page numbers that a document covers, used to find exactly that copy.'],
        ['Objection', 'A stated reason why the court should not let an item in.']
      ],
      real: [
        {
          who: 'Sony',
          year: '2023',
          went: 'badly',
          did: 'In a U.S. court fight over Microsoft buying Activision Blizzard, a Sony document was filed with secrets blacked out by marker pen. After scanning, the text shone through. Who did the redacting was left open.',
          result: 'Readers could make out that one game cost $212 million to develop and another $220 million. The file was later taken off the server.',
          by: 'PC Gamer, June 2023',
          kind: 'press',
          url: 'https://www.pcgamer.com/sony-ftc-microsoft-redacted-document'
        }
      ]
    },

    research_memo: {
      about: [
        'A client asks a question that sounds simple: can this clause be enforced? A partner passes it down, and an associate, often with a librarian, finds the statutes and cases, reads them and writes a memo with a short answer and the reasons. The partner turns it into advice.',
        'The client acts on that advice. If the memo misses a statute or relies on a case that has been overruled, a company may sue a former executive and pay that person\'s lawyers. If it takes three days, the executive has already started elsewhere.'
      ],
      hand: [
        'The question is cut into issues: which state\'s law, which clause, what remedy. The facts that decide the choice of law are often not in the question.',
        'Databases, statutes and treatises are searched with several wordings. Secondary sources give the map, but they can be a year behind the legislature.',
        'Each leading case is read, not just its summary, and run through the citator. A case can be good law on one point and overruled on another.',
        'The short answer comes first and has to commit: likely, unlikely, or depends on one named fact. Writing it often exposes a hole in the research.',
        'Citations are checked and the memo goes to the partner, who usually has one question that sends the associate back to a source.'
      ],
      ai: [
        'It plans and runs the searches across cases, statutes and practice guides. Its plan rests on the facts it was given.',
        'It reads the authorities and checks later treatment. Whether a new letter counts as a new agreement is a legal judgment that it can raise but not settle.',
        'Each sentence of the draft links to a source. A short answer can be well supported and still rest on a missing fact.',
        'A lawyer opens every source and reads the passage, then asks what changed since the papers that came with the question were signed.',
        'The partner fits the answer to the client: what the executive signed, what a lawsuit would cost and what the company really needs to protect.'
      ],
      example: {
        title: 'The promotion letter',
        start: 'On Monday, November 2, Sorrelby Analytics asks whether it can stop Delphine Marchetti, a departing sales executive in Minnesota, from joining a competitor for twelve months. It attaches Marchetti\'s 2021 contract, which chooses Delaware law and contains a non-compete.',
        hand: [
          { at: 'Mon Nov 2, 09:00', who: 'sh_client', text: 'Sends the question with the 2021 contract.', doc: 'Client question' },
          { at: '10:00', who: 'lit_assoc', spent: 0.5, text: 'Sets out the issues and asks the client for every paper signed since 2021.', doc: 'Research assignment' },
          { at: '10:30', who: 'lit_assoc', spent: 2, text: 'Searches Delaware cases and the Minnesota statute.' },
          { at: '12:30', who: 'sh_client', text: 'Sends a 2024 promotion letter that states the non-compete again, signed by both.' },
          { at: '13:00', who: 'know_librarian', spent: 1, text: 'Verifies the sources and notes that Minnesota voids non-competes agreed from July 1, 2023.', doc: 'Source pack' },
          { at: '14:00', who: 'lit_assoc', spent: 2.5, text: 'Reads the leading cases and the statute in full.' },
          { at: 'Tue Nov 3, 09:00', who: 'lit_assoc', spent: 2, text: 'Writes the memo: the restated clause is very likely void.' },
          { at: '11:00', who: 'lit_assoc', spent: 1, text: 'Checks each citation and sends it.', doc: 'Research memo' }
        ],
        ai: [
          { at: 'Mon Nov 2, 09:00', who: 'sh_client', text: 'Sends the question with the 2021 contract.', doc: 'Client question' },
          { at: '10:00', who: 'ai', text: 'Researches and drafts: the Minnesota ban does not reach a 2021 agreement, so Delaware law likely enforces it.' },
          { at: '11:00', who: 'lit_assoc', spent: 2, text: 'Opens each source. All are real and say what the draft says.' },
          { at: '13:00', who: 'lit_assoc', spent: 0.5, text: 'Asks the client for every later paper and gets the 2024 promotion letter.' },
          { at: '14:00', who: 'ai', text: 'Redrafts with the letter and marks the open point: whether restating the clause made a new agreement.' },
          { at: '15:00', who: 'lit_partner', spent: 1, text: 'Judges that it did and advises against suing on the non-compete.', doc: 'Advice letter' }
        ],
        decision: 'Sorrelby is told not to enforce the non-compete. The letter of 2024 restates it after the ban took effect, and Minnesota law protects someone who lives and works there despite the Delaware clause. The duties on confidential information and customer solicitation are outside the ban, so the firm writes to Marchetti about those only.',
        result: [
          ['Written answer ready', 'memo, November 3', 'advice, November 2'],
          ['First short answer', 'very likely void', 'likely enforceable']
        ]
      },
      wrong: [
        { what: 'A source does not exist or does not say what the memo claims.', seen: 'When somebody opens it, ideally before the partner does.', then: 'The point is researched again from the database, and the other citations in the draft are checked from scratch.' },
        { what: 'The law changes after the memo is filed away and the old answer is reused.', seen: 'When a citator flags a case, or a client gets a surprise.', then: 'The memo gets a date and a warning, and the issue is checked again before reuse.' }
      ],
      words: [
        ['Non-compete', 'A promise not to work for a competitor for some time after leaving.'],
        ['Solicitation', 'Going after a former employer\'s customers or staff, which a separate promise can forbid.'],
        ['Choice of law', 'The clause saying which state\'s law governs a contract.'],
        ['Good law', 'A case or statute that still applies and has not been overruled or repealed.']
      ],
      real: [
        {
          who: 'Deloitte',
          year: '2025',
          went: 'badly',
          did: 'This consulting firm delivered a review of a welfare penalty system to an Australian government department, written partly with generative AI. A university researcher found invented references and a made-up quote from a Federal Court judgment.',
          result: 'The firm agreed to repay the final installment of its AU$440,000 contract. The corrected report dropped more than a dozen bogus references, while the department said its recommendations stood.',
          by: 'The Register, October 2025',
          kind: 'press',
          url: 'https://www.theregister.com/2025/10/06/deloitte_ai_report_australia/'
        }
      ]
    },

    precedent_bank: {
      about: [
        'The firm keeps model agreements that lawyers start from. After deals close, or when the law changes, a knowledge lawyer collects what was actually signed, strips out names and prices, compares it with the model and proposes what should become the new standard. A practice head approves it.',
        'A model is copied into deal after deal, so one weak sentence travels into dozens of signed contracts. Without upkeep, associates take whatever their last deal used, including concessions that one client made for one reason nobody remembers.'
      ],
      hand: [
        'Partners answer late or name the deal they are proud of. The deals that went badly, which teach more, are rarely offered.',
        'A matter folder holds dozens of drafts with names like "final v3". The signed version may be a scan that exists only in an email.',
        'Names hide in footers, defined terms, file properties and the name of a street. One left behind tells a future client about another client\'s deal.',
        'A difference can be a better idea or a lost argument. The text does not say which, so the lawyer goes back to who asked for it and why.',
        'The drafting note says when to use a clause and what to concede. Without it the next associate cannot tell the standard from the fallback.'
      ],
      ai: [
        'Signed versions are picked out by signatures and dates and tagged by deal type. An amendment signed later can be missed.',
        'Names, prices and addresses are removed. A rare business can still be recognized from its description, so a person reads the result.',
        'Clauses are lined up and ranked by how often a departure recurs. Frequency counts signatures, not whose interest the wording served.',
        'The knowledge lawyer decides what becomes standard and writes why. This needs the history of each deal, which the stripped copy no longer shows.',
        'Lawyers will treat the model as the firm\'s advice, so a practice head puts their name under it.'
      ],
      example: {
        title: 'Seven of nine said twelve months',
        start: 'The model purchase agreement gives a buyer 18 months to claim for a broken warranty. Nine deals have closed since its last update, and seven of them say 12 months. The update starts on Monday, October 5.',
        hand: [
          { at: 'Mon Oct 5, 09:00', who: 'know_km_attorney', spent: 1, text: 'Asks the partners which clauses are worth keeping.' },
          { at: 'Mon Oct 12, 10:00', who: 'corp_paralegal', text: 'Sends the signed agreements partners named.', doc: 'Closed deal documents' },
          { at: 'Tue Oct 13, 09:00', who: 'know_km_attorney', spent: 3, text: 'Finds the remaining final versions among the drafts.' },
          { at: 'Wed Oct 14, 09:00', who: 'know_analyst', spent: 3, text: 'Removes names and prices and notes which side the firm was on.', doc: 'Anonymized precedent' },
          { at: 'Mon Oct 19, 09:00', who: 'know_km_attorney', spent: 3, text: 'Sees 12 months in seven deals, six of them for sellers.', doc: 'Clause comparison' },
          { at: 'Tue Oct 20, 10:00', who: 'know_km_attorney', spent: 2, text: 'Keeps 18 months and writes when 12 may be conceded.' },
          { at: 'Thu Oct 22, 16:00', who: 'corp_head', text: 'Approves the new model.', doc: 'Model form approval' }
        ],
        ai: [
          { at: 'Mon Oct 5, 09:00', who: 'ai', text: 'Picks nine signed versions out of 74 files and strips client names and prices.' },
          { at: '09:20', who: 'ai', text: 'Ranks the claim period first, with 12 months in seven of nine, and drafts a change to 12.' },
          { at: 'Tue Oct 6, 09:00', who: 'know_km_attorney', spent: 4, text: 'Looks up each matter. The firm acted for the seller in six of the seven.', doc: 'Clause comparison' },
          { at: 'Thu Oct 8, 15:00', who: 'corp_head', spent: 1, text: 'Keeps 18 months and approves the note on fallbacks.', doc: 'Model form approval' },
          { at: 'Fri Oct 9, 09:00', who: 'know_km_attorney', text: 'Tells the group what changed and what did not.', doc: 'Model form update notice' }
        ],
        decision: 'The model stays at 18 months, and 12 goes into the note as what a seller will ask for. The model is the opening position for a buyer. Six of the seven short periods were wins for the firm as seller\'s counsel, so adopting the most common wording would have handed every future buyer the other side\'s success.',
        result: [
          ['Model approved', 'Thu Oct 22', 'Thu Oct 8']
        ]
      },
      wrong: [
        { what: 'A client name survives in a footer or a definition.', seen: 'By an associate who opens the model, or worse, by another client.', then: 'The form is withdrawn at once, cleaned and reissued, and the General Counsel is told.' },
        { what: 'A clause stays although the law behind it has changed.', seen: 'When the other side strikes it and explains why.', then: 'Each clause that rests on a statute or case gets a named owner and a review date.' }
      ],
      words: [
        ['Model form', 'The firm\'s approved starting text for one kind of agreement.'],
        ['Precedent bank', 'The library of model forms, clauses and past examples.'],
        ['Drafting note', 'Advice beside a clause on when to use or change it.'],
        ['Fallback', 'Wording the firm may accept if the other side refuses the standard.']
      ],
      real: [
        {
          who: 'The sovereign bond market',
          year: '2011 to 2014',
          went: 'badly',
          did: 'Government bond contracts had carried the same "pari passu" clause for years, copied in varying wording, although hardly anybody could say what it meant. In 2011, New York courts began reading one version in a way the market rejected.',
          result: 'Although a market worth trillions of dollars was at risk, meaningful rewording did not start to appear until late 2014, the authors found.',
          by: 'Choi, Gulati and Scott, "The Black Hole Problem in Commercial Boilerplate", Duke Law Journal, 2017',
          kind: 'study',
          url: 'https://scholarship.law.columbia.edu/faculty_scholarship/1998'
        }
      ]
    },

    client_alert: {
      about: [
        'A court or regulator decides something that changes what many clients may do. The firm writes two pages that say what happened, whom it touches and what to do now, and sends them to the right people. A partner approves the legal position first.',
        'An alert is advertising that carries the firm\'s opinion. Sent late, it is ignored. Sent fast and too broad, it can frighten a client, mislead another and be quoted back by the lawyer on the other side of one of the firm\'s own cases.'
      ],
      hand: [
        'Feeds list hundreds of items. A ruling with a dull case name can matter more than the one in the news.',
        'The holding is often narrower than the first headline. The reader looks for the facts it turned on and whether it binds other courts.',
        'Industry is the easy test. Who has the same clause in a contract is something only the lawyers on those files know.',
        'Every case is looked up again, and the partner is asked between hearings. This is where days pass.',
        'Lists sit in personal address books. Somebody who asked to be left off is still on an old one.'
      ],
      ai: [
        'It reads more courts than a person can and flags by subject. Whether a ruling matters stays a guess until somebody reads it.',
        'The draft is quick and fluent, which is its risk: a narrow holding easily becomes a broad headline.',
        'It matches industries and open matters. It does not weigh what a recipient will think when the alert argues against them.',
        'The attorney puts the decision beside the draft, sentence by sentence, and cuts whatever the court did not say.',
        'A published view can be held against the firm\'s own client. Only the partner may decide whether to run that positional conflict.'
      ],
      example: {
        title: 'The alert that argued against our own client',
        start: 'On Tuesday, August 11, an appeals court rules that a landlord who kept taking rent after a default lost the right to end the lease, despite a clause saying nothing is waived. In another appeals district, the firm is arguing that exactly such a clause protects Bexholt Properties.',
        hand: [
          { at: 'Tue Aug 11, 08:30', who: 'know_librarian', spent: 0.5, text: 'Spots the ruling in the morning feeds.', doc: 'New decision notice' },
          { at: '09:30', who: 'know_km_attorney', spent: 1.5, text: 'Reads all 24 pages: the landlord had cashed seven months of rent without a word.' },
          { at: '11:30', who: 'know_km_attorney', spent: 0.5, text: 'Picks retail and office landlords as the readers.' },
          { at: 'Wed Aug 12, 09:00', who: 'know_km_attorney', spent: 2.5, text: 'Writes two pages under the headline: No-waiver clauses no longer protect landlords.' },
          { at: '14:00', who: 'know_intern', spent: 0.5, text: 'Looks up every cited case.', doc: 'Citation check list' },
          { at: '16:00', who: 'know_research_mgr', spent: 0.5, text: 'Confirms each case says what the draft claims.', doc: 'Verified authorities note' },
          { at: 'Thu Aug 13, 10:00', who: 're_head', spent: 0.5, text: 'Remembers the Bexholt appeal, strikes the headline and has the client phoned.', doc: 'Draft client alert' },
          { at: '14:00', who: 'know_km_attorney', spent: 0.3, text: 'Rewrites around the facts, adds contrary courts, drops Bexholt, builds the list and gets the partner\'s approval.', doc: 'Alert recipient list' },
          { at: 'Fri Aug 14, 10:00', who: 'intake_proposal', spent: 0.2, text: 'Loads the list and sends it.', doc: 'Client alert' }
        ],
        ai: [
          { at: 'Tue Aug 11, 07:00', who: 'ai', text: 'Flags the ruling and drafts an alert with the headline that no-waiver clauses no longer protect landlords.' },
          { at: '07:05', who: 'ai', text: 'Proposes 140 recipients, Bexholt among them.' },
          { at: '09:00', who: 'know_km_attorney', spent: 1, text: 'Checks the draft against the decision and cuts the headline: seven months of silent rent decided it.', doc: 'Draft client alert' },
          { at: '11:00', who: 'know_research_mgr', spent: 0.5, text: 'Verifies the authorities and adds two courts that ruled the other way.', doc: 'Verified authorities note' },
          { at: '15:00', who: 're_head', spent: 0.8, text: 'Has the Bexholt partner call the client first, then approves.' },
          { at: 'Wed Aug 12, 09:00', who: 'know_km_attorney', spent: 0.2, text: 'Confirms the list without Bexholt.', doc: 'Alert recipient list' },
          { at: '10:00', who: 'intake_proposal', text: 'Sends the alert to the list.', doc: 'Client alert' }
        ],
        decision: 'The alert goes out, but says only what the court held: a clause did not save a landlord who took rent for seven months without objecting. It names the courts that lean the other way and predicts nothing. Silence would have failed the other landlords, and the broad headline would have handed Bexholt\'s opponent a quotation.',
        result: [
          ['Alert sent', 'Fri Aug 14', 'Wed Aug 12']
        ]
      },
      wrong: [
        { what: 'A cited case has since been reversed or does not say what the alert claims.', seen: 'A client\'s in-house lawyer looks it up and writes back.', then: 'A correction goes to the same list, and the draft\'s sources are checked one by one.' },
        { what: 'The ruling is stayed or withdrawn after the alert has gone.', seen: 'An order in the docket a few weeks later.', then: 'A short follow-up goes out, and clients who had started to change leases are called.' }
      ],
      words: [
        ['No-waiver clause', 'A contract line saying that letting a breach pass once gives up no rights.'],
        ['Holding', 'What a court actually decided, as opposed to what it remarked.'],
        ['Positional conflict', 'Arguing one way for a client and publicly the opposite elsewhere.'],
        ['Authorities', 'The cases and laws cited to support what a text says.']
      ],
      real: [
        {
          who: 'Hogan Lovells',
          year: 'undated',
          went: 'well',
          did: 'This international law firm and its technology company run software that watches rules for clients, shaped to each client\'s sector and risks, with the firm\'s lawyers behind it.',
          result: 'The firm says a typical setup reads tens of thousands of documents a month and filters out more than 90% of irrelevant content. It does not say how many relevant items are missed.',
          by: 'Hogan Lovells, on its own website',
          kind: 'company',
          url: 'https://www.hoganlovells.com/en/case-studies/transforming-global-regulatory-compliance-with-eltemates-ai-powered-regulatory-pilot'
        }
      ]
    },

    time_entry: {
      about: [
        'Ashby Corrin sells hours, and an hour exists for billing only once a lawyer writes it down: which client, which matter, how long, and what was done. A litigation associate moves between several matters a day. The entries go to the billing team, which turns them into bills that clients read line by line.',
        'Whatever is not written down is given away. Whatever is written on the wrong matter is charged to the wrong company, together with a description of another client\'s business. Both mistakes are easiest to make days later, from memory.'
      ],
      hand: [
        'The lawyer goes back through sent mail, the calendar and the call log. A call taken on a personal phone or a question asked in a doorway leaves no trace, and after two days most lawyers cannot place it.',
        'The unit is a tenth of an hour. A two-minute email becomes 0.1, and a long stretch of work has to be split by matter, since one lump with several tasks is what clients call block billing and refuse.',
        '"Work on motion" comes back. The narrative must name the document and what was done to it, and some clients forbid words such as "review file" in their billing rules.',
        'Some billing systems read two numbers on every line, one for the stage of the case and one for the kind of work. The lawyer scrolls a long list, and a wrong pick can sink an otherwise good line.',
        'The firm wants time in by the next working day. Late entries show up on the missing time report, and a line sent back a week later means reconstructing the day a second time.'
      ],
      ai: [
        'It sees documents, mail, calendar and calls on firm devices, and takes the matter from where a file is kept or who is on the message. It does not see a personal phone.',
        'Each draft has a duration, a code and a sentence in the client\'s style. It is a draft: nothing reaches billing until the lawyer releases it.',
        'Block billing, forbidden words and missing codes are marked before submission. A correct entry on the wrong matter can pass every one of these checks.',
        'The lawyer reads the day the same evening, moves what sits on the wrong matter and adds what the tool could not see. Only the lawyer knows why a file was open.'
      ],
      example: {
        title: 'Two hours of work in last year\'s brief',
        start: 'On Wednesday, October 14, a litigation associate works 7.4 billable hours on three clients. For Yarrowfen Foods, the associate drafts a motion by adapting one filed last year for Oakenshaw Freight, and edits it for 1.8 hours in the Oakenshaw folder before saving a copy.',
        hand: [
          { at: 'Fri Oct 16, 17:00', who: 'lit_assoc', spent: 10, text: 'Rebuilds Wednesday from sent mail and calendar. A call taken in the car has vanished.' },
          { at: '17:10', who: 'lit_assoc', spent: 4, text: 'Splits the day: Yarrowfen 3.0 hours, Oakenshaw 1.0, Gorsebrook Supply 2.2.' },
          { at: '17:14', who: 'lit_assoc', spent: 6, text: 'Writes short narratives, such as "work on motion".' },
          { at: '17:20', who: 'lit_assoc', spent: 2, text: 'Picks task codes for Yarrowfen, which requires them.' },
          { at: '17:22', who: 'lit_assoc', spent: 1, text: 'Submits 6.2 hours, two days after the work.', doc: 'Daily time entries' },
          { at: 'Mon Oct 19, 11:00', who: 'fin_billing', text: 'Sends the motion line back as too vague for Yarrowfen.', doc: 'Time entry correction request' },
          { at: '11:30', who: 'lit_assoc', spent: 2, text: 'Rewrites the narrative and resubmits.', doc: 'Daily time entries' }
        ],
        ai: [
          { at: 'Wed Oct 14, 18:40', who: 'ai', text: 'Drafts the day: Yarrowfen 1.8 hours, Oakenshaw 3.0, Gorsebrook 2.3. The editing in the Oakenshaw folder went to Oakenshaw.' },
          { at: '18:41', who: 'ai', text: 'Flags nothing on the Oakenshaw line: the code is valid and the narrative is specific.' },
          { at: '18:50', who: 'lit_assoc', spent: 5, text: 'Sees 3.0 hours for Oakenshaw, remembers about one, and moves the 1.8 to Yarrowfen with a new narrative.' },
          { at: '18:55', who: 'lit_assoc', spent: 1, text: 'Adds the 0.3 hour call from the car, on a personal phone.' },
          { at: '18:56', who: 'lit_assoc', spent: 2, text: 'Saves the motion into the Yarrowfen matter and releases 7.4 hours.', doc: 'Daily time entries' }
        ],
        decision: 'The 1.8 hours go to Yarrowfen: the facts typed into that file were Yarrowfen\'s, whatever folder it sat in. Released as drafted, the line would have charged Oakenshaw for Yarrowfen\'s motion and told Oakenshaw about Yarrowfen\'s dispute with a supplier.',
        result: [
          ['Client hours recorded for the day', '6.2', '7.4'],
          ['Entries reach billing', 'two days later', 'the same evening'],
          ['Yarrowfen\'s work on Oakenshaw\'s bill', 'none', 'none, 1.8 hours moved']
        ]
      },
      wrong: [
        { what: 'A draft day is released unread.', seen: 'A client asks why it paid for work on a matter that closed.', then: 'Billing credits the line, the lawyer checks the other entries of that week, and the file in the wrong folder is moved.' },
        { what: 'Time is entered weeks later, from memory.', seen: 'The missing time report lists days with nothing recorded.', then: 'The head of litigation chases the lawyer before the billing run, and short calls are mostly never recovered.' },
        { what: 'The capture tool records time that is not client work, such as a document left open over lunch.', seen: 'A day adds up to more hours than the lawyer was in.', then: 'The lawyer cuts it before release, and the tool is set to stop counting an idle screen.' }
      ],
      words: [
        ['Matter', 'One piece of work for one client, with its own number and bill.'],
        ['Narrative', 'The sentence on a time entry that tells the client what was done.'],
        ['Block billing', 'Several tasks under one total, so nobody can tell how long each took.'],
        ['Task code', 'A short standard code that a client\'s billing system sorts the work by.']
      ],
      real: [
        {
          who: 'A New York fee claim: Scott v. City of New York',
          year: '2010 to 2011',
          went: 'badly',
          did: 'One of the plaintiffs\' lawyers asked the city to pay for 2,090.87 hours, and admitted that the entries were not made when the work was done. The lawyer\'s office had built them, with paralegal help, from a database of incoming emails.',
          result: 'In 2011 the federal appeals court threw out the fee of about $515,000 that a judge had allowed, although the clients had won $900,000.',
          by: 'The appeals court\'s 2010 opinion, and the ABA Journal in May 2011',
          kind: 'court',
          url: ['https://ww3.ca2.uscourts.gov/decisions/OPN/09-3943_op.pdf', 'https://abajournal.com/news/article/lawyer_wins_900k_wage-and-hour_suit_but_loses_515k']
        }
      ]
    },

    prebill: {
      about: [
        'Once a month the billing team turns each active matter\'s time and costs into a pre-bill, a draft that only the firm sees. The billing partner decides what the client is charged: which entries stand, which are reworded and which are written down. A specialist then builds the invoice in the client\'s own electronic format.',
        'Clients set rules for what they will pay, and their systems enforce them line by line. A pre-bill left on a partner\'s desk delays the cash, and a line cut to be safe is money the firm earned and will not see again.'
      ],
      hand: [
        'A specialist runs one pre-bill per matter and sends it to the partner who answers for the client. Month end puts dozens on the same desks at once.',
        'The partner checks entries against the client\'s guidelines, which may forbid two lawyers at one hearing or a task billed under another task\'s code. The guidelines run to many pages, and the partner reads them from memory.',
        'Vague narratives are rewritten in the margin and misplaced entries are moved to the right matter. What the lawyer meant has to be asked, and the lawyer is often in court.',
        'Cutting a line needs no evidence, keeping a doubtful one does. A partner may write down up to $5,000 alone, so most cuts are never questioned by anyone.',
        'Handwritten changes are typed in, totals are recalculated and the invoice is converted to the client\'s e-billing format. One illegible note sends the page back to the partner.',
        'The client\'s system refuses lines without saying much. The specialist corrects them and sends the whole invoice again, and the payment clock starts over.'
      ],
      ai: [
        'Every entry is compared with the written guidelines and the budget. It knows only the rules and the permissions that have been filed with the matter.',
        'It rewrites a vague narrative from the documents behind it and splits a block-billed total. It proposes times for the split, and the timekeeper\'s figures remain the record.',
        'Each suggested write-down comes with the rule it rests on and the dollars at stake. It may propose a cut and may not make one.',
        'The partner knows what was agreed by phone, what the client will swallow and what the relationship is worth. That judgment, and the name on the bill, stay with the partner.',
        'Refused lines and disputes go to a person who can call the client\'s billing contact and send the proof that a charge was allowed.'
      ],
      example: {
        title: 'The second lawyer at the deposition',
        start: 'On Monday, November 2, the October pre-bill for Orvendale Medical comes to $38,400. It includes $2,730 for a second lawyer, 6.5 hours at $420, at a deposition. Orvendale\'s guidelines pay for one lawyer unless its legal department approves two.',
        hand: [
          { at: 'Mon Nov 2', who: 'fin_billing', spent: 3, text: 'Runs the pre-bill and sends it to the billing partner.', doc: 'Pre-bill' },
          { at: 'Fri Nov 13', who: 'lit_partner', spent: 14, text: 'Reads it, eleven days later, and stops at the second lawyer.' },
          { at: 'Fri Nov 13, 11:20', who: 'lit_partner', spent: 8, text: 'Rewrites three narratives in the margin.' },
          { at: '11:30', who: 'lit_partner', spent: 5, text: 'Recalls no approval and writes off the $2,730 to be safe.', doc: 'Pre-bill markup' },
          { at: 'Mon Nov 16', who: 'fin_billing', spent: 12, text: 'Keys the changes and converts the invoice to Orvendale\'s format.' },
          { at: 'Tue Nov 17', who: 'sh_client', text: 'Refuses a block-billed line that everybody missed.', doc: 'Invoice rejection' },
          { at: 'Thu Nov 19', who: 'fin_billing', spent: 8, text: 'Splits the line and resubmits $35,670.', doc: 'Client invoice' }
        ],
        ai: [
          { at: 'Mon Nov 2, 08:00', who: 'ai', text: 'Tests every entry, splits the block-billed line and drafts three narratives.' },
          { at: '08:05', who: 'ai', text: 'Suggests writing off $2,730: no approval for a second lawyer is filed with the matter.' },
          { at: 'Tue Nov 3, 09:00', who: 'lit_partner', spent: 11, text: 'Remembers the general counsel\'s call before the deposition, finds the follow-up email, keeps the charge and approves $38,400.' },
          { at: 'Wed Nov 4, 10:00', who: 'fin_billing', spent: 7, text: 'Attaches the email to the line and sends the invoice.', doc: 'Client invoice' }
        ],
        decision: 'The second lawyer stays on the bill. Orvendale\'s own general counsel asked for that lawyer on the phone and confirmed it in a two-line email that never reached the matter file. With that email on the line, the client has its own approval in front of it, and the firm does not give away $2,730 for want of two sentences on file.',
        result: [
          ['Pre-bill to accepted invoice', '17 days', '2 days'],
          ['Second lawyer\'s $2,730', 'written off', 'billed with proof'],
          ['Amount billed', '$35,670', '$38,400']
        ]
      },
      wrong: [
        { what: 'An approval or a discount is agreed on the phone and filed nowhere.', seen: 'The same charge is queried or cut again the next month.', then: 'The partner writes the permission into the matter\'s billing rules, where the check can read it.' },
        { what: 'A partner approves a whole stack of pre-bills unread.', seen: 'The client refuses lines, or a credit note follows after payment.', then: 'The billing manager holds further bills for that client until somebody has read one through.' },
        { what: 'The guidelines in the system are last year\'s.', seen: 'Lines pass the check and bounce at the client\'s portal.', then: 'The billing specialist loads the new version and reruns the open pre-bills.' }
      ],
      words: [
        ['Pre-bill', 'The draft bill that only the firm sees, for the partner to edit.'],
        ['Write-down', 'Time or money the firm decides not to charge the client.'],
        ['Billing guidelines', 'The client\'s written rules on what it will and will not pay.'],
        ['E-billing', 'Sending invoices as coded data into the client\'s own checking system.']
      ],
      real: [
        {
          who: 'AKD',
          year: '2018',
          went: 'well',
          did: 'This Dutch law firm replaced pre-bills on paper, with handwritten notes mailed from six offices, with electronic markup and automatic routing in Aderant\'s billing software. It is workflow software, not an AI checker.',
          result: 'The average time fee earners spent in the billing tool fell from seven to eight hours to between 30 minutes and one hour after three billing cycles.',
          by: 'Aderant, the maker of the software, in a case study of March 2018',
          kind: 'vendor',
          url: 'https://www.legalsupportnetwork.co.uk/case-study/how-akd-streamlined-their-billing-process/'
        }
      ]
    },

    cost_recovery: {
      about: [
        'Court reporters, experts, copy shops and filing services send the firm invoices for work done on one client\'s case. Each has to be matched to a matter, checked against what that client agreed to pay, approved by a lawyer and paid. Then the cost goes on the client\'s next bill.',
        'The firm is the one that owes the vendor, whatever the client thinks. A cost on the wrong matter is billed to a stranger or to nobody, and a cost the client\'s terms exclude comes back as a refused line.'
      ],
      hand: [
        'The invoice arrives by email or in the post and is typed in: vendor, number, date, amount. The vendor\'s reference is often the only clue to which case it was for.',
        'A case number settles it. A surname or "Friday deposition" does not, and the question goes to a lawyer whose answer may take a week.',
        'Each client\'s engagement letter and guidelines say what is passed on and what counts as the firm\'s own overhead. The terms are long, and copying, research and travel are the usual traps.',
        'The responsible lawyer gets the invoice by email and is asked whether the work was done. Silence is common, and the vendor\'s thirty days keep running.',
        'The vendor is paid and the amount is posted to the matter. A cost posted after the month\'s pre-bill waits another month, or misses the final bill.'
      ],
      ai: [
        'It reads every line and takes the matter from the case number or reference. Without either, it asks the specialist and does not guess.',
        'It compares each charge with the client\'s terms and with earlier invoices from the same vendor. What it calls an item depends on the words the vendor used.',
        'The lawyer gets one screen with the lines and the matter. Payment is scheduled for the due date and held until the lawyer answers.',
        'The lawyer confirms that the transcript or the binders arrived, in the number billed. No software was in the room.',
        'The specialist opens whatever was held, decides who bears which part, and releases the payment run. Money leaves only on that release.'
      ],
      example: {
        title: 'A copy shop invoice that was not all copies',
        start: 'On Tuesday, September 8, Ombrell Copy Service bills $1,860 for hearing binders on a case for Galloreth Orchards. Galloreth\'s engagement letter says the firm bears copying as overhead. It also says Galloreth repays court fees.',
        hand: [
          { at: 'Tue Sep 8, 10:00', who: 'fin_ap', spent: 3, text: 'Keys the invoice as one line, $1,860.' },
          { at: '10:03', who: 'fin_ap', spent: 3, text: 'Finds the matter from the case name on the binders.' },
          { at: '10:06', who: 'fin_ap', spent: 3, text: 'Skims for the expense rules and marks the whole cost as billable.' },
          { at: '10:09', who: 'fin_ap', spent: 1, text: 'Routes it to the responsible lawyer.', doc: 'Cost approval request' },
          { at: 'Wed Sep 9, 16:00', who: 'lit_sr_assoc', spent: 2, text: 'Confirms the binders arrived.' },
          { at: 'Thu Sep 10, 09:00', who: 'fin_ap', spent: 2, text: 'Pays Ombrell and posts $1,860 to the matter.', doc: 'Disbursement posting' },
          { at: 'Mon Oct 12', who: 'sh_client', text: 'Refuses the $1,860 line as copying, and the whole amount is written off.' }
        ],
        ai: [
          { at: 'Tue Sep 8, 10:00', who: 'ai', text: 'Reads a copy vendor\'s invoice, codes the matter and marks all $1,860 as excluded copying.' },
          { at: '10:02', who: 'ai', text: 'Holds it and sends it to the responsible lawyer.', doc: 'Cost approval request' },
          { at: 'Wed Sep 9, 16:00', who: 'lit_sr_assoc', spent: 1, text: 'Confirms the binders and notes that the certified court copies came with them.' },
          { at: '16:30', who: 'fin_ap', spent: 3, text: 'Opens page two: $285 is court certification fees. Splits the invoice and releases payment of $1,860.', doc: 'Disbursement posting' }
        ],
        decision: 'Ombrell is paid in full, because the firm ordered the work. Galloreth is billed $285 and the firm carries $1,575. The rule was about copying, and a fee the court charged for certifying pages is not copying just because a copy shop collected it.',
        result: [
          ['Billed to Galloreth', '$1,860, then refused', '$285'],
          ['Court fees recovered', 'none', '$285'],
          ['Cost booked correctly', 'in October', 'the next day']
        ]
      },
      wrong: [
        { what: 'The same invoice arrives twice, once from the vendor and once forwarded by a lawyer.', seen: 'Two payments with one invoice number, or a vendor credit months later.', then: 'Accounts payable asks for the money back and takes the second line off the client\'s bill.' },
        { what: 'A cost is posted to a matter of the same client, but the wrong one.', seen: 'The client asks why a lease file carries a court reporter.', then: 'The cost is moved, and the bill is reissued if it has already gone out.' },
        { what: 'The invoice arrives after the matter has been closed and billed.', seen: 'The posting is refused by the accounting system.', then: 'The partner decides between a late bill and absorbing the cost.' }
      ],
      words: [
        ['Disbursement', 'Money the firm pays to others on a client\'s case.'],
        ['Engagement letter', 'The signed terms on which the firm acts for the client.'],
        ['Overhead', 'Costs of running the firm that no single client is billed for.'],
        ['Payment run', 'The batch of vendor payments released to the bank together.']
      ],
      real: [
        {
          who: 'Hilary Meredith Solicitors',
          year: '2017 to 2018',
          went: 'badly',
          did: 'This British firm, which acts for members of the armed forces, neither paid experts\' and barristers\' fees on time nor set the money for them aside, as the accounting rules require, for about three years.',
          result: 'Inspectors found a shortage of £700,000 in client money in 2017. The firm made it good by January 2018 and was fined £8,000.',
          by: 'Law Society Gazette, on the regulator\'s published settlement',
          kind: 'press',
          url: 'https://lawgazette.co.uk/news/forces-firm-fined-over-700k-build-up-of-unpaid-disbursements/5106874.article'
        }
      ]
    },

    service_desk: {
      about: [
        'A lawyer cannot open a file an hour before a call, has locked a password or needs into a matter that is walled off. The service desk logs it, finds the cause, asks the matter partner where restricted files are involved and applies the fix.',
        'Everyone who calls is in a hurry, and most are who they say they are. The desk also holds the keys to every client\'s documents, so a shortcut granted to a tired partner works just as well for a stranger who sounds like one.'
      ],
      hand: [
        'The technician takes name, extension and the problem, often while the last call\'s ticket is still open. A voice on a phone is all the proof there is.',
        'The first description is rarely the fault. "I cannot get in" may mean a new phone, an expired password, a locked account or a matter the lawyer was never added to.',
        'The knowledge base answers the common ones. For the rest the technician asks around, while the lawyer stays on the line.',
        'Some matters are walled off because a lawyer elsewhere in the firm acts for the other side. Only the matter partner may let somebody in, and partners are hard to reach.',
        'The fix is applied and the ticket closed. A temporary exception has no timer: somebody must remember to take it back.'
      ],
      ai: [
        'It resets a password and brings back an older version of a document by itself. It cannot switch off the second sign-in or issue a way around it.',
        'A request is compared with the ethical walls. If the matter is restricted the agent asks the partner, and a yes from anybody else does not count.',
        'The ticket reaches the technician with the device, the last sign-in, the place it came from and what was already tried.',
        'The technician checks that the caller is the lawyer, by video or in person, and then decides what temporary way in is safe. The check is the part no chat window can do.'
      ],
      example: {
        title: 'Just for today, from the airport',
        start: 'On Thursday, December 10, a corporate partner calls from an airport at 14:05. The new phone does not produce the sign-in code, and a signature page is due to the client at 16:00. The partner asks the desk to switch off the second sign-in, just for today.',
        hand: [
          { at: 'Thu Dec 10, 14:05', who: 'it_helpdesk', spent: 2, text: 'Recognizes the partner\'s voice and logs the ticket.' },
          { at: '14:07', who: 'it_helpdesk', spent: 4, text: 'Establishes that the sign-in app did not move to the new phone.' },
          { at: '14:11', who: 'it_helpdesk', spent: 4, text: 'Asks a colleague, who says it was once switched off for an evening.' },
          { at: '14:15', who: 'it_helpdesk', spent: 3, text: 'Cannot reach the service manager and does not want to say no to a partner.' },
          { at: '14:18', who: 'it_helpdesk', spent: 5, text: 'Switches the second sign-in off, notes "back on tonight" and closes the ticket.' },
          { at: 'Mon Dec 21', who: 'it_security', text: 'Finds the account still protected by its password alone, eleven days later.' }
        ],
        ai: [
          { at: 'Thu Dec 10, 14:05', who: 'ai', text: 'Answers in chat, says it cannot switch off the second sign-in, and passes the case on with the sign-in history.' },
          { at: '14:07', who: 'it_helpdesk', spent: 3, text: 'Video calls the partner and matches the face against the staff photo.' },
          { at: '14:10', who: 'it_helpdesk', spent: 2, text: 'Issues a one-time code, good for 60 minutes.' },
          { at: '14:12', who: 'it_helpdesk', spent: 2, text: 'Stays on while the partner registers the new phone, then closes the ticket.' }
        ],
        decision: 'The second sign-in stays on, although the caller really was the partner. The way in is a one-time code after a video check, which gets the signature page out by 16:00 and expires by itself. The risk in switching it off was never the partner. It was everybody else who might have the password.',
        result: [
          ['Partner back at work', '14:23', '14:14'],
          ['Account on password only', '11 days', 'never']
        ]
      },
      wrong: [
        { what: 'A caller who is not the lawyer gets a password reset.', seen: 'The real lawyer is locked out, or mail leaves that nobody wrote.', then: 'Security freezes the account, reads the sign-in history and tells the General Counsel which matters were open to it.' },
        { what: 'Access granted for one task is never removed.', seen: 'A quarterly review finds a lawyer inside a matter they left.', then: 'The partner confirms, the access is closed, and temporary grants get an end date.' },
        { what: 'The agent restores an old version over newer work.', seen: 'A lawyer finds yesterday\'s changes gone.', then: 'The newer version is pulled from the history, and restores on shared files now wait for a yes.' }
      ],
      words: [
        ['Second sign-in', 'A code or tap on a phone asked for after the password.'],
        ['Ethical wall', 'A block that keeps named lawyers out of a matter because of a conflict.'],
        ['One-time code', 'A code that works once and then lapses.'],
        ['Ticket', 'The record of one request, from the call to the fix.']
      ],
      real: [
        {
          who: 'DPP Law',
          year: '2022 to 2026',
          went: 'badly',
          did: 'Attackers guessed their way into an old administrator account at this English law firm. The account had no second sign-in and unrestricted access, and they took 32 GB of client data.',
          result: 'The data regulator fined the firm £60,000. The firm appealed, and a tribunal dismissed the appeal in November 2026.',
          by: 'The Register in April 2025 and Legal Futures in November 2026, on the regulator\'s and tribunal\'s findings',
          kind: 'press',
          url: ['https://www.theregister.com/2025/04/16/law_firm_ico_fine/', 'https://www.legalfutures.co.uk/latest-news/law-firm-fails-in-appeal-against-60k-fine-for-major-data-breach']
        }
      ]
    },

    security_questionnaire: {
      about: [
        'Once a year a bank or healthcare client sends a few hundred questions about how the firm guards what it has been given: encryption, who can see what, where backups sit, which outside companies touch documents, which AI tools are used. An information security analyst answers them, and the director signs.',
        'The answers are promises. The client relies on them and may build them into the contract, so a sentence copied from last year that has stopped being true is a false statement with the firm\'s signature under it.'
      ],
      hand: [
        'No two clients ask alike. One workbook hides follow-ups on a fifth tab, one portal allows 500 characters, and some lines ask three things and accept a single yes.',
        'Last year\'s file is opened beside this year\'s and matching questions are hunted down. A reworded question looks new, and an old answer looks as current as the day it was written.',
        'Backup tests come from IT, retention from records, breach notice periods from the General Counsel. Each request waits in somebody\'s queue, and a new supplier may be known to none of them.',
        'The evidence must be the version in force, with no other client\'s name in it. An attached policy that is past its review date invites a second round of questions.',
        'The director reads the open risks and signs. Three hundred answers cannot be read closely on the last afternoon.'
      ],
      ai: [
        'It turns the client\'s file into a list of questions and keeps their numbering. Merged cells and follow-ups hidden in a second tab still need a look.',
        'It drafts from approved policies and earlier signed answers and shows the source. A high score means the source matches the question, not that the source is still true.',
        'A question with nothing to rest on is left empty and sent to the person who would know. It does not fill the gap with what firms usually do.',
        'The analyst reads the weak drafts and everything on incidents and AI. A confident "no, we do not" needs a second source, because no document records what changed last month.',
        'Whether the firm will accept a duty, such as notice within 24 hours or asking consent for a new supplier, is a contract decision. Only the General Counsel makes it.'
      ],
      example: {
        title: 'Last year\'s answer about outside companies',
        start: 'On Monday, March 2, Garnwick Health sends 312 questions, due Friday, March 20. Question 212 asks whether any outside company processes its documents. Last year\'s signed answer was no. Since May 2025 the firm has sent some patient records to Yelvane Translations.',
        hand: [
          { at: 'Mon Mar 2', who: 'sh_client', text: 'Sends the annual spreadsheet.', doc: 'Security questionnaire' },
          { at: 'Tue Mar 3', who: 'it_security', spent: 3, text: 'Reads all 312 questions and sorts them by owner.' },
          { at: 'Mar 4 to Mar 9', who: 'it_security', spent: 8, text: 'Matches them to last year\'s file and copies "no" into question 212.' },
          { at: 'Mar 10 to Mar 13', who: 'it_security', spent: 4, text: 'Chases IT, records and the General Counsel for the missing answers.' },
          { at: 'Mar 16 to Mar 18', who: 'it_security', spent: 4, text: 'Writes the new answers and attaches policies.' },
          { at: 'Thu Mar 19', who: 'it_head', spent: 1, text: 'Signs, and the file goes out with the old answer in it.', doc: 'Completed security questionnaire' }
        ],
        ai: [
          { at: 'Mon Mar 2, 10:00', who: 'ai', text: 'Drafts 268 answers with sources and lists 44 that have none. Question 212 reads no, with high confidence.' },
          { at: 'Tue Mar 3', who: 'it_security', spent: 2.5, text: 'Works through the weak and empty answers.' },
          { at: 'Wed Mar 4', who: 'it_security', spent: 1, text: 'Checks every answer that denies something. The vendor payments show Yelvane, ten months running.' },
          { at: 'Thu Mar 5', who: 'it_security', spent: 1, text: 'Asks the corporate team what was sent and collects the access logs.', doc: 'Evidence request' },
          { at: 'Fri Mar 6', who: 'it_security', spent: 0.5, text: 'Changes 212 to yes and flags Garnwick\'s contract clause on new suppliers.', doc: 'Security commitment review' },
          { at: 'Fri Mar 6, 15:00', who: 'gc', spent: 0.5, text: 'Approves telling Garnwick and stops further files to Yelvane until Garnwick consents.' },
          { at: 'Mon Mar 9', who: 'it_head', spent: 0.5, text: 'Reads the open risk and signs.', doc: 'Completed security questionnaire' }
        ],
        decision: 'The answer is yes, with Yelvane named, the date of the first file and what has stopped. Garnwick\'s contract asks for notice before any new processor, so a corrected answer alone is not enough: the General Counsel also writes to the client that the notice was missed.',
        result: [
          ['Answer to question 212', 'no, untrue', 'yes, with the name'],
          ['Sent to Garnwick', 'Mar 19', 'Mar 9'],
          ['Missed supplier notice', 'not found', 'disclosed']
        ]
      },
      wrong: [
        { what: 'An approved answer outlives the fact behind it.', seen: 'A client audit, or an incident at a supplier the client never heard of.', then: 'Every answer gets an owner and an expiry date, and answers that deny something are checked against payments and logs.' },
        { what: 'The draft promises what the firm does not do, such as a yearly restore test.', seen: 'The client asks for last year\'s test report.', then: 'The answer is corrected to what happens, with a date for doing the rest.' },
        { what: 'An attachment shows another client\'s name.', seen: 'The receiving client points it out, or nobody does.', then: 'The firm tells the client whose name went out and keeps a clean copy of each exhibit.' }
      ],
      words: [
        ['Processor', 'An outside company that handles data on the firm\'s behalf.'],
        ['Evidence', 'The policy, report or log attached to show an answer is true.'],
        ['Retention', 'How long a record is kept before it is destroyed.'],
        ['Breach notice', 'Telling a client, within a set time, that its data may have leaked.']
      ],
      real: [
        {
          who: 'International Control Services',
          year: '2022',
          went: 'badly',
          did: 'This American electronics maker attested on its application for cyber insurance that it used a second sign-in. After a ransomware attack its insurer, Travelers, sued, saying the statement was false.',
          result: 'The company agreed that its policy, begun in April 2022, be declared void from the start, with no coverage for any past, present or future claim.',
          by: 'Insurance Journal in August 2022, on the parties\' joint court filing',
          kind: 'press',
          url: 'https://www.insurancejournal.com/news/national/2022/08/30/682564.htm'
        }
      ]
    },

    mail_filing: {
      about: [
        'Courts that still mail on paper, opposing counsel who deliver by hand and clients who send signed originals all reach the mailroom. A clerk stamps each item with the day it came, finds the matter, scans it, files it and tells the lawyer. Checks and originals are handled separately.',
        'Some envelopes start a clock. A court order can give a few weeks to answer or appeal, counted from the date on the paper and not from the day somebody at the firm reads it.'
      ],
      hand: [
        'The date stamp is the firm\'s proof of when a paper arrived. The envelope stays with anything from a court, because its postmark may be argued about later.',
        'A case number settles it in seconds. A letter that names only a company with forty matters sends the clerk to the conflicts list or down the corridor.',
        'Staples come out, the pages go through the scanner and the file gets a name with date, sender and type. A bad name makes a document hard to find for years.',
        'The clerk picks the matter folder and writes to the lawyer listed on it. The list is only as current as the last person who updated it.',
        'Court papers go to the docketing desk and originals into the vault, signed for on both sides. Mail that waits for the afternoon round waits.'
      ],
      ai: [
        'It tells a court order from an invoice or a letter. Handwriting, stamps over text and two documents stapled together still go wrong.',
        'It matches on case number, caption and names, and files what it is sure of. A weak match waits for the clerk.',
        'Anything from a court, and any letter with a date to meet, goes to docketing at once. It flags; a docketing specialist reads the order and calculates the deadline.',
        'What is left is paper work: feeding the scanner, signing originals into the vault, carrying checks to Finance. A person also reads what is handwritten on an envelope, and remembers who has moved on.'
      ],
      example: {
        title: 'Addressed to a lawyer who left in August',
        start: 'On Monday, September 14, a state court order arrives for a lawsuit of the client Ostrelle Marine. Dated September 10, it gives 21 days to respond, until October 1. The envelope names a litigation associate who left the firm in August.',
        hand: [
          { at: 'Mon Sep 14, 14:00', who: 'it_records', spent: 1, text: 'Reaches the envelope in the pile, opens it and stamps the order.', doc: 'Mailed court notice' },
          { at: '14:01', who: 'it_records', spent: 2, text: 'Finds Ostrelle by the case number and knows the name on the envelope has left.' },
          { at: '14:03', who: 'it_records', spent: 1, text: 'Scans it and names the file.' },
          { at: '14:04', who: 'it_records', spent: 1, text: 'Saves it and emails the partner on the matter.' },
          { at: '14:30', who: 'it_records', spent: 1, text: 'Walks it to docketing and says that the associate is gone.', doc: 'Scanned court notice' }
        ],
        ai: [
          { at: 'Mon Sep 14, 09:10', who: 'it_records', spent: 1, text: 'Opens, stamps and scans the order.', doc: 'Mailed court notice' },
          { at: '09:11', who: 'ai', text: 'Matches the case number to Ostrelle, files the order and flags it to docketing.', doc: 'Scanned court notice' },
          { at: '09:11', who: 'ai', text: 'Emails the responsible lawyer on the matter list: the associate who left.' },
          { at: '09:12', who: 'it_records', spent: 1, text: 'Sees the name on the envelope, keeps it and tells docketing the associate is gone.' },
          { at: '11:00', who: 'disc_docket', text: 'Has the partner name a new associate and enters October 1 under that name.' }
        ],
        decision: 'The order goes to docketing with a warning, and the partner names a new associate before the deadline is entered. A new name is needed before a date is: the matter list still showed the associate as responsible, and reminders for October 1 would have gone to a closed mailbox.',
        result: [
          ['Order reaches docketing', '14:30', '09:11']
        ]
      },
      wrong: [
        { what: 'A paper is filed to the wrong matter, often between two companies of one group.', seen: 'Somebody searches for it on the day it is needed.', then: 'Records searches by date of receipt, moves it and checks whether a deadline was entered for it.' },
        { what: 'A check sits inside a letter that was scanned and filed.', seen: 'The client says it has paid and Finance has nothing.', then: 'The clerk pulls the paper, logs the check and passes it to Collections.' },
        { what: 'Docketing gets the scan without the envelope, and the date of mailing matters.', seen: 'The other side says the answer came too late.', then: 'Records digs the envelope out, if it was kept.' }
      ],
      words: [
        ['Docketing', 'Entering court dates and deadlines into the firm\'s calendar, with reminders.'],
        ['Matter list', 'The record of who is responsible for each client matter.'],
        ['Postmark', 'The post office\'s mark showing when an item was mailed.'],
        ['Original', 'The signed paper itself, which a scan cannot always replace.']
      ],
      real: [
        {
          who: 'Sullivan & Cromwell',
          year: '2001 to 2012',
          went: 'badly',
          did: 'Two lawyers of this New York law firm, acting free of charge for a man on death row in Alabama, left the firm without telling the court. The court\'s notice of its ruling came back to it unopened.',
          result: 'The 42 days to appeal ran out. In 2012 the US Supreme Court held that this abandonment could excuse the missed deadline.',
          by: 'The US Supreme Court, Maples v. Thomas, January 2012',
          kind: 'court',
          url: 'https://www.law.cornell.edu/supremecourt/text/10-63'
        }
      ]
    },

    mgmt_pack: {
      about: [
        'Once a month the partners who run the firm see how it is doing: hours worked, bills sent, cash collected and time not yet billed, by practice and partner, with a few pages that say what changed. The Managing Partner decides what goes in and what the committee must settle.',
        'The billing system knows what was recorded, not what a client will pay. Engagement letters, caps and tired promises sit elsewhere. A pack built from exports alone can report a good month that will later be written off.'
      ],
      hand: [
        'Exports are taken on a fixed day. Time entered late changes the month, so two people can quote two totals.',
        'Tables are rebuilt cell by cell, and a partner who moved practice can be counted in both.',
        'Practice heads answer between hearings. Their note on a matter may be the only place a cap or a dispute is mentioned.',
        'Explaining the change means opening the matters behind it. This is squeezed into the last evening.',
        'Charts, page numbers and a late correction. The pack reaches the committee with figures a week old.'
      ],
      ai: [
        'Each figure carries its source and pull date, so two totals can be traced instead of argued.',
        'It compares months, practices and clients. Terms written only in an engagement letter are invisible to it unless somebody has loaded them.',
        'It writes the summary and charts from what the figures show. A record looks like good news to it.',
        'Finance checks the figures against the contracts that limit them, and the Chief of Staff rewrites the message.',
        'A partner named beside an overrun may lose standing and pay over it. The Managing Partner decides what the others hear, and which names stand there.'
      ],
      example: {
        title: 'A record month, 1,900 hours past the cap',
        start: 'The committee meets on Tuesday, November 17. October shows 21,400 recorded hours, a firm record and 8% above October last year. The distribution to partners at year end depends on what of it can be collected. The caps on three large matters are not in the billing system.',
        hand: [
          { at: 'Mon Nov 9, 09:00', who: 'exec_analyst', spent: 2, text: 'Exports hours, bills, cash and unbilled time.' },
          { at: '11:00', who: 'exec_analyst', spent: 8, text: 'Rebuilds the tables over two days; the total reads 21,400.' },
          { at: '11:30', who: 'exec_ea', spent: 0.5, text: 'Asks the practice heads for commentary.', doc: 'Practice report request' },
          { at: 'Tue Nov 10, 16:00', who: 'lit_head', spent: 1.5, text: 'Writes, in the fourth paragraph, that three capped matters ran past their ceilings.', doc: 'Practice group report' },
          { at: 'Wed Nov 11, 09:00', who: 'fin_head', spent: 2, text: 'Checks the totals against the ledger. They agree.', doc: 'Monthly financial report' },
          { at: '13:00', who: 'exec_analyst', spent: 4.5, text: 'Reads the fourth paragraph, pulls the three engagement letters and counts 1,900 hours beyond the caps.' },
          { at: 'Thu Nov 12, 09:00', who: 'exec_analyst', spent: 2, text: 'Redoes two pages and circulates the draft.', doc: 'Draft committee pack' },
          { at: '14:00', who: 'exec_cos', spent: 1, text: 'Moves the cap hours to page one.' },
          { at: 'Fri Nov 13, 10:00', who: 'mp', spent: 0.5, text: 'Approves it for the committee.', doc: 'Management committee pack' }
        ],
        ai: [
          { at: 'Mon Nov 9, 09:00', who: 'ai', text: 'Pulls the figures and drafts a summary that opens with a record month of 21,400 hours.' },
          { at: '14:00', who: 'fin_head', spent: 2.5, text: 'Loads the three caps from the engagement letters and finds 1,900 hours that can never be billed.', doc: 'Monthly financial report' },
          { at: 'Tue Nov 10, 09:00', who: 'lit_head', spent: 1.5, text: 'Explains why the three matters ran over: two late document dumps.', doc: 'Practice group report' },
          { at: '11:00', who: 'exec_analyst', spent: 1.5, text: 'Recalculates: 19,500 billable hours, slightly below last October.', doc: 'Draft committee pack' },
          { at: '15:00', who: 'exec_cos', spent: 2, text: 'Rewrites page one around both numbers.' },
          { at: 'Wed Nov 11, 10:00', who: 'mp', spent: 0.5, text: 'Asks for a warning at 80% of any fee cap.', doc: 'Management committee pack' }
        ],
        decision: 'Page one shows both figures: 21,400 hours recorded and 19,500 that can be billed, which is 300 fewer than last October\'s 19,800. At an average $520, the difference of 1,900 hours is $988,000 sitting in unbilled time that will never reach an invoice. The partners are asked to approve a warning at 80% of any cap.',
        result: [
          ['Pack approved', 'Fri Nov 13', 'Wed Nov 11'],
          ['Hours shown as billable', '19,500', '19,500']
        ]
      },
      wrong: [
        { what: 'Unbilled time is read as income that is on its way.', seen: 'In January, when the write-downs arrive and the year-end cash is short.', then: 'Finance restates the forecast and the partners\' payments are held back.' },
        { what: 'A practice head\'s commentary arrives late or says only that things are busy.', seen: 'The committee asks a question nobody can answer.', then: 'The Chief of Staff sends three fixed questions next month.' }
      ],
      words: [
        ['Unbilled time', 'Work recorded that has not yet gone on an invoice.'],
        ['Write-down', 'Cutting recorded time or an amount before or after billing it.'],
        ['Caps', 'Ceilings on fees agreed in an engagement letter.'],
        ['Distribution', 'The share of profit paid out to partners.']
      ],
      real: [
        {
          who: 'Dewey & LeBoeuf',
          year: '2008 to 2010',
          went: 'badly',
          did: 'According to the US securities regulator, finance staff at this large international law firm adjusted its books to make income look higher, and the firm then sold bonds to investors on those figures.',
          result: 'The SEC alleged that profitability for 2008 was inflated by about $36 million, or 15%. It charged five executives and staff over a $150 million bond offering. The firm no longer exists.',
          by: 'US Securities and Exchange Commission, announcement of March 2014',
          kind: 'regulator',
          url: 'https://www.sec.gov/newsroom/press-releases/2014-45'
        }
      ]
    },

    lateral_dd: {
      about: [
        'A partner at another firm wants to join and says the clients will come too. Before the partnership votes, somebody checks what those clients are worth, whether they clash with the firm\'s own, and whether the candidate has discipline history or open claims. Then a memo recommends terms or a refusal.',
        'The firm is often asked to promise pay before it can see a single invoice. The figures come from the candidate, the checks are squeezed between client work, and everybody who wants the hire would rather not look too hard.'
      ],
      hand: [
        'Candidates cannot take client files and may not reveal everything. Answers come late and in round numbers.',
        'Every client, matter and adverse party is searched. One clash with a large existing client can end the talks.',
        'A clean bar record shows no public discipline. It says little about a complaint still open or about conduct that was settled quietly.',
        'Three years of totals hide their shape. The analyst asks which fees repeat and which came from one event.',
        'The memo is written fast, because the candidate has another offer. Doubts shrink to a sentence near the end.'
      ],
      ai: [
        'It turns the answers into tables and flags gaps. Figures that add up correctly raise no flag.',
        'It searches every name and sorts the hits. What a candidate forgot to list is not searched at all.',
        'It reads bar records and court dockets and drafts the memo. A private complaint or a reputation does not show there.',
        'Waiving a conflict or walling off a lawyer is a duty the General Counsel answers for.',
        'Whether this person will bring clients, share them and treat juniors well is judged face to face, and voted on.'
      ],
      example: {
        title: 'Three strong years, mostly one trial',
        start: 'On Monday, August 17, Blaise Harrowgate, a litigation partner elsewhere, asks to join. Collections were $3.1 million, $3.4 million and $2.9 million over three years, $9.4 million in all. Harrowgate wants $1.2 million a year guaranteed for two years.',
        hand: [
          { at: 'Mon Aug 17, 10:00', who: 'exec_talent', spent: 2, text: 'Sends the questionnaire and chases it for a week.', doc: 'Lateral partner questionnaire' },
          { at: 'Tue Aug 25, 09:00', who: 'intake_conflicts_analyst', spent: 8, text: 'Searches 46 clients and finds one adverse to a client of the firm.', doc: 'Lateral conflict report' },
          { at: 'Thu Aug 27, 10:00', who: 'gc', spent: 2, text: 'Decides that the clash can be handled by leaving that client behind.' },
          { at: 'Fri Aug 28, 09:00', who: 'exec_risk', spent: 4, text: 'Checks bar standing, claims and two references.', doc: 'Ethics clearance note' },
          { at: 'Wed Sep 2, 09:00', who: 'exec_analyst', spent: 6, text: 'Splits the fees by matter: $6.1 million came from one patent trial for Quarrendon Pipeline, decided in June.', doc: 'Book of business analysis' },
          { at: 'Tue Sep 8, 14:00', who: 'mp', spent: 3, text: 'Interviews Harrowgate, who says Quarrendon will have more disputes.' },
          { at: 'Thu Sep 10, 09:00', who: 'exec_talent', spent: 5, text: 'Writes the recommendation around $1.1 million of fees a year.', doc: 'Lateral hire recommendation' }
        ],
        ai: [
          { at: 'Mon Aug 17, 10:00', who: 'exec_talent', spent: 1, text: 'Sends the candidate the questionnaire.', doc: 'Lateral partner questionnaire' },
          { at: 'Wed Aug 19, 09:00', who: 'ai', text: 'Extracts the answers, totals $9.4 million and finds no inconsistency. Searches 46 clients.' },
          { at: '14:00', who: 'intake_conflicts_analyst', spent: 3, text: 'Confirms one clash among the hits.', doc: 'Lateral conflict report' },
          { at: 'Thu Aug 20, 10:00', who: 'gc', spent: 2, text: 'Says that client cannot come.' },
          { at: 'Fri Aug 21, 09:00', who: 'exec_risk', spent: 2, text: 'Verifies the bar record and calls two references.', doc: 'Ethics clearance note' },
          { at: 'Mon Aug 24, 09:00', who: 'exec_analyst', spent: 2, text: 'Asks for fees by matter and sees that $6.1 million was one trial.', doc: 'Book of business analysis' },
          { at: 'Wed Aug 26, 14:00', who: 'mp', spent: 2.5, text: 'Interviews Harrowgate about what follows that verdict.' },
          { at: 'Fri Aug 28, 10:00', who: 'exec_talent', spent: 0.5, text: 'Corrects the draft memo and circulates it to the partners.', doc: 'Lateral hire recommendation' }
        ],
        decision: 'Every number Harrowgate gave was true, and the average still misled. Without the trial, $3.3 million remains, or $1.1 million a year, less than the pay asked for before any cost. The partners offer one year guaranteed at $700,000 and then pay by results. A second guaranteed year is refused.',
        result: [
          ['Memo to the partners', 'Thu Sep 10', 'Fri Aug 28'],
          ['Yearly fees the memo counts on', '$1.1 million', '$1.1 million']
        ]
      },
      wrong: [
        { what: 'The promised clients stay with the old firm.', seen: 'After a year, collections are far below the memo.', then: 'Pay is reset when the guarantee ends, and the partner often leaves again.' },
        { what: 'A former client of the newcomer turns out to be opposite a current one.', seen: 'A motion to disqualify, or a letter from the other side.', then: 'The General Counsel puts up a wall, asks for consent or gives up the matter.' }
      ],
      words: [
        ['Lateral', 'A lawyer who joins from another firm instead of rising inside.'],
        ['Book of business', 'The fees that are thought to follow a partner to a new firm.'],
        ['Guarantee', 'Pay promised for a set time, whatever the partner brings in.'],
        ['Collections', 'Money clients actually paid, not what was billed.']
      ],
      real: [
        {
          who: 'ALM Intelligence',
          year: '2017',
          went: 'badly',
          did: 'This research arm of a legal publisher surveyed law firms on how their lateral hires performed against the business they had been expected to bring.',
          result: '30% of lateral hires delivered less than half of the expected book in the first year, and another 21% delivered between half and three quarters.',
          by: 'ALM Intelligence survey, reported by the ABA Journal in January 2017',
          kind: 'press',
          url: 'https://abajournal.com/news/article/majority_of_lateral_lawyer_hires_dont_meet_revenue_expectations_survey_says'
        }
      ]
    },

    summer_recruiting: {
      about: [
        'Each year the firm decides how many law students to take for a paid summer, then competes for them. A campus interview and a callback at the office lead to an offer, and most of those hired are expected to come back as first-year associates. Partners score, a talent manager keeps count, and offers go out fast.',
        'Good students often hold several offers with short deadlines. A missing evaluation form can cost a candidate, and one line on a resume that nobody read closely can later cost the firm a whole case.'
      ],
      hand: [
        'Each practice says how many it can train. Hours are counted per student hired, so interviews with the others are shared out.',
        'Students have fixed campus slots and partners have hearings. One moved hearing rebooks a whole afternoon.',
        'Forms are due the same day. Some come a week later, written from a memory of twenty similar students.',
        'Scores from strict and generous partners are not comparable. The discussion decides more than the spreadsheet.',
        'Letters carry salary, start date and conditions. A deadline passes unnoticed and the firm learns the student went elsewhere.',
        'A mentor, a first assignment and a list of matters the student must not touch, if somebody thought of it.'
      ],
      ai: [
        'It books slots and rebooks when a hearing moves. It does not judge whom a student should meet.',
        'It asks for each form after the interview and reminds until it arrives. It cannot make it thoughtful.',
        'Letters come from the approved list. A special condition has to be typed in by a person.',
        'A partner hears how a student thinks and what they should not have said. The partner signs the evaluation.',
        'A ranking by a model would repeat past choices, and nobody could explain it to a rejected student.'
      ],
      example: {
        title: 'The top student had worked for the other side',
        start: 'On campus on Tuesday, August 4, a litigation partner meets Quinn Balderas, first on every list. Last summer Quinn worked at Hollis Quade, the firm opposing Ashby Corrin in an open supply contract lawsuit, and drafted discovery requests there. The offer must go out within ten days.',
        hand: [
          { at: 'Mon Jun 1, 10:00', who: 'exec_talent', spent: 1, text: 'Asks the practices how many summer places they have.', doc: 'Summer hiring plan' },
          { at: 'Mon Jul 6, 09:00', who: 'exec_recruit', spent: 5, text: 'Books the campus and office slots by email.', doc: 'Campus interview schedule' },
          { at: 'Tue Aug 4, 10:00', who: 'lit_partner', spent: 6, text: 'Meets students, Quinn among them, and scores them that week.', doc: 'Interview evaluation form' },
          { at: 'Fri Aug 7, 09:00', who: 'exec_recruit', spent: 3, text: 'Chases five missing forms.', doc: 'Offer recommendation list' },
          { at: 'Mon Aug 10, 14:00', who: 'exec_talent', spent: 1.5, text: 'Ranks the students side by side.' },
          { at: '16:00', who: 'lit_partner', spent: 1, text: 'Reads Quinn\'s resume again and recognizes the other side.' },
          { at: 'Tue Aug 11, 10:00', who: 'exec_risk', spent: 0.5, text: 'Sets conditions: Quinn never touches the case, and Hollis Quade is told.' },
          { at: 'Wed Aug 12, 09:00', who: 'exec_recruit', spent: 2, text: 'Writes the offer with the screen in it.' },
          { at: 'Mon Nov 16, 10:00', who: 'exec_recruit', spent: 4, text: 'Arranges a mentor outside the case and drafts the first week.', doc: 'Welcome week schedule' }
        ],
        ai: [
          { at: 'Mon Jun 1, 10:00', who: 'exec_talent', spent: 1, text: 'Asks the practices how many summer places they have.', doc: 'Summer hiring plan' },
          { at: 'Mon Jul 6, 09:00', who: 'ai', text: 'Books the slots from partner calendars.' },
          { at: 'Tue Aug 4, 10:00', who: 'lit_partner', spent: 6, text: 'Meets students, sees Hollis Quade on Quinn\'s resume and writes it into the evaluation.', doc: 'Interview evaluation form' },
          { at: '14:00', who: 'ai', text: 'Requests the other forms and lines up the scores.' },
          { at: 'Wed Aug 5, 09:00', who: 'exec_risk', spent: 0.5, text: 'Sets the screen: no files, no questions, and written notice to Hollis Quade.' },
          { at: '11:00', who: 'exec_talent', spent: 1, text: 'Agrees the offer with the partners.', doc: 'Offer recommendation list' },
          { at: '14:00', who: 'ai', text: 'Drafts the offer letter.' },
          { at: '15:00', who: 'exec_recruit', spent: 0.5, text: 'Adds the screen to the letter and sends it.' },
          { at: 'Mon Nov 16, 10:00', who: 'exec_recruit', spent: 3, text: 'Picks a mentor outside the case and finishes the first week.', doc: 'Welcome week schedule' }
        ],
        decision: 'Quinn gets the offer. A student who drafted requests for the other side knows things the firm must not learn, but a screen set up before the first day can keep them apart. Quinn may not work on the case, open its files or be asked about it. No score could have weighed this.',
        result: [
          ['Offer sent', 'Wed Aug 12', 'Wed Aug 5'],
          ['Screen in place before the first day', 'yes', 'yes']
        ]
      },
      wrong: [
        { what: 'A student\'s earlier employer is noticed only after they have started.', seen: 'Opposing counsel recognizes a name on an email or a time sheet.', then: 'A screen is set up late, and the other side may ask a court to remove the firm.' },
        { what: 'More students accept than the practices planned for.', seen: 'The count passes the plan before the last deadline runs out.', then: 'Offers already made are kept, and supervisors are borrowed from another practice.' }
      ],
      words: [
        ['Summer associate', 'A law student hired for a paid summer at the firm.'],
        ['Callback', 'The second, longer interview at the firm\'s office.'],
        ['Screen', 'Rules that fence one person off from a case.'],
        ['Opposing counsel', 'The law firm representing the other side.']
      ],
      real: [
        {
          who: 'US Department of Justice',
          year: '2006',
          went: 'badly',
          did: 'A small committee reviewed applicants to the department\'s summer law intern program and could strike them from interviews.',
          result: 'In 2006 it removed 202 of 451 summer candidates, or 45%. Its own inspector general concluded that two of the three members had improperly weighed political affiliations, and that many qualified candidates were lost.',
          by: 'Office of the Inspector General and Office of Professional Responsibility, report of June 2008',
          kind: 'audit',
          url: 'https://oig.justice.gov/sites/default/files/archive/special/s0806/report.htm'
        }
      ]
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
