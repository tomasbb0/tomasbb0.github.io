/* The workflows of Harbourline Mutual (insurance) in depth: what happens in each step, one invented case from start
   to finish, what goes wrong, the words, and documented cases of real organizations.
   js/ui/workflows.js loads this file when the first workflow of the company is opened.
   Format and rules: handoff/cases/WRITING.md. Sources of the real cases: handoff/cases/SOURCES-insurance.md.
   Check: node tools/test-cases.js insurance */
(function (root) {
  root.ORGSIM_CASES = root.ORGSIM_CASES || {};
  root.ORGSIM_CASES['insurance'] = {
    service_inquiry: {
      about: [
        'Somebody who pays Harbourline wants to know something: why the bill went up, whether the leaking roof is covered, how to get a certificate for the bank. A representative takes about 30 such calls, emails and chats a day. Each comes down to three questions: who is this, what does their policy really say, and may I settle it myself?',
        'The answer binds the company. One wrong "yes, you are covered" can cost more than that customer pays in ten years. And while easy questions fill the line, the caller whose policy is about to lapse waits behind them.'
      ],
      hand: [
        'About a minute. If one detail does not match, only general information may be given, not even whether the policy exists. Few callers have the number at hand.',
        'One system shows what is insured, the other what was paid. Money that arrived but was never matched to a policy is visible only to Finance, and then the customer has to be called back.',
        'Two minutes if somebody has written an article on it, five if the wording itself has to be read. The wording decides, whatever a brochure or a colleague says.',
        'A representative may waive a first late fee. A goodwill payment is up to the team leader, and a change to the policy goes to a specialist.',
        'The next call is already ringing, so the notes shrink to "unhappy about bill". Whoever takes the second call starts from zero.'
      ],
      ai: [
        'It answers only from the policy, the billing record and approved articles. About 45 of 100 contacts end here. Where the wording leaves room, it has to pass the call on.',
        'A certificate states only what is in force today. Card numbers go straight to the payment provider. Waiving a fee or changing coverage is locked for it.',
        'The representative sees what was checked, what was said and what is still open. The recording is one click away, because a summary can drop the sentence that matters.',
        'A death in the family, a dispute, somebody who cannot pay any more: these skip the machine. They take around seven minutes each, which makes four on average over all contacts.',
        'Some 20 conversations a week are read against the wording, starting with those where the caller hung up. A wrong answer is corrected at its source, and the customer gets a call.'
      ],
      example: {
        title: 'The installment that bounced',
        start: 'Elena Marsh has insured a house with Harbourline for six years. After a change of bank the October installment of €84.50 came back, and a reminder adds a €15 late fee. The mortgage lender wants proof of insurance by Friday. Is the house still covered?',
        hand: [
          { at: 'Tue Oct 20, 10:02', who: 'sh_policyholder', text: 'Calls and waits in the queue for 14 minutes.', doc: 'Customer inquiry' },
          { at: '10:16', who: 'cs_rep', spent: 1, text: 'Checks name, date of birth and policy number.' },
          { at: '10:17', who: 'cs_rep', spent: 2, text: 'Finds the policy, then the returned payment in the billing system.' },
          { at: '10:19', who: 'cs_rep', spent: 2, text: 'Looks up the grace period: 30 days, so the house is covered until October 31.' },
          { at: '10:21', who: 'cs_rep', spent: 2, text: 'Explains it, takes the €84.50 by card and waives the fee.' },
          { at: '10:23', who: 'cs_rep', spent: 1, text: 'Types the notes and sets a task for the certificate.' },
          { at: 'Wed Oct 21, 09:30', who: 'cs_rep', spent: 1, text: 'Fills in the certificate and emails it.', doc: 'Proof of insurance certificate' }
        ],
        ai: [
          { at: 'Tue Oct 20, 10:02', who: 'ai', text: 'Answers at once, verifies the caller, finds the returned payment and says the house is covered until October 31.' },
          { at: '10:04', who: 'ai', text: 'Takes the €84.50 by card and emails the certificate.', doc: 'Proof of insurance certificate' },
          { at: '10:05', who: 'ai', text: 'Elena asks to have the late fee waived. It may not decide that and passes the call on.' },
          { at: '10:06', who: 'cs_rep', spent: 3, text: 'Reads the summary, sees six years without a missed payment and waives the fee.' },
          { at: 'Fri Oct 23, 15:00', who: 'cs_lead', spent: 1, text: 'Hears the call in the weekly sample and adds "my bank has changed" to the knowledge base.' }
        ],
        decision: 'The €15 is waived: it is the first missed installment in six years, and the cause was a change of bank, not a lack of money. A second one within a year would have stayed on the bill.',
        result: [
          ['Wait until somebody answers', '14 min', 'none'],
          ['Certificate for the lender', 'the next morning', 'during the call']
        ]
      },
      wrong: [
        { what: 'Somebody hears "you are covered", and they are not.', seen: 'Months later, when Claims declines the loss.', then: 'The team leader pulls the recording. What the company said, it usually has to honor.' },
        { what: 'A payment lands on the wrong policy.', seen: 'A reminder goes to a customer who has paid.', then: 'Accounts receivable moves the money and cancels the reminder with its fee.' },
        { what: 'The AI agent sounds certain where the wording is not.', seen: 'In the weekly sample, or when the same person calls twice.', then: 'The topic is switched off for the agent until the article is right.' }
      ],
      words: [
        ['Installment', 'One part of the yearly premium, paid by the month or quarter.'],
        ['Grace period', 'The days after a missed payment in which the policy still counts.'],
        ['Policy wording', 'The full text of the contract, with everything it covers and leaves out.'],
        ['Knowledge base', 'The approved answers that representatives look things up in.']
      ],
      real: [
        {
          who: 'Tower',
          year: '2026',
          went: 'well',
          did: 'This New Zealand insurer has software write down every sales, service and claims call while it is going on, so representatives no longer stop to type.',
          result: 'A call became 2 minutes and 38 seconds shorter on average, and customers spent about 15% less time, measured over seven months.',
          by: 'Tower, news release of May 2026',
          kind: 'company',
          url: 'https://www.tower.co.nz/news/contact-centre-cuts-call-time/'
        },
        {
          who: 'Air Canada',
          year: '2024',
          went: 'badly',
          did: 'The chatbot on its website told a traveler that the discount after a death in the family could be claimed up to 90 days later. The airline\'s own page ruled that out, and the airline argued that the bot answered for itself.',
          result: 'A tribunal disagreed: the airline is responsible for what its bot says. It had to pay about 650 Canadian dollars.',
          by: 'Civil Resolution Tribunal of British Columbia, reported by the American Bar Association',
          kind: 'court',
          url: 'https://businesslawtoday.org/2024/02/bc-tribunal-confirms-companies-remain-liable-for-information-provided-by-ai-chatbot/'
        }
      ]
    },

    policy_change: {
      about: [
        'A new car, a new flat, a child with a fresh license. Somebody checks whether Harbourline still wants the risk on those terms, works out what is owed for the rest of the year and sends a new document, the endorsement.',
        'People call when the change is already happening, often an hour before they collect the car. A change promised but never keyed in shows up only at a police check or after a crash, the worst time to find out.'
      ],
      hand: [
        'Callers rarely mention who else will drive unless somebody asks, and that answer can move the price more than the car does.',
        'The same plate and date are typed again into the policy system, where the rules sit. A young driver or a powerful car means this screen cannot say yes.',
        'Only the days left in the policy year count. The specialist says the figure aloud and gets a yes first, because a surprise on the bank statement comes back as a complaint.',
        'The referral waits in a queue next to new business. Meanwhile the caller has to be told plainly who is covered and who is not.',
        'Three papers go out with one date. A certificate that says another day than the schedule starts an argument after the next accident.',
        'A few calls each week are played back against a checklist: was the new premium said, was the right to cancel said? Most calls are never heard.'
      ],
      ai: [
        'It reads car, plate and date back. A misheard plate would insure somebody else\'s car, so the customer confirms it.',
        'The same rules run at once, and the price for the remaining days is exact. Where a rule says refer, it has no authority to stretch it.',
        'Standard changes go through without a person. Every call is scored, so a missing word about the right to cancel is found the same day and not by luck.',
        'The specialist sees the flag and what caused it. A young driver needs a question or two: how often, and who drives the car most?',
        'The underwriter weighs what the rules cannot: a higher deductible, a condition, or no. That is a decision about taking on risk, and it carries a name.'
      ],
      example: {
        title: 'A new car at five o\'clock',
        start: 'On Friday, November 6, at 15:20, Dario Penn calls: at five they collect a new car, please swap it for the old one. The policy runs until March 6. At the end Dario adds that their child Kit, 19, has just passed the driving test and will borrow it at weekends.',
        hand: [
          { at: 'Fri Nov 6, 15:20', who: 'sh_policyholder', text: 'Asks for the new car from 17:00 and mentions Kit.', doc: 'Policy change request' },
          { at: '15:21', who: 'cs_policy', spent: 3, text: 'Takes plate, model and date, and asks who else will drive.' },
          { at: '15:24', who: 'cs_policy', spent: 4, text: 'Rekeys it. The car passes for Dario alone, but not with a driver of 19.' },
          { at: '15:28', who: 'cs_policy', spent: 3, text: 'Swaps the car for €24 and says clearly that Kit may not drive it yet.' },
          { at: '15:31', who: 'cs_policy', spent: 2, text: 'Writes up the referral for Kit.', doc: 'Endorsement referral' },
          { at: 'Mon Nov 9, 10:00', who: 'uw_underwriter', spent: 2, text: 'Accepts Kit with a €1,000 deductible for their own accidents.', doc: 'Endorsement decision' },
          { at: '11:00', who: 'cs_policy', spent: 3, text: 'Calls Dario, adds Kit from today for €234 and sends the papers.', doc: 'Endorsement' },
          { at: 'Thu Nov 12, 14:00', who: 'cs_quality', spent: 1, text: 'Draws the Friday call in the sample and finds the right to cancel explained.', doc: 'Call quality scorecard' }
        ],
        ai: [
          { at: 'Fri Nov 6, 15:20', who: 'ai', text: 'Takes down the car, reads the plate back and asks who will drive it.' },
          { at: '15:23', who: 'ai', text: 'Swaps the car for €24 and sends the certificate. Kit is flagged, and Dario is told Kit is not covered.', doc: 'Endorsement' },
          { at: '15:30', who: 'cs_policy', spent: 2, text: 'Asks Dario how often Kit will drive and where the car is parked at night.' },
          { at: '15:45', who: 'uw_underwriter', spent: 3, text: 'Accepts Kit as an occasional driver with a €1,000 deductible.', doc: 'Endorsement decision' },
          { at: '16:05', who: 'cs_policy', spent: 1, text: 'Gets Dario\'s yes to €240 more and releases the new papers.', doc: 'Endorsement' },
          { at: '16:06', who: 'ai', text: 'Sends Finance the extra premium and scores both calls.', doc: 'Premium adjustment notice' }
        ],
        decision: 'Kit is accepted, but with €1,000 of their own damage to pay per accident. The swap of the car did not wait for that: it was within the rules, so Dario could drive home. Kit got a yes because the car stays with Dario and is only borrowed.',
        result: [
          ['Kit may drive the new car', 'Monday, November 9', 'Friday, before it is collected'],
          ['Calls checked for what was said', 'one in a sample', 'both']
        ]
      },
      wrong: [
        { what: 'The customer is told it is done, and the change was never keyed in.', seen: 'At a police check, or when a crash is reported for a car that is not on the policy.', then: 'Harbourline stands by what it said, pays the loss and corrects the record.' },
        { what: 'A young person is named as an occasional driver but is really the main one.', seen: 'After an accident far from home, at a student address.', then: 'Claims asks who had the car day to day, and the price or even the cover is disputed.' }
      ],
      words: [
        ['Endorsement', 'A written change to a policy that is already running.'],
        ['Return premium', 'Money paid back when a change makes the rest of the year cheaper.'],
        ['Referral', 'Passing a request to an underwriter because the service rules do not allow it.'],
        ['Deductible', 'The part of a loss that the customer pays before the insurer does.'],
        ['Schedule', 'The page of the policy that lists who and what is insured.']
      ],
      real: [
        {
          who: 'Acorn, a British insurance broker',
          year: '2021 to 2022',
          went: 'badly',
          did: 'A customer emailed to change the car on a policy. The holding reply read as if it was done. It was not, and the customer was stopped for driving uninsured.',
          result: 'The car was impounded and scrapped. The ombudsman ordered the broker to pay £1,390 for the car and £750 for the distress.',
          by: 'Financial Ombudsman Service, decision DRN-3407805',
          kind: 'regulator',
          url: 'https://www.financial-ombudsman.org.uk/decision/DRN-3407805.pdf'
        },
        {
          who: 'AEGIS London',
          year: '2025',
          went: 'well',
          did: 'This Lloyd\'s insurer lets AI read incoming policy changes, sort them by its underwriters\' rules and pull out the data.',
          result: 'One change took about two minutes instead of five. The project also showed that a quarter of all changes had been lying unprocessed in underwriters\' mailboxes.',
          by: 'Fisent, the supplier of the software, in its case study',
          kind: 'vendor',
          url: 'https://fisent.com/aegis-london-achieves-98-percent-accuracy/'
        }
      ]
    },

    complaint: {
      about: [
        'A customer says Harbourline got it wrong: the claim, the price or the way they were treated. A specialist works out what happened, decides whether the company was at fault and what would put it right, and answers in writing, with the way to the ombudsman if the customer still disagrees.',
        'The clock runs from the first unhappy sentence, even if it was said on a call about something else. A complaint that is missed, or answered without listening to what was promised, tends to come back with an ombudsman\'s decision attached.'
      ],
      hand: [
        'The day it arrived starts a legal deadline, and the acknowledgment names who is handling it. An unhappy sentence inside a billing call often never gets logged.',
        'Four systems have to be opened. A recording is found by date and phone number, so a call made from a partner\'s phone is easily missed.',
        'The longest step. Each call is played in real time, because the promise or the insult may come after twelve minutes of something else.',
        'The claims team answers between its own claims. Its account says why the decision was made, not what the customer heard.',
        'The wording says what is owed, the recordings say what was promised. A specialist may pay small compensation alone, a larger sum needs the Head of Customer Service.',
        'One cause is picked from a list for the regulator. "Claim decision" says little, so the real reason, such as a promise on the phone, often gets lost.'
      ],
      ai: [
        'Every call and email is put into text, and unhappy sentences are flagged even when nobody says "complaint". It cannot tell irony from thanks every time.',
        'Calls, letters and file notes are laid in order, each with a link to its source. A call saved under no policy number is still missing.',
        'The draft quotes the wording that applies. It argues from the text, so a promise made on the phone has to be weighed by somebody else.',
        'The specialist plays the passages that decide the case, not all the calls, and then chooses. Who was at fault and what is fair cannot be left to the party\'s own software.',
        'Once a month Compliance reads across cases. Ten complaints about the same sentence point to a training problem, not to ten difficult customers.'
      ],
      example: {
        title: 'The kitchen units on the second call',
        start: 'A burst pipe damaged Noor Halvey\'s kitchen. Harbourline paid €900 to repair the units. Noor says a representative promised new ones, at €3,100, and on Monday, November 2, writes that they want what they were told.',
        hand: [
          { at: 'Mon Nov 2, 09:10', who: 'sh_policyholder', text: 'Emails the complaint and names a call "in September".', doc: 'Customer complaint' },
          { at: '09:40', who: 'cs_rep', spent: 0.25, text: 'Logs it, acknowledges it and hands it on.', doc: 'Complaint file' },
          { at: 'Wed Nov 4, 10:00', who: 'cs_complaints', spent: 0.5, text: 'Pulls policy, claim file and letters. The wording lets Harbourline repair.' },
          { at: '10:30', who: 'cs_complaints', spent: 1, text: 'Plays three calls. On the second, September 15: "Don\'t worry, you\'ll get new units."' },
          { at: '11:35', who: 'cs_complaints', spent: 0.25, text: 'Asks the claims team why only a repair was paid.', doc: 'Claim file summary request' },
          { at: 'Mon Nov 9, 14:00', who: 'cs_complaints', spent: 0.25, text: 'Proposes the €2,200 difference and €150 for the wait.', doc: 'Redress approval request' },
          { at: '16:00', who: 'cs_head', spent: 0.25, text: 'Reads why and approves the €2,350.' },
          { at: 'Tue Nov 10, 09:00', who: 'cs_complaints', spent: 0.25, text: 'Writes and sends the final letter.', doc: 'Final response letter' },
          { at: '09:20', who: 'cs_complaints', spent: 0.25, text: 'Records the cause: promise on the phone.', doc: 'Complaints root cause report' }
        ],
        ai: [
          { at: 'Mon Nov 2, 09:10', who: 'ai', text: 'Flags the email, logs it and lines up claim notes, letters and three calls.' },
          { at: '09:14', who: 'ai', text: 'Marks the September 15 sentence, sends the acknowledgment and drafts a rejection that quotes the wording.' },
          { at: 'Tue Nov 3, 10:00', who: 'cs_complaints', spent: 0.5, text: 'Plays the marked passage and the two minutes around it. No condition was mentioned.' },
          { at: '10:30', who: 'cs_complaints', spent: 0.5, text: 'Throws out the draft\'s answer, upholds the complaint and rewrites the letter.' },
          { at: '14:00', who: 'cs_head', spent: 0.1, text: 'Approves €2,350 from the timeline and the recording.', doc: 'Redress approval request' },
          { at: '14:30', who: 'cs_complaints', text: 'Signs the letter and sends it to Noor.', doc: 'Final response letter' },
          { at: 'Mon Nov 30, 11:00', who: 'rlc_compliance', spent: 0.2, text: 'Finds other calls with the same unconditional promise and asks for a script change.' }
        ],
        decision: 'Noor gets €2,200 on top of the €900, and €150 for the delay. The wording alone would have allowed a repair. What tipped it was the recording: a representative promised new units without any condition, and Noor turned down a repair date because of it.',
        result: [
          ['Days until Noor has the final answer', '8 days', '1 day'],
          ['Recordings played in full', '3', 'none, one passage']
        ]
      },
      wrong: [
        { what: 'An unhappy caller is never counted as a complaint.', seen: 'The first Harbourline hears of it is a letter from the ombudsman.', then: 'The case is logged late, answered at once, and the call type is added to training.' },
        { what: 'The specialist takes the claims team\'s account as the whole story.', seen: 'The customer sends a note of a call that the letter does not mention.', then: 'The case is reopened, all recordings are searched and a new answer goes out with an apology.' }
      ],
      words: [
        ['Final response', 'The insurer\'s last written answer, after which the customer may go to the ombudsman.'],
        ['Redress', 'What the company does or pays to put a customer right.'],
        ['Ombudsman', 'A free, independent office that decides disputes between customers and financial firms.'],
        ['Uphold', 'To find a complaint justified, fully or in part.']
      ],
      real: [
        {
          who: 'Liberty Mutual Insurance Europe',
          year: '2010 to 2015',
          went: 'badly',
          did: 'It left claims and complaints about mobile phone insurance to an outside firm and did not watch it properly. Some complaints were dismissed without a proper investigation.',
          result: 'The regulator fined the insurer £5,280,800. Before that, nearly £4 million in redress had been offered to customers whose claims may have been unfairly rejected.',
          by: 'Financial Conduct Authority, in a press release',
          kind: 'regulator',
          url: 'https://fca.org.uk/news/press-releases/liberty-mutual-insurance-europe-se-fined'
        },
        {
          who: 'Yorkshire Building Society',
          year: 'undated',
          went: 'well',
          did: 'At this British savings and mortgage mutual, one AI agent summarizes long complaints, another searches past cases and a third helps draft the final response. Staff stay in charge.',
          result: 'The society estimates about seven minutes saved per summary, and up to 26 minutes on a complex final response.',
          by: 'Yorkshire Building Society\'s own estimate, reported by ITPro',
          kind: 'company',
          url: 'https://www.itpro.com/business/business-strategy/yorkshire-building-society-touts-customer-service-gains-with-ai-agents'
        }
      ]
    },

    fnol: {
      about: [
        'This is the first call after something has gone wrong: a crash, a fire, water through the ceiling. Somebody takes down what happened, checks that the policy covers that day, opens a claim and gives it to an adjuster. The customer hangs up with a claim number and a next step.',
        'Whatever is missing now is chased for weeks. And these first minutes show whether the person on the line needs more than a form: a bed for tonight, money for clothes, or somebody who speaks slowly.'
      ],
      hand: [
        'Name, date of birth, policy number. People calling from a pavement or a flooded hall seldom have the number, and the search by address can return the wrong flat.',
        'Typing runs behind talking. Cause and date matter most, because "water came in" can be a covered burst pipe or slow seepage that the policy leaves out.',
        'The customer is sent an email with a list. Photos arrive from three phones over several days, and the claim sits still until the last one is there.',
        'Attachments carry names like IMG_4021. Somebody opens each one and files it under the right claim, and a wrong file means a letter about a stranger\'s damage.',
        'Was the premium paid, is the cause covered, how high is the deductible? The answer is in the policy as it stood when the loss happened, not today.',
        'A spreadsheet shows who handles what. It does not show who is off sick, so a claim can wait a week in an empty inbox.'
      ],
      ai: [
        'It answers at night and on storm days without a queue, and asks what the form needs. It does not guess a cause that the caller does not know.',
        'It reads photos, police reports and invoices and attaches them to the claim. A blurred photo of a stain proves a stain, not where the water came from.',
        'The system compares date, cause and address with the policy and shows the deductible. It may not tell anybody that a claim will be refused.',
        'A score sorts by size of damage and by oddities and picks an adjuster with room. A high fraud score only sends the claim to a person.',
        'A frightened, confused or ill caller goes to an intake specialist at once, with the notes so far. The specialist decides what help cannot wait until morning.'
      ],
      example: {
        title: 'Only the kitchen',
        start: 'On Sunday, November 15, at 21:40, a kitchen fire is out in Arlo Benning\'s flat. Arlo, 82, says it is "only the kitchen". The fire brigade has cut the power, and Arlo uses an oxygen machine at night, which needs it.',
        hand: [
          { at: 'Sun Nov 15, 21:40', who: 'sh_policyholder', text: 'Calls, hears that the claims desk opens at 8 and hangs up.' },
          { at: 'Mon Nov 16, 08:05', who: 'claims_intake', spent: 3, text: 'Verifies Arlo, who has to search for the policy number.', doc: 'Loss report' },
          { at: '08:08', who: 'claims_intake', spent: 9, text: 'Types the report. Near the end Arlo says they slept in a chair without the oxygen.' },
          { at: '08:17', who: 'claims_intake', spent: 2, text: 'Emails a list of photos and the fire report number.' },
          { at: '08:19', who: 'claims_intake', spent: 4, text: 'Confirms fire is covered, with €500 deductible and hotel costs, and books a room.' },
          { at: '14:00', who: 'claims_intake', spent: 4, text: 'Files the photos a neighbor sent.' },
          { at: '14:05', who: 'claims_intake', spent: 3, text: 'Picks an adjuster from the roster and confirms to Arlo.', doc: 'Claim acknowledgment' }
        ],
        ai: [
          { at: 'Sun Nov 15, 21:40', who: 'ai', text: 'Answers, takes the report and asks whether the flat can be slept in.' },
          { at: '21:43', who: 'ai', text: 'Hears "oxygen" and "no power", stops the form and calls in the night specialist.' },
          { at: '21:45', who: 'claims_intake', spent: 4, text: 'Has Arlo ring the oxygen supplier\'s emergency number and books a nearby hotel.' },
          { at: '21:52', who: 'ai', text: 'Confirms cover and the €500 deductible, attaches the neighbor\'s photos and scores the claim.' },
          { at: '22:00', who: 'claims_intake', spent: 2, text: 'Checks the file, marks Arlo as vulnerable and sends the claim on.', doc: 'First notice of loss form' },
          { at: '22:02', who: 'ai', text: 'Sends claim number, adjuster and hotel address.', doc: 'Claim acknowledgment' }
        ],
        decision: 'Arlo goes to a hotel that night at Harbourline\'s cost and is marked for a call from the adjuster every other day. By its size this was a small kitchen claim. One remark about a machine that needs electricity changed the night, because a person took over.',
        result: [
          ['Arlo has a bed with power', 'Monday, after 8', 'Sunday, the same night'],
          ['Claim is with an adjuster', 'Monday afternoon', 'Sunday at 22:00']
        ]
      },
      wrong: [
        { what: 'A vulnerable caller is taken for an ordinary one.', seen: 'A relative calls days later, angry, about somebody living in a damp or cold home.', then: 'The claim is moved to a named handler, emergency costs are paid and the call is reviewed.' },
        { what: 'The loss date or cause is typed wrongly.', seen: 'Cover is checked against the wrong day, and the adjuster finds a different story on site.', then: 'The record is corrected from the recording and the coverage check is run again.' }
      ],
      words: [
        ['First notice of loss', 'The first report to the insurer that something has happened.'],
        ['Loss date', 'The day the damage happened, which decides which policy terms apply.'],
        ['Triage', 'Sorting new claims by urgency and difficulty.'],
        ['Vulnerable customer', 'Somebody who, for now or for good, is more easily harmed by delay or confusion.']
      ],
      real: [
        {
          who: 'Six large Australian home insurers',
          year: '2022',
          went: 'badly',
          did: 'The regulator looked at how they handled 218,256 home claims lodged in three months, many after severe floods, including how they spotted customers in a fragile state.',
          result: 'No more than 3% of claims were marked as involving a vulnerable customer, although 43% came from severe weather. The regulator concluded that many were probably missed.',
          by: 'Australian Securities and Investments Commission, Report 768 of August 2023',
          kind: 'regulator',
          url: 'https://download.asic.gov.au/media/tgrozota/rep768-published-16-august-2023.pdf'
        },
        {
          who: 'Branch',
          year: '2026',
          went: 'well',
          did: 'This American home and car insurer moved first reports of loss from an outsourced call center to a voice AI and a digital form.',
          result: 'A report takes about 7 minutes instead of more than 12, and about 43% of claims now come in this way.',
          by: 'Liberate, which sells the voice AI, reported by PYMNTS in October 2026',
          kind: 'vendor',
          url: 'https://pymnts.com/insurance/2026/liberates-ai-agents-take-over-the-insurance-night-shift'
        }
      ]
    },

    settlement: {
      about: [
        'The photos and papers are in. Now an adjuster works out what Harbourline owes: what happened, what it costs to put right, and what the policy takes off. The money still expected is set aside as a reserve, a letter goes to the customer, and Finance is told to pay.',
        'Pay too little and the customer disputes it, or lives with a half repair. Pay too much and every member carries it. Set the reserve too low and the accounts show a company richer than it is.'
      ],
      hand: [
        'Statement, photos, reports and policy are read and boiled down to half a page. The gap, such as who fitted the leaking part, is easy to read past.',
        'A second quote can take two weeks. Two contractors rarely list the same work, so the totals cannot be compared line by line.',
        'Limit first, then the deductible, then depreciation where the policy allows it: a worn floor is not always paid as new. One wrong line changes the total.',
        'The reserve is the adjuster\'s best guess of what will still be paid. It should move the day the facts move, not when the money leaves.',
        'The letter must show the calculation and say why anything is missing. Above the adjuster\'s authority it waits for the manager.',
        'Amount, payee and bank details go to Finance. One queried digit, and the payment waits for the next run.'
      ],
      ai: [
        'The summary lists facts, sources and gaps in seconds. A gap it does not know it has, such as damage under the floor, never reaches the list.',
        'It prices what the photos show and lines that up with the contractor\'s quote. Anything hidden looks like overcharging to it.',
        'From limit, deductible and wear it works out both figures and marks who may have to pay Harbourline back. Whether that party is liable it cannot decide.',
        'The adjuster checks every gap against the real world, often by telephone, and owns the figure. A disputed claim leaves this track.',
        'The manager sees proposal, changes and reasons side by side. Signing above the adjuster\'s limit stays with a person who answers for it.'
      ],
      example: {
        title: 'What the camera could not see',
        start: 'A dishwasher hose came loose under Tilda Orvane\'s kitchen floor, two weeks after a plumber fitted the machine. A contractor quotes €6,900. Photos show a swollen floor in front of the units, and nothing underneath.',
        hand: [
          { at: 'Mon Oct 12, 09:00', who: 'claims_adj', spent: 0.75, text: 'Reads the file and notes that a plumber fitted the dishwasher.' },
          { at: 'Tue Oct 13, 11:00', who: 'sh_repair', text: 'Sends the quote: floor €4,200, drying €900, subfloor €1,800.', doc: 'Repair quote' },
          { at: 'Wed Oct 14, 09:00', who: 'claims_adj', spent: 0.75, text: 'Compares it, calls about the subfloor and gets moisture readings.' },
          { at: '10:00', who: 'claims_adj', spent: 0.75, text: 'Takes €600 off for floor wear, then €500 deductible: €5,800.' },
          { at: '10:45', who: 'claims_adj', spent: 0.25, text: 'Raises the reserve from €3,000 to €5,800.' },
          { at: '11:00', who: 'claims_adj', spent: 0.5, text: 'Writes the letter. €5,800 is above the €5,000 limit.' },
          { at: 'Thu Oct 15, 15:00', who: 'claims_mgr', spent: 0.25, text: 'Checks the figures and approves.', doc: 'Settlement approval' },
          { at: 'Fri Oct 16, 09:00', who: 'claims_adj', spent: 0.25, text: 'Sends the letter and prepares the payment.', doc: 'Settlement letter' },
          { at: '09:30', who: 'claims_mgr', text: 'Releases it to Finance.', doc: 'Payment authorization' }
        ],
        ai: [
          { at: 'Tue Oct 13, 11:01', who: 'ai', text: 'Summarizes the file and prices the photos at €4,100, far below the quote.' },
          { at: '11:02', who: 'ai', text: 'Proposes €3,000 and flags a possible recovery from the plumber.' },
          { at: '14:00', who: 'claims_adj', spent: 0.3, text: 'Reads the summary and sees that no photo shows the floor under the units.' },
          { at: '14:20', who: 'claims_adj', spent: 0.6, text: 'Calls the contractor, who sends wet readings from under the units.' },
          { at: '15:00', who: 'claims_adj', spent: 0.3, text: 'Accepts the €6,900, sets reserve and settlement to €5,800.' },
          { at: '15:20', who: 'claims_adj', spent: 0.2, text: 'Checks the drafted letter and adds why €1,100 is taken off.', doc: 'Settlement letter' },
          { at: 'Wed Oct 14, 09:00', who: 'claims_mgr', spent: 0.2, text: 'Approves, with the readings attached.', doc: 'Settlement approval' },
          { at: '09:05', who: 'ai', text: 'Sends Tilda the letter and prepares the payment for Finance.' }
        ],
        decision: 'Tilda is paid €5,800 of the €6,900: €600 comes off for eight years of wear and €500 is the deductible. The low photo estimate is overruled by the moisture readings. Harbourline then claims its €5,800, and Tilda\'s €500, from the plumber\'s insurer.',
        result: [
          ['Tilda has the letter', 'Friday, October 16', 'Wednesday, October 14'],
          ['Recovery from the plumber', 'noted in the file', 'flagged on day one']
        ]
      },
      wrong: [
        { what: 'The customer is paid from a photo estimate that misses hidden damage.', seen: 'The contractor opens the floor and asks for more, or mold appears months later.', then: 'The claim is reopened, the reserve raised and the extra paid after a visit.' },
        { what: 'Nobody goes after the party who caused the loss.', seen: 'A file review finds a plumber or driver at fault and no letter ever sent.', then: 'Recovery is started late, if the time limit allows, and the customer may get the deductible back.' }
      ],
      words: [
        ['Reserve', 'Money set aside for what is still expected to be paid on a claim.'],
        ['Depreciation', 'What is taken off because the damaged thing was already used and worn.'],
        ['Authority limit', 'The highest amount a person may approve alone.'],
        ['Recovery', 'Getting the money back from whoever caused the loss, or from their insurer.']
      ],
      real: [
        {
          who: 'Aviva',
          year: '2024',
          went: 'well',
          did: 'The British insurer put AI models on its motor claims, including the work of judging who is liable.',
          result: 'Aviva says the average time to assess liability in complex cases fell by 23 days, and the use of AI in motor claims saved more than £60 million in 2024.',
          by: 'Aviva\'s figures, reported by Mortgage Solutions in March 2026',
          kind: 'company',
          url: 'https://www.mortgagesolutions.co.uk/mortgage-news/2026/03/18/aviva-rolls-out-ai-for-critical-illness-cover/'
        },
        {
          who: 'Allstate',
          year: '2010',
          went: 'mixed',
          did: 'This American insurer used software called Colossus to guide its offers for injuries after car accidents. State examiners found it had not been adjusted consistently from region to region.',
          result: 'Allstate agreed to pay $10 million to 45 states and to tell claimants about the software. The examiners found no systematic underpayment.',
          by: 'New York\'s insurance superintendent, reported by Claims Journal',
          kind: 'press',
          url: 'https://www.claimsjournal.com/news/national/2010/10/19/114146.htm'
        }
      ]
    },

    fraud_investigation: {
      about: [
        'Most claims are honest. This desk gets the few where something does not fit: a bill for damage nobody mentioned, a photo that turns up twice, the same address in four accidents. An investigator closes about three cases a week, each with a recommendation to the Director of Claims: pay, pay part of it, or deny.',
        'Both mistakes are expensive. Fraud that gets through is paid for by every other member. An honest family under suspicion waits weeks for its money and may go to court. So a suspicion is only a reason to look. To refuse, it takes evidence.'
      ],
      hand: [
        'Statement, photos and bill are read side by side. People misremember after an accident, so a contradiction is a question and not yet proof.',
        'The search goes name by name and plate by plate, and one misspelled surname finds nothing. A hit means there was a claim before, not that it was false.',
        'Does the damage fit the impact, was the picture taken before the accident? Messenger apps strip out the date, so the answer is often still "cannot tell".',
        'The slowest part. Old claims are opened one after the other and lines drawn in a spreadsheet: same shop, same phone, same clinic. What nobody opens stays invisible.',
        'Customers have to answer questions, not endure an interrogation. Open questions come first, contradictions last, and the record is read back and signed.',
        'A denial has to hold in court, so counsel reads the draft letter. Where the proof is thin, the only honest recommendation is to pay.'
      ],
      ai: [
        'The score runs from 0 to 100. It may put a claim on the investigator\'s list and nothing more: it cannot refuse a payment.',
        'Each picture is compared with all pictures from earlier claims. Honest photos get flagged too, for example when a phone has sharpened them, so the investigator opens the originals.',
        'Misspelled names are found as well. What a link means it cannot know: a shared address may be an apartment block, a shared shop simply the nearest one.',
        'What is known, where it comes from, what is open, whom to ask first. One good interview can turn the plan upside down.',
        'About four hours remain: opening the originals, talking to people, judging. The recommendation carries the name of somebody who can defend it.'
      ],
      example: {
        title: 'The radiator that was never broken',
        start: 'On Friday, October 2, Robin Hale reports a parked car that was hit overnight and drives it to Brightway Autos, across town. The shop quotes €6,840 for a bumper, a headlight and a burst radiator. But a car with a burst radiator does not get across town.',
        hand: [
          { at: 'Mon Oct 5, 09:20', who: 'claims_adj', text: 'Stumbles over the radiator and refers the claim.', doc: 'Fraud referral' },
          { at: '14:00', who: 'claims_fraud', spent: 1, text: 'Notes three open points: the drive, the radiator, a photo without a plate.' },
          { at: 'Tue Oct 6, 09:30', who: 'claims_fraud', spent: 1, text: 'Searches the claims database. Nothing on Robin Hale in ten years.' },
          { at: 'Wed Oct 7, 10:00', who: 'claims_fraud', spent: 1.5, text: 'Enlarges the shop\'s photos without a result and asks Robin for pictures.', doc: 'Request for evidence' },
          { at: 'Fri Oct 9, 09:00', who: 'claims_fraud', spent: 2.5, text: 'Opens older claims of this shop one by one. The sixth, from March, shows the same cracked headlight.' },
          { at: 'Thu Oct 15, 16:00', who: 'claims_fraud', spent: 1.5, text: 'Talks to Robin, who has a phone photo from that morning: the street under the car is dry.' },
          { at: 'Tue Oct 20, 11:00', who: 'claims_fraud', spent: 1.5, text: 'Writes the report. The Director of Claims agrees the next day.', doc: 'Investigation report' }
        ],
        ai: [
          { at: 'Fri Oct 2, 16:05', who: 'ai', text: 'Scores the new claim 81: the radiator does not fit the drive, and one photo has been seen before.' },
          { at: '16:06', who: 'ai', text: 'Shows where: a claim from March, same cracked headlight.' },
          { at: '16:10', who: 'ai', text: 'Goes through all 11 older claims of this shop. Photos repeat in four of them.' },
          { at: '16:12', who: 'ai', text: 'Drafts the summary and suggests talking to Robin first.' },
          { at: 'Mon Oct 5, 10:00', who: 'claims_fraud', spent: 1, text: 'Opens the originals, confirms the match and asks Robin for pictures.', doc: 'Request for evidence' },
          { at: 'Wed Oct 7, 15:00', who: 'claims_fraud', spent: 1.5, text: 'Talks to Robin and sees the phone photo with the dry street.' },
          { at: 'Thu Oct 8, 09:30', who: 'claims_fraud', spent: 1.5, text: 'Corrects the draft and adds the interview. The Director of Claims agrees the next day.', doc: 'Investigation report' }
        ],
        decision: 'Robin gets €1,920 for the bumper and the headlight. The other €4,920 is refused, and the shop is reported to the fraud bureau. The phone photo settles it: a burst radiator leaves a puddle. The alert came up under Robin\'s name, and Robin was the wrong person to accuse.',
        result: [
          ['Robin knows the outcome', '19 days after the claim', '7 days after the claim'],
          ['Other claims with copied photos', '1 found', '4 found']
        ]
      },
      wrong: [
        { what: 'An honest customer is treated like a suspect.', seen: 'A complaint or a lawyer\'s letter, after weeks of silence.', then: 'A second investigator reviews the case. The claim is paid with an apology, and the rule behind the alert is checked.' },
        { what: 'Nobody believes the alerts any more.', seen: 'Nine out of ten are harmless, and the list is clicked away before lunch.', then: 'Rules that never led to a case are dropped, and a few claims without an alert are checked at random.' }
      ],
      words: [
        ['Referral', 'The note with which an adjuster hands a claim to the investigators.'],
        ['Fraud score', 'A number for how unusual a claim looks. It says nothing about guilt.'],
        ['Link chart', 'A drawing of who shares an address, a phone number, a car or a repair shop.'],
        ['Fraud bureau', 'An office run by the industry that collects confirmed cases and warns other insurers.']
      ],
      real: [
        {
          who: 'Zurich UK',
          year: '2026',
          went: 'well',
          did: 'Links each claim with company registers, credit data and the industry\'s fraud register, and puts specialist investigators next to the software.',
          result: 'In twelve months it found 4,359 fraudulent claims worth £109.3 million. About one in five came from the linked data: 860 claims worth £17.9 million.',
          by: 'Zurich, reported by Insurance Business in November 2026',
          kind: 'company',
          url: 'https://www.insurancebusinessmag.com/uk/news/claims/zurich-uncovers-record-109-million-of-fraud-as-gangs-turn-to-ai-596232.aspx'
        },
        {
          who: 'Michigan\'s unemployment agency',
          year: '2013 to 2015',
          went: 'badly',
          did: 'Let a computer system accuse people of cheating and stopped their benefits. When they challenged it, neither the agency nor the state could show evidence.',
          result: 'About 40,000 people were wrongly accused. Of the findings the state checked again, 93% were wrong. In 2024 a court approved a settlement of 20 million dollars.',
          by: 'University of Michigan, on the court case. The 93%: Michigan Public, on the state\'s own review',
          kind: 'study',
          url: ['https://stpp.fordschool.umich.edu/sites/stpp/files/2024-08/stpp-midas-explainer.pdf', 'https://www.michiganpublic.org/post/state-review-93-state-unemployment-fraud-findings-were-wrong']
        }
      ]
    },

    submission: {
      about: [
        'A broker wants a price for a business that Harbourline does not insure yet. The email brings a proposal form, loss runs from earlier insurers and a list of buildings. Underwriting decides whether to take the risk, at what premium and on what conditions, and sends a quote. If it is too big for one signature, a manager decides.',
        'The same broker usually asks several insurers at once, and a quote that arrives late is often not read. Yet most of the four hours go into typing what somebody else has already typed, before anybody knows whether the risk is wanted.'
      ],
      hand: [
        'The attachments are scans, spreadsheets and forwarded mails. A loss run from a previous insurer is missing in many submissions, and without it nobody can price.',
        'An assistant types every building and every sum into the policy system, more than an hour for a long schedule. A total that sits on a second sheet is easy to miss.',
        'The appetite guide lists trades that are wanted, watched and refused. The owners and the company are checked against the sanctions lists before any price is discussed.',
        'Flood and crime scores are looked up address by address. A registered office in town says nothing about the warehouse down by the river.',
        'The underwriter carries the figures into a rating spreadsheet, chooses deductible and conditions, and writes the quote. Above the limit the quote waits for the manager.'
      ],
      ai: [
        'It reads form, loss runs and schedule into fields and marks each figure with the page it came from. What it cannot read it leaves empty and lists, instead of guessing.',
        'Register, flood, crime and sanctions data arrive by themselves. A lookalike name is shown to a person, never cleared by the machine.',
        'The score says how well the risk fits the written guide, and sorts the queue. It cannot decline: a low rank still gets opened.',
        'The underwriter checks the figures that move the price against the source page, asks the broker what is missing, and sets premium, deductible and conditions.',
        'The limit counts the whole sum insured, business interruption included. The system blocks the quote until the manager has signed.'
      ],
      example: {
        title: 'The fire in the dust extractor',
        start: 'On Monday, November 9, broker Joris Bakker emails Brindlewood Joinery: €2.4M of buildings, machines and stock, plus €600,000 for business interruption, and one fire claim of €38,000 in 2023. The guide ranks a woodworker with a recent fire at the very bottom. Is it a bad risk?',
        hand: [
          { at: 'Mon Nov 9, 08:40', who: 'sh_broker', text: 'Sends proposal form, loss runs, schedule and an old invoice.', doc: 'Broker submission' },
          { at: 'Wed Nov 11, 09:00', who: 'uw_assistant', spent: 1.25, text: 'Types in two addresses and five years of losses. Finds the business interruption sum on a second sheet.', doc: 'Submission summary' },
          { at: 'Thu Nov 12, 09:00', who: 'uw_underwriter', spent: 1, text: 'Checks guide, sanctions lists and flood scores. The guide says woodworking with a fire goes to the bottom.' },
          { at: '10:30', who: 'uw_underwriter', spent: 0.25, text: 'Opens the invoice: spark detection for €14,500, fitted in March 2024. Asks Joris for the service log.' },
          { at: '15:00', who: 'uw_underwriter', spent: 0.75, text: 'Log in hand, rates the risk at €11,400 a year in the spreadsheet.' },
          { at: 'Fri Nov 13, 11:00', who: 'uw_underwriter', spent: 0.25, text: 'The total is €3.0M, above the €2.5M limit. Writes the referral.', doc: 'Underwriting referral' },
          { at: 'Mon Nov 16, 10:00', who: 'uw_mgr', spent: 0.5, text: 'Approves, on condition that the spark detection is serviced twice a year.', doc: 'Referral decision' },
          { at: '11:00', who: 'uw_underwriter', text: 'Sends Joris the quote with its conditions.', doc: 'Quote' }
        ],
        ai: [
          { at: 'Mon Nov 9, 08:40', who: 'sh_broker', text: 'Sends proposal form, loss runs, schedule and an old invoice.', doc: 'Broker submission' },
          { at: '08:43', who: 'ai', text: 'Reads all four, adds flood and sanctions data, totals €3.0M and ranks it near the bottom: woodworking, fire in 2023.' },
          { at: '11:00', who: 'uw_underwriter', spent: 0.25, text: 'Opens it despite the rank and sees the invoice for spark detection, which the score did not count.' },
          { at: '11:15', who: 'uw_underwriter', spent: 0.25, text: 'Asks Joris whether the system has been serviced since.' },
          { at: '15:30', who: 'uw_underwriter', spent: 0.5, text: 'Reads the service log and sets €11,400 a year, deductible €5,000, service twice a year.' },
          { at: '16:00', who: 'uw_underwriter', spent: 0.25, text: 'Adds the reasons to the drafted referral.', doc: 'Underwriting referral' },
          { at: 'Tue Nov 10, 09:00', who: 'uw_mgr', spent: 0.25, text: 'Approves the €3.0M with the same conditions.', doc: 'Referral decision' },
          { at: '09:10', who: 'uw_underwriter', text: 'Sends Joris the quote with its conditions.', doc: 'Quote' }
        ],
        decision: 'Harbourline quotes €11,400 a year. The fire started in the extractor, the spark detection went in afterwards, the service log shows it has been kept up, and there has been no claim since. The rank was right by the guide. Whether the cause of a fire is cured is a judgment, and it stays with the underwriter and the manager.',
        result: [
          ['Quote reaches the broker', 'after 7 days', 'the next morning'],
          ['Typing before anybody judges the risk', '1.25 h', 'none']
        ]
      },
      wrong: [
        { what: 'A figure is read or typed wrongly, say €150,000 instead of €1,500,000 for the building.', seen: 'At a claim, when the sum insured turns out far too low.', then: 'The underwriter compares the large sums with the source page before quoting. After a loss the file shows what the broker really sent.' },
        { what: 'Good risks sink in the ranking and are never opened.', seen: 'Brokers report that competitors write what Harbourline left unanswered.', then: 'Every submission gets an answer within the agreed days, and the low ranks are sampled each week.' }
      ],
      words: [
        ['Loss run', 'The list of past claims that an earlier insurer issues for a business.'],
        ['Appetite', 'The kinds of risk an insurer wants, tolerates or refuses, written down in a guide.'],
        ['Referral', 'Passing a case up because it exceeds what one person may sign.'],
        ['Business interruption', 'Cover for the profit and fixed costs lost while a damaged business stands still.']
      ],
      real: [
        {
          who: 'Hiscox',
          year: '2024 to 2026',
          went: 'well',
          did: 'This London insurer let generative AI read broker submissions for sabotage and terrorism cover and draft the email with the price, ready for an underwriter to review. It began with renewals from the US and Canada.',
          result: 'Quotes came in minutes. In 2026 Hiscox reported that speed to quote had improved by around 75% in terrorism and in cover for architects and engineers.',
          by: 'Hiscox, in an August 2024 release, and Insurance Business on its results of November 2026',
          kind: 'company',
          url: ['https://hiscoxgroup.com/node/50821', 'https://www.insurancebusinessmag.com/uk/news/breaking-news/hiscox-ai-tool-cuts-quote-times-75-as-london-market-retreats-595922.aspx']
        }
      ]
    },

    policy_issue: {
      about: [
        'The customer has said yes. The broker sends a bind order, and Harbourline has to turn the quote into a contract: a schedule with addresses and sums, the wording, and endorsements, the added pages that widen or narrow the cover for this risk. Finance gets a debit note so that the premium can actually be collected.',
        'Cover usually starts before the paper arrives, sometimes weeks before. If the policy then says something other than the quote, nobody notices until a claim, and by that time both sides read the difference their own way.'
      ],
      hand: [
        'Sums, addresses and deductibles are typed again from the quote. A quote that was renegotiated exists in three versions, and only the last one binds.',
        'The names were checked before the quote, but lists change, sometimes within days. The trainee saves a dated record to show that the check was made before the policy left.',
        'Standard wording comes from templates, the special conditions from the underwriter\'s notes. An endorsement copied from a similar client may bring that client\'s deductible with it.',
        'Document against quote against bind order, line by line. The bind order is often a short email, and a wish for something new can hide in one friendly sentence.',
        'A wrong figure sends the pack back to the start. Once issued, a mistake can only be put right by a further endorsement, which the client must be told about.',
        'Premium, tax and commission go on the debit note. If the policy changes afterward, the note has to change too, or Finance chases the wrong amount.'
      ],
      ai: [
        'The record and documents are built from the quote version that was bound, so nothing is typed twice. It cannot add cover that nobody has priced.',
        'Every figure and clause is matched with the quote and differences are listed. "No differences" only means the two agree, not that the quote is still right.',
        'The sanctions check runs again with a time stamp, and the debit note is drafted. A possible name match stops the pack until a person has looked.',
        'The assistant works through the list and reads the bind order in the broker\'s own words. What the client now wants is not in either document.',
        'Custom wording and anything that changes the price go to the underwriter. The system releases such a policy only with that signature.'
      ],
      example: {
        title: 'One sentence about the unit next door',
        start: 'On Thursday, November 19, broker Sanne Boer binds a print shop with Harbourline: €6,240 a year, cover from December 1. The email ends: "By the way, they took the unit next door on Monday." Nobody has priced that unit, and €180,000 of paper is going into it.',
        hand: [
          { at: 'Thu Nov 19, 09:15', who: 'sh_broker', text: 'Sends the bind order, with that last line.', doc: 'Bind order' },
          { at: 'Mon Dec 7, 10:00', who: 'uw_assistant', spent: 8, text: 'Copies the quoted terms across, field by field.' },
          { at: 'Tue Dec 8, 09:00', who: 'uw_trainee', spent: 5, text: 'Checks company and directors again and saves the dated result.', doc: 'Sanctions screening record' },
          { at: 'Wed Dec 9, 14:00', who: 'uw_assistant', spent: 10, text: 'Puts together schedule, wording and two endorsements.' },
          { at: 'Thu Dec 10, 11:00', who: 'uw_assistant', spent: 9, text: 'Compares line by line, reaches the last line of the email and takes it to the underwriter.', doc: 'Policy document pack' },
          { at: 'Fri Dec 11, 09:30', who: 'uw_underwriter', spent: 6, text: 'Adds the unit from December 1 for €420 a year and tells Sanne.' },
          { at: 'Mon Dec 14, 10:00', who: 'uw_assistant', spent: 4, text: 'Corrects the schedule, issues the policy and files a copy.', doc: 'Policy documents' },
          { at: '10:05', who: 'uw_assistant', spent: 3, text: 'Raises the debit note for €7,259.40.', doc: 'Premium debit note' }
        ],
        ai: [
          { at: 'Thu Nov 19, 09:15', who: 'sh_broker', text: 'Sends the bind order, with that last line.', doc: 'Bind order' },
          { at: '09:17', who: 'ai', text: 'Builds the documents, compares them with the quote and reports no differences. Sanctions check clear.', doc: 'Policy document pack' },
          { at: '10:00', who: 'uw_assistant', spent: 5, text: 'Reads the bind order before releasing, sees the unit next door and stops the pack.' },
          { at: '11:30', who: 'uw_underwriter', spent: 6, text: 'Asks Sanne what is stored there, prices it at €420 and writes the endorsement.' },
          { at: '11:45', who: 'uw_assistant', spent: 1, text: 'Sends the corrected policy. The debit note has followed the new premium.', doc: 'Policy documents' }
        ],
        decision: 'The unit is insured from December 1 for €420 more, so the premium is €6,660, plus €599.40 tax. The underwriter accepts it because it has the same alarm and the same walls as the shop. Had it been issued exactly as quoted, the documents would have been correct and the paper uninsured.',
        result: [
          ['Broker knows whether the unit is covered', 'December 11', 'the same morning'],
          ['Policy sent out', '25 days after binding', 'the day of binding']
        ]
      },
      wrong: [
        { what: 'The policy goes out with an exclusion that the quote never mentioned.', seen: 'At the first claim, when the broker lays the two side by side.', then: 'The case goes to the underwriting manager. What was promised in the quote is usually honored, and the template is corrected.' },
        { what: 'The differences list is so long that people stop reading it.', seen: 'Forty entries about commas and page numbers, with one changed deductible among them.', then: 'Differences in money, dates, addresses and exclusions are put on top, and layout differences are hidden.' }
      ],
      words: [
        ['Bind order', 'The broker\'s instruction to put the cover in force on the quoted terms.'],
        ['Schedule', 'The pages of a policy that name who and what is insured, for how much.'],
        ['Endorsement', 'An added page that changes the standard wording for one policy.'],
        ['Debit note', 'The bill for premium, tax and commission that Finance collects.']
      ],
      real: [
        {
          who: 'American International Group',
          year: '2007 to 2012',
          went: 'badly',
          did: 'Issued cargo and other marine policies whose sanctions exclusion was mostly too narrow to work, and some with none. Some clients asked for single-shipment policies, which had no such clause.',
          result: 'AIG reported itself. It had 555 apparent violations of US sanctions, involving Iran, Sudan and Cuba among others, and agreed in 2017 to pay $148,698.',
          by: 'US Treasury, Office of Foreign Assets Control, enforcement notice of June 2017',
          kind: 'regulator',
          url: 'https://ofac.treasury.gov/media/11141/download'
        },
        {
          who: 'Heffernan Insurance Brokers',
          year: '2025',
          went: 'well',
          did: 'This US broker, on the receiving end of insurers\' documents, had checked issued policies by hand, much of it with outside help. It now lets an AI agent compare the coverage details, list the discrepancies and draft correction requests to the insurer.',
          result: 'Turnaround for standard policies fell from up to several days to 15 minutes. The firm was moving 80% of its checking over.',
          by: 'Heffernan, in a post of September 2025',
          kind: 'company',
          url: 'https://www.heffins.com/how-heffernan-transformed-the-policy-checking-status-quo/'
        }
      ]
    },

    renewal: {
      about: [
        'Sixty days before a policy runs out, somebody at Harbourline has to say on what terms it continues. The claims of the year, the payments, what the business now does and what the rating guide would charge today lie side by side. What goes out is a renewal invitation to the broker, a changed price, or a refusal.',
        'Most renewals need no thought and a few need a lot, and in a list sorted by date both look alike. A tired yes carries an underpriced risk for another year. A careless increase sends a good customer to a competitor, who is glad to have them.'
      ],
      hand: [
        'Expiring terms from one system, claims from a second, payments from a third. An open claim has only an estimate, which can still double.',
        'The expiring premium stands next to what the guide would ask today. A gap may be an old discount, a new rate, or a mistake made last year and copied since.',
        'New machines, a tenant upstairs, a second shift: brokers rarely report them unasked. For a large risk a surveyor visits, and the visit has to be booked weeks ahead.',
        'Renew, reprice or decline. For a loss-making account the question is whether it can happen again, and a total in a spreadsheet does not say.',
        'The terms go to the broker with time to look elsewhere. If the price rises sharply, the account executive calls before the letter arrives.'
      ],
      ai: [
        'It collects claims, payments and public changes to the business and prices each policy by the current guide. It knows only what has been recorded.',
        'Unchanged, claim-free and inside set limits means proposed for automatic renewal. A claim, a large price move or a new activity takes the policy out.',
        'The underwriter gets the exceptions with the reason on top, and asks what the figures cannot say: what caused the loss, and who ended up paying.',
        'Each month the manager draws policies that nobody looked at and reads them as if they were new. A wrong limit shows up here before the claims do.'
      ],
      example: {
        title: 'The bakery that flooded from above',
        start: 'On Monday, November 16, the policy of Sallow Street Bakery comes up: it expires on January 15, 2027, and costs €3,800 a year. A €21,400 water claim from 2025 is on file. The guide with that claim asks €5,300, or 39% more. Does the bakery deserve it?',
        hand: [
          { at: 'Mon Nov 16, 09:00', who: 'uw_assistant', spent: 12, text: 'Pulls policy, claims and payments. Every installment has been paid on time.', doc: 'Renewal pack' },
          { at: 'Tue Nov 17, 10:00', who: 'uw_trainee', spent: 9, text: 'Works out the guide price with the claim: €5,300.', doc: 'Rating guide comparison' },
          { at: '14:00', who: 'uw_underwriter', spent: 7, text: 'Asks the broker about changes to the bakery. There are none.' },
          { at: '14:10', who: 'uw_underwriter', spent: 4, text: 'Sees three years of premium, €11,400, against €21,400 paid, and asks Claims for the detail.', doc: 'Loss history request' },
          { at: 'Tue Nov 24, 11:00', who: 'claims_adj', text: 'Answers: a burst pipe in the flat above, and its insurer repaid all €21,400 in October.' },
          { at: '15:00', who: 'uw_underwriter', spent: 6, text: 'Takes the claim out of the price: €3,950.' },
          { at: '15:10', who: 'uw_underwriter', spent: 7, text: 'Writes the terms and the reason for a second opinion.', doc: 'Renewal terms' },
          { at: 'Wed Nov 25, 09:00', who: 'uw_sr', spent: 5, text: 'Agrees. The invitation goes to the broker the same morning.' }
        ],
        ai: [
          { at: 'Mon Nov 16, 06:00', who: 'ai', text: 'Builds the pack, prices €5,300 and holds the policy back from automatic renewal because of the claim.', doc: 'Renewal pack' },
          { at: '09:30', who: 'uw_underwriter', spent: 4, text: 'Reads that the water came from above. A baker cannot repair a neighbor\'s pipe.' },
          { at: '09:35', who: 'uw_underwriter', spent: 2, text: 'Asks the adjuster whether anything came back from the neighbor\'s side.', doc: 'Loss history request' },
          { at: 'Wed Nov 18, 11:00', who: 'claims_adj', text: 'All €21,400 was repaid. The money sits in the accounts and was never linked to the claim.' },
          { at: '14:00', who: 'uw_underwriter', spent: 4, text: 'Overrides the price to €3,950 and notes why.', doc: 'Renewal terms' },
          { at: '15:00', who: 'uw_sr', spent: 2, text: 'Agrees, and the invitation goes to the broker.' }
        ],
        decision: 'The bakery is offered €3,950, which is €150 or 4% more than last year. The only loss came from somebody else\'s pipe, and the whole sum is back. A 39% increase would have been built on money that Harbourline had already got back, and the broker would have taken the bakery elsewhere.',
        result: [
          ['Broker has the terms', 'after 9 days', 'after 2 days'],
          ['Repayment from the neighbor found', 'Tue Nov 24', 'Wed Nov 18']
        ]
      },
      wrong: [
        { what: 'A business has changed and the policy renews on last year\'s facts.', seen: 'At a claim, when the adjuster finds a deep fryer where the file says bread.', then: 'Coverage Counsel checks what was declared. Renewal letters ask plainly about changes, and new public records take a policy out of the automatic lane.' },
        { what: 'An error in last year\'s price is carried forward.', seen: 'The expiring premium and the guide differ, and nobody can say why.', then: 'The underwriter rates the risk from the start and records the correction, and the broker hears the reason.' }
      ],
      words: [
        ['Renewal invitation', 'The offer of price and terms for the next policy year.'],
        ['Expiring premium', 'What the customer pays for the year that is now ending.'],
        ['Loss-making account', 'A customer whose claims have cost more than the premiums paid in.'],
        ['Rating guide', 'The written rules and rates from which an underwriter works out a price.']
      ],
      real: [
        {
          who: 'Zurich Insurance',
          year: '2021',
          went: 'badly',
          did: 'Renewed the plant cover of Niramax, a waste recycler, after working out the premium without properly applying its rate for waste risks. After a fire it tried to void the policy because Niramax had not disclosed conditions set by another insurer.',
          result: 'In 2021 the Court of Appeal held that the cheaper terms came from the pricing mistake alone, not from what was left unsaid, and Zurich could not avoid the policy.',
          by: 'Court of Appeal of England and Wales, as reported by the law firm Mills & Reeve in July 2021',
          kind: 'court',
          url: 'https://www.mills-reeve.com/publications/underwriting-on-trial/'
        }
      ]
    },

    broker_onboarding: {
      about: [
        'A brokerage wants to sell Harbourline\'s policies. Before it may, somebody has to establish who owns it, whether it and its people hold licenses, and who pays if its advice goes wrong. Then come the contract, the commission rates and the portal logins. The answer is an appointment, sometimes with conditions, or a no.',
        'From the day of appointment the broker speaks to customers about Harbourline\'s products and holds their premiums on the way through. A weak check shows up months later. A slow one loses the broker, who takes the first clients to whoever answered.'
      ],
      hand: [
        'Application, licenses and certificate arrive in separate emails, one of them as a photo of a framed document. The account executive chases what is missing.',
        'The register shows the firm and each adviser, and what kind of business each may sell. Owners are screened too, and a common surname gives false matches to clear.',
        'A young brokerage has little to show: a business plan and a bank statement. Compliance also asks whether one large client makes up most of the expected premium.',
        'Most sign the standard agreement. A request for higher commission or different wording starts a loop between broker, Legal and the Head of Distribution.',
        'One wrong rate in the policy system is paid out on every policy until a broker statement fails to match.'
      ],
      ai: [
        'The application asks only what applies to this firm and reads uploads at once. A blurred or expired document is sent back the same minute.',
        'Licenses and owners are checked against register and lists. It can tell that two company names differ. Whether one insurance covers both is a legal question.',
        'It fills the standard template and marks every change the broker asked for. It cannot concede a clause or a rate.',
        'The Head of Distribution sees the checks, the open points and the requested rate on one page, and signs for the risk or declines it.',
        'Legal reads only the changed clauses, such as who owns the client relationship if the agreement ends.'
      ],
      example: {
        title: 'A certificate in the old firm\'s name',
        start: 'On Monday, October 5, Benedikt Sommer, who left a larger brokerage in September, applies to place business with Harbourline: about €600,000 of premium a year, and 17.5% commission instead of the standard 15%. The attached errors and omissions certificate is in date, for €2M. Is the new firm covered?',
        hand: [
          { at: 'Mon Oct 5, 09:00', who: 'sh_broker', text: 'Sends application, licenses and certificate by email.', doc: 'Broker appointment application' },
          { at: 'Wed Oct 14, 11:00', who: 'dist_bdm', spent: 1, text: 'Has chased the second license twice and passes the file on.', doc: 'Broker onboarding file' },
          { at: 'Tue Oct 20, 09:00', who: 'dist_support', spent: 2, text: 'Checks licenses, screens the owner and reads the business plan.', doc: 'Broker due diligence file' },
          { at: 'Thu Oct 22, 14:00', who: 'rlc_compliance', spent: 0.5, text: 'Sees that the certificate names the former employer, not the new company. Asks for a new one.' },
          { at: 'Mon Nov 2, 10:00', who: 'sh_broker', text: 'Sends a certificate in the new firm\'s name, dated October 30.' },
          { at: 'Wed Nov 4, 11:00', who: 'rlc_counsel', spent: 0.75, text: 'Drafts the agreement, keeping the standard clause on clients.', doc: 'Broker agreement' },
          { at: 'Fri Nov 6, 16:00', who: 'dist_head', spent: 0.25, text: 'Approves at 15% and signs.' },
          { at: 'Tue Nov 10, 09:00', who: 'dist_support', spent: 0.5, text: 'Sets up users and rates and confirms the appointment.', doc: 'Appointment confirmation' }
        ],
        ai: [
          { at: 'Mon Oct 5, 09:00', who: 'sh_broker', text: 'Completes the online application and uploads the documents.', doc: 'Broker appointment application' },
          { at: '09:06', who: 'ai', text: 'Verifies both licenses, screens the owner, drafts the agreement and notes that the certificate names another firm.' },
          { at: 'Tue Oct 6, 10:00', who: 'dist_support', spent: 0.25, text: 'Reads the note and asks Benedikt whose policy it is.' },
          { at: '14:00', who: 'rlc_compliance', spent: 0.25, text: 'Rules that the former employer\'s insurance does not follow Benedikt to a new company.' },
          { at: 'Wed Oct 7, 11:00', who: 'rlc_counsel', spent: 0.5, text: 'Rejects the change to the clause on who keeps the clients.', doc: 'Broker agreement' },
          { at: 'Thu Oct 8, 15:00', who: 'dist_head', spent: 0.25, text: 'Approves at 15%, effective only once a certificate in the new name is on file.' },
          { at: 'Fri Oct 16, 09:00', who: 'sh_broker', text: 'Uploads the new firm\'s certificate, just issued.' },
          { at: '09:30', who: 'dist_support', spent: 0.25, text: 'Releases the logins and confirms the appointment.', doc: 'Appointment confirmation' }
        ],
        decision: 'The brokerage is appointed at the standard 15%, and only with insurance of its own. The certificate was genuine, but it protected the firm Benedikt had left. A wrong piece of advice from the new one would have met no insurer. A higher rate can be discussed after a year of actual business.',
        result: [
          ['Broker can quote', 'after 36 days', 'after 11 days'],
          ['Missing cover noticed', 'after 17 days', 'the same morning']
        ]
      },
      wrong: [
        { what: 'A license or certificate lapses after the appointment.', seen: 'At renewal of the agreement, or when a client complains and nobody is insured.', then: 'Expiry dates are watched, the broker is warned a month ahead, and new business stops on the day it lapses.' },
        { what: 'An adviser sells before being appointed.', seen: 'A policy arrives with a name that is not in the system.', then: 'Compliance checks what was sold, completes the checks or stops the person, and reports to the regulator where it must.' }
      ],
      words: [
        ['Appointment', 'The formal permission for a broker to place business with one insurer.'],
        ['Errors and omissions insurance', 'Cover that pays when a broker\'s own mistake costs a client money.'],
        ['Due diligence', 'The checks made on a partner before signing with them.'],
        ['Commission schedule', 'The list of what the broker earns on each product.']
      ],
      real: [
        {
          who: 'CoverTree',
          year: '2026',
          went: 'well',
          did: 'This Detroit insurer connected the appointment of its agents to the policy system, so that an appointment starts by itself with an agent\'s first application.',
          result: 'According to the account, agents who had waited weeks could be ready to sell in minutes, within the first 90 days of the change.',
          by: 'FinTech Global, on the work with the supplier Producerflow, April 2026',
          kind: 'vendor',
          url: 'https://fintech.global/2026/04/21/how-producerflow-powers-a-faster-producer-onboarding-model-for-insurers/'
        },
        {
          who: 'Florists Mutual Insurance',
          year: '2016 to 2019',
          went: 'badly',
          did: 'Let an agency and a producer handle business in Washington state without an appointment, and let another producer carry on after the appointment had lapsed.',
          result: '178 transactions worth $642,240 in premiums had no appointment behind them. The commissioner fined the insurer $50,000, for these and other violations.',
          by: 'Washington Insurance Commissioner, reported by Insurance Journal in November 2019',
          kind: 'regulator',
          url: 'https://www.insurancejournal.com/news/west/2019/11/01/547268.htm'
        }
      ]
    },

    broker_review: {
      about: [
        'Every quarter the account executive sits down with each larger broker. Before that, somebody has to know what the broker sent, what was quoted, what was bound and what it cost in claims. The meeting ends in requests from both sides, and now and then in a question about commission or the agreement itself.',
        'A broker who sends risks nobody wants wastes underwriting hours. One whose good risks wait too long moves them elsewhere and says nothing. Both show up in figures that live in three systems, and a single ratio can point at the wrong party.'
      ],
      hand: [
        'Premium comes from the policy system, quotes from underwriting\'s list, claims from the claims system. The same client appears under three spellings, which are matched by eye.',
        'Hit ratio is binds per quote, loss ratio is claims per premium. On a small book one large claim swings the second by dozens of points.',
        'Why a submission was declined is often three words in a free text field. Complaints sit somewhere else again.',
        'The deck puts figures next to asks: more of this kind of risk, fewer of that. A commission change needs a yes from the Head of Distribution first.',
        'Promises made over coffee go into the CRM days later, shortened. At the next visit the broker remembers them better than the insurer does.'
      ],
      ai: [
        'The scorecard is built from live data and shows how many submissions fit appetite. It cannot say whether a large loss was bad luck or a bad choice.',
        'The brief lists declined risks with reasons, quotes still open and renewals coming. It reports delays on Harbourline\'s side as plainly as the broker\'s shortfalls.',
        'With the broker\'s consent the visit is transcribed, and actions get an owner and a date. A doubtful remark is checked before it is stored.',
        'The account executive chooses what to raise and what to leave. A broker told of their faults in the wrong tone stops sending business.',
        'Ending an agreement or moving a rate stays at the top of Distribution, where somebody weighs what a table lacks: years together and the market around.'
      ],
      example: {
        title: 'Worst in the ranking, for one fire',
        start: 'On Monday, October 19, the account executive prepares the visit to broker Bettina Sorensen. The ranking puts the brokerage last: €640,000 of premium, €717,000 of claims, a loss ratio of 112%. The sales manager asks whether the 15% commission should be cut.',
        hand: [
          { at: 'Mon Oct 19, 09:00', who: 'dist_bdm', spent: 1, text: 'Exports premium, quotes and claims and matches the client names.', doc: 'Broker production report' },
          { at: 'Tue Oct 20, 10:00', who: 'dist_bdm', spent: 1.25, text: 'Builds the tables. One warehouse fire is €410,000; without it the ratio is 48%.', doc: 'Loss ratio by broker report' },
          { at: 'Wed Oct 21, 14:00', who: 'dist_bdm', spent: 0.75, text: 'Reads the declines, most of them restaurants, and notices how often Bettina chased a quote.' },
          { at: 'Fri Oct 23, 09:00', who: 'dist_bdm', spent: 0.5, text: 'Writes the deck: 120 submissions, 66 quotes, 12 policies.', doc: 'Broker review pack' },
          { at: '15:00', who: 'dist_head', spent: 0.25, text: 'Keeps the commission at 15%.' },
          { at: 'Thu Oct 29, 10:00', who: 'sh_broker', text: 'Hears the figures and says 31 quotes took more than five working days.', doc: 'Broker scorecard' },
          { at: 'Fri Oct 30, 11:00', who: 'dist_bdm', spent: 0.25, text: 'Logs the visit and the promise of faster quotes.' }
        ],
        ai: [
          { at: 'Mon Oct 19, 06:00', who: 'ai', text: 'Builds the scorecard: loss ratio 112%, 48% without the fire, and 31 of 66 quotes later than five working days.', doc: 'Broker review pack' },
          { at: '09:00', who: 'dist_bdm', spent: 0.4, text: 'Reads the brief: the hit ratio is down from 27% to 18%, and most declines are restaurants.' },
          { at: '09:30', who: 'dist_bdm', spent: 0.3, text: 'Opens the fire claim: faulty wiring, at a client with a clean record.' },
          { at: '10:00', who: 'dist_bdm', spent: 0.3, text: 'Sends the late open quotes to the sales manager before the visit.' },
          { at: '14:00', who: 'dist_head', spent: 0.1, text: 'Agrees that the commission stays.' },
          { at: 'Thu Oct 29, 10:00', who: 'sh_broker', text: 'Goes through the scorecard, with the open quotes already priced.', doc: 'Broker scorecard' },
          { at: '12:00', who: 'dist_bdm', spent: 0.1, text: 'Checks the drafted notes and actions in the CRM.' }
        ],
        decision: 'The commission stays at 15% and the brokerage stays in the top visiting group. One fire explains the loss ratio. The fall in hit ratio is mostly Harbourline\'s own doing: almost half the quotes arrived late. The sales manager takes the waiting ones to Underwriting, and Bettina agrees to send fewer restaurants, which are mostly declined.',
        result: [
          ['Late quotes reach underwriting', 'after the October 29 visit', 'ten days before it'],
          ['Data ready to discuss', 'Friday, October 23', 'Monday, October 19']
        ]
      },
      wrong: [
        { what: 'A broker is penalized for one large claim.', seen: 'The ratio jumps in a single quarter, and the other years look ordinary.', then: 'Large losses are shown apart, several years are compared, and commission is not touched on one quarter.' },
        { what: 'Figures in the meeting do not match the broker\'s own.', seen: 'The broker counts policies that the insurer books under another agency number.', then: 'Sales operations reconciles the codes, and the scorecard goes out again before anything is agreed.' }
      ],
      words: [
        ['Hit ratio', 'The share of quotes that turn into policies.'],
        ['Loss ratio', 'Claims cost divided by premium, here for one broker\'s clients.'],
        ['Appetite', 'Which risks Harbourline is looking for and which it avoids.'],
        ['Book', 'All the policies that one broker has placed with the insurer.']
      ]
    },

    direct_sale: {
      about: [
        'Somebody asks what it would cost to insure a house or a car, with no broker in between. Thirty or so questions decide what it costs and whether the standard rules allow it at all. A licensed agent explains what is covered, takes the first payment and sends the policy the customer will rely on.',
        'The price rests on the customer\'s own answers. A wrong one can cost them the payout years later, often without any wish to mislead. Meanwhile somebody comparing three insurers in one evening has bought elsewhere before the callback comes.'
      ],
      hand: [
        'The callback often reaches a voicemail. When it connects, the agent reads out thirty questions, from year of construction to claims in the last five years.',
        'Each answer is typed while the customer waits. A guess at the floor area moves the price, and nothing checks it.',
        'Price is what people ask about, exclusions are what they later dispute. The agent has to say what water damage, business use and empty months do to the cover.',
        'The customer confirms the statements they made, on a recorded line. A yes to a long list read quickly is weak evidence of anything.',
        'Policy documents go out and the sale is logged. If the start date is wrong by a day, the customer is uninsured on the day they move.'
      ],
      ai: [
        'At any hour it asks the rating questions in plain words and says that it is not a person. It does not give advice on what to buy.',
        'Building and vehicle records fill in what they know. The customer is shown each filled value, because a record can be twenty years out of date.',
        'Those who did not buy get a follow-up, only if they agreed to be contacted, and it stops as soon as they say no.',
        'The agent starts from a filled quote and spends the minutes on the person: what they do in the house, what they expect to be paid.',
        'Anything outside the rules goes to an underwriter. Neither the software nor the agent may bend a rule to save a sale.'
      ],
      example: {
        title: 'The kiln in the garage',
        start: 'On Tuesday, November 24, at 21:10, Signe Brandt asks online for home insurance from December 1, the day of the move. The form says no business use. But a pottery kiln is going into the garage, and Signe sells mugs from it at weekend markets.',
        hand: [
          { at: 'Tue Nov 24, 21:10', who: 'sh_policyholder', text: 'Leaves a request on the website.', doc: 'Quote request' },
          { at: 'Thu Nov 26, 12:30', who: 'dist_agent', spent: 8, text: 'Reaches Signe on the third try and asks the rating questions.' },
          { at: '12:38', who: 'dist_agent', spent: 3, text: 'Keys the answers and reads out €372 a year.' },
          { at: '12:41', who: 'dist_agent', spent: 5, text: 'Explains the cover. At "no business use" Signe asks whether selling mugs counts.' },
          { at: '12:50', who: 'dist_agent', text: 'Sends the case to Underwriting.', doc: 'Quote referral' },
          { at: 'Fri Nov 27, 10:00', who: 'uw_underwriter', spent: 3, text: 'Accepts the kiln on its own electrical circuit, for €48 more.' },
          { at: '15:00', who: 'dist_agent', spent: 2, text: 'Calls back, confirms the statements and takes the first €35.', doc: 'First premium payment' },
          { at: '15:05', who: 'dist_agent', spent: 1, text: 'Sends the documents and logs the sale.', doc: 'Policy confirmation' }
        ],
        ai: [
          { at: 'Tue Nov 24, 21:10', who: 'sh_policyholder', text: 'Asks for a price in the chat.', doc: 'Quote request' },
          { at: '21:14', who: 'ai', text: 'Fills in year, area and roof from records, asks the rest and quotes €372. Signe answers no to business use.' },
          { at: 'Wed Nov 25, 10:00', who: 'dist_agent', spent: 4, text: 'Explains the business exclusion with examples. Signe mentions the kiln.' },
          { at: '11:30', who: 'uw_underwriter', spent: 3, text: 'Accepts it on its own electrical circuit, €48 more, mugs in stock not covered.', doc: 'Quote referral' },
          { at: '12:00', who: 'dist_agent', spent: 2, text: 'Reads the condition and the gap to Signe, takes €35 and sends the policy.', doc: 'Policy confirmation' }
        ],
        decision: 'Cover starts with the move at €420 a year, paid as €35 a month, with the kiln declared and on its own circuit. The stock of mugs stays outside, and Signe is told so. A policy at €372 would have been cheaper until a kiln fire, when a false "no" could have cost the whole claim.',
        result: [
          ['Price in front of the customer', 'after two days', 'after 4 minutes'],
          ['Policy issued', 'November 27', 'November 25']
        ]
      },
      wrong: [
        { what: 'A prefilled value is wrong and nobody looks at it.', seen: 'At a claim: the records say tiled roof, the house has thatch.', then: 'The wrong source is corrected, the premium is worked out again, and a customer who was shown the value and confirmed it is asked what they saw.' },
        { what: 'The customer believes something is covered that is not.', seen: 'A complaint after a declined claim, often about water or business use.', then: 'Compliance listens to the recording. If the agent did not say it, Harbourline usually pays.' }
      ],
      words: [
        ['Rating question', 'A question whose answer changes the price.'],
        ['Deductible', 'The part of each loss that the customer pays.'],
        ['Exclusion', 'Something the policy does not pay for, named in the wording.'],
        ['Prefill', 'Answers taken from records before the customer types them.']
      ],
      real: [
        {
          who: 'GEICO',
          year: '2020 to 2024',
          went: 'badly',
          did: 'Ran online car quoting tools, for the public and for its agents, that let attackers pull the driver\'s license numbers behind the form.',
          result: 'Personal information of about 116,000 New York residents was exposed, and some was used for false unemployment claims. GEICO agreed to pay $9.75 million in penalties.',
          by: 'New York Attorney General and Department of Financial Services, November 2024',
          kind: 'regulator',
          url: 'https://ag.ny.gov/press-release/2024/attorney-general-james-and-dfs-superintendent-harris-secure-113-million-auto'
        },
        {
          who: 'Select AFSL',
          year: '2023',
          went: 'badly',
          did: 'Sold life, funeral and injury insurance by phone, with prizes such as a cruise and a scooter for sales agents. Some buyers did not understand that they had bought insurance at all.',
          result: 'The Federal Court of Australia imposed penalties of 13.5 million Australian dollars on the companies and 100,000 on their former managing director.',
          by: 'Australian Securities and Investments Commission, 2023',
          kind: 'regulator',
          url: 'https://www.asic.gov.au/about-asic/news-centre/find-a-media-release/2023-releases/23-182mr-select-afsl-related-companies-and-managing-director-penalised-a-combined-136-million'
        }
      ]
    },

    rate_review: {
      about: [
        'An insurer sets its price before it knows what the product will cost. Every quarter the actuaries hold the claims against the premium. When the two drift apart, somebody has to find out why, which customers are behind it and what the price should be. What comes out is the table from which the policy system works out every quote.',
        'Too low a price attracts exactly the risks that others refuse, and the losses show up a year later. Too high a price drives the careful customers away first. And each change has to be explained, to the pricing committee and in some markets to the regulator.'
      ],
      hand: [
        'If one of the five years is off by more than half a percent, nobody starts modeling. The usual culprits are canceled policies that were counted twice.',
        'One model for how often something happens, one for what it costs. A factor, say the age of the pipes, stays only if it also fits a year the model has not seen.',
        'Quotes from three competitors for some 40 sample homes show where customers could go. They do not show what a risk costs.',
        'All policies are priced again with the new table. Who pays more, how many will leave? Anything above 20% needs a special reason.',
        'Eight pages: what has changed, what is proposed, who is hit. A question nobody can answer in the meeting costs the time until the next one.',
        'IT gets about 60 test policies with the price each must come out at. One shifted row changes thousands of premiums, so every test has to agree to the cent.'
      ],
      ai: [
        'This runs overnight. Every factor stays readable, because a price nobody can explain cannot be filed. Without a yes from the analyst it may not drop any data.',
        'The weak spot is the guess about who will leave: it rests on past renewals and knows little about a rise the company has never tried.',
        'Text and charts agree, since both come from the same model. The reasons it cannot know. The pricing actuary writes those and checks each number.',
        'The software picks whatever predicts claims, allowed or not. A factor that is really a stand-in for origin, health or income goes, even if the forecast gets worse.',
        'The committee sees four options instead of one. How hard a rise may hit people is not something a model answers.'
      ],
      example: {
        title: 'Old pipes, new prices',
        start: 'Home insurance: 41,000 policies, €18.4M in premium a year. In the second quarter of 2026 claims eat up 71% of the premium, and the target is 62%. Water damage has doubled. Does everybody have to pay more, or only some?',
        hand: [
          { at: 'Jul 13 to 24', who: 'act_analyst', spent: 26, text: 'Requests five years of data and finds €212,000 too much premium in 2025: canceled policies, counted twice.', doc: 'Pricing data request' },
          { at: 'Jul 27 to Aug 14', who: 'act_pricing', spent: 44, text: 'Builds the models. The 8,200 homes with pipes older than 30 years stand out.' },
          { at: 'Aug 17 to 21', who: 'act_pricing', spent: 14, text: 'Works out the price that would cover the claims: 45% more for those homes, 7% for all others.', doc: 'Rate indication' },
          { at: 'Aug 24 to 28', who: 'act_pricing', spent: 16, text: 'Prices every policy again. At 45% more, one in three of the 8,200 would probably leave.' },
          { at: 'Aug 31 to Sep 15', who: 'act_pricing', spent: 12, text: 'Writes the memo and defends it before the committee.', doc: 'Pricing committee decision' },
          { at: 'Sep 16 to 25', who: 'act_pricing', spent: 8, text: 'Hands the table and the tests to IT. The new prices go live on November 2.', doc: 'Rating table update' }
        ],
        ai: [
          { at: 'Mon Jul 13', who: 'ai', text: 'Pulls the data, finds the €212,000 and names the cause.' },
          { at: 'Tue Jul 14', who: 'act_analyst', spent: 6, text: 'Checks the corrections and approves them.' },
          { at: 'Wed Jul 15', who: 'ai', text: 'Fits 30 models. The age of the pipes stands out in nearly all of them.' },
          { at: 'Jul 16 to 22', who: 'act_pricing', spent: 22, text: 'Chooses one with nine factors. A tenth is thrown out: the postal code was standing in for income.' },
          { at: 'Thu Jul 23', who: 'ai', text: 'Runs four options through all 41,000 policies.' },
          { at: 'Jul 24 to 28', who: 'act_pricing', spent: 12, text: 'Looks at the customers who are hit hardest and recommends the option with a ceiling.' },
          { at: 'Jul 29 to 31', who: 'act_pricing', spent: 7, text: 'Gets a finished draft of the memo, rewrites the reasons and checks the numbers.' },
          { at: 'Tue Aug 4', who: 'cuo', spent: 4, text: 'Decides in the committee: eight people, half an hour.', doc: 'Pricing committee decision' },
          { at: 'Wed Aug 5', who: 'act_pricing', spent: 4, text: 'Hands the table and the tests to IT. The new prices go live on August 31.', doc: 'Rating table update' }
        ],
        decision: 'Nobody pays more than 20% extra in one step. At 45% a third of the 8,200 would go, first of all those who never had a claim. The rest follows over the next two renewals, and whoever replaces the pipes pays the normal price at once. Claims should fall to about 65% of premium in the first year, not yet to 62%.',
        result: [
          ['New prices live', 'after 16 weeks', 'after 7 weeks'],
          ['Options for the committee', '1', '4']
        ]
      },
      wrong: [
        { what: 'The table is loaded with an error.', seen: 'Customers ask why the neighbor pays less.', then: 'The old table goes back in the same day. What was sold in between is priced again, and those who overpaid get the difference.' },
        { what: 'A harmless factor stands in for a forbidden one.', seen: 'Prices drawn on a map look like a map of incomes.', then: 'The factor goes, the model is fitted again, and the memo records why.' }
      ],
      words: [
        ['Loss ratio', 'Claims divided by premium. At 71%, 71 cents of every euro go out again for claims.'],
        ['Rating factor', 'A feature that moves the price, such as the age of the pipes.'],
        ['Rate indication', 'The price the numbers ask for, before anybody has decided anything.'],
        ['Retention', 'The share of customers who stay when their policy comes up for renewal.']
      ],
      real: [
        {
          who: 'Direct Line',
          year: '2023',
          went: 'badly',
          did: 'Had to build a new British rule into its prices: customers who renew may not pay more than new ones. The calculation contained an error, and some loyal home and motor customers paid too much.',
          result: 'The insurer agreed with the regulator to go through its renewals and expected to pay back about £30 million.',
          by: 'Financial Conduct Authority. The sum is the company\'s own estimate',
          kind: 'regulator',
          url: ['https://www.rte.ie/news/business/2023/0901/1402827-direct-line-overcharging-review', 'https://www.fca.org.uk/news/statements/direct-line-carry-out-past-business-review-relating-fcas-pricing-rules']
        },
        {
          who: 'Roamly',
          year: '2023',
          went: 'well',
          did: 'This US insurer lets an AI read the actuaries\' spreadsheets and write the rate tables, so that a price change no longer depends on IT.',
          result: 'Loading a change went from one or two months to one to three days, with one or two people instead of three or four.',
          by: 'Roamly, in an award summary by the research firm Celent',
          kind: 'company',
          url: 'https://www.celent.com/v1/downloader/Roamly_Case_Study_Single_Page_2025_62a595d7b1.pdf'
        }
      ]
    },

    reserving: {
      about: [
        'Claims that have happened are not all paid. Some are not even reported yet. Every quarter the actuaries estimate what is still to come, class by class, and a committee books one figure. That figure goes straight into the profit and the capital of the company.',
        'The main tool is the development triangle: what was paid or reserved for each accident year, seen again each quarter. It assumes that claims keep moving as they used to. When the claims department changes its habits, the triangle moves although no accident has changed.'
      ],
      hand: [
        'Paid and incurred amounts are pulled class by class and pasted into last quarter\'s workbook. A claim moved from property to liability since June shows up twice unless somebody removes it.',
        'Every triangle total is ticked against the claims system and the ledger. A difference of a few thousand euros can take half a day, because the three systems close on different days.',
        'For each class a development factor says how much a year usually still grows. Paid and incurred methods rarely agree, and the actuary decides which one to believe for which year.',
        'The claims team knows why a number jumped: one big injury claim, a court ruling, a new system. None of that is in the triangle, so somebody has to ask.',
        'The committee gets a best estimate and a range. Its members can book above the best estimate, but the reason has to be written down.',
        'Finance posts the movement by class. A sign typed the wrong way turns a charge into a release, so both sides compare the totals.'
      ],
      ai: [
        'It rebuilds the triangles overnight and lists every claim that changed class. A difference to the ledger is shown with its claims. It may not force the totals to agree.',
        'It runs the same methods every quarter and marks cells that lie far from the past pattern. It can tell that payments slowed down, not why.',
        'The draft compares actual with expected and fills the report with tables. Where it offers a cause, the actuary treats it as a question for Claims.',
        'Which method to trust for which year is judgment. The actuary also phones Claims, because the reason for an outlier often sits in a team and not in the data.',
        'The Chief Actuary signs with their own name and can be asked by the regulator why. The committee, not the software, chooses the booked figure.'
      ],
      example: {
        title: 'The release that was a backlog',
        start: 'Third quarter of 2026. On motor injury claims from 2025, only €0.9M was paid where the pattern expected €1.8M. The paid method now says Harbourline needs €2.1M less in reserve. Booked as profit, that would be the best news of the quarter.',
        hand: [
          { at: 'Oct 1 to 7', who: 'act_analyst', spent: 22, text: 'Extracts the claims and builds triangles for every class.', doc: 'Claims development triangles' },
          { at: 'Oct 8 to 12', who: 'act_trainee', spent: 14, text: 'Ticks each total against the claims system and finds 31 claims in the wrong class.', doc: 'Triangle check sheet' },
          { at: 'Oct 13 to 16', who: 'act_reserving', spent: 20, text: 'Runs the methods. Paid motor injury is far below the pattern.' },
          { at: 'Mon Oct 19', who: 'claims_sr_adj', text: 'Sends the latest reserves on the large claims. Nothing unusual among them.', doc: 'Large-loss update' },
          { at: 'Oct 19 to 21', who: 'act_reserving', spent: 8, text: 'Asks why payments dropped. Two of five injury adjusters left in July, and 140 files are waiting.' },
          { at: 'Oct 22 to 26', who: 'act_reserving', spent: 10, text: 'Writes the report and leaves the paid method out for motor injury.', doc: 'Reserve report' },
          { at: 'Wed Oct 28', who: 'act_head', spent: 4, text: 'Presents to the reserve committee, which adds €0.3M.', doc: 'Reserve recommendation' },
          { at: 'Thu Oct 29', who: 'act_reserving', spent: 2, text: 'Sends the movements to Finance.', doc: 'Reserve booking instruction' }
        ],
        ai: [
          { at: 'Thu Oct 1', who: 'ai', text: 'Builds the triangles, reconciles them to the ledger and lists the 31 claims in the wrong class.' },
          { at: 'Thu Oct 1, 11:00', who: 'act_analyst', spent: 4, text: 'Clears the differences and releases the triangles.', doc: 'Claims development triangles' },
          { at: 'Fri Oct 2', who: 'ai', text: 'Runs the methods, flags the drop in motor injury payments and drafts the commentary.' },
          { at: 'Oct 5 to 9', who: 'act_reserving', spent: 22, text: 'Selects the assumptions class by class and doubts the drop: incurred amounts have hardly moved.' },
          { at: 'Mon Oct 12', who: 'claims_sr_adj', text: 'Sends the large claims.', doc: 'Large-loss update' },
          { at: 'Oct 12 to 13', who: 'act_reserving', spent: 8, text: 'Visits Claims and hears of the two empty desks and the 140 waiting files.' },
          { at: 'Wed Oct 14', who: 'act_reserving', spent: 6, text: 'Rewrites the drafted explanation and finishes the report.', doc: 'Reserve report' },
          { at: 'Fri Oct 16', who: 'act_head', spent: 3, text: 'Signs. The committee books €0.3M more, not €2.1M less.', doc: 'Reserve recommendation' },
          { at: 'Fri Oct 16, 15:00', who: 'act_reserving', spent: 1, text: 'Sends the movements to Finance.', doc: 'Reserve booking instruction' }
        ],
        decision: 'No release. The money was not saved, only not yet paid, because nobody was working the files. The committee adds €0.3M, since injury claims that wait tend to settle higher. Claims gets two temporary adjusters, and the paid method stays out until the backlog is gone.',
        result: [
          ['Figure with the committee', 'Wed Oct 28', 'Fri Oct 16'],
          ['Backlog in Claims found', 'in the third week', 'in the second week']
        ]
      },
      wrong: [
        { what: 'A change in claims handling is read as a change in claims.', seen: 'Quarters later, when the released money has to be put back.', then: 'The actuaries now ask Claims about staffing, new systems and reserving rules before they choose any factor.' },
        { what: 'Management wants a lower figure than the actuaries do.', seen: 'A booked reserve drifts below the best estimate with no written reason.', then: 'The Chief Actuary records the difference and may refuse to sign the opinion.' }
      ],
      words: [
        ['Development triangle', 'A table that shows how claims of each year grow as time passes.'],
        ['Incurred', 'What is already paid plus what is set aside on claims that are reported.'],
        ['Reserve release', 'Money set aside earlier that is no longer needed and becomes profit.'],
        ['Best estimate', 'The figure that is as likely to prove too high as too low.']
      ],
      real: [
        {
          who: 'AmTrust Financial',
          year: '2015 to 2020',
          went: 'badly',
          did: 'According to the SEC\'s complaint, this US insurer\'s finance chief made adjustments that departed from the actuaries\' reserve estimates, without disclosing them or documenting them well enough.',
          result: 'The SEC alleged more than $300 million of adjustments by the end of 2015. The company agreed to a $10.3 million penalty without admitting or denying the allegations.',
          by: 'US Securities and Exchange Commission, as reported by Claims Journal in June 2020',
          kind: 'press',
          url: 'https://www.claimsjournal.com/news/national/2020/06/19/297765.htm'
        },
        {
          who: 'Bank of England',
          year: '2025',
          went: 'well',
          did: 'Its insurance supervisors use AI to scan insurers\' reserving triangles for reserves that look too low. People challenge what it finds.',
          result: 'A review that used to take around six months can now be done within four weeks, which the authors call 85% faster.',
          by: 'Bank of England, on its own supervision work, December 2025',
          kind: 'regulator',
          url: 'https://www.bankofengland.co.uk/bank-insights/2025/from-magnifying-glass-to-drone-using-ai-to-spot-reserving-risks-faster'
        }
      ]
    },

    reinsurance_renewal: {
      about: [
        'One storm can damage thousands of insured homes in a night. So Harbourline buys insurance for itself: it pays the first part of a disaster and reinsurers pay the next layers, up to a limit. The treaties run for a year and end on December 31.',
        'The price depends on where the insured houses stand and what has happened to them before. An address the computer puts in the wrong place is a house with the wrong risk. And two offers with the same limit can differ in one line that decides who pays.'
      ],
      hand: [
        'Some addresses read "the old mill, second turning". An address that cannot be placed on the map lands at the center of its postcode, sometimes far from the river it stands on.',
        'The model plays thousands of invented storm and flood seasons. A town that suddenly doubles its loss is usually a data error, such as a whole apartment block entered once per flat.',
        'Insured values are added up area by area. Where a town is over its limit, new property policies there need approval from Underwriting.',
        'Reinsurers want values by location, modeled losses and ten years of claims. Claims, Finance, Underwriting and Actuarial often report four different totals, and somebody has to settle which is right.',
        'Each offer has layers, prices and pages of conditions. A price fits a column. A definition on page nine does not.',
        'How much loss can Harbourline bear from its own capital? The amount kept is the retention. A higher one lowers the price and raises what one bad winter can cost.'
      ],
      ai: [
        'Geocoding places most addresses to the building. The rest go to an analyst with a map, because a confident guess would look the same as a fact.',
        'It lines up the four sets of figures and shows which records cause the gap. Which source counts is agreed by people, once, and written down.',
        'The draft lists every offer layer by layer, conditions included. It can show that two clauses differ. What the difference would cost Harbourline is a further question.',
        'The analyst runs the vendor model and goes through the towns that move most. A model says little about a river it has never been told about.',
        'Executives choose what the company keeps. This is a bet with the members\' money, and somebody has to answer for it after a bad year.'
      ],
      example: {
        title: 'The cheaper offer',
        start: 'Harbourline keeps the first €4M of any storm or flood. For the next layer from January 2027, Corvath Re asks €2.05M and Vellamar Re €2.29M, with the same limit. The cheaper one saves €240,000. Why would anybody pay more?',
        hand: [
          { at: 'Oct 1 to 28', who: 'act_analyst', spent: 130, text: 'Exports the portfolio and corrects 2,600 addresses by hand.' },
          { at: 'Oct 29 to Nov 18', who: 'act_cat', spent: 100, text: 'Runs the models and maps the values. One coastal town is over its limit.', doc: 'Exposure limit notice' },
          { at: 'Nov 19 to 25', who: 'act_analyst', spent: 40, text: 'Assembles the figures and ten years of claims.' },
          { at: 'Nov 26 to 30', who: 'act_cat', spent: 20, text: 'Writes the pack for the reinsurers.', doc: 'Exposure data pack' },
          { at: 'Mon Dec 7', who: 'sh_reinsurer', text: 'Two reinsurers send price and conditions.', doc: 'Reinsurance renewal terms' },
          { at: 'Dec 8 to 10', who: 'act_cat', spent: 24, text: 'Compares layer by layer and finds 72 hours against 168 in the flood clause.' },
          { at: 'Dec 11 to 17', who: 'act_head', spent: 36, text: 'Reruns the 2021 flood under both clauses and writes the options.', doc: 'Reinsurance program proposal' },
          { at: 'Fri Dec 18', who: 'cuo', spent: 6, text: 'Decides with the Chief Actuary and the Chief Financial Officer.' },
          { at: 'Fri Dec 18, 14:00', who: 'cfo', spent: 3, text: 'Confirms the price fits the budget.' },
          { at: 'Mon Dec 21', who: 'ceo', spent: 1, text: 'Signs the treaty, ten days before the old one ends.', doc: 'Signed reinsurance treaty' }
        ],
        ai: [
          { at: 'Thu Oct 1', who: 'ai', text: 'Places the addresses and hands 310 doubtful ones to the analyst.' },
          { at: 'Oct 2 to 8', who: 'act_analyst', spent: 36, text: 'Settles the doubtful addresses and agrees one set of figures with Finance.' },
          { at: 'Oct 9 to 28', who: 'act_cat', spent: 90, text: 'Runs the models, questions the outliers and reports the town over its limit.', doc: 'Exposure limit notice' },
          { at: 'Oct 29 to 30', who: 'act_cat', spent: 14, text: 'Checks the drafted data pack and sends it out.', doc: 'Exposure data pack' },
          { at: 'Mon Nov 30', who: 'ai', text: 'Sets the two offers side by side. One row reads 72 hours against 168.' },
          { at: 'Dec 1 to 2', who: 'act_cat', spent: 8, text: 'Runs the 2021 flood, six days of rising water, under both clauses.' },
          { at: 'Dec 3 to 9', who: 'act_head', spent: 32, text: 'Turns the difference into money and writes the options.', doc: 'Reinsurance program proposal' },
          { at: 'Thu Dec 10', who: 'cuo', spent: 6, text: 'Decides with the Chief Actuary and the Chief Financial Officer.' },
          { at: 'Thu Dec 10, 14:00', who: 'cfo', spent: 3, text: 'Confirms that the price fits the budget.' },
          { at: 'Fri Dec 11', who: 'ceo', spent: 1, text: 'Signs the treaty before the old one ends.', doc: 'Signed reinsurance treaty' }
        ],
        decision: 'Vellamar Re, at €2.29M. In 2021 one flood rose for six days and cost €11M, so Harbourline kept €4M. Under a 72 hour clause it counts as two floods, and Harbourline keeps €4M twice. The saving of €240,000 would have to run for about 17 years to pay for one such extra €4M.',
        result: [
          ['Data pack sent', 'Mon Nov 30', 'Fri Oct 30'],
          ['Addresses corrected by hand', '2,600', '310']
        ]
      },
      wrong: [
        { what: 'Houses are mapped to the wrong place.', seen: 'A flood hits a street that the model had on a hill.', then: 'The addresses are fixed, the model is run again and the area limits are checked against the new picture.' },
        { what: 'A storm is larger than the cover bought.', seen: 'The loss estimate passes the top layer while claims are still coming in.', then: 'Harbourline pays the rest from capital, buys cover again for the rest of the year and tells the regulator.' }
      ],
      words: [
        ['Retention', 'The part of a loss the insurer keeps before the reinsurer pays anything.'],
        ['Layer', 'One slice of cover, for example the losses between two set amounts.'],
        ['Hours clause', 'How many hours of one storm or flood count as a single event.'],
        ['Geocoding', 'Turning a written address into a point on the map.']
      ],
      real: [
        {
          who: 'AMI Insurance',
          year: '2011',
          went: 'badly',
          did: 'This New Zealand home insurer, owned in trust for its policyholders, was hit by the Christchurch earthquakes. Officials wrote that its catastrophe cover of 600 million New Zealand dollars for the second quake could be considered in line with local best practice.',
          result: 'It was still in danger of not paying its claims. The government agreed to back it with up to 500 million New Zealand dollars of new capital.',
          by: 'New Zealand Treasury and Reserve Bank, report of March 2011, and the Minister of Finance in April 2011',
          kind: 'audit',
          url: ['https://www.treasury.govt.nz/sites/default/files/2018-02/t2011-662.pdf', 'https://www.treasury.govt.nz/sites/default/files/2018-02/ins-cabmem-11apr11.pdf']
        }
      ]
    },

    claim_payment: {
      about: [
        'A claim is decided, and now money has to move: to a customer, a repair shop, a law firm. Each payment needs three things that agree: an invoice, an approval from the claim and a bank account that belongs to the payee. A payment run goes out every working day.',
        'Money that has left is hard to get back. The same invoice sent twice gets paid twice, and a changed account number raises no eyebrow. Meanwhile an honest repair shop waits, with the car already gone and the wages due.'
      ],
      hand: [
        'The list of approved payments is downloaded once a day. A claim approved at noon waits until tomorrow\'s run.',
        'The invoice is laid next to the estimate. Parts added during the repair make the total higher, and the adjuster has to approve the difference.',
        'Name and account are compared with the claim file and with earlier payments. It is a row of digits read by eye, many times a day.',
        'Typing into the bank portal is where digits get swapped. The second approver sees the list, but seldom the invoice behind each line.',
        'The repair shop gets a note saying which invoices were paid. Without it, one transfer for five cars turns into five phone calls.'
      ],
      ai: [
        'It reads the invoice and matches it to claim, estimate and approval. A total above the estimate goes back to the adjuster. It may not stretch the approval.',
        'Every payment is checked for a second copy and a new account. A warning proves nothing: two equal invoices can be two cars with the same broken mirror.',
        'Customers pick a card or a bank account. A change of those details after the claim was filed stops the payment until it is confirmed.',
        'The specialist confirms a changed account by calling a number that was already on file, never one printed on the invoice that brought the change.',
        'Two people release the run, as before. The software prepares the money transfer and cannot send it.'
      ],
      example: {
        title: 'Everything right except the last line',
        start: 'Tuesday, November 10. Voss Coachworks bills €4,386 for a repaired car. The claim number is right, the work was done and the sum matches the estimate. Only the account at the foot of the invoice is new: it ends in 9074, not 2210.',
        hand: [
          { at: 'Tue Nov 10, 08:30', who: 'sh_repair', text: 'The invoice arrives by email from the shop\'s usual address.', doc: 'Repair invoice' },
          { at: '09:00', who: 'claims_adj', text: 'Confirms that it matches the estimate.', doc: 'Invoice approval' },
          { at: '10:00', who: 'fin_ap', spent: 1, text: 'Downloads the approved payments.' },
          { at: '10:01', who: 'fin_ap', spent: 2, text: 'Matches invoice, claim and approval. All agree.' },
          { at: '10:03', who: 'fin_ap', spent: 4, text: 'Sees a new account against 38 earlier payments, and calls the shop on the number in the file.' },
          { at: '10:07', who: 'fin_ap', spent: 1, text: 'Keys the payment to the old account.', doc: 'Payment run file' },
          { at: '14:00', who: 'fin_controller', spent: 1, text: 'Gives the second approval.', doc: 'Payment run approval' },
          { at: '15:00', who: 'fin_ap', spent: 1, text: 'Posts it and tells the shop.', doc: 'Remittance advice' }
        ],
        ai: [
          { at: 'Tue Nov 10, 08:30', who: 'sh_repair', text: 'The invoice arrives by email.', doc: 'Repair invoice' },
          { at: '08:31', who: 'ai', text: 'Matches it to claim and estimate, and holds it: this account has never been paid for this shop.' },
          { at: '09:15', who: 'fin_ap', spent: 2, text: 'Calls the number on file. The shop has not changed banks, and somebody has been inside its mailbox.' },
          { at: '14:00', who: 'fin_controller', spent: 1, text: 'Releases the run with the old account.', doc: 'Payment run approval' }
        ],
        decision: 'The €4,386 goes to the old account the same day. The shop did the work and should not wait for somebody else\'s fraud. The new number is noted as false, IT security is told, and the shop learns that its invoices are being rewritten on the way out.',
        result: [
          ['Money sent to the false account', 'none', 'none'],
          ['New account noticed', 'if compared', 'on every payment']
        ]
      },
      wrong: [
        { what: 'An invoice is paid twice.', seen: 'The same work arrives as a scan and as a photo, with slightly different numbers.', then: 'The second payment is set off against the next invoice of the shop, or asked back in writing.' },
        { what: 'A new account is taken from an email.', seen: 'Weeks later the real payee asks where the money is.', then: 'The bank is asked to recall it, the payee is paid anyway and every recent change of account is checked again.' }
      ],
      words: [
        ['Payment run', 'The batch of payments that goes to the bank together.'],
        ['Payee', 'Whoever is to receive the money, a person or a firm.'],
        ['Four eyes', 'No payment leaves unless a second person has approved it.'],
        ['Remittance advice', 'The note that tells the payee which bills a transfer covers.']
      ],
      real: [
        {
          who: 'Astrenska Insurance',
          year: '2023 to 2024',
          went: 'badly',
          did: 'A travel customer had emailed new bank details, without a claim number. The insurer attached them to another claim of the same person and paid the settlement into the old account.',
          result: 'The bank returned the money and the customer waited almost a month longer. The ombudsman ordered £100 for the trouble and said asking for the number would have avoided it.',
          by: 'Financial Ombudsman Service, final decision',
          kind: 'regulator',
          url: 'https://www.financial-ombudsman.org.uk/decision/DRN-4859518.pdf'
        }
      ]
    },

    premium_recon: {
      about: [
        'Brokers collect premiums from their clients and pass them on once a month: one transfer, one list of the policies it covers, their commission already taken off. Somebody has to split that sum over hundreds of policies, so that each one is marked as paid and the books agree with the bank.',
        'What cannot be matched sits in a holding account. Meanwhile a customer who paid looks like a debtor and may get a reminder or lose their cover, while one who never paid stays insured for free.'
      ],
      hand: [
        'Every broker has a layout of their own, some a spreadsheet, some a scanned printout. Columns move from month to month.',
        'Policy number first, then name and amount. A policy that was rewritten has a new number, and many brokers keep quoting the old one.',
        'The broker keeps the commission before paying. A rate that is a few points too high on one line is easy to miss among two hundred.',
        'Matched money is posted to each policy. The rest is parked as unallocated cash, and after 30 days it goes on a list for the manager.',
        'Emails go out line by line, and answers take days. A policy unpaid after 60 days is reported to Underwriting, which may cancel it.'
      ],
      ai: [
        'It reads any layout and shows each line next to the policy it chose. A smudged digit in a scan gets a question mark, not a guess.',
        'The rate on every line is compared with the agreed schedule. It cannot know that somebody in Sales promised this broker more on one client.',
        'Lines that agree exactly are allocated. A likely match, such as same name and sum under another number, is only proposed.',
        'The specialist decides whether two records mean the same customer, and asks the broker when unsure.',
        'Canceling cover leaves somebody uninsured, and writing off gives money away. Both need a manager\'s name.'
      ],
      example: {
        title: 'The café that had paid',
        start: 'Monday, November 16. Cornelis Vink Brokers sends €61,240 for 212 lines. In the ledger, the policy of Café Kornvale has been unpaid for 76 days, and a cancellation is due. One line pays €1,564 on a policy that was closed in August.',
        hand: [
          { at: 'Mon Nov 16, 09:00', who: 'sh_broker', text: 'Sends the month\'s list and pays.', doc: 'Broker statement' },
          { at: '09:30', who: 'fin_ar', spent: 0.25, text: 'Opens the statement and copies it into a sheet.' },
          { at: '09:45', who: 'fin_ar', spent: 1.25, text: 'Matches the lines. Three fail, among them one for a closed policy.' },
          { at: '11:00', who: 'fin_ar', spent: 0.25, text: 'Checks commissions and finds one line at 20% instead of 15%.', doc: 'Commission dispute note' },
          { at: '11:15', who: 'fin_ar', spent: 0.25, text: 'Allocates the rest and parks the three lines.', doc: 'Cash allocation journal' },
          { at: 'Tue Nov 17, 10:00', who: 'fin_ar', spent: 0.5, text: 'Asks the broker, hears that the café moved in August and got a new number, and moves the money.', doc: 'Unmatched items query' }
        ],
        ai: [
          { at: 'Mon Nov 16, 09:05', who: 'ai', text: 'Reads all 212 lines and allocates 209.' },
          { at: '09:06', who: 'ai', text: 'Proposes that the €1,564 belongs to the café\'s new policy: same name, same sum, new address.' },
          { at: '09:30', who: 'fin_ar', spent: 0.4, text: 'Sees the August move in the policy history, confirms the match and stops the cancellation.', doc: 'Cash allocation journal' },
          { at: '09:54', who: 'fin_ar', spent: 0.2, text: 'Sends the two other lines and the 20% to the broker and Sales.', doc: 'Unmatched items query' },
          { at: '14:00', who: 'fin_mgr', spent: 0.2, text: 'Confirms that nothing is to be written off or canceled.' }
        ],
        decision: 'The café stays insured. It paid its broker €1,840, the broker passed on €1,564 after 15% commission, and only the old number kept the money from arriving. The machine could see a likeness. Saying that two policies are one customer took the history of the move.',
        result: [
          ['Café shown as paid', 'Tue Nov 17', 'Mon Nov 16'],
          ['Lines typed or matched by hand', '212', '3']
        ]
      },
      wrong: [
        { what: 'Cover is canceled although the premium was paid.', seen: 'The customer reports a loss and is told there is no policy.', then: 'The policy is reinstated without a gap, the claim is handled and the money is moved to where it belongs.' },
        { what: 'Money is allocated to the wrong policy to clear the list.', seen: 'Months later two accounts are wrong instead of one.', then: 'The posting is reversed, and only matches with a stated reason are allowed to stand.' }
      ],
      words: [
        ['Broker statement', 'The broker\'s list of which policies one payment covers.'],
        ['Commission', 'The broker\'s share of the premium, kept before passing on the rest.'],
        ['Unallocated cash', 'Money received that is not yet booked to any policy.'],
        ['Write off', 'To give up on an amount and take it out of the books.']
      ],
      real: [
        {
          who: 'Zurich Insurance',
          year: '2020',
          went: 'well',
          did: 'Posting of incoming payments was mainly manual, and delays led to notices of cancellation. The insurer moved to automated matching of payments.',
          result: 'According to the vendor, cash is now posted the same day, and six full-time employees were moved to other work.',
          by: 'HighRadius, the software supplier',
          kind: 'vendor',
          url: 'https://www.highradius.com/resources/case-studies/zurich-2/'
        },
        {
          who: 'Bajaj General Insurance',
          year: '2019 to 2026',
          went: 'badly',
          did: 'Held premiums of agents and customers in float accounts. An inspection in 2019 found that much of the money was still waiting to be reconciled.',
          result: 'On March 31, 2019, 620 million rupees (62 crore) was under reconciliation, and 148 million rupees (14.80 crore) was still to be refunded after four years. The regulator fined it 10 million rupees (1 crore) on this point.',
          by: 'Order of India\'s insurance regulator IRDAI of December 2026, as published by TaxGuru and reported by The420',
          kind: 'regulator',
          url: ['https://taxguru.in/corporate-law/irdai-imposes-rs-3-crore-penalty-bajaj-general-insurance-regulatory-violations.html', 'https://the420.in/irdai-bajaj-general-insurance-penalty/']
        }
      ]
    },

    close: {
      about: [
        'At the end of each month Finance turns thousands of policies, claims and payments into one set of accounts, and each quarter into a return on capital for the regulator. Systems have to agree, costs that belong to the month are added, and every surprise needs an explanation.',
        'Management and the board steer by these figures. If they are late, a problem is a month older before anybody sees it. If they are wrong, the company may report capital that it does not have.'
      ],
      hand: [
        'Policy, claims and bank totals are held against the ledger. A premium booked on the last evening reaches the bank in the new month and has to be explained.',
        'Journals add what no system has booked yet, such as bills that have not arrived and premium paid for months still to come. Last month\'s file is the usual starting point.',
        'Why is a cost above budget? The answer sits with another department, and the question waits in its inbox.',
        'Figures are copied from several spreadsheets into the templates. A validation rule catches a total that does not add up, not a wrong figure that does.',
        'The commentary has to say in a page what moved and why. It is written last, with the least time left.'
      ],
      ai: [
        'It reconciles every day, so a gap is a day old and not a month. A difference stays on the list until a person clears it.',
        'Each draft journal carries its source and last month\'s amount beside it. A recurring entry can be wrong for the first time this month.',
        'The templates are filled from the ledger and tested against the rules. A figure that is booked twice in the ledger passes every test.',
        'The accountant approves each journal. The draft explains what the data suggest, and only somebody who asks around knows what changed this month.',
        'The Financial Controller signs and answers for the figures, to the board and to the regulator.'
      ],
      example: {
        title: 'The storm that explained too much',
        start: 'June closes on Wednesday, July 1. Claims costs are €640,000 above budget. A storm on June 17 is the obvious reason, and the second quarter figures with it go to the regulator. Is it the whole reason?',
        hand: [
          { at: 'Jul 1 to 7', who: 'fin_accountant', spent: 36, text: 'Reconciles the systems to the ledger.', doc: 'Claims subledger reconciliation' },
          { at: 'Jul 8 to 10', who: 'fin_accountant', spent: 18, text: 'Posts the journals, including the usual one for unpaid repair bills.' },
          { at: 'Jul 13 to 14', who: 'fin_fpa', spent: 12, text: 'Asks Claims why costs are over budget.', doc: 'Budget variance query' },
          { at: 'Wed Jul 15', who: 'claims_head', text: 'Replies that the storm cost €230,000, not more.' },
          { at: 'Jul 15 to 17', who: 'fin_accountant', spent: 12, text: 'Finds €410,000 booked twice, reverses it and fills the templates again.' },
          { at: 'Jul 20 to 21', who: 'fin_fpa', spent: 8, text: 'Writes the commentary on the corrected figures.', doc: 'Management accounts pack' },
          { at: 'Wed Jul 22', who: 'fin_controller', spent: 4, text: 'Signs the accounts and the capital figures.', doc: 'Solvency ratio report' }
        ],
        ai: [
          { at: 'Wed Jul 1', who: 'ai', text: 'Has reconciled daily. Drafts the journals and explains the €640,000 with the storm, citing its claims.' },
          { at: 'Jul 1 to 2', who: 'fin_accountant', spent: 16, text: 'Clears the unmatched items and approves journals.', doc: 'Claims subledger reconciliation' },
          { at: 'Jul 2 to 3', who: 'fin_fpa', spent: 10, text: 'Adds up the cited claims: €230,000. Asks Claims about the rest.', doc: 'Budget variance query' },
          { at: 'Jul 6 to 7', who: 'fin_accountant', spent: 10, text: 'Finds that since June 1 the claims system books approved bills itself, and the manual journal ran too.' },
          { at: 'Tue Jul 7, 16:00', who: 'fin_accountant', spent: 4, text: 'Checks the refilled templates.' },
          { at: 'Wed Jul 8', who: 'fin_fpa', spent: 5, text: 'Corrects the drafted commentary.', doc: 'Management accounts pack' },
          { at: 'Thu Jul 9', who: 'fin_controller', spent: 5, text: 'Reads the difference line by line and signs.', doc: 'Solvency ratio report' }
        ],
        decision: 'The €410,000 is reversed and the manual journal is switched off. The storm was real and explained €230,000, which is why the draft looked right. The Financial Controller signs only after the cited claims add up to the figure they are meant to explain.',
        result: [
          ['Accounts signed', 'Wed Jul 22', 'Thu Jul 9'],
          ['Double booking found', 'after 2 weeks', 'within a week']
        ]
      },
      wrong: [
        { what: 'A return reaches the regulator with a wrong figure.', seen: 'At the next quarter end, or in the regulator\'s questions.', then: 'The company reports it, sends the return again and shows which check will catch it next time.' },
        { what: 'A difference is forced to zero with a plug entry.', seen: 'The same amount comes back every month and nobody can say what it is.', then: 'The entry is taken apart line by line, and journals without a source are refused.' }
      ],
      words: [
        ['General ledger', 'The main set of books into which every system\'s totals end up.'],
        ['Accrual', 'A cost booked in the month it belongs to, before the bill is paid.'],
        ['Unearned premium', 'Premium already received for cover still to be given.'],
        ['Solvency ratio', 'The capital the company has, divided by the capital the rules require.']
      ],
      real: [
        {
          who: 'PartnerRe',
          year: '2018',
          went: 'badly',
          did: 'Two Irish companies of this reinsurer calculated their required capital for 2016 wrongly and filed returns that overstated their solvency. Both had been advised to check their method with the regulator and had not.',
          result: 'They had to file the returns again and were fined €1,540,000. One of them turned out to have breached its capital requirement.',
          by: 'Central Bank of Ireland',
          kind: 'regulator',
          url: 'https://www.centralbank.ie/news/article/enforcement-action-partnerre-ireland-insurance-dac-and-partner-reinsurance-europe-se-fined-1-540-000'
        },
        {
          who: 'Liverpool Victoria',
          year: '2015',
          went: 'well',
          did: 'This British insurer had 3,000 items to reconcile, at first in spreadsheets and then in a slow system of its own. After that system crashed late in 2015, it bought reconciliation software.',
          result: 'It went live in five weeks. The vendor says managers work fewer late nights at month end; it gives no figure for that.',
          by: 'BlackLine, the software supplier',
          kind: 'vendor',
          url: 'https://blackline.com/customers/liverpool-victoria'
        }
      ]
    },

    it_change: {
      about: [
        'A new price or a new cover exists only when the policy system knows it. A request comes in with tables, rules and a date. IT writes down what has to change, changes it, proves with sample quotes that the numbers match, and lets the business try it before it goes live.',
        'This system quotes and renews by itself. One wrong rule is not one mistake but the same mistake in every offer until somebody notices, and each affected customer has to be found and put right.'
      ],
      hand: [
        'The memo says what Pricing means, not what the system needs. Which date counts, how to round and what happens to a policy changed halfway through the year are questions back.',
        'Tables are typed or loaded into the policy system, rules changed by hand. A shifted column looks like any other number.',
        'Hundreds of sample quotes are priced and compared with the expected premium. Writing the expected values takes longer than running them.',
        'A difference of one cent can be rounding or a wrong rule. Every fix means running the whole set again.',
        'Underwriters quote real situations and try odd ones. They do it next to their normal work, so testing is squeezed into the last days.'
      ],
      ai: [
        'It drafts the specification and the test cases from the memo. Where the memo can be read two ways, the draft still picks one.',
        'The agent changes tables and rules and opens a pull request, a change that others can read before it counts. It cannot merge it.',
        'Thousands of quotes run in minutes and each difference gets an explanation. Tests written from the same reading as the code will agree with it.',
        'The engineer reads the change and asks what no test asked, above all about dates, renewals and policies changed midterm.',
        'Underwriting confirms the prices are the ones it meant, and the change board chooses the day. Both carry the blame if it is wrong.'
      ],
      example: {
        title: 'The date the price goes by',
        start: 'Monday, October 5. Pricing wants new motor rates, 6% higher on average, for every policy that starts on or after December 1. Renewal offers go out a month ahead. The change has to be live on November 2.',
        hand: [
          { at: 'Mon Oct 5', who: 'act_pricing_mgr', text: 'Sends rates, products and date.', doc: 'Rate release request' },
          { at: 'Oct 5 to 7', who: 'it_ba', spent: 3, text: 'Writes the specification from the pricing memo.', doc: 'Change specification' },
          { at: 'Oct 8 to 13', who: 'it_dev', spent: 4, text: 'Configures tables and rules.' },
          { at: 'Oct 14 to 16', who: 'it_dev', spent: 3, text: 'Runs 400 sample quotes.' },
          { at: 'Oct 19 to 21', who: 'it_dev', spent: 2.5, text: 'Fixes rounding and reruns until all match.', doc: 'Test evidence pack' },
          { at: 'Oct 22 to 23', who: 'uw_mgr', spent: 1.5, text: 'Quotes a December renewal today and gets the old price. It goes back, and then passes.', doc: 'User acceptance sign-off' },
          { at: 'Tue Oct 27', who: 'it_mgr', spent: 0.5, text: 'Puts the change to the board.', doc: 'Change board paper' },
          { at: 'Wed Oct 28', who: 'it_head', spent: 0.5, text: 'Approves release for Monday.', doc: 'Release approval' }
        ],
        ai: [
          { at: 'Mon Oct 5', who: 'act_pricing_mgr', text: 'Sends the same rates and date.', doc: 'Rate release request' },
          { at: 'Tue Oct 6', who: 'it_ba', spent: 1, text: 'Checks the drafted specification.', doc: 'Change specification' },
          { at: 'Wed Oct 7', who: 'ai', text: 'Configures the rates and runs 3,000 sample quotes. All pass.' },
          { at: 'Oct 8 to 12', who: 'it_dev', spent: 3, text: 'Asks what happens to a quote made today for December, and finds the code goes by the quote date.', doc: 'Test evidence pack' },
          { at: 'Oct 13 to 14', who: 'uw_mgr', spent: 2, text: 'Tests renewals across the date.', doc: 'User acceptance sign-off' },
          { at: 'Thu Oct 15', who: 'it_mgr', spent: 0.5, text: 'Presents to the board.', doc: 'Change board paper' },
          { at: 'Thu Oct 15, 16:00', who: 'it_head', spent: 0.5, text: 'Approves the release for Monday.', doc: 'Release approval' }
        ],
        decision: 'The rate goes by the start date of the policy, not by the day of the quote. All 3,000 tests had passed because they were written from the same reading as the code: each was quoted and started on the same day. Offers for December, sent in early November, would all have carried the old price.',
        result: [
          ['Release approved', 'Wed Oct 28', 'Thu Oct 15'],
          ['Sample quotes tested', '400', '3,000']
        ]
      },
      wrong: [
        { what: 'A wrong premium goes live.', seen: 'A broker asks why two similar cars differ, or the month\'s average premium is off.', then: 'The change is rolled back, the policies priced meanwhile are listed, and overcharged customers are paid back.' },
        { what: 'A change breaks something next to it.', seen: 'Renewal letters print without the new cover, or billing charges the old amount.', then: 'The test set gets a case for it, so that it is checked at every later release.' }
      ],
      words: [
        ['Rating table', 'The list of factors from which the system calculates a premium.'],
        ['Regression test', 'A repeat of earlier tests to see that nothing else has changed.'],
        ['Pull request', 'A proposed code change that another person reviews before it is merged.'],
        ['Change board', 'The group that approves what goes into the live system, and when.']
      ],
      real: [
        {
          who: 'NRMA Insurance',
          year: '2026',
          went: 'badly',
          did: 'A wrong setup of address data in this Australian insurer\'s pricing system put compulsory motor injury policies into the wrong rating districts. It was one of eight pricing failures the regulator penalized together.',
          result: 'On that one error, about 41,000 policies were overcharged by an estimated 12.2 million Australian dollars. The penalties for all eight came to 479,500 Australian dollars.',
          by: 'State Insurance Regulatory Authority of New South Wales, as reported by Insurance Business in October 2026',
          kind: 'press',
          url: 'https://www.insurancebusinessmag.com/au/news/legal-insights/one-data-error-12-million-overcharged-nrma-insurance-penalised-eight-times-over-595133.aspx'
        },
        {
          who: 'HDFC ERGO',
          year: '2025',
          went: 'well',
          did: 'This Indian insurer moved to a new policy and rating system that business staff and developers configure, beginning with its commercial fire product.',
          result: 'The vendor reports that launching a product now takes four weeks instead of four to five months.',
          by: 'Duck Creek, the software supplier',
          kind: 'vendor',
          url: 'https://www.duckcreek.com/resource/press-releases/hdfc-ergo-general-insurance-wins-duck-creek-standard-of-excellence-customer-award-at-formation-25/'
        }
      ]
    },

    it_service_desk: {
      about: [
        'Somebody at Harbourline cannot work: the password is locked, the claims system will not open, a new colleague starts on Monday with nothing. The service desk first finds out who is asking, gives back what was lost or grants what is needed, and passes on what it cannot fix.',
        'Every access right is also a door. A reset for the wrong caller hands over an account, and rights that are only ever added let one person do things that were meant to need two.'
      ],
      hand: [
        '"It does not work" is often the whole ticket. The analyst asks which system, which message and since when.',
        'One console for the account, one for the laptop, one for the application. Somebody\'s rights can be read, but not why they have them.',
        'A reset takes seconds once the caller is certain. A lost phone for the second sign-in step needs a call back on a number from the HR record.',
        'Rights over payments or personal data belong to an owner outside IT. The ticket waits until that person answers.',
        'The note says what was done and why. It is what an auditor reads a year later.'
      ],
      ai: [
        'It resets a password only after the second sign-in step succeeds. A caller who cannot pass it goes to a person, however urgent it sounds.',
        'It writes the request in plain words for the owner: which rights, for whom, and why. It grants nothing on payments by itself.',
        'The ticket arrives with the error message, the device and what was already tried, so nobody asks twice.',
        'The owner reads what the rights allow, not what they are called, and can refuse part of a request.',
        'New hires, broken hardware and strange faults need somebody who can ask back and look at the machine.'
      ],
      example: {
        title: 'Nine tickets, one fault',
        start: 'Monday, November 30, 08:10. The Claims Team Manager cannot open the photos on a claim. The service desk has a standard answer for a frozen screen: clear the browser and sign in again. It seems to work. Within the hour, eight adjusters ask about the same thing.',
        hand: [
          { at: 'Mon Nov 30, 08:10', who: 'claims_mgr', text: 'Writes that the photos on a claim will not open.' },
          { at: '08:20', who: 'it_support', spent: 3, text: 'Gives the standard fix: clear the browser and sign in again. Older photos come back, and the ticket is closed.' },
          { at: '08:30', who: 'it_support', text: 'Eight adjusters call with the same complaint, one by one. Each gets the same fix and a closed ticket.' },
          { at: '09:40', who: 'claims_mgr', text: 'Writes again: nobody at the desk can open a photo uploaded today.' },
          { at: '09:45', who: 'it_support', spent: 5, text: 'Reads the closed tickets side by side: one desk, one complaint, all since eight o\'clock.' },
          { at: '09:50', who: 'it_support', spent: 4, text: 'Tries a new photo on a test account, sees it fail and sends the developer one incident.', doc: 'Incident ticket' },
          { at: '10:05', who: 'it_dev', text: 'Finds that a weekend update broke the way new files are fetched and reports it to the vendor.', doc: 'Vendor support case' },
          { at: '10:20', who: 'it_support', spent: 3, text: 'Tells the claims desk what is broken and not to restart their laptops.' }
        ],
        ai: [
          { at: 'Mon Nov 30, 08:10', who: 'claims_mgr', text: 'Asks in the chat why the photos on a claim will not open.' },
          { at: '08:10', who: 'ai', text: 'Gives the frozen screen fix. Older photos return from the browser cache, and the ticket closes as solved.' },
          { at: '08:15', who: 'ai', text: 'Answers eight more adjusters the same way and closes each ticket.' },
          { at: '09:00', who: 'it_support', spent: 2, text: 'Glances down the solved list and sees nearly the same sentence nine times from one desk.' },
          { at: '09:05', who: 'it_support', spent: 3, text: 'Opens a new photo, sees it fail, stops the standard answer and sends the developer one incident.', doc: 'Incident ticket' },
          { at: '09:15', who: 'it_dev', text: 'Traces it to a weekend update and reports it to the vendor.', doc: 'Vendor support case' },
          { at: '09:25', who: 'it_support', spent: 1, text: 'Tells the claims desk that new photos are down and restarting will not help.' }
        ],
        decision: 'The nine tickets become one incident, and the claims desk is told to stop restarting. The answer was right for a frozen screen. Only side by side did the tickets show that no new file was reaching anybody. The assistant took the tickets one at a time, and a closed ticket looks like a solved one.',
        result: [
          ['Developer gets the fault', '09:50', '09:05'],
          ['Claims desk told what is broken', '10:20', '09:25']
        ]
      },
      wrong: [
        { what: 'One fault comes in as many small tickets, and each is closed on its own.', seen: 'The same words from one team, and callers who come back.', then: 'The tickets are joined into one incident, and the standard answer is switched off until the cause is fixed.' },
        { what: 'A caller pretending to be an employee gets a reset.', seen: 'Sign-ins from an unknown device, or the real person calls because they are locked out.', then: 'The account is shut, IT security checks what was opened, and resets now need a call back or a video check.' },
        { what: 'A leaver keeps their access.', seen: 'At the half-year review, as an active account without an employee.', then: 'The account is closed, its sign-ins are checked and the HR notice is linked to the ticket system.' }
      ],
      words: [
        ['Incident', 'A fault that stops work, however many tickets report it.'],
        ['Second sign-in step', 'A code or an approval on a phone, asked for after the password.'],
        ['Access role', 'A named bundle of rights that fits one job.'],
        ['System owner', 'The person outside IT who decides who may use a system\'s sensitive parts.'],
        ['Ticket', 'The record of one request, from the first message to the fix.']
      ],
      real: [
        {
          who: 'MoneyGram',
          year: '2024 to 2026',
          went: 'badly',
          did: 'Callers posing as employees of this money transfer company got its IT help desk, run by an outside supplier, to reset passwords and second sign-in credentials for several accounts.',
          result: 'The attackers moved through the network and took customer data, including Social Security numbers. New York fined MoneyGram $5 million.',
          by: 'New York State Department of Financial Services, as reported by PPC Land in December 2026',
          kind: 'press',
          url: 'https://ppc.land/moneygrams-help-desk-let-impostors-in-new-york-wants-5-million/'
        },
        {
          who: 'IBM',
          year: '2021 to 2025',
          went: 'well',
          did: 'Built an AI assistant for its own IT help desk, wrote clearer help articles behind it and kept people for the hard cases.',
          result: 'Support calls and chats went from more than a million a year to fewer than 100,000, and the assistant resolves 86% of issues without a person.',
          by: 'IBM, about itself and its own product',
          kind: 'company',
          url: 'https://www.ibm.com/case-studies/ibm-transformation/ask-it'
        }
      ]
    },

    it_data_request: {
      about: [
        'Finance, Actuarial or the regulator needs figures that no standard report gives: claims by product and month, all open injury claims, everything held on one claimant. A data engineer finds out what is really meant, pulls it from the warehouse, proves that the totals are right and hands over only what the requester may see.',
        'The same words mean different numbers. Premium can be what was billed or what has been earned, a claim can belong to the month of the accident or of the payment. While requests queue, people build their own spreadsheets, and two departments bring two totals to one meeting.'
      ],
      hand: [
        'The request says "claims by month". The engineer has to ask which month, paid or also reserved, and with or without money that reinsurers gave back.',
        'Table names date from the old claims system, and a column called status has codes that only two people can still read. An hour can go into finding out whether canceled policies are already filtered out.',
        'The sum from the warehouse is compared with the ledger. A small gap is often a payment made by hand that never reached the claims system, and it has to be found line by line.',
        'Names, bank accounts and injury notes are dropped or replaced by codes. A free text column is the trap: a clerk may have typed a diagnosis into it.',
        'The engineer writes down the filters, the definitions and the day the data was pulled from the warehouse.'
      ],
      ai: [
        'The assistant answers at once with the choices that change the result, and waits until they are picked.',
        'It may use only tables and definitions that engineers have approved. If its total does not match the ledger, it shows the gap and the lines behind it instead of adjusting anything.',
        'Masking follows the requester\'s role, not the wording of the question, so rewording the question reveals nothing more. The query is saved with the file, ready to be run again.',
        'A new definition, health data or a figure for the regulator goes to an engineer first.',
        'A drop that the planner cannot explain goes back to the engineer before it enters a forecast.'
      ],
      example: {
        title: 'The cheap October',
        start: 'On Monday, November 9, a financial planning analyst asks for premium and claims by product and month over 24 months, to build the 2027 forecast. The chief financial officer presents it in December. Claims are wanted in the month the accident happened.',
        hand: [
          { at: 'Mon Nov 9, 09:10', who: 'fin_fpa', text: 'Sends the request. The data queue is two weeks long.', doc: 'Data request' },
          { at: 'Mon Nov 23, 09:00', who: 'it_data', spent: 0.5, text: 'Asks by email: earned or written premium, paid or incurred claims, which month counts.' },
          { at: 'Tue Nov 24, 11:00', who: 'it_data', spent: 2, text: 'Gets the answers and writes the query: earned premium, incurred claims, accident month.' },
          { at: 'Wed Nov 25, 09:00', who: 'it_data', spent: 2, text: 'Finds €48,300 between warehouse and ledger: three claim payments that Finance made by hand.' },
          { at: '14:00', who: 'it_data', spent: 0.5, text: 'Strips names and claim numbers.' },
          { at: 'Thu Nov 26, 09:00', who: 'it_data', spent: 1, text: 'Writes down the definitions and sends the file.', doc: 'Data extract' },
          { at: '14:00', who: 'fin_fpa', text: 'Sees October motor claims at €1.9 million against a usual €2.6 million and lowers the trend.' },
          { at: 'Mon Dec 14, 10:00', who: 'cfo', text: 'Asks why motor claims suddenly improve. The forecast goes back for another week.' }
        ],
        ai: [
          { at: 'Mon Nov 9, 09:10', who: 'fin_fpa', text: 'Types the question and picks earned premium, incurred claims and accident month from the choices offered.', doc: 'Data request' },
          { at: '09:14', who: 'ai', text: 'Runs the query, reconciles it to the ledger and names the three manual payments behind a €48,300 gap.' },
          { at: '09:15', who: 'ai', text: 'Masks personal data and sends the request to an engineer, because it has not been asked this way before.' },
          { at: '13:00', who: 'it_data', spent: 1.5, text: 'Checks the query and stops at October: many of its accidents are not reported or priced yet.' },
          { at: '14:30', who: 'it_data', spent: 0.5, text: 'Marks October as incomplete, with what past months gained later, and sends the file.', doc: 'Data extract' },
          { at: '15:00', who: 'it_data', spent: 0.5, text: 'Passes on 17 claims dated before their policy began.', doc: 'Data quality issue' },
          { at: '16:00', who: 'fin_fpa', text: 'Confirms the totals and leaves October out of the trend.' }
        ],
        decision: 'The file goes out with October in it, but marked, and the planner builds the trend without it. The figure of €1.9 million was correct: it was everything known on November 9. But past months still grew by about a third after their first weeks.',
        result: [
          ['File in the planner\'s hands', '17 days after asking', 'the same afternoon'],
          ['October in the forecast', 'read as a real fall', 'set aside as incomplete']
        ]
      },
      wrong: [
        { what: 'Two extracts show different totals.', seen: 'In the meeting, when Finance and Claims each bring their own figure.', then: 'An engineer compares filters and pull dates, and one definition is written into the shared list for both.' },
        { what: 'A file leaves with more in it than was asked for.', seen: 'The recipient opens a second tab or unhides a column and finds names.', then: 'The file is recalled, and the Data Protection Officer decides who must be told.' },
        { what: 'The assistant joins two tables that do not belong together.', seen: 'One product suddenly has twice its usual premium.', then: 'The engineer fixes the definition and reruns every extract that used it.' }
      ],
      words: [
        ['Data warehouse', 'A central copy of data from the company\'s systems, built for questions and reports.'],
        ['Control total', 'A sum from a trusted source that the extract has to match.'],
        ['Accident month', 'The month in which the damage happened, whenever it is reported or paid.'],
        ['Incurred claims', 'What has been paid plus what is still set aside for known claims.'],
        ['Masking', 'Hiding or replacing data that points to a person.']
      ],
      real: [
        {
          who: 'Police Service of Northern Ireland',
          year: '2023',
          went: 'badly',
          did: 'Answered a freedom of information request with a spreadsheet that still held hidden data: initials, surname, rank and role of all 9,483 officers and staff.',
          result: 'The data protection regulator fined the police £750,000 in 2024 and said it would have been £5.6 million without regard for the force\'s tight budget.',
          by: 'The Information Commissioner\'s Office, reported by ITV News',
          kind: 'press',
          url: 'https://itv.com/news/utv/2024-10-03/psni-fined-750000-for-data-breach'
        }
      ]
    },

    reg_change: {
      about: [
        'Regulators publish rules, bulletins and consultations every week. A compliance officer sorts out the few that touch Harbourline, turns each into named tasks with dates, and later asks every department head to prove that the work was done.',
        'A missed rule surfaces late, through a complaint, an audit or a letter from the regulator. By then it has been broken thousands of times, on every renewal or every claim, and each case may have to be found, put right and paid back.'
      ],
      hand: [
        'Regulator pages, newsletters and law firm alerts are skimmed once a week. The same change arrives five times under five headlines, and the one nobody wrote an alert about is easy to miss.',
        'The officer reads the text itself, not the summary: who is covered, from which date, and whether contracts and claims that already exist are caught. The last point often hides in a transition clause.',
        'One sentence in a rule can touch a letter template, a system setting and a handbook page. The obligations register shows where to look, as far as somebody has kept it up.',
        'Each action gets one owner and one date. The assessment says what must change, not how, because the department knows its own work better than Compliance does.',
        'Reminders go out, answers come back as "in progress". The risk committee sees what is late, and the officer has to judge whether green on a list means done.'
      ],
      ai: [
        'New texts are collected each morning with a short summary and a link to the original. A summary is for sorting. Nobody is allowed to decide from it.',
        'The match covers what is written down. A habit that lives only in a team\'s calendar, such as the week when letters are printed, is invisible to it.',
        'The draft names owners and copies the date from the text. Working backwards from that date to the day work must start is left to a person who knows the operation.',
        'Whether a rule applies can be a matter of argument. The officer reads the passages the draft relies on, asks Legal where two readings are possible, and signs the answer.',
        'A head attests with evidence: a sample letter, a screenshot of the setting, a count of cases. Without it the item stays open, however confident the email sounds.'
      ],
      example: {
        title: 'Thirty days that began in June',
        start: 'On Tuesday, March 10, the regulator publishes a bulletin: from July 1, no open claim may go more than 30 days without a written update to the customer. Harbourline writes when something happens, not on a clock, and 640 of its claims run longer than a month.',
        hand: [
          { at: 'Tue Mar 10, 09:00', who: 'sh_regulator', text: 'Publishes the bulletin, effective July 1.', doc: 'Regulatory bulletin' },
          { at: 'Mon Mar 16, 09:00', who: 'rlc_compliance', spent: 0.5, text: 'Finds it in the weekly scan, between two consultations.' },
          { at: '10:00', who: 'rlc_compliance', spent: 1, text: 'Reads it and decides that it applies to all claims.' },
          { at: '14:00', who: 'rlc_compliance', spent: 1.5, text: 'Maps it to two letter templates, the claims handbook and a system reminder.' },
          { at: 'Tue Mar 17, 09:00', who: 'rlc_compliance', spent: 1.5, text: 'Writes the assessment with every action due July 1.', doc: 'Regulatory impact assessment' },
          { at: 'Thu May 14, 11:00', who: 'rlc_compliance', spent: 0.5, text: 'Asks Claims for status. The reminder is being built and is on schedule.' },
          { at: 'Wed Jul 1, 08:00', who: 'claims_head', text: 'The new reminder goes live and shows 212 claims already silent for more than 30 days.' }
        ],
        ai: [
          { at: 'Tue Mar 10, 09:00', who: 'sh_regulator', text: 'Publishes the bulletin, effective July 1.', doc: 'Regulatory bulletin' },
          { at: 'Wed Mar 11, 06:00', who: 'ai', text: 'Summarizes it, matches it to two templates, the handbook and the diary settings, and drafts actions due July 1.' },
          { at: '09:00', who: 'rlc_compliance', spent: 1, text: 'Reads the text and stops at "no open claim": on July 1 a claim silent since May is already in breach.' },
          { at: '10:30', who: 'rlc_compliance', spent: 0.5, text: 'Moves the start of regular letters to June 1 and sends the assessment.', doc: 'Regulatory impact assessment' },
          { at: 'Fri Jun 26, 15:00', who: 'claims_head', text: 'Attests, with a list showing that all 640 long claims had a letter in June.', doc: 'Compliance attestation' },
          { at: '16:00', who: 'rlc_compliance', spent: 0.5, text: 'Opens ten claims from the list, finds the letters and closes the item.' }
        ],
        decision: 'Claims starts writing on June 1, a month before the rule takes effect. The date in the bulletin was the day the company is measured, not the day the work may begin: a customer who last heard from Harbourline in May would be overdue on the first morning.',
        result: [
          ['Regular letters start', 'July 1', 'June 1'],
          ['Claims in breach on July 1', '212', 'none']
        ]
      },
      wrong: [
        { what: 'An alert that was relevant is filed as not relevant.', seen: 'An auditor or the regulator asks what was done about it.', then: 'The officer reopens the decision, counts the affected cases and reports the breach. Every "does not apply" now needs a written reason.' },
        { what: 'An action is marked done, but only on paper.', seen: 'A sample of letters still shows the old text.', then: 'The item goes back to open, and the risk committee hears which department attested.' },
        { what: 'The AI summary drops an exception.', seen: 'A department builds a change that half its cases do not need.', then: 'The officer compares the summary with the text and corrects the register entry.' }
      ],
      words: [
        ['Bulletin', 'A notice from the regulator that announces a rule or says how to read one.'],
        ['Effective date', 'The day from which the rule has to be met.'],
        ['Obligations register', 'The list of every duty, where it comes from and who owns it.'],
        ['Attestation', 'A department head\'s signed confirmation that a change is in place.']
      ],
      real: [
        {
          who: 'Australian general insurers',
          year: '2024',
          went: 'badly',
          did: 'Three years after binding rules on handling complaints had begun, the Australian regulator ASIC checked how 11 sellers of home, car and other insurance had put them into practice.',
          result: 'Every one of the 11 failed at least one of the duties, and all sent some notices of a delayed answer too late. They did not recognize 1 in 6 complaints as complaints.',
          by: 'ASIC, on its review of December 2024',
          kind: 'regulator',
          url: 'https://asic.gov.au/about-asic/news-centre/find-a-media-release/2024-releases/24-268mr-asic-puts-insurers-on-notice-for-blind-spots-in-complaints-handling/'
        }
      ]
    },

    contract_review: {
      about: [
        'A department wants to buy software, hire a supplier or sign a broker. Legal reads what the other side has drafted, measures it against what Harbourline normally accepts, pushes back where it must and files the signed text with the dates that will matter later.',
        'A contract is read closely twice: before signing and on the day something breaks. An insurer stays answerable for work it has handed out. A cap, a notice period or a line about customer data that nobody noticed becomes the whole argument years later.'
      ],
      hand: [
        'Thirty pages of terms, then the appendices, then the online documents the text points to. Those last ones are part of the contract and are often not attached.',
        'The standard positions say what may be given up and by whom. For a critical service they also demand audit rights, a way out and a plan for the day the supplier fails.',
        'Every change gets a reason the business owner can follow. "Clause 14.2" means nothing to them, "they pay at most one year\'s fee if they lose our data" does.',
        'Each round waits on the other side\'s lawyer. The points that were agreed last week have to be checked again, because a new draft sometimes moves them.',
        'Signatures come from two sides, then the renewal and notice dates go into a calendar. A missed notice date buys another year.'
      ],
      ai: [
        'Every clause is held against the playbook, and what is missing is listed too. It reads what it is given, so a linked policy left out of the upload is not judged.',
        'The summary says in a few lines what the business gets, what it risks and what is still open. The markup is a proposal, not a sent document.',
        'Dates go into the calendar as soon as the signed copy arrives, with the last day to give notice counted back from the renewal.',
        'Counsel reads the flagged clauses against what the vendor has said elsewhere, and decides which fight is worth a week. Trading one point for another is not in any playbook.',
        'The head sees the gap in plain figures: what the standard says, what is offered, what it could cost. A signature there makes the risk a decision, not an accident.'
      ],
      example: {
        title: 'The photos in appendix 3',
        start: 'On Monday, April 13, the Head of IT and Data asks Legal to clear a contract with Wrenfold Systems, whose software sorts claim photos. It costs €48,000 a year for three years, and the 15% discount lapses on Friday, April 24.',
        hand: [
          { at: 'Mon Apr 13, 09:00', who: 'it_head', text: 'Sends the contract and the business case.', doc: 'Contract review request' },
          { at: 'Mon Apr 20, 10:00', who: 'rlc_counsel', spent: 1.5, text: 'Reaches the file after a week, reads the main text and skims the appendices.' },
          { at: '14:00', who: 'rlc_counsel', spent: 1, text: 'Compares the clauses: the liability cap is only one year\'s fee.' },
          { at: 'Tue Apr 21, 09:00', who: 'rlc_counsel', spent: 0.5, text: 'Marks up the cap and the notice period and sends the draft back.', doc: 'Redlined contract' },
          { at: 'Thu Apr 23, 16:00', who: 'rlc_counsel', spent: 0.75, text: 'Agrees a cap of €250,000, which the Head of Risk, Legal and Compliance signs off.' },
          { at: 'Fri Apr 24, 15:00', who: 'rlc_counsel', spent: 0.25, text: 'Files the signed contract in time for the discount.', doc: 'Signed agreement' },
          { at: 'Mon Oct 12, 11:00', who: 'rlc_dpo', text: 'Learns that appendix 3 lets the vendor train its models on Harbourline\'s claim photos.' }
        ],
        ai: [
          { at: 'Mon Apr 13, 09:00', who: 'it_head', text: 'Sends the contract and the business case.', doc: 'Contract review request' },
          { at: '09:10', who: 'ai', text: 'Flags the low cap, the automatic renewal and, as a minor point, a right to use "de-identified content".' },
          { at: '14:00', who: 'rlc_counsel', spent: 0.75, text: 'Opens the security questionnaire: it says customer data is never used for training. Appendix 3 says otherwise.' },
          { at: '15:00', who: 'rlc_counsel', spent: 0.25, text: 'Strikes the right of use and sends the markup.', doc: 'Redlined contract' },
          { at: 'Wed Apr 15, 11:00', who: 'rlc_counsel', spent: 0.25, text: 'Trades: the clause goes, and Harbourline accepts a €250,000 cap.', doc: 'Deviation approval request' },
          { at: '16:00', who: 'rlc_head', spent: 0.25, text: 'Approves the cap, which is below the usual €500,000.' },
          { at: 'Fri Apr 17, 10:00', who: 'ai', text: 'Files the signed contract and sets the last day for notice: January 16, 2029.', doc: 'Signed agreement' }
        ],
        decision: 'The training right is struck and the lower cap accepted. A claim photo shows number plates, house fronts and sometimes faces, so removing the names does not make it anonymous. Money lost can be paid back up to a cap. Pictures that have trained a model cannot be taken out again.',
        result: [
          ['Signed', 'April 24', 'April 17'],
          ['Claim photos used for training', 'allowed, noticed in October', 'ruled out']
        ]
      },
      wrong: [
        { what: 'A department clicks through online terms without asking Legal.', seen: 'Finance receives an invoice for a contract nobody has on file.', then: 'Legal reviews it after the fact and, if the terms are unacceptable, gives notice at the first date allowed.' },
        { what: 'The contract renews by itself.', seen: 'The notice date passed last month.', then: 'The owner negotiates from a weak spot or pays for another year, and the date rule is fixed.' },
        { what: 'The AI marks up a clause that was settled on purpose.', seen: 'The vendor asks why an agreed point is back.', then: 'Counsel records the reason for each deviation where the next review can read it.' }
      ],
      words: [
        ['Playbook', 'The list of positions the company accepts, with fallbacks and who may approve them.'],
        ['Liability cap', 'The most one side has to pay the other if things go wrong.'],
        ['Deviation', 'A clause outside the standard position, which needs a named approval.'],
        ['Notice date', 'The last day to say that the contract should not renew.']
      ],
      real: [
        {
          who: 'Talanx',
          year: '2025',
          went: 'well',
          did: 'The German insurance group reviews its technology contracts for the European resilience rules with a legal AI tool that works from its own playbooks.',
          result: 'A review that took two hours takes 15 minutes, which saved more than 400 hours of outside consultants in 2025. Nobody independent has checked the figures.',
          by: 'Harvey, the supplier of the tool, on its customer page',
          kind: 'vendor',
          url: 'https://www.harvey.ai/en-US/customers/talanx'
        },
        {
          who: 'Raphaels Bank',
          year: '2015',
          went: 'badly',
          did: 'Ran its prepaid cards through outside processors without adequate processes to understand how they would keep working in a disruption. On December 24, 2015 one processor failed.',
          result: 'For more than eight hours 3,367 customers could not use their cards. In 2019 two British regulators fined the bank £1,887,252 together.',
          by: 'Bank of England, in the regulators\' joint news release of May 2019',
          kind: 'regulator',
          url: 'https://www.bankofengland.co.uk/news/2019/may/fca-and-pra-jointly-fine-raphaels-bank-1-89m-for-outsourcing-failings'
        }
      ]
    },

    coverage_opinion: {
      about: [
        'A claim lands with Legal when the wording is disputed, somebody sues, or an injured person arrives with a lawyer. Counsel has to say whether the policy responds, on what grounds, what the case is likely to cost, and whether to fight or settle.',
        'Delay is expensive on both sides. The reserve stays a guess, the policyholder does not know whether they stand alone against a lawsuit, and an insurer that waits too long or argues badly can lose a defense it had.'
      ],
      hand: [
        'The schedule, the wording and every endorsement in the order they were issued. A later endorsement can quietly change what an exclusion on page 20 seems to say.',
        'Doctors\' letters, scans and physiotherapy notes arrive unsorted and partly scanned sideways. The fact that matters may be one line about an old injury on page 300.',
        'Counsel looks for judgments on the same words, then checks whether the facts are really alike and whether a later court disagreed.',
        'The opinion says covered, not covered or arguable, and how sure counsel is. Where wording can fairly be read two ways, courts tend to read it for the customer.',
        'Law firm bills come in hours and six-minute units. Somebody has to ask why three lawyers attended one call.'
      ],
      ai: [
        'Records are put in date order, and each line points back to its page. Unreadable handwriting is marked as unreadable instead of being guessed.',
        'Wording, endorsements and past decisions come together in one view. That two cases use the same word does not make them the same case, and the tool cannot be trusted to see it.',
        'A draft states its grounds and cites them. It goes nowhere until every citation has been opened in the law database and read.',
        'Counsel reads the passages behind each point, argues the other side, and decides. Whether to fight a neighbor\'s claim is also a question of what is fair and what it costs to be right.',
        'The manager sees the likely amount, the legal costs of fighting and the reserve in one note, and signs or sends it back.'
      ],
      example: {
        title: 'The piano teacher\'s front steps',
        start: 'On Monday, June 1, a senior adjuster asks Legal about Felix Lowrey, a member who gives piano lessons at home. Wendy Latchford slipped on the icy front steps last winter while collecting a child, and claims €60,000. The policy excludes injuries that arise from a business.',
        hand: [
          { at: 'Mon Jun 1, 09:00', who: 'claims_sr_adj', text: 'Sends the file and the question to Legal.', doc: 'Coverage opinion request' },
          { at: 'Wed Jun 3, 09:00', who: 'rlc_counsel', spent: 1, text: 'Reads wording and endorsements. One from 2024 insures the piano "used for lessons".' },
          { at: 'Thu Jun 4, 09:00', who: 'rlc_counsel', spent: 2.5, text: 'Goes through 340 pages of records and finds knee surgery from 2023.' },
          { at: 'Wed Jun 10, 13:00', who: 'rlc_counsel', spent: 2, text: 'Researches what "arising from a business" has been held to mean.' },
          { at: 'Fri Jun 12, 14:00', who: 'rlc_counsel', spent: 1, text: 'Writes the opinion: the exclusion is unlikely to hold.', doc: 'Coverage opinion' },
          { at: 'Fri Jun 19, 11:00', who: 'rlc_counsel', spent: 0.5, text: 'Instructs a panel firm on the amount and checks its first estimate.' }
        ],
        ai: [
          { at: 'Mon Jun 1, 09:00', who: 'claims_sr_adj', text: 'Sends the file and the question to Legal.', doc: 'Coverage opinion request' },
          { at: '09:20', who: 'ai', text: 'Orders the records, marks the 2023 knee surgery and drafts an opinion: excluded, with two judgments cited.' },
          { at: '13:00', who: 'rlc_counsel', spent: 1.5, text: 'Opens both. One concerns a child hurt in paid daycare, where the business was the care itself.' },
          { at: 'Tue Jun 2, 09:00', who: 'rlc_counsel', spent: 0.5, text: 'Rereads the 2024 endorsement: Harbourline knew about the lessons and charged for them.' },
          { at: '10:00', who: 'rlc_counsel', spent: 0.75, text: 'Rewrites the opinion: the steps were icy for any visitor, so cover stands.', doc: 'Coverage opinion' },
          { at: 'Wed Jun 3, 11:00', who: 'claims_mgr', spent: 0.25, text: 'Approves authority to settle up to €30,000.', doc: 'Litigation status note' }
        ],
        decision: 'Harbourline covers and defends Felix Lowrey. The words "arise from a business" can fairly mean the lessons themselves and not an icy step that the mail carrier climbs too, and doubt goes to the member. The amount is another matter: the knee had been operated on before, so the authority stops at €30,000.',
        result: [
          ['Felix Lowrey knows whether they are covered', 'after 11 days', 'the next day'],
          ['First draft answer', 'covered', 'excluded, then reversed']
        ]
      },
      wrong: [
        { what: 'A draft cites a judgment that does not exist or says something else.', seen: 'Counsel searches the database, or the other side does it for them.', then: 'Every citation is read before anything leaves, and the opinion names who checked it.' },
        { what: 'Harbourline handles the claim without reserving its rights.', seen: 'An exclusion is raised months later, after the insurer has acted as if covered.', then: 'Counsel judges whether the defense is lost, and from then on the letter goes out in the first week.' },
        { what: 'A date for filing the defense is missed.', seen: 'The court can give judgment without hearing Harbourline\'s side.', then: 'The firm asks to have it set aside at once, and every new suit gets its deadline entered on arrival.' }
      ],
      words: [
        ['Exclusion', 'A clause that takes a kind of loss out of the cover.'],
        ['Endorsement', 'A later change to the policy, which counts as part of it.'],
        ['Reservation of rights', 'A letter saying the claim is being looked at and cover is not yet accepted.'],
        ['Panel law firm', 'An outside firm approved in advance, with agreed rates.']
      ],
      real: [
        {
          who: 'K&L Gates and Ellis George',
          year: '2025',
          went: 'badly',
          did: 'In a lawsuit about an insurance matter, the two firms filed a brief built partly on an outline made with AI tools, without checking its sources.',
          result: 'About nine of its 27 legal citations were wrong in some way, and at least two cited cases did not exist. A court-appointed special master struck the brief and imposed $31,100.',
          by: 'ABA Journal, on the order of May 2025',
          kind: 'press',
          url: 'https://www.abajournal.com/web/article/judge-imposes-sanctions-for-collective-debacle-involving-ai-hallucinations-and-2-law-firms-including-k'
        },
        {
          who: 'British insurers and the Financial Conduct Authority',
          year: '2021',
          went: 'mixed',
          did: 'Disputed whether business interruption policies paid for pandemic closures. The regulator took sample wordings to court as one test case, up to the Supreme Court.',
          result: 'The court found largely for policyholders. The regulator estimated that 370,000 of them, with 700 types of policy from 60 insurers, might be affected.',
          by: 'The Financial Conduct Authority, news release of January 2021',
          kind: 'regulator',
          url: 'https://www.fca.org.uk/news/press-releases/supreme-court-judgment-business-interruption-insurance-test-case'
        }
      ]
    },

    board_pack: {
      about: [
        'Four times a year the directors get one document on how Harbourline is doing: money, claims, risks, big projects, and the decisions they are asked to take. The Executive Office collects it from every department, makes the figures agree and writes the summary on top.',
        'Directors can only challenge what they can see. A late pack is read on the train, a long one hides the bad news on a back page, and a board that did not see a risk still answers for it.'
      ],
      hand: [
        'The request lists what each head owes and by when. Departments answer in their own templates, with their own cut-off days.',
        'Claims counts a claim when it is reported, Finance when money is set aside. The two totals differ every quarter, and each side has to be asked why.',
        'Tables are pasted, resized and pasted again after every correction. A figure changed in a chart often survives unchanged in the text beside it.',
        'The summary decides what the directors talk about. Drafts go round, and every executive polishes the lines about their own department.',
        'Comments arrive in different versions of the file. Somebody has to decide which of two edits to the same sentence wins.'
      ],
      ai: [
        'Figures come straight from the source systems, each with its system and date. A number typed into a department\'s spreadsheet is marked as such.',
        'The draft explains the largest movements against plan and last quarter. What has no figure, such as a failed test, weighs little unless a person lifts it.',
        'Disagreements are shown side by side with both sources. The machine does not pick the winner, because the reason is often a definition that two heads must settle.',
        'The Chief of Staff decides what stands on page one and what the board is asked to do. The executives may correct facts about their area, not soften them away.'
      ],
      example: {
        title: 'Page one, not page 38',
        start: 'On Wednesday, August 26, three weeks before the board meets on September 16, the Executive Office starts the quarterly pack. In July a cyber drill showed that restoring the claims system takes 61 hours. The target is 24.',
        hand: [
          { at: 'Wed Aug 26, 09:00', who: 'exec_ea', spent: 3, text: 'Asks every department for figures and commentary.', doc: 'Department report request' },
          { at: 'Wed Sep 2, 17:00', who: 'cio', text: 'Sends an upbeat report with the drill result in its last table.', doc: 'Technology and cyber report' },
          { at: 'Thu Sep 3, 18:00', who: 'exec_strategy', spent: 14, text: 'Has spent two days chasing late files and matching claim counts.' },
          { at: 'Mon Sep 7, 18:00', who: 'exec_strategy', spent: 12, text: 'Pastes everything into one file of 74 pages.', doc: 'Draft board pack' },
          { at: 'Tue Sep 8, 15:00', who: 'exec_cos', spent: 7, text: 'Writes the summary from the headings: the technology program is on track.' },
          { at: 'Wed Sep 9, 20:00', who: 'exec_cos', spent: 4, text: 'Merges the comments and sends the pack. The drill sits on page 38.', doc: 'Final board pack' },
          { at: 'Wed Sep 16, 11:00', who: 'ceo', text: 'Is asked by a director about page 38 and has no answer ready.' }
        ],
        ai: [
          { at: 'Wed Aug 26, 09:00', who: 'exec_ea', spent: 0.5, text: 'Asks departments only for what no system holds.', doc: 'Department report request' },
          { at: 'Wed Sep 2, 17:00', who: 'cio', text: 'Sends the report with the drill result in its last table.', doc: 'Technology and cyber report' },
          { at: 'Thu Sep 3, 06:00', who: 'ai', text: 'Builds a draft, flags nine figures that disagree and leads the summary with premium growth.', doc: 'Draft board pack' },
          { at: '09:00', who: 'exec_strategy', spent: 3, text: 'Checks the figures against their sources.' },
          { at: '13:00', who: 'exec_strategy', spent: 4, text: 'Settles the nine differences with Claims and Finance.' },
          { at: 'Fri Sep 4, 10:00', who: 'exec_cos', spent: 5, text: 'Reads the technology report to the end, and puts 61 against 24 hours on page one with a request for money.' },
          { at: 'Mon Sep 7, 16:00', who: 'ceo', spent: 1.5, text: 'Hears the objection from the Chief Information Officer and keeps the item on page one.' },
          { at: 'Tue Sep 8, 12:00', who: 'exec_cos', text: 'Sends the approved pack.', doc: 'Final board pack' }
        ],
        decision: 'The drill goes on page one, with the gap in hours and what it would cost to close. The Chief Information Officer wanted it left in the technology section, since a fix was already planned. But claim payments would stop for 61 hours, and a risk of that size belongs in front of the directors.',
        result: [
          ['Pack sent to the directors', 'Wed Sep 9', 'Tue Sep 8'],
          ['Cyber drill result', 'page 38', 'page 1']
        ]
      },
      wrong: [
        { what: 'A figure in the summary differs from the table behind it.', seen: 'A director points at both in the meeting.', then: 'A correction goes to all directors, and every figure in the summary is linked to its source for the next quarter.' },
        { what: 'Every department reports itself as green.', seen: 'A loss or an outage arrives that no page had warned of.', then: 'The Chief of Staff asks each head for the worst open item, in figures, outside the traffic lights.' },
        { what: 'The AI commentary invents a cause.', seen: 'A head reads "weather" where the real reason was a late booking.', then: 'Causes are written only by the department, and the draft leaves a blank until then.' }
      ],
      words: [
        ['Board pack', 'The set of reports directors read before they meet.'],
        ['Executive summary', 'The first pages, which say what matters and what must be decided.'],
        ['Variance', 'The difference between what happened and what was planned.'],
        ['Cyber drill', 'A rehearsal of an attack or outage, with a clock running.']
      ],
      real: [
        {
          who: 'Commonwealth Bank of Australia',
          year: '2018',
          went: 'badly',
          did: 'Its board audit committee was content to rely on internal audit\'s summaries of the worst audit reports and was not routinely given the reports themselves.',
          result: 'Three such reports on anti-money-laundering, the first in 2013, showed repeated issues. An official inquiry found this reporting well below industry practice.',
          by: 'The inquiry set up by the Australian Prudential Regulation Authority, final report of April 2018',
          kind: 'regulator',
          url: 'https://www.apra.gov.au/sites/default/files/CBA-Prudential-Inquiry_Final-Report_30042018.pdf'
        }
      ]
    },

    board_minutes: {
      about: [
        'After a meeting of the board or a committee, the Corporate Secretary writes what was decided, what was questioned, why, and who must now do what. The chair approves the text, and it becomes the company\'s official memory of that afternoon.',
        'Years later, a regulator, an auditor or a court reads the minutes to see whether the directors did their job. A missing question looks like a question nobody asked. A loose sentence can look like a decision nobody took.'
      ],
      hand: [
        'Three hours of notes while also watching the quorum, the clock and who left the room for which item. Sharp exchanges are the hardest to catch and matter most.',
        'Notes become formal sentences: the committee considered, challenged, decided. It is not a transcript, so every line is a choice about what a reader in five years needs.',
        'Each attendee remembers their own remarks as wiser than they were. The secretary takes corrections of fact and resists rewrites of history.',
        'Every action gets an owner and a date. Two weeks before the next meeting the chasing starts.',
        'The signed version goes into the minute book. Drafts and private notes are kept or destroyed by a fixed rule, not by mood.'
      ],
      ai: [
        'The recording is turned into text with names. Two voices on one microphone get mixed up, and everybody must know beforehand that the meeting is recorded.',
        'The draft sorts talk into decisions, challenge and actions. How much a short question weighed in the room, it cannot hear from the words.',
        'Actions go into the log with owners and dates, and reminders are sent. An owner saying "done" does not close an item without something to show.',
        'The secretary checks the draft against their own notes, restores what mattered and reduces legal advice to the fact that it was given.',
        'The chair reads, corrects and signs at the next meeting. From then on the text is the record, and the recording is deleted as the rule says.'
      ],
      example: {
        title: 'The question that lasted ten seconds',
        start: 'On Wednesday, September 23, the risk committee discusses the claims system that took 61 hours to restore in a drill. It agrees to live with the gap until March 31. One director asks: so for two and a half days we pay nobody?',
        hand: [
          { at: 'Wed Sep 23, 14:00', who: 'exec_cosec', spent: 3, text: 'Takes notes for three hours and writes "recovery, pay?" in the margin.' },
          { at: 'Mon Sep 28, 09:00', who: 'exec_cosec', spent: 3, text: 'Writes the minutes from the notes, five days later.' },
          { at: 'Tue Sep 29, 16:00', who: 'exec_cosec', spent: 1, text: 'Sends the draft and accepts the executives\' wording: the committee discussed recovery.', doc: 'Draft minutes' },
          { at: 'Wed Sep 30, 10:00', who: 'exec_cosec', spent: 0.75, text: 'Sends the actions to their owners.', doc: 'Committee action log' },
          { at: 'Wed Nov 18, 17:00', who: 'exec_cosec', spent: 0.25, text: 'Files the version the chair signs, after the director asks where the question went.', doc: 'Approved minutes' }
        ],
        ai: [
          { at: 'Wed Sep 23, 17:05', who: 'ai', text: 'Delivers a transcript and a draft. It reads "the committee agreed the plan" and quotes Legal\'s advice word for word.' },
          { at: 'Thu Sep 24, 09:00', who: 'exec_cosec', spent: 1.5, text: 'Puts back the director\'s question, the answer and the two conditions that followed from it.' },
          { at: '11:00', who: 'exec_cosec', spent: 0.75, text: 'Cuts the legal advice to one line and circulates the text.', doc: 'Draft minutes' },
          { at: '14:00', who: 'exec_cosec', spent: 0.5, text: 'Checks owners and dates in the log.', doc: 'Committee action log' },
          { at: 'Wed Nov 18, 17:00', who: 'exec_cosec', spent: 0.25, text: 'Files the text the chair has signed.', doc: 'Approved minutes' }
        ],
        decision: 'The minutes record the question, the answer that claim payments would have to be made by hand, and the two conditions: a written manual payment plan by October 31 and a second drill before March 31. The words "agreed the plan" alone would have shown a committee that waved a risk through.',
        result: [
          ['Draft ready for review', 'Tue Sep 29', 'Thu Sep 24'],
          ['The director\'s challenge', 'reduced to "discussed"', 'recorded with conditions']
        ]
      },
      wrong: [
        { what: 'The draft gives a remark to the wrong person.', seen: 'A director reads words under their name that a colleague said.', then: 'The secretary checks the recording before the draft goes further and corrects the speaker list.' },
        { what: 'Privileged legal advice sits in full in the minutes.', seen: 'In a lawsuit the other side asks for the board records.', then: 'Legal decides what can still be withheld, and advice is now minuted apart and briefly.' },
        { what: 'A note taker joins that nobody invited.', seen: 'A summary lands in inboxes right after the meeting.', then: 'The tool is removed, copies are deleted, and privacy is asked whether anybody has to be told.' }
      ],
      words: [
        ['Minutes', 'The approved written record of what a meeting decided and why.'],
        ['Challenge', 'A director\'s question or objection that tests what management proposes.'],
        ['Privileged', 'Legal advice that the company may keep from the other side in a dispute.'],
        ['Minute book', 'The place where signed minutes are kept for good.']
      ],
      real: [
        {
          who: 'James Hardie',
          year: '2012',
          went: 'badly',
          did: 'Its board minutes, confirmed at a later meeting, recorded approval of a draft stock exchange announcement that proved misleading. Seven non-executive directors were among those who denied approving it.',
          result: 'Australia\'s highest court allowed the regulator\'s appeal, undoing a lower court ruling for the directors, although parts of the minutes proved inaccurate. The meeting was more than seven years old at trial.',
          by: 'The High Court of Australia, judgment of May 2012',
          kind: 'court',
          url: 'https://www.hcourt.gov.au/sites/default/files/eresources/2012/HCA/17.pdf'
        },
        {
          who: 'An Ontario hospital',
          year: '2024',
          went: 'badly',
          did: 'A former physician was still on a recurring meeting invite, and their Otter.ai note taker joined a virtual hospital meeting about patients without anyone there noticing.',
          result: 'A transcript was emailed to the invitees afterwards. The privacy commissioner advised, among other things, a waiting room for meetings where patients are discussed.',
          by: 'Deeth Williams Wall, a law firm, on the commissioner\'s letter of October 2025',
          kind: 'press',
          url: 'https://www.dww.com/articles/an-otter-disaster-ipc-responds-to-selfreported-hospital-privacy-breach-involving-aipowered'
        }
      ]
    },

    hiring: {
      about: [
        'A team has approval to fill a post. HR turns the manager\'s wishes into an advertisement, sifts the applications, arranges interviews, checks what must be checked and brings a new colleague to a desk that works from day one.',
        'While the post is empty, somebody else carries the files. Good applicants are talking to other employers too. A company that lets the wrong person handle claims or money answers for that to customers and to the regulator.'
      ],
      hand: [
        'The advertisement is often copied from the last one, requirements included. Each extra "must have" quietly removes people who could do the job.',
        'Around 90 CVs, then short calls with the promising ones. The fiftieth is not read like the first, and reasons for a no are rarely written down.',
        'Three calendars have to meet. Each proposed time goes out by email, and by the answer it is often taken.',
        'Feedback trickles in, referees do not call back, and a license or a conviction has to be checked before a signature, not after.',
        'A laptop, a badge and access to the claims system are ordered. Ask late, and the newcomer watches a colleague\'s screen for a week.'
      ],
      ai: [
        'The draft starts from what the manager says the person will do. Past applicants are suggested only if they agreed to be kept on file.',
        'Each rank comes with its reasons against the stated criteria. Age, gender and origin are kept out, and nobody is rejected without a person having looked.',
        'Candidates pick a slot by chat and can move it at night. Anyone who asks for a person, or needs an adjustment, is handed to HR.',
        'Interviews and the choice stay with people. They ask everyone the same core questions and write down what tipped it.',
        'HR checks the references, the right to work and the fitness to handle other people\'s money. A match by name is verified before it counts against anyone.'
      ],
      example: {
        title: 'Nineteenth on the list',
        start: 'On Monday, October 5, a claims team manager gets approval to hire a motor claims adjuster at up to €44,000. Files are piling up. Among the 86 applicants is Lennart Winther, who has written repair estimates in a body shop for seven years.',
        hand: [
          { at: 'Mon Oct 5, 09:00', who: 'claims_mgr', text: 'Sends the requisition: three years of insurance claims required.', doc: 'Hiring requisition' },
          { at: 'Tue Oct 6, 10:00', who: 'exec_hr', spent: 2, text: 'Writes the advertisement from the old one and posts it.' },
          { at: 'Fri Oct 23, 17:00', who: 'exec_hr', spent: 9, text: 'Has read 86 applications and phoned twelve. Lennart is out for lack of claims years.' },
          { at: 'Mon Oct 26, 12:00', who: 'exec_hr', spent: 2, text: 'Sends five names and hunts for interview times by email.', doc: 'Candidate shortlist' },
          { at: 'Tue Nov 3, 09:00', who: 'claims_mgr', spent: 5, text: 'Interviews with HR across the week.' },
          { at: 'Fri Nov 13, 16:00', who: 'exec_hr', spent: 3, text: 'Makes the offer after references and sign-off.' },
          { at: 'Wed Nov 18, 10:00', who: 'exec_hr', spent: 1, text: 'Hears that the first choice signed elsewhere, hires the second and orders access.', doc: 'New hire access request' }
        ],
        ai: [
          { at: 'Mon Oct 5, 09:00', who: 'claims_mgr', text: 'Sends the requisition: three years of insurance claims required.', doc: 'Hiring requisition' },
          { at: '09:30', who: 'exec_hr', spent: 0.5, text: 'Edits the drafted advertisement and posts it.' },
          { at: 'Fri Oct 16, 06:00', who: 'ai', text: 'Ranks 86 applicants and puts Lennart 19th: "no insurance claims experience".' },
          { at: '10:00', who: 'exec_hr', spent: 2.5, text: 'Reads the reasons, sees seven years of estimates and asks what the job really needs.', doc: 'Candidate shortlist' },
          { at: 'Wed Oct 21, 09:00', who: 'claims_mgr', spent: 6, text: 'Drops the requirement, adds Lennart and interviews six people with HR.' },
          { at: 'Thu Oct 22, 15:00', who: 'coo', text: 'Signs off the salary.', doc: 'Offer approval' },
          { at: 'Fri Oct 23, 11:00', who: 'exec_hr', spent: 3.5, text: 'Checks references and registers, offers Lennart the post and gets a yes.' },
          { at: 'Mon Oct 26, 09:00', who: 'exec_hr', spent: 0.5, text: 'Orders laptop and claims access for the start date.', doc: 'New hire access request' }
        ],
        decision: 'Lennart is hired at €42,000 and reviews repair estimates from the first week, with a senior adjuster beside them on coverage for six months. The ranking did what it was told. The fault was in the requirement, which had been copied from an old advertisement and which nobody had meant literally.',
        result: [
          ['Offer accepted', 'Wed Nov 18', 'Fri Oct 23'],
          ['Lennart Winther', 'rejected on the CV', 'hired']
        ]
      },
      wrong: [
        { what: 'The ranking repeats old habits.', seen: 'Shortlists look alike, and some groups rarely reach an interview.', then: 'HR compares pass rates by group, reads a sample of the rejected and changes the criteria or switches ranking off.' },
        { what: 'A requirement is stricter than the job.', seen: 'Few applicants qualify, or good ones are ranked low.', then: 'The manager says which three tasks matter in the first year, and the list of musts is cut to fit them.' },
        { what: 'A check comes after the start date.', seen: 'A register entry turns up when the new adjuster already pays claims.', then: 'Payment authority is withdrawn, their files are reviewed, and offers now say they depend on the checks.' }
      ],
      words: [
        ['Requisition', 'The approved request to fill a post, with salary and start date.'],
        ['Shortlist', 'The few applicants who are invited to interview.'],
        ['Reference check', 'Asking former employers about the candidate, with the candidate\'s consent.'],
        ['Fitness check', 'Proof that somebody may be trusted with a regulated task.']
      ],
      real: [
        {
          who: 'Royal London',
          year: '2024',
          went: 'well',
          did: 'The British mutual insurer lets an AI assistant text open interview times to qualified candidates and place the hold in the recruiter\'s calendar.',
          result: 'Scheduling one interview used to take three days and now takes 37 minutes. The figures come from the supplier and were not checked independently.',
          by: 'Workday, the supplier, in its customer story',
          kind: 'vendor',
          url: 'https://www.workday.com/en-us/customer-stories/q-z/royal-london-scheduling-interviews-faster-conversational-ai.html'
        },
        {
          who: 'iTutorGroup',
          year: '2023',
          went: 'badly',
          did: 'According to the US equal employment agency, the tutoring company set its application software to reject women aged 55 or older and men aged 60 or older automatically.',
          result: 'More than 200 qualified applicants in the United States were turned away. The company agreed to pay $365,000 to settle the lawsuit.',
          by: 'US Equal Employment Opportunity Commission, news release of September 2023',
          kind: 'regulator',
          url: 'https://eeoc.gov/newsroom/itutorgroup-pay-365000-settle-eeoc-discriminatory-hiring-suit'
        }
      ]
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
