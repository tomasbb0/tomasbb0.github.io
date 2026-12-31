/* The workflows of Marlow & Finch (retailer) in depth: what happens in each step, one invented case from start
   to finish, what goes wrong, the words, and documented cases of real organizations.
   js/ui/workflows.js loads this file when the first workflow of the company is opened.
   Format and rules: handoff/cases/WRITING.md. Sources of the real cases: handoff/cases/SOURCES-retailer.md.
   Check: node tools/test-cases.js retailer */
(function (root) {
  root.ORGSIM_CASES = root.ORGSIM_CASES || {};
  root.ORGSIM_CASES['retailer'] = {
    rostering: {
      about: [
        'By Thursday the flagship store has to say who works when in the week after next. Sales plan, promotions, days off, rest rules, contracts and a fixed number of paid hours all go in. What comes out is a shift for every person, by zone and hour, sent to every phone.',
        'Staff plan childcare, classes and second jobs around it. Too few people on Saturday means queues and unfolded stock; too many on Tuesday spends hours that Saturday needed. And a schedule changed by phone on Friday night is one that people stop believing.'
      ],
      hand: [
        'Last year\'s same week is the starting point, then the promotions calendar. A till total does not say why a day was big, so the guess rests on what the manager remembers.',
        'Requests arrive as texts, sticky notes and a word in the stockroom. One that is missed shows up later, as somebody who does not come on Saturday.',
        'Registers first, then floor, then stockroom. Only some people can open the store or run the service desk, so their shifts are placed before anybody else\'s.',
        'Whoever closes late cannot open early: the rest period comes first. Then each contract\'s hours, then the total against the labor budget. Moving one shift means counting again.',
        'A sick call at 7:00 starts a round of phone calls. The first to answer gets the shift, whether or not the week already puts them over contract.'
      ],
      ai: [
        'It learns from years of receipts, the promotions and the weather. A receipt shows what was sold and when, not who the buyer was or whether they will ever come back.',
        'Rest periods, contracts, skills and requests are built in as hard rules, so no draft breaks them. A request that nobody typed into the app does not exist.',
        'An open shift goes only to people who are trained for it and would stay within their hours. The first one to accept has it, without a phone call.',
        'The manager looks for what is not in the data: a one-off order last year, roadworks, a new hire who should not be alone. Nothing reaches staff before the manager posts it.',
        'Hours above the budget are money the sales plan did not promise. The director wants a reason in a sentence, and "the forecast says so" is not one.'
      ],
      example: {
        title: 'Fourteen receipts, one buyer',
        start: 'On Monday, October 26, the flagship manager starts the schedule for November 9 to 15, with a budget of 1,240 hours. Last year\'s matching Saturday took €61,000, far above the usual €44,000. Does November 14 need six extra people?',
        hand: [
          { at: 'Mon Oct 26, 08:00', who: 'store_manager', spent: 1, text: 'Reads €61,000 in last year\'s sheet and remembers loading vans for Bramwick House, a guesthouse that furnished 14 rooms that day.', doc: 'Labor budget' },
          { at: '14:00', who: 'store_supervisor', spent: 1, text: 'Gathers days off from texts and the notes pinned in the break room.' },
          { at: 'Tue Oct 27, 09:00', who: 'store_manager', spent: 2, text: 'Fills the spreadsheet. Saturday gets one extra person, moved over from Tuesday.' },
          { at: 'Wed Oct 28, 14:00', who: 'store_manager', spent: 1, text: 'Checks rest periods and contracts and adds up 1,240 hours.', doc: 'Draft schedule' },
          { at: 'Thu Oct 29, 10:00', who: 'store_supervisor', spent: 0.5, text: 'Checks the draft and sends it to every phone.', doc: 'Posted schedule' },
          { at: 'Sat Nov 14, 07:05', who: 'store_manager', spent: 0.5, text: 'One associate is sick. Three calls find a replacement.' }
        ],
        ai: [
          { at: 'Mon Oct 26, 08:00', who: 'ai', text: 'Forecasts every hour and marks Saturday, November 14, as a peak, because last year\'s tills show one.' },
          { at: '08:02', who: 'ai', text: 'Drafts 1,285 hours: six extra Saturday shifts of 7.5 hours, 45 hours over budget.' },
          { at: '09:00', who: 'store_manager', spent: 1.5, text: 'Opens that Saturday\'s receipts: 14 of them, one per guest room, add up to €15,000 for Bramwick House.' },
          { at: '10:30', who: 'store_manager', spent: 1, text: 'Removes the six shifts, moves one from Tuesday to Saturday and pairs a new associate with an experienced one.', doc: 'Draft schedule' },
          { at: 'Thu Oct 29, 10:00', who: 'store_manager', spent: 0.5, text: 'Reads the week once more and posts it at 1,240 hours.' },
          { at: 'Sat Nov 14, 07:05', who: 'ai', text: 'Offers the sick associate\'s shift in the app. A trained colleague takes it.' }
        ],
        decision: 'Saturday gets one extra person, not six. Without the guesthouse, last year took €46,000, only a little above usual. The 45 hours, about €810, never go to the director. The tills counted 14 sales correctly, but all 14 were one buyer who had no reason to furnish the same rooms again.',
        result: [
          ['Hours above budget', 'none', '45 drafted, none posted'],
          ['Extra Saturday shifts', '1, from memory', '6 drafted, 1 posted']
        ]
      },
      wrong: [
        { what: 'A one-off from last year is staffed as if it came back every year.', seen: 'On the day, when extra people stand between empty aisles.', then: 'The manager marks the day in the history, so that next year\'s forecast leaves it out.' },
        { what: 'Somebody closes at night and is down to open the next morning.', seen: 'When that person reads the posted week, or does not turn up.', then: 'The shift is swapped. By hand, the rest period is the check most easily skipped on a late change.' },
        { what: 'Open shifts always go to whoever taps first.', seen: 'The same few collect the hours while others wait for more.', then: 'The supervisor sets who is offered first and checks the hours per person each month.' }
      ],
      words: [
        ['Labor budget', 'The paid hours, and their cost, that the store may use in a week.'],
        ['Rest period', 'The minimum time off between the end of one shift and the next.'],
        ['Contracted hours', 'The weekly hours promised to a person in their employment contract.'],
        ['On-call shift', 'A shift that is only confirmed shortly before it starts.']
      ],
      real: [
        {
          who: 'Gap',
          year: '2015 to 2016',
          went: 'well',
          did: 'This American clothing chain let researchers test steadier schedules in a randomized trial: 19 stores got measures such as app-based shift swaps and more consistent shift times, 9 stores did not.',
          result: 'Median sales in the test stores rose 7% and labor productivity 5%. All 28 stores had already dropped on-call shifts and posted schedules two weeks ahead.',
          by: 'The Stable Scheduling Study, published in 2018',
          kind: 'study',
          url: 'https://worklifelaw.org/wp-content/uploads/2018/03/Stable-Scheduling-Study-Report.pdf'
        },
        {
          who: 'Tilly\'s',
          year: '2019',
          went: 'badly',
          did: 'According to a former sales clerk\'s lawsuit, this American clothing retailer made staff phone two hours before an on-call shift to learn whether to come in, and paid nothing if the answer was no.',
          result: 'A California appeals court ruled that such a call counts as reporting for work and so triggers pay. It sent the case back to the trial court.',
          by: 'California Court of Appeal, Ward v. Tilly\'s, February 2019',
          kind: 'court',
          url: 'https://courts.ca.gov/opinions/archive/B280151.PDF'
        }
      ]
    },

    loss_prevention: {
      about: [
        'Something does not add up: an item leaves self-checkout unscanned, the shelf count falls short, or one register gives too many refunds without a receipt. A loss prevention specialist finds out what happened and writes it up. The store manager decides whether anybody is banned, reported to the police or disciplined.',
        'Every unexplained loss ends up in shrink, and the shelf that the system believes is full is not reordered. But an accusation at the door, in front of other shoppers, cannot be taken back. So each case needs two answers: what left, and whether anybody meant it to.'
      ],
      hand: [
        'The alert gives a rough time, not a picture. One camera covers the lanes and another the door, and their clocks can be a few minutes apart.',
        'The log names a login, which is not always the person standing there. A drawer opened without a sale may be change for a parking meter, so each line needs a reason.',
        'Register number and time tie a log line to a face on the screen. If the clip does not show the hands and the item together, it proves little.',
        'What was taken, its value, who saw it, which clips are saved. Old footage is overwritten after a few weeks, so a clip that nobody saves is gone.',
        'Clips go out as attachments, one mail at a time. A name in an old incident book says that something happened once, not how it ended.'
      ],
      ai: [
        'The camera sees an item that did not cross the scanner and puts a prompt on the screen. Most people rescan and it ends there. It cannot stop somebody who has walked away.',
        'Refunds, voids and discounts that stand out are put on top. Unusual is not the same as dishonest: the person on the evening shift may simply get the difficult customers.',
        'Clip, receipt and earlier entries under the same loyalty card arrive as one file. It counts every earlier alert, however it ended.',
        'The specialist watches the hands and the eyes, not the software\'s label, and opens each earlier entry. Theft or mistake is a judgment about intent, which a camera does not record.',
        'A ban or a police report follows a person for a long time. The manager decides it, on the specialist\'s report and the store rules, never on a score.'
      ],
      example: {
        title: 'The third incident that was the first',
        start: 'On Saturday, November 7, at 15:12, Dana Brisco leaves self-checkout with two unpaid pillows, €45, on the rack under a stroller. Dana\'s loyalty card shows two earlier entries this year. A third theft usually means the police and a ban.',
        hand: [
          { at: 'Sat Nov 7, 15:12', who: 'store_cashier', text: 'Sees the pillows go out of the door and writes down the time and lane.', doc: 'Self-checkout alert' },
          { at: 'Mon Nov 9, 09:00', who: 'store_lp', spent: 1.5, text: 'Searches the lane and door cameras until both show the stroller.' },
          { at: '10:30', who: 'store_lp', spent: 0.5, text: 'Pulls the register log: paid €112 by card with the loyalty card. No pillows.' },
          { at: '11:00', who: 'store_lp', spent: 0.25, text: 'Matches lane, time and receipt to the clip.' },
          { at: '11:15', who: 'store_lp', spent: 0.25, text: 'Finds April and August in the incident book and searches old email for how they ended.' },
          { at: '11:30', who: 'store_lp', spent: 0.25, text: 'Writes that both were mistakes and saves today\'s clips.', doc: 'Incident report' },
          { at: '11:45', who: 'store_manager', spent: 0.25, text: 'Decides on a phone call. Dana is surprised and pays the €45 that afternoon.' }
        ],
        ai: [
          { at: 'Sat Nov 7, 15:12', who: 'ai', text: 'Sees something on the stroller rack and prompts on screen. Dana has already paid and is walking away.' },
          { at: '15:13', who: 'store_cashier', text: 'Confirms the alert and passes it on.', doc: 'Self-checkout alert' },
          { at: '15:14', who: 'ai', text: 'Builds the case file with clip, receipt and two earlier entries, and labels it a third incident.' },
          { at: 'Mon Nov 9, 09:00', who: 'store_lp', spent: 0.25, text: 'Watches the clip: a blanket hangs over the pillows and Dana never looks down.' },
          { at: '09:15', who: 'store_lp', spent: 0.5, text: 'Opens April: Dana rescanned a candle when asked. August: the screen froze, Dana paid at the service desk. Reports a mistake.', doc: 'Incident report' },
          { at: '10:00', who: 'store_manager', spent: 0.25, text: 'No police, no ban. Calls Dana, who pays the €45.' }
        ],
        decision: 'It is treated as a mistake. The pillows were under a blanket, Dana paid €112 for everything on top, and neither earlier entry was a loss: one was a rescan, one a frozen screen. The count of three was correct as a count of alerts. As a count of thefts it was zero before this day.',
        result: [
          ['Dana hears from the store', 'two days later', 'two days later'],
          ['Old entries checked', 'by searching old email', 'in the case file']
        ]
      },
      wrong: [
        { what: 'An honest shopper is stopped or banned on a match that is wrong.', seen: 'A complaint, or a video filmed by another shopper.', then: 'The ban is lifted with an apology, and the entry behind the match is removed, not just marked.' },
        { what: 'The count in the system still includes goods that are gone.', seen: 'The shelf stays empty because nothing is reordered.', then: 'After a confirmed theft the specialist sends an inventory adjustment to the replenishment analyst.' },
        { what: 'A cashier is suspected because their login made the refunds.', seen: 'The clip shows another person at the register.', then: 'Nobody is confronted before the video is matched. Shared logins are stopped.' }
      ],
      words: [
        ['Shrink', 'Stock that is lost to theft, damage or errors, usually as a percent of sales.'],
        ['Void', 'A line or sale canceled at the register before it is completed.'],
        ['Incident report', 'The written record of what happened, what was lost and which evidence exists.'],
        ['Self-checkout', 'A lane where shoppers scan and pay for their goods themselves.']
      ],
      real: [
        {
          who: 'Rite Aid',
          year: '2023',
          went: 'badly',
          did: 'According to the Federal Trade Commission, this American drugstore chain used facial recognition from 2012 to 2020 to spot suspected shoplifters, without testing how accurate it was. Staff acting on false matches followed, searched and accused shoppers.',
          result: 'To settle the charges, Rite Aid was to stop using facial recognition for surveillance for five years. The agency counted thousands of false matches.',
          by: 'Federal Trade Commission, news release of December 2023',
          kind: 'regulator',
          url: 'https://www.ftc.gov/news-events/news/press-releases/2023/12/rite-aid-banned-using-ai-facial-recognition-after-ftc-says-retailer-deployed-technology-without'
        },
        {
          who: 'Home Depot',
          year: '2025',
          went: 'well',
          did: 'This American home improvement chain has its own investigators link thefts across stores, with a crime database and camera footage, and hands police a finished case.',
          result: 'In California nine people were charged. Prosecutors alleged 600 thefts in one year, and Home Depot put the goods at more than $7 million. The alleged leader pleaded not guilty.',
          by: 'Atlanta Journal-Constitution, printed by The Spokesman-Review, September 2025',
          kind: 'press',
          url: 'https://www.spokesman.com/stories/2025/sep/10/how-home-depot-uncovered-the-biggest-alleged-retai'
        }
      ]
    },

    seasonal_hiring: {
      about: [
        'Ten weeks before the holidays the flagship asks for extra people: how many, for which weeks, in which zones. Applications come in, each one is screened, interviewed and checked, and a contract goes out. This year the store wants 40 seasonal associates, most of them for late shifts on Fridays and Saturdays.',
        'Every shop on the street is hiring from the same people, and somebody who waits a week for an answer has usually said yes elsewhere. Hire too fast, though, and the store finds out in December that a new person may not legally work the hours they were hired for.'
      ],
      hand: [
        'Applications sit in a shared inbox next to complaints about the job board. They are read in the order they arrived, so the last ones are read when the places are gone.',
        'Weekend and late availability is asked aloud and written down as "fine". Work eligibility is a yes or no on the phone, with nothing to check it against.',
        'The applicant is at school or at another job, the manager is on the floor. Three or four messages to fix one time is normal.',
        'Between two customers, standing by the bedding aisle. The decision goes on a sheet of paper that has to reach HR.',
        'The contract needs a date of birth, a bank account and a tax number. It is often the first moment anybody sees the age in writing, and one missing form holds up the first shift.'
      ],
      ai: [
        'It answers at 19:30 as well as at noon and asks what it was told to ask. It takes "any shift" at its word and does not wonder whether that is allowed.',
        'It offers only times that are free in the manager\'s calendar and sends a reminder. A full calendar still means waiting, however quick the chat was.',
        'Forms are filled in on a phone and missing ones are chased every day. The offer repeats the hours that were agreed, so a wrong answer travels into it.',
        'The manager hears how somebody talks to a stranger and what they can really commit to. Hiring is a judgment about a person, and a screening answer does not make it.',
        'The partner reads the identity document against the contract: age, right to work, pay rate. The employer answers for these, not the software.'
      ],
      example: {
        title: 'Eighteen on December 12',
        start: 'On Tuesday, September 29, at 19:30 Bea Vosloo applies for a late shift and ticks "Saturdays, any time". Late means until 22:00. Bea is 17 until Saturday, December 12, and at this store nobody under 18 works past 20:00.',
        hand: [
          { at: 'Tue Sep 29, 19:30', who: 'exec_hr', text: 'Bea\'s application for a late shift lands in the hiring inbox.' },
          { at: 'Fri Oct 2, 09:00', who: 'exec_hr', spent: 1.5, text: 'Reads it, with this hire\'s share of the posting and of all the other applications.', doc: 'Candidate shortlist' },
          { at: 'Tue Oct 6, 16:30', who: 'store_manager', spent: 0.75, text: 'Reaches Bea on the third try. "Saturdays are fine."' },
          { at: 'Wed Oct 7, 12:00', who: 'store_manager', spent: 0.5, text: 'Trades messages until an interview time fits the school day.' },
          { at: 'Mon Oct 12, 16:30', who: 'store_manager', spent: 1, text: 'Interviews Bea on the floor and writes "hire, late shift".', doc: 'Hiring decision' },
          { at: 'Wed Oct 14, 10:00', who: 'exec_hr', spent: 0.75, text: 'Copies the date of birth into the contract and stops: Bea is 17.' },
          { at: 'Thu Oct 15, 11:00', who: 'exec_hr', spent: 0.5, text: 'Calls Bea, changes the hours and sends the contract.', doc: 'New hire form' }
        ],
        ai: [
          { at: 'Tue Sep 29, 19:30', who: 'ai', text: 'Chats with Bea, records "Saturdays, any time" and asks for no date of birth.' },
          { at: '19:36', who: 'ai', text: 'Books an interview on Thursday and puts Bea on the shortlist.', doc: 'Candidate shortlist' },
          { at: 'Thu Oct 1, 16:30', who: 'store_manager', spent: 1.25, text: 'Interviews Bea, hears about school and decides to hire for late shifts.', doc: 'Hiring decision' },
          { at: '18:00', who: 'ai', text: 'Sends the offer with late hours. Bea uploads identity card and forms that evening.' },
          { at: 'Fri Oct 2, 09:30', who: 'exec_hr', spent: 0.75, text: 'Reads the identity card, stops the contract, calls Bea and reissues it with day shifts until December 12.', doc: 'New hire form' }
        ],
        decision: 'Bea is hired now, for shifts that end by 20:00, and moves to lates on December 12. Waiting until the birthday could have lost a good person to another shop. A check of the other bookings shows eleven applicants under 18 booked for late shifts, so the chat now asks for the date of birth first.',
        result: [
          ['Application to signed offer', '16 days', '3 days'],
          ['Age noticed', 'at the contract', 'at the contract']
        ]
      },
      wrong: [
        { what: 'Somebody under 18 is put on the late shift.', seen: 'At the contract at best, on a timesheet at worst.', then: 'The shift is changed at once. The timesheets of every other minor on the staff are checked too.' },
        { what: 'A good applicant takes another job before anybody answers.', seen: 'The interview invitation gets no reply.', then: 'Places for the busiest shifts are screened first, and the manager keeps fixed interview hours free.' },
        { what: 'The chat screens out people for an answer it misread.', seen: 'Few applicants get through, or a rejected one complains.', then: 'HR reads a sample of rejections each week and rewrites the question.' }
      ],
      words: [
        ['Headcount', 'The number of positions approved, with their hours and pay.'],
        ['Shortlist', 'The applicants who passed screening and are to be interviewed.'],
        ['Work eligibility', 'Proof that somebody may legally do this job, at these hours.'],
        ['Minor', 'Somebody under 18, for whom limits on working hours apply.']
      ],
      real: [
        {
          who: 'Chipotle',
          year: '2025',
          went: 'well',
          did: 'This American restaurant chain lets an AI chat assistant from the company Paradox collect applicants\' details, answer their questions and book interviews in the times that managers leave open.',
          result: 'About 85% of applications are now completed, and the chief executive said time to hire fell by up to 75%. These are the company\'s own claims.',
          by: 'Chipotle\'s managers, quoted by CNBC and printed by NBC Chicago, July 2025',
          kind: 'company',
          url: 'https://www.nbcchicago.com/news/business/money-report/chipotles-ai-hiring-tool-is-helping-it-find-new-workers-75-faster/3799408/'
        },
        {
          who: 'McDonald\'s',
          year: '2025',
          went: 'badly',
          did: 'Franchisees take job applications through a chatbot run by the company Paradox. Two security researchers got into an old test account on its administration page with the password 123456.',
          result: 'They could have reached about 64 million records. Paradox answered that the researchers viewed only five chats holding candidate information, that nothing leaked and that the hole was closed.',
          by: 'KrebsOnSecurity, a security news site, July 2025',
          kind: 'press',
          url: 'https://krebsonsecurity.com/2025/07/poor-passwords-tattle-on-ai-hiring-bot-maker-paradox-ai/'
        }
      ]
    },

    pick_pack: {
      about: [
        'An order is paid online and released to the warehouse. Somebody walks to each shelf, takes the items, packs them so that they survive the trip, picks a carrier and gets the parcel into the right lane before the truck leaves. Home goods are awkward: a sofa cushion, a saucepan and six wine glasses in one day.',
        'The margin on one order is thin. A wrong item or a broken glass means a second parcel, a return and an apology, which together cost more than the sale earned. And a parcel that misses the afternoon pickup misses the promised date, however well it was packed.'
      ],
      hand: [
        'One list per order, in the order the items were typed, not in walking order. Two pickers can cross the same aisle five times in an hour.',
        'The location code says bay and shelf, not which of two similar boxes. White and ivory covers sit side by side, and a tick on paper checks neither.',
        'Too big wastes freight and lets things slide around; too small splits at the corner. Which items may share a carton is in the packer\'s head.',
        'The rate card has steps by weight and size. A parcel just over a step pays the next price, and nobody has time to repack it.',
        'The tracking number is typed from the label. One swapped digit and the customer follows somebody else\'s parcel.'
      ],
      ai: [
        'Orders due today go first, grouped so that one walk serves many. The system counts on its own stock figure, so a shelf that is wrong on screen sends somebody to an empty slot.',
        'The tote comes to the picker and leaves by itself. A robot does not judge what is in it, and a heavy item dropped in last lies on top.',
        'Carton and carrier follow from recorded size, weight and destination. The record says how big a thing is, not what it does to the thing beside it.',
        'The scan catches the wrong article. The packer decides what fragile goods need, and may throw out the carton the software chose.',
        'A missing item or a crushed corner lands on one screen. Whether to wait, swap or send in two parts costs money or breaks a promise, so a person answers for it.'
      ],
      example: {
        title: 'One carton, seven kilos of trouble',
        start: 'On Tuesday, November 10, at 08:40 an order from Viggo Dahlberg reaches the warehouse: a cast iron casserole, €80, and six wine glasses, €36. It is a present, promised for Thursday. The parcel truck leaves at 16:00.',
        hand: [
          { at: 'Tue Nov 10, 08:40', who: 'dc_shift_mgr', spent: 1, text: 'Prints the pick list and puts it on the pile.', doc: 'Online order' },
          { at: '10:15', who: 'dc_picker', spent: 4, text: 'Walks to aisle 4 for the casserole and aisle 19 for the glasses.' },
          { at: '10:40', who: 'dc_packer', spent: 2, text: 'Takes two cartons without thinking about it: iron never goes with glass.' },
          { at: '10:45', who: 'dc_shipping', spent: 1, text: 'Weighs both and picks the cheapest parcel rate, €9.80 together.' },
          { at: '10:50', who: 'dc_shipping', spent: 1, text: 'Prints two labels and types in both tracking numbers.', doc: 'Shipping confirmation' }
        ],
        ai: [
          { at: 'Tue Nov 10, 08:40', who: 'ai', text: 'Puts the order in the 11:00 wave and sends a robot to both aisles.' },
          { at: '08:41', who: 'ai', text: 'Chooses one medium carton, seven kilos, €6.20 to ship: both items fit inside.' },
          { at: '11:05', who: 'dc_picker', spent: 1.5, text: 'Picks and scans the casserole and the glasses into the tote.' },
          { at: '11:20', who: 'dc_packer', spent: 3, text: 'Rejects the carton. Packs the glasses in dividers and the casserole alone, and prints a second label.' },
          { at: '11:25', who: 'dc_shift_mgr', spent: 0.5, text: 'Agrees, and marks cast iron in the item record as ships alone.' },
          { at: '14:30', who: 'ai', text: 'Sends Viggo one message with two tracking links.', doc: 'Shipping confirmation' }
        ],
        decision: 'Two parcels, at €3.60 more. A six kilo pot in one box with six glasses needs only one drop to break them, and then the glasses, a second delivery and the Thursday promise are gone. The software had volume and price to go on. It knew nothing about iron next to glass.',
        result: [
          ['Parcels and freight', 'two, €9.80', 'one planned, two sent, €9.80'],
          ['Ready before the 16:00 truck', 'yes', 'yes']
        ]
      },
      wrong: [
        { what: 'A rush order comes in after the last wave has been released.', seen: 'The truck leaves and the parcel has not been picked.', then: 'The shift manager books a later pickup or express, and customer care tells the buyer the new date.' },
        { what: 'A wrong color or size goes into the parcel.', seen: 'When the customer opens it.', then: 'A replacement is sent first, the return follows, and the two slots are moved apart.' },
        { what: 'The record of an item has the wrong size or weight.', seen: 'The software keeps choosing cartons that do not close.', then: 'The packer reports the article, somebody measures it, and the record is corrected for every later order.' }
      ],
      words: [
        ['Wave', 'A batch of orders released to the floor to be picked together.'],
        ['Tote', 'A reusable plastic bin that carries picked items to packing.'],
        ['Short pick', 'An ordered item that is not found where the system says.'],
        ['Carrier cutoff', 'The time of the last pickup that still meets the promised date.']
      ],
      real: [
        {
          who: 'DHL Supply Chain',
          year: '2024',
          went: 'well',
          did: 'This warehouse operator, which ships goods for other companies, has people pick together with robots that carry the totes, at more than 35 of its sites.',
          result: 'The fleet passed 500 million picks in May 2024. The last 100 million took 154 days. The announcement gives no figure for errors or cost.',
          by: 'Locus Robotics, the maker of the robots, published by DHL in June 2024',
          kind: 'vendor',
          url: 'https://group.dhl.com/en/media-relations/press-releases/2024/dhl-supply-chain-passes-unprecedented-500-million-picks-milestone-using-locus-robotics-autonomous-mobile-robots.html'
        },
        {
          who: 'Kroger',
          year: '2025',
          went: 'badly',
          did: 'This American grocery chain had partnered with the British firm Ocado to pack online orders in large automated warehouses built for that purpose.',
          result: 'It said it would close three of them in January 2026, take a charge of about $2.6 billion and rely more on delivery partners. Five sites stayed open.',
          by: 'Reuters, printed by The Spokesman-Review, November 2025',
          kind: 'press',
          url: 'https://www.spokesman.com/stories/2025/nov/18/kroger-to-close-three-automated-delivery-fulfillme'
        }
      ]
    },

    returns: {
      about: [
        'A customer wants to send something back, or a parcel reaches the returns bench with half a sentence on a slip. Somebody checks the policy, sends a label, matches the box to an order, grades what is inside and releases the money. The grade decides whether the item is sold again as new, goes to the outlet, is repaired or is thrown away.',
        'Until then the customer has neither the thing nor the money, and writes to ask where both are. The item loses value on the shelf of the returns area. And a few people send back something else than they bought, so paying everybody at once has a price.'
      ],
      hand: [
        'Order date, item and reason are compared with the policy. Emails say "it is broken" without an order number, and the answer is another email.',
        'The label goes out as an attachment. Some people have no printer, and nothing on the bench says the parcel is coming.',
        'A box without a slip is matched by name or postcode. Two orders from one address look alike, and the wrong one gets refunded.',
        'Opened or unused, scratched or faulty: each processor draws the line a little differently. The history of the customer and of the article is not on the bench.',
        'The amount is typed in by hand, with delivery costs or without. A typing slip is found when the customer complains, or never.'
      ],
      ai: [
        'The portal knows the dates and the rules and prints the label. It offers an exchange first, and the customer may still ask for money.',
        'Frequent returns, high values and empty-box history raise the score. Low risk is paid at the first carrier scan, before anybody has looked inside. A high score only holds the money.',
        'One scan shows the order, the reason and the customer\'s photos, with a suggested grade. The suggestion is based on what the customer wrote, not on what is in the box.',
        'The processor turns it over, tries the parts that move and changes the grade if needed. Hands find what a photo does not show.',
        'A held return gets a person, who reads the history and the inspection. Refusing somebody their money is an accusation, and it needs a reason that can be said aloud.'
      ],
      example: {
        title: 'Five stools from one café',
        start: 'On Monday, October 12, Benno Verhagen asks to return a bar stool, €79, that wobbles. Benno bought six in August for a café counter and has already sent four back. Is this a customer abusing free returns?',
        hand: [
          { at: 'Mon Oct 12, 09:10', who: 'ecom_care_rep', spent: 3, text: 'Reads the email, finds the August order and takes the wobble as a fault claim, which the warranty covers.', doc: 'Return request' },
          { at: '09:20', who: 'ecom_care_rep', spent: 2, text: 'Emails a label as an attachment.', doc: 'Return authorization' },
          { at: 'Tue Oct 20, 13:00', who: 'dc_returns', spent: 3, text: 'Opens the box and finds the order by Benno\'s name.', doc: 'Returned parcel' },
          { at: '13:05', who: 'dc_returns', spent: 4, text: 'Sees a loose footrest, grades it "repair" and puts it with the other furniture.' },
          { at: 'Wed Oct 21, 09:00', who: 'dc_returns', spent: 2, text: 'Keys in the result and refunds €79.', doc: 'Refund instruction' }
        ],
        ai: [
          { at: 'Mon Oct 12, 09:10', who: 'ai', text: 'Approves the return as a fault claim and sends the label.', doc: 'Return authorization' },
          { at: '09:11', who: 'ai', text: 'Scores it high: five of six items returned in two months. No refund at the carrier scan.' },
          { at: 'Tue Oct 20, 13:00', who: 'ai', text: 'On the scan, shows the order and proposes "customer damage".' },
          { at: '13:02', who: 'dc_returns', spent: 4, text: 'Finds a sheared bolt under the footrest, takes a photo and changes the grade to faulty.', doc: 'Inspection result' },
          { at: '15:00', who: 'ecom_care_rep', spent: 2, text: 'Reads "wobbles" on Benno\'s four earlier returns and on seven from other customers. Clears the flag and refunds €79.', doc: 'Refund confirmation' }
        ],
        decision: 'Benno gets the money, the flag is removed and the last of the six stools is collected too. Five returns out of six looks like a habit. It was a bolt: the same part had failed for other people. The photos go to Sourcing as a claim against the supplier.',
        result: [
          ['Money back after the request', '9 days', '8 days'],
          ['Faulty bolt reported', 'not noticed', 'the same afternoon']
        ]
      },
      wrong: [
        { what: 'Somebody is refunded at the scan and the box holds something else.', seen: 'At the bench, days after the money has left.', then: 'Customer care writes with the photos, and the next return from that account is paid only after inspection.' },
        { what: 'An honest customer is held back by a high score.', seen: 'An angry call asking where the money is.', then: 'A person reads the inspection, pays and corrects what the score counted.' },
        { what: 'A faulty item goes back on sale as new.', seen: 'The same article comes back again with the same complaint.', then: 'The stock of that article is blocked and checked before it ships again.' }
      ],
      words: [
        ['Disposition', 'What happens to a returned item: restock, outlet, repair or waste.'],
        ['Return authorization', 'The approval that tells the warehouse what is coming back and why.'],
        ['Refund at scan', 'Paying as soon as the carrier takes the parcel, before inspection.'],
        ['Return abuse', 'Using the returns policy to get money or use that is not owed.']
      ],
      real: [
        {
          who: 'Amazon',
          year: '2026',
          went: 'badly',
          did: 'A lawsuit filed in 2023 alleged that this online retailer charged customers who had returned their items. Amazon says it found returns where a refund did not complete or the right item could not be confirmed.',
          result: 'It agreed to pay $309.5 million into a fund, on top of refunds of its own, and denies wrongdoing.',
          by: 'TechCrunch, on the settlement papers, January 2026',
          kind: 'press',
          url: 'https://techcrunch.com/2026/01/27/amazon-agrees-to-pay-consumers-309m-in-returns-policy-settlement/'
        },
        {
          who: 'Happy Returns',
          year: '2025',
          went: 'mixed',
          did: 'This returns company, owned by UPS, tests software that flags suspicious returns. Staff open those boxes, the software compares photos with what was sold, and people make the final call.',
          result: 'Less than 1% of returns are flagged as likely fraud, and about 10% of those are confirmed. So most flagged parcels are not proven fraud.',
          by: 'The company\'s figures, reported by Reuters in December 2025',
          kind: 'company',
          url: 'https://www.spokesman.com/stories/2025/dec/19/ups-company-deploys-ai-to-spot-fakes-amid-surge-in'
        }
      ]
    },

    receiving: {
      about: [
        'A truck backs up to a dock door with goods the company ordered weeks ago. The receiving clerk unloads, counts, opens samples, notes what is short or broken and signs for the load. Then the quantities go into the system and each pallet gets a place on the racks.',
        'Until that is done the goods exist on paper only: the online store cannot sell them and the shops cannot be sent them. A wrong count comes back weeks later as an argument over the invoice. And a signature without remarks tells the carrier and the supplier that everything arrived well.'
      ],
      hand: [
        'The number on the carrier\'s paper is looked up in a binder or an old email. A truck that nobody booked waits at the door meanwhile.',
        'Cartons on a wrapped pallet are counted by rows and layers. The ones in the middle are taken on trust.',
        'A few cartons are cut open to compare product, barcode and units per pack. A carton that says four may hold three, and only opening shows it.',
        'The driver wants to leave. What is not written next to the signature is very hard to claim later.',
        'Quantities are typed line by line, then somebody walks to find an empty slot. Until the typing is done, the goods cannot be sold.'
      ],
      ai: [
        'The supplier sends a list of what is on the truck before it arrives. Differences from the order show early, but the list is only what the supplier believes was loaded.',
        'Cameras read the labels on the way through the door and count in seconds. They see outer faces; a crushed side turned inward looks like a full pallet.',
        'What the camera or the clerk marks is logged with a photo, and a claim is drafted. It goes nowhere until the delivery receipt says the same.',
        'Slots are chosen by size, demand and the pickers\' routes. A pallet on hold must be kept out, or it is picked and shipped.',
        'The clerk drives the pallets off, looks for what a label cannot tell, and signs. The signature commits the company, so it is not given by a camera count.'
      ],
      example: {
        title: 'The pallet with the newer film',
        start: 'On Thursday, November 5, at 07:30 a truck brings 360 cartons of stoneware dinner sets from Vantoro Ceramics on ten pallets, for the late November promotion. Every label is there. One pallet is wrapped in different film from the other nine.',
        hand: [
          { at: 'Thu Nov 5, 07:30', who: 'sh_driver', text: 'Hands over the papers and says the next drop is at ten.', doc: 'Bill of lading' },
          { at: '07:35', who: 'dc_receiver', spent: 0.25, text: 'Finds the purchase order and the appointment.' },
          { at: '07:50', who: 'dc_receiver', spent: 1, text: 'Unloads and counts ten pallets of 36 cartons.' },
          { at: '08:50', who: 'dc_receiver', spent: 0.5, text: 'Cuts open the odd pallet first: six cartons in the middle are crushed.' },
          { at: '09:20', who: 'dc_receiver', spent: 0.25, text: 'Writes "6 cartons crushed, pallet 7" and signs.', doc: 'Signed delivery receipt' },
          { at: '09:35', who: 'dc_receiver', spent: 0.5, text: 'Keys in 354 cartons and finds rack space.', doc: 'Goods received note' }
        ],
        ai: [
          { at: 'Thu Nov 5, 07:30', who: 'ai', text: 'Has already matched the shipping notice to the order: 360 cartons, no difference.' },
          { at: '07:50', who: 'dc_receiver', spent: 1, text: 'Drives ten pallets through the dock door.', doc: 'Bill of lading' },
          { at: '08:50', who: 'ai', text: 'Reads the labels, counts 360 and proposes a rack place for every pallet.' },
          { at: '08:52', who: 'dc_receiver', spent: 0.25, text: 'Notices the odd film on pallet 7, cuts it and finds six crushed cartons, turned inward.' },
          { at: '09:07', who: 'dc_receiver', spent: 0.25, text: 'Writes them on the receipt, holds the pallet and signs.', doc: 'Signed delivery receipt' },
          { at: '09:10', who: 'ai', text: 'Books 354 cartons, attaches the photos and drafts the claim for 24 sets.', doc: 'Receiving discrepancy report' }
        ],
        decision: 'The load is accepted, with six cartons noted as damaged and pallet 7 held until every carton on it has been looked at. The camera count of 360 was right: all the cartons were there. It could not say what was in them. A clean signature would have left 24 broken sets, about €530 at cost, with Marlow & Finch.',
        result: [
          ['Load booked into the system', '10:05', '09:10'],
          ['Damage written on the receipt', '6 cartons', '6 cartons']
        ]
      },
      wrong: [
        { what: 'The supplier changes how many units are in a carton.', seen: 'The carton count matches and the shelf count does not.', then: 'The item record is corrected, and the first cartons of each new delivery of that article are opened.' },
        { what: 'A load is signed for without remarks and is damaged.', seen: 'At picking, days or weeks later.', then: 'The claim goes out with whatever photos exist and is often refused.' },
        { what: 'Goods stand on the dock and are not booked in.', seen: 'The online store shows "sold out" while the pallets wait.', then: 'The shift manager watches hours from dock to stock and moves people to receiving.' }
      ],
      words: [
        ['Advance shipping notice', 'The supplier\'s list of what is on the truck, sent before it arrives.'],
        ['Delivery receipt', 'The paper the clerk signs for the carrier, with any damage noted.'],
        ['Putaway', 'Moving goods from the dock to their place on the racks.'],
        ['Dock to stock', 'The time from arrival until the goods can be sold.']
      ],
      real: [
        {
          who: 'Target Canada',
          year: '2014',
          went: 'badly',
          did: 'This American retailer opened 124 Canadian stores in one year, fed by three new warehouses that a contractor ran. Former staff said barcodes often did not match the computer records, and boxes held 12 shirts where 24 were expected.',
          result: 'Goods piled up in the warehouses while some store shelves stood empty. The Canadian business lost $941 million before interest and taxes that year, from all causes.',
          by: 'Reuters, May 2014, citing two former employees of the contractor',
          kind: 'press',
          url: 'https://ca.finance.yahoo.com/news/exclusive-target-canadas-supply-chain-052647551.html'
        }
      ]
    },

    care_contacts: {
      about: [
        'A shopper asks where an order is, why a glass arrived in pieces or whether a rug can go back. A representative has to find the order, see what the carrier really did, check the policy and then answer, refund or send again.',
        'The order system, the carrier and the warehouse each know only part of the story. A reply built on one of them can be quick and wrong, and then the same customer writes again, angrier, about a parcel that never existed in that form.'
      ],
      hand: [
        'Many messages give a first name and "my sofa cover", with no order number. The representative searches by email address, and a gift sent by somebody else turns up under a stranger\'s name.',
        'The carrier page says "delivered" for one tracking number. An order that left in two boxes has two numbers, and the order screen often shows only the first.',
        'Returns, delivery promises and warranty each have their own page. The date that counts is the delivery date, not the order date, and a made-to-order item cannot simply come back.',
        'Typing takes two minutes. Waiting for the warehouse can take the afternoon, and the representative has moved on to other contacts and has to find the thread again.',
        'A representative may add a voucher of up to €25. The contact reason comes from a fixed list, and "delivery, other" swallows the cases that would have shown a packing fault.'
      ],
      ai: [
        'The agent matches the email address to the order and reads the carrier\'s latest scan. It sees what the carrier has registered and nothing that never got a label.',
        'It may change an address before picking starts, cancel, and refund up to €50 where the policy is clear. It may not send goods again on a customer\'s word alone.',
        'The summary says what the customer wrote, what tracking shows and why the agent stopped. The drafted reply is a proposal, and the representative deletes it when the facts turn out different.',
        'A broken mirror, a third message about the same chair, a large refund: a person takes these, because somebody has to believe the customer or ask for a photo and decide what is fair.',
        'The manager reads a sample each week, above all chats that the agent closed as solved and that were followed by a second contact. Then a permission is widened or taken back.'
      ],
      example: {
        title: 'Delivered, at 3 kilos out of 14',
        start: 'Hanne Fiske ordered a €189 floor lamp with a stone base for a new study. On Thursday, November 12, Hanne writes that only a long thin box came. The carrier says delivered and has a photo of that box on the doormat.',
        hand: [
          { at: 'Thu Nov 12, 08:55', who: 'sh_online_customer', text: 'Writes that the lamp has no base and will not stand.', doc: 'Order inquiry' },
          { at: '12:00', who: 'ecom_care_rep', spent: 1, text: 'Reaches the message in the queue and finds the order.' },
          { at: '12:01', who: 'ecom_care_rep', spent: 1, text: 'Reads the carrier page: delivered Wednesday at 17:40, photo attached.' },
          { at: '12:02', who: 'ecom_care_rep', spent: 1, text: 'Sees that the parcel weighed 3.2 kg. The lamp weighs 14.1 kg.' },
          { at: '12:03', who: 'ecom_care_rep', spent: 1, text: 'Asks the warehouse where the other 11 kg are.', doc: 'Delivery trace request' },
          { at: '12:04', who: 'ecom_care_rep', spent: 1, text: 'Tells Hanne that the warehouse is checking.', doc: 'Customer care reply' },
          { at: '15:20', who: 'dc_shipping', text: 'Reports one label scanned. The base is still in the packing bay, its label torn off.', doc: 'Proof of delivery' },
          { at: '15:30', who: 'ecom_care_rep', spent: 3, text: 'Books express for Friday, adds a €20 voucher, writes to Hanne and logs a packing fault.', doc: 'Customer care reply' }
        ],
        ai: [
          { at: 'Thu Nov 12, 08:55', who: 'sh_online_customer', text: 'Writes in the chat that the lamp has no base.', doc: 'Order inquiry' },
          { at: '08:55', who: 'ai', text: 'Finds the order, reads the tracking and answers that the parcel was delivered, with the photo.' },
          { at: '08:57', who: 'ai', text: 'Hanne insists that half is missing. It may not send goods again, so it passes the chat on with a summary.' },
          { at: '09:02', who: 'ecom_care_rep', spent: 1, text: 'Reads the summary and compares 3.2 kg on the label with 14.1 kg in the product record.' },
          { at: '09:03', who: 'ecom_care_rep', spent: 1, text: 'Asks the warehouse to look for a second box.', doc: 'Delivery trace request' },
          { at: '10:30', who: 'dc_shipping', text: 'Finds the base in the packing bay. It never had a scan.', doc: 'Proof of delivery' },
          { at: '10:35', who: 'ecom_care_rep', spent: 2, text: 'Replaces the drafted reply, books express for the same day, adds €20 and logs a packing fault.', doc: 'Customer care reply' }
        ],
        decision: 'The base goes out by express with a €20 voucher, and nothing is refunded, because Hanne wants the lamp. The photo was genuine and proved the wrong thing: it showed that one box arrived. The weight showed that a second one had never left.',
        result: [
          ['Wait until a person picks it up', '3 h 5 min', '7 min'],
          ['Warehouse starts looking', '12:03', '09:03']
        ]
      },
      wrong: [
        { what: 'A "delivered" scan is taken as the end of the question.', seen: 'The customer writes again, or disputes the card payment a few weeks later.', then: 'A senior representative checks weight, parcel count and photo, and sends goods or money before arguing with the carrier.' },
        { what: 'The same packing fault is answered one customer at a time.', seen: 'The weekly contact reason report shows a rise in missing parts for one product.', then: 'The manager takes the product to the warehouse, and both boxes get a "1 of 2" label.' }
      ],
      words: [
        ['Tracking number', 'The code on one parcel. Two parcels of one order have two codes.'],
        ['Proof of delivery', 'The carrier\'s scan, photo or signature showing where a parcel was left.'],
        ['Goodwill voucher', 'A small credit given as an apology, which the policy does not require.'],
        ['Contact reason', 'The one category under which a representative files why the customer got in touch.']
      ],
      real: [
        {
          who: 'Ingka Group',
          year: '2021 to 2023',
          went: 'well',
          did: 'The company that runs most IKEA furniture stores gave routine call center questions to a bot named Billie and trained call center workers to advise customers on interior design.',
          result: 'Billie handled 47% of the queries to the call centers over two years, and Ingka says it has trained 8,500 workers as design advisers since 2021.',
          by: 'Reuters, carried by the Irish broadcaster RTE in June 2023',
          kind: 'press',
          url: 'https://www.rte.ie/news/business/2023/0613/1388839-ikea-to-hand-more-customers-queries-to-ai-bot-billie'
        },
        {
          who: 'DPD',
          year: '2024',
          went: 'badly',
          did: 'This parcel carrier ran an AI element in its customer chat. A customer who only wanted to speak to someone got the bot to swear and to call DPD the worst delivery firm in the world.',
          result: 'In January 2024 DPD said an error had occurred after a system update, and that it had immediately disabled the AI element while it was being updated.',
          by: 'The Register, a British technology news site, with DPD\'s statement',
          kind: 'press',
          url: 'https://www.theregister.com/2024/01/23/dpd_chatbot_goes_rogue'
        }
      ]
    },

    listings: {
      about: [
        'A buyer has added a product to the range, and before the first pallet arrives it needs a page: title, description, measurements, materials, photos and dozens of fields that the filters, the marketplaces and the ads run on. A specialist builds it from whatever the supplier sent.',
        'Supplier spreadsheets are filled for a whole range at once, so one column can be wrong for one item. Shoppers believe the page. A wrong width or a wrong material comes back as a parcel, a complaint or a question from an authority.'
      ],
      hand: [
        'Each supplier has its own columns. "Size" can mean the product or the carton, and a throw listed in inches has to be converted by hand.',
        'The brand voice guide wants a short title with the material first. After the twentieth similar item, sentences get copied from the last one, along with claims that belonged to it.',
        'The category decides which 30 or more fields appear. Empty ones hide the product from filters, so there is pressure to fill each with something.',
        'Supplier photos arrive on grey, cream and white. Cutting them out takes longer than anything else, and alt text is often left as the file name.',
        'A page can be live in the store and still be refused by an ad platform for a missing barcode. The disapproval list arrives from marketing a day later.'
      ],
      ai: [
        'It takes a spreadsheet, a PDF or an email and puts each value in its field. It cannot know that a supplier filled a column once and dragged it down.',
        'The draft is fluent and complete, which is the danger: a wrong value in the sheet comes out as a confident bullet point.',
        'It flags what is missing and what contradicts itself, for example two widths for one shelf. A value that is filled in and false passes.',
        'The same facts go to every channel at once. A mistake is then copied to places the company cannot edit, such as an answer in a chat assistant.',
        'The specialist checks measurements, materials and claims against something other than the supplier\'s column: a sample, a test report or the printing on the box.'
      ],
      example: {
        title: 'The magnet that slid off',
        start: 'On Monday, October 19, a set of three saucepans at €89 is approved for the Christmas range. The supplier, Orrestad Cookware, has written "all hobs" in its spreadsheet. The first 1,200 sets reach the warehouse on November 2.',
        hand: [
          { at: 'Mon Oct 19, 09:00', who: 'merch_asst_buyer', text: 'Sends the approved set with price and launch date.', doc: 'New item setup form' },
          { at: '09:30', who: 'ecom_content', spent: 8, text: 'Copies sizes, weights and care notes from the supplier spreadsheet.' },
          { at: '09:38', who: 'ecom_content', spent: 12, text: 'Writes the description, with a bullet point: works on every hob, induction included.' },
          { at: '09:50', who: 'ecom_content', spent: 10, text: 'Fills 34 fields and sets induction to yes.' },
          { at: '10:00', who: 'ecom_content', spent: 10, text: 'Cuts out six photos and writes their alt text.' },
          { at: '10:10', who: 'ecom_content', spent: 1, text: 'Sends the page for approval.', doc: 'Draft listing' },
          { at: 'Tue Oct 20, 09:00', who: 'ecom_content', spent: 4, text: 'Publishes the approved page and rebuilds the feeds.' },
          { at: 'Mon Nov 16', who: 'ecom_care_sr', text: 'Reports a buyer whose pans stay cold on an induction hob.', doc: 'Listing correction' }
        ],
        ai: [
          { at: 'Mon Oct 19, 09:00', who: 'merch_asst_buyer', text: 'Sends the approved set with price and launch date.', doc: 'New item setup form' },
          { at: '09:01', who: 'ai', text: 'Reads the spreadsheet and drafts title, bullets, fields and alt text, with induction set to yes.' },
          { at: '09:02', who: 'ai', text: 'Crops the photos and reports one gap: the lid diameter of the small pan.' },
          { at: '09:30', who: 'ecom_content', spent: 6, text: 'Reads the draft, then looks at the photo of the underside: plain aluminum, no steel disc.' },
          { at: '09:36', who: 'ecom_content', spent: 4, text: 'Takes the sample pan and holds a fridge magnet to the base. It slides off.' },
          { at: '09:40', who: 'ecom_content', spent: 2, text: 'Strikes induction from bullets and fields, and tells the buyer why.' },
          { at: '09:42', who: 'ecom_content', spent: 3, text: 'Adds the lid size, approves the page and releases it to all channels.' }
        ],
        decision: 'The set is listed for gas, electric and ceramic hobs, and the box artwork is queried with Orrestad before the pallets ship. The draft was faithful to the spreadsheet. The spreadsheet had one answer for the whole range, and only the pan itself could settle it.',
        result: [
          ['Induction claim on the page', 'four weeks or more', 'never published'],
          ['Page live', 'Tuesday', 'Monday']
        ]
      },
      wrong: [
        { what: 'A measurement or a material on the page is not true of the product.', seen: 'Returns marked "not as described", or a senior representative forwarding a customer\'s photo with a tape measure.', then: 'The page is corrected, the specialist checks sister items from the same spreadsheet, and buyers already sent the goods are offered a return.' },
        { what: 'The ad platforms refuse a batch of new items.', seen: 'The disapproval list from marketing, often for one missing field across a whole supplier.', then: 'The field is mapped once for that supplier and the feed is built again.' }
      ],
      words: [
        ['Attribute', 'One fact in its own field, such as width or material, that filters can use.'],
        ['Alt text', 'A line describing a photo, read aloud to shoppers who cannot see it.'],
        ['Feed', 'The product file that marketplaces and ad platforms read to show items.'],
        ['Induction hob', 'A cooker that heats only pans with a magnetic base.']
      ],
      real: [
        {
          who: 'Walmart',
          year: '2024',
          went: 'well',
          did: 'This American retail chain used several large language models to create and improve the data in its product catalog, which drives search, stock placement and delivery.',
          result: 'It reported over 850 million pieces of data created or improved, and said the same work in the same time would have needed nearly 100 times the headcount without generative AI.',
          by: 'Walmart\'s chief executive on the earnings call of August 2024',
          kind: 'company',
          url: 'https://stock.walmart.com/_assets/_81906fd8150d99dd80e92168ae1aff5d/walmart/db/938/9486/transcript_management_call/Q2+2025+Earnings+Call.pdf'
        },
        {
          who: 'Amazon',
          year: '2024',
          went: 'badly',
          did: 'Sellers on this American online marketplace appear to have published machine-written listings unread. One dresser was named with a chatbot\'s refusal to answer, and its text promised two drawers where the photo showed three.',
          result: 'After the report of January 2024, Amazon said it had removed the listings in question and was further enhancing its systems.',
          by: 'Futurism, a technology news site, with Amazon\'s statement',
          kind: 'press',
          url: 'https://futurism.com/amazon-products-ai-generated'
        }
      ]
    },

    fraud_review: {
      about: [
        'A few online orders stop before the warehouse: a new address on an old account, three expensive items on a new card, a delivery to a hotel. A senior representative decides whether to ship or cancel, and later answers for the orders a cardholder disputes.',
        'Shipped goods do not come back, and a disputed card payment is pulled back from the company weeks later. But every honest order held overnight is a customer who may buy the same thing elsewhere.'
      ],
      hand: [
        'The card\'s billing address, the delivery address and the phone number are compared line by line. A gift sent to a parent looks exactly like the first step of a fraud.',
        'Old orders show what is normal for this account. The search for the address finds other accounts that used it, unless one writes "Flat 2" and another "2/".',
        'The call settles most cases, but only if the number belongs to the customer. A number typed in with the order proves nothing about who answers it.',
        'A release goes to the warehouse before the afternoon pick. A cancellation needs a reason code, since the same buyer may be back tomorrow with another card.',
        'The dispute arrives with a reply date. Order, delivery scan and messages have to be collected from three systems, by then often half forgotten.'
      ],
      ai: [
        'The score uses things no person sees at a glance, such as how fast the form was filled and whether the device is known. It gives a number, not a story.',
        'Most orders never reach a person. Where the line between release, review and decline lies is a choice about money, and Finance can move it.',
        'Delivery scan, signature and chat history are put into one file. It helps only if the evidence answers the reason the cardholder gave.',
        'Orders above €500 that are neither clear nor hopeless wait for a person. A score cannot phone anybody or hear hesitation in a voice.',
        'A lower loss rate can simply mean more honest customers turned away. Finance therefore looks at declined orders and complaints next to chargebacks.'
      ],
      example: {
        title: 'The loyal customer who had not ordered',
        start: 'At 02:14 on Thursday, November 19, a €1,060 order for a stand mixer and knives is held. It uses the saved card of Ottilie Harland, a customer for six years with 31 orders. The delivery address is new and 200 km away.',
        hand: [
          { at: 'Thu Nov 19, 09:00', who: 'ecom_care_sr', spent: 1, text: 'Opens the held order: saved card, new address, phone number changed yesterday.' },
          { at: '09:01', who: 'ecom_care_sr', spent: 2, text: 'Goes through 31 orders. None was disputed and none went to this city.' },
          { at: '09:03', who: 'ecom_care_sr', spent: 2, text: 'Rings the number from the earlier orders, not the new one, and leaves a message.', doc: 'Order verification request' },
          { at: '12:40', who: 'sh_online_customer', text: 'Ottilie answers by email: no mixer, no knives, no new phone.', doc: 'Verification reply' },
          { at: '12:45', who: 'ecom_care_sr', spent: 1, text: 'Calls back and learns that the password was also used on other sites.' },
          { at: '12:46', who: 'ecom_care_sr', spent: 1, text: 'Cancels the order, locks the account and tells the warehouse.', doc: 'Order release decision' }
        ],
        ai: [
          { at: 'Thu Nov 19, 02:14', who: 'ai', text: 'Holds the order: long history and known card on one side, new phone and address on the other.' },
          { at: '02:15', who: 'ai', text: 'Shows that the phone number was changed 19 hours before, from a device never seen on the account.' },
          { at: '09:00', who: 'ecom_care_sr', spent: 0.5, text: 'Reads the summary and takes the number that was on file before the change.' },
          { at: '09:01', who: 'ecom_care_sr', spent: 0.5, text: 'Calls Ottilie, who has ordered nothing.', doc: 'Verification reply' },
          { at: '09:02', who: 'ecom_care_sr', spent: 0.5, text: 'Cancels, locks the account and forces a new password before anything is picked.', doc: 'Order release decision' }
        ],
        decision: 'The order is canceled and the account locked until Ottilie sets a new password. Six years of history counted in favor of release, and it was exactly what somebody with a stolen password would inherit. Only a call to the old number could separate the account from its owner.',
        result: [
          ['Order settled', '12:46', '09:02'],
          ['Goods shipped to the stranger', 'none', 'none']
        ]
      },
      wrong: [
        { what: 'An honest order is canceled as fraud.', seen: 'An angry call, or a good customer who simply never orders again.', then: 'A senior representative places the order again, and the rule or signal that fired is taken to Finance.' },
        { what: 'Somebody calls the number that the fraudster entered.', seen: 'A friendly voice confirms everything, and the chargeback follows weeks later.', then: 'The team verifies only by contact details that are older than the order.' }
      ],
      words: [
        ['Chargeback', 'A card payment pulled back after the cardholder disputes it with the bank.'],
        ['Account takeover', 'A stranger logs in with a real customer\'s password and shops as them.'],
        ['Held order', 'A paid order that waits for a check before the warehouse may pick it.'],
        ['False decline', 'An honest order refused because it looked like fraud.']
      ],
      real: [
        {
          who: 'The Iconic',
          year: '2023 to 2024',
          went: 'badly',
          did: 'Strangers got into customer accounts at this Australian online fashion retailer and ordered with what was saved there. The retailer said the logins were not stolen from its own systems but tried from lists leaked elsewhere.',
          result: 'Customers described losses from $500 to more than $4,000. In January 2024 the company promised to cancel unshipped fraudulent orders and fully refund those already sent.',
          by: 'Mi3, an Australian trade news site, with the company\'s statement',
          kind: 'press',
          url: 'https://mi-3.com.au/10-01-2024/iconic-battles-rising-credential-stuffing-fraud-pledges-refunds-customers-who-fall'
        }
      ]
    },

    assortment_planning: {
      about: [
        'Six months before a season, a buyer settles what each category will carry: which items stay, which go, what is new at which price, and how many of each. The money is fixed in advance by the open-to-buy budget, so every new item pushes another one out.',
        'Orders to factories are hard to undo. The easiest plan copies last year with a few new colors, and it repeats last year\'s mistakes too: too much of what sat still, too little of what ran out early.'
      ],
      hand: [
        'The export has one line per item, color and store, tens of thousands for one category. Returns and markdowns sit in other files and have to be matched in.',
        'The buyer walks competitors\' stores and reads reviews and return reasons. What gets remembered is what was read last.',
        'A price point is a promise to the shopper: a good, a better and a best duvet. Dropping the slowest item can leave a hole that no other item fills.',
        'Large and small stores need different depth. Minimum order quantities from the factory often force more than the plan wanted.',
        'Boards with samples and swatches show what a spreadsheet hides, such as three near-identical beiges. The division cuts, and quantities are worked out again.'
      ],
      ai: [
        'It groups items by material, color, size and price, so it can say that washed linen grows. It learns from what was sold, not from what shoppers could not get.',
        'The proposal always fits the budget and looks finished. Minimum orders, lead times and whether the factory can repeat last year\'s shade still have to be asked.',
        'Thousands of reviews become a few themes, with examples. A search term with no result in the online store points to a gap that sales data cannot show.',
        'Choosing is taste and bargaining: the sample in the hand, the hem, the cost per piece. The buyer may overrule any line, and writes down why.',
        'The director asks what was dropped and on what evidence, and owns the risk of the buy. A season\'s money is not signed away by a model.'
      ],
      example: {
        title: 'Sold out in week five, ranked 31st',
        start: 'Planning for spring 2027 bed linen opens on Monday, October 5. An oat linen duvet cover at €79 sold 310 of 500 last spring and ranks 31st of 40 items. The easy answer is to drop it.',
        hand: [
          { at: 'Oct 5 to 6', who: 'merch_asst_buyer', spent: 16, text: 'Exports last spring\'s sales and stock by item and store and matches in returns.' },
          { at: 'Oct 7 to 8', who: 'merch_buyer', spent: 10, text: 'Reads reviews and visits three competitors. Reviewers praise the oat cover.' },
          { at: 'Oct 9 to 13', who: 'merch_buyer', spent: 12, text: 'Splits it by store: large stores and online sold 260 of 260, small ones 50 of 240.', doc: 'Sales and sell-through report' },
          { at: 'Oct 14 to 16', who: 'merch_planner', spent: 14, text: 'Works out 900 covers, mostly for large stores and online, inside the budget.', doc: 'Open-to-buy budget' },
          { at: 'Oct 19 to 20', who: 'merch_buyer', spent: 6, text: 'Builds the boards and sends the plan with the cover kept.', doc: 'Assortment plan' },
          { at: 'Thu Oct 22', who: 'merch_head', spent: 2, text: 'Challenges the 900, hears the store split and signs.', doc: 'Approved assortment plan' }
        ],
        ai: [
          { at: 'Mon Oct 5, 09:00', who: 'ai', text: 'Ranks the cover 31st, proposes dropping it and adds two new colors within budget.' },
          { at: '10:00', who: 'merch_buyer', spent: 4, text: 'Reads the ranking and the review summary, which praises the oat cover and asks for it back.' },
          { at: '14:00', who: 'merch_buyer', spent: 3, text: 'Opens the weekly stock by store. Large stores and online were empty from week five.', doc: 'Sales and sell-through report' },
          { at: 'Oct 6 to 13', who: 'merch_buyer', spent: 16, text: 'Meets suppliers, picks the range and gets a cost of €28 for the oat cover.', doc: 'Supplier quote' },
          { at: 'Wed Oct 14', who: 'merch_planner', spent: 6, text: 'Overrides the proposal to 900 covers and removes the two new colors.' },
          { at: 'Thu Oct 15', who: 'merch_buyer', spent: 5, text: 'Sends the plan with a note on why the machine\'s drop was reversed.', doc: 'Assortment plan' },
          { at: 'Fri Oct 16', who: 'merch_head', spent: 2, text: 'Checks the note and the budget and signs.', doc: 'Approved assortment plan' }
        ],
        decision: 'The cover stays and the buy goes up to 900, most of it for large stores and online. The 310 was correct and was not demand: 190 covers sat in nine small stores while everywhere else had none. The chain total never reached zero, so nothing looked sold out.',
        result: [
          ['Plan signed', 'Thursday, October 22', 'Friday, October 16'],
          ['Oat covers bought for spring', '900', '900']
        ]
      },
      wrong: [
        { what: 'An item that ran out early is read as a slow seller.', seen: 'Customers search for it online, and reviews ask when it comes back.', then: 'The buyer reads weeks in stock next to units sold, store by store, before anything is dropped.' },
        { what: 'The plan is last year\'s plan with new colors.', seen: 'The same sizes are left over in the same stores at the end of the season.', then: 'The director asks for a list of what was dropped and what is truly new, and sends the plan back if both are short.' }
      ],
      words: [
        ['Open-to-buy', 'The money a category may still spend on inventory this season.'],
        ['Sell-through', 'The share of the units bought that have been sold.'],
        ['Price point', 'One of the few fixed prices a category offers, such as €49 or €79.'],
        ['Store cluster', 'A group of stores that sell alike and get the same range.']
      ],
      real: [
        {
          who: 'A large American fashion retailer',
          year: '2017',
          went: 'well',
          did: 'Three researchers, among them Devavrat Shah of MIT, predicted demand for each style in each of about 300 stores from loyalty-card purchases and let an optimizer divide the merchandise within stock and budget limits.',
          result: 'In a controlled experiment, the authors report, revenue grew 7% more than with the retailer\'s own method, about $200 million in profit. The retailer is not named.',
          by: 'Farias, Jagabathula and Shah, in a research paper of January 2017',
          kind: 'study',
          url: 'https://devavrat.mit.edu/publications/building-optimized-and-hyperlocal-product-assortments-a-nonparametric-choice-approach'
        },
        {
          who: 'Walmart',
          year: '2009 to 2011',
          went: 'badly',
          did: 'Under a program called Project Impact, this American retail chain cut items to clear the clutter from its stores. Sales dipped, and shoppers missed products and brands they wanted.',
          result: 'In April 2011 it announced that 8,500 items were coming back, an average of 11% more products in each store, with "It\'s Back" tags on the shelves.',
          by: 'RetailWire, a trade site, quoting the company\'s release',
          kind: 'press',
          url: 'https://retailwire.com/discussion/walmart-reverses-course-on-sku-rationalization/'
        }
      ]
    },

    markdowns: {
      about: [
        'Each week somebody looks at what is selling too slowly to be gone by the end of its season, and decides what gets cheaper, by how much and from when. The new prices go to shelf tickets, registers and the online store, usually for Thursday.',
        'A late markdown leaves goods that are cleared at half price or stored for a year. A deep one gives away margin on items that would have sold. And a "was" price that was not really charged can bring in the authorities.'
      ],
      hand: [
        'Inventory comes from the warehouse system and sales from the registers. Weeks of supply looks healthy for an item whose stock sits almost all in one store.',
        'With hundreds of slow lines, 30% becomes the habit. Whether last year\'s 30% moved anything is rarely checked.',
        'Margin cost is the price cut times the units on hand, including those that would have sold at full price. The season\'s markdown budget has to cover it.',
        'The meeting argues about a handful of favorite items, often each buyer\'s own, and passes the rest of the list in minutes.',
        'Registers, tickets and the website are updated separately. A shelf that shows one price and a register that charges another is found by a shopper.'
      ],
      ai: [
        'It estimates how many units each store group would sell at each price. For an item never discounted before, it borrows from similar ones and is less sure.',
        'It proposes the smallest cut that clears by the end date. It does not know that the same rug returns in spring and should not be dumped now.',
        'Only approved lines are sent. Stores still have to hang the tickets by Thursday, and a missed shelf keeps the old price.',
        'The analyst writes the rules: never below cost without approval, prices that end in 9, no discount on some own brands. Odd recommendations are opened one by one.',
        'A percentage on a sale ticket is a statement of fact. It is checked against the lowest price actually charged in the 30 days before, not the list price.'
      ],
      example: {
        title: 'Thirty percent off, or ten',
        start: 'On Monday, November 2, 340 wool blend rugs are still on hand, far too many for a season that ends in January. List price is €129, cost €41. The habit says 30% off from Thursday, which makes €89.',
        hand: [
          { at: 'Mon Nov 2, 08:30', who: 'merch_pricing', spent: 3, text: 'Pulls inventory and weeks of supply into a spreadsheet. The rug is on the slow list.', doc: 'Slow seller report' },
          { at: '11:30', who: 'merch_pricing', spent: 3, text: 'Goes down the list and gives the rug the usual 30%: €89.' },
          { at: '15:00', who: 'merch_pricing', spent: 2, text: 'Totals the margin cost against the budget: €13,600 for this rug alone.' },
          { at: 'Tue Nov 3, 10:00', who: 'merch_pricing', spent: 1, text: 'Takes the list through the markdown meeting. It passes.', doc: 'Markdown proposal' },
          { at: '14:00', who: 'merch_pricing', spent: 1, text: 'Keys "was €129, 30% off" and sends the list to the stores.', doc: 'Approved price change list' },
          { at: 'Tue Dec 1', who: 'sh_consumer_agency', text: 'Asks for proof that €129 was charged before the sale.', doc: 'Price claim inquiry' }
        ],
        ai: [
          { at: 'Mon Nov 2, 06:00', who: 'ai', text: 'Forecasts demand by store group and recommends €89 from Thursday, with a "30% off" badge from the list price.' },
          { at: '09:00', who: 'merch_pricing', spent: 2, text: 'Reviews the outliers and opens the rug, the largest sum on the list.' },
          { at: '11:00', who: 'merch_pricing', spent: 0.5, text: 'Checks the price history: the online store sold the rug at €99 from October 10 to 18.' },
          { at: 'Tue Nov 3, 10:00', who: 'merch_head', spent: 1, text: 'Approves €89, with "was €99" and no large percentage.', doc: 'Markdown proposal' },
          { at: '11:00', who: 'ai', text: 'Sends the approved prices to registers, shelf labels and the online store.', doc: 'Online price update' }
        ],
        decision: 'The rug goes to €89 and is shown as down from €99, which is 10%. The list price was real in the stores, but the company had sold the rug online for less within the last 30 days. The director accepts a weaker sign, and possibly slower sales, over a claim that cannot be proved.',
        result: [
          ['Sign on the rug', '30% off €129', '€89, was €99'],
          ['Question from the agency', 'December 1', 'none']
        ]
      },
      wrong: [
        { what: 'A sale price is compared with a price that was not really charged.', seen: 'A consumer group or an agency asks for the sales history, or a shopper shows an old receipt.', then: 'The ticket is pulled, the history of every item in the sale is checked, and the answer goes out with dates and volumes.' },
        { what: 'The cut is too deep too early.', seen: 'A store sells out three weeks before the season ends and asks for more.', then: 'The analyst raises the floor for that group of items and compares forecast with actual sales the following week.' }
      ],
      words: [
        ['Markdown', 'A lasting price cut to clear inventory, unlike a short promotion.'],
        ['Weeks of supply', 'How long the inventory on hand would last at the current rate of sale.'],
        ['Was price', 'The earlier, higher price shown next to the sale price.'],
        ['Margin floor', 'The lowest margin a rule allows before a person has to agree.']
      ],
      real: [
        {
          who: 'Zara',
          year: '2008',
          went: 'well',
          did: 'The Spanish fashion chain had set clearance markdowns by hand and judgment. With two professors it built a sales forecast that feeds a price optimizer, and tested it in all its Belgian and Irish stores.',
          result: 'In the controlled field experiment of fall and winter 2008, clearance revenues rose by about 6%. The authors report that Zara then used the process worldwide.',
          by: 'Caro and Gallien, in the journal Operations Research, 2012',
          kind: 'study',
          url: 'https://econpapers.repec.org/RePEc:inm:oropre:v:60:y:2012:i:6:p:1404-1422'
        },
        {
          who: 'Very',
          year: '2026',
          went: 'badly',
          did: 'This British online retailer showed a coffee table at £129 with £279 crossed out. It said the old "was" price should have been removed by hand and, by human error, was not.',
          result: 'The table had been offered at £279 for only six days in six months. In May 2026 the British advertising regulator upheld a complaint by the consumer group Which?.',
          by: 'Advertising Standards Authority, ruling of May 2026',
          kind: 'regulator',
          url: 'https://www.asa.org.uk/rulings/shop-direct-home-shopping-ltd--a26-1329278-shop-direct-home-shopping-ltd.html'
        }
      ]
    },

    supplier_onboarding: {
      about: [
        'A buyer has found a maker for something the company wants to sell. Before the first order, somebody has to establish who the company is, where the goods are really made, whether the factory and the product have been tested, and where the money goes.',
        'Whatever the factory does is sold under the retailer\'s roof. An unaudited workshop, an expired certificate or a false bank number usually comes to light after the goods are in the shops, when the order can no longer be stopped.'
      ],
      hand: [
        'The pack is a questionnaire, a code of conduct, terms and a document list. Small makers read little English and send back half of it.',
        'Documents arrive one by one, some as phone photos. The specialist keeps a checklist per supplier and writes the fourth reminder about an insurance certificate.',
        'An audit report runs to dozens of pages. The date and the pass mark are on page one; the number of workers, shifts and machines is further back.',
        'Company and owners are searched by name. A transliterated surname gives hits that are somebody else, and each has to be ruled out and noted.',
        'Accounts Payable keys the record and calls about the bank details on a number found independently, not the one printed on the letter that brought them.',
        'Cost, minimum order, payment days, late penalties and subcontracting go back and forth. By then the buyer has a launch date and little patience.'
      ],
      ai: [
        'The portal knows what is missing and says so to the supplier in their language. A document that is uploaded counts as received, not as true.',
        'It reads scope, address, product and expiry and compares them with the request. Whether a passed factory can make this order is not on the certificate.',
        'A list hit or a failed audit stops the file until a person clears it. It does not decide that two similar names are one person or two.',
        'Every change to the standard terms is marked. Which change matters depends on what else is in the file, and somebody has to connect them.',
        'Approving a factory means answering for how its people work. Bank details are confirmed by voice, because a convincing letter is cheap to write.'
      ],
      example: {
        title: 'The audit passed a kiln too small for the order',
        start: 'On Monday, August 3, a buyer asks to order 12,000 stoneware plates at €3.90 from Hestholm Ceramics, due in eight weeks. The factory has a passed audit, a food contact test report and insurance.',
        hand: [
          { at: 'Mon Aug 3', who: 'merch_buyer', text: 'Names the factory, the plates and the first order.', doc: 'New supplier request' },
          { at: 'Mon Aug 3', who: 'merch_sourcing', spent: 1, text: 'Emails the pack to Hestholm.', doc: 'Supplier onboarding pack' },
          { at: 'Aug 4 to Sep 4', who: 'merch_sourcing', spent: 2.5, text: 'Chases the documents. The insurance certificate takes four reminders.' },
          { at: 'Mon Sep 7', who: 'merch_sourcing', spent: 2, text: 'Reads audit and test report. Both passed and both in date.', doc: 'Compliance documents' },
          { at: 'Tue Sep 8', who: 'merch_sourcing', spent: 0.5, text: 'Screens the company and two owners against sanctions lists.' },
          { at: 'Wed Sep 9', who: 'fin_ap', spent: 1, text: 'Keys the vendor record and confirms the bank account by phone.', doc: 'Vendor setup request' },
          { at: 'Sep 10 to 14', who: 'merch_buyer', spent: 2, text: 'Agrees terms, accepts that the subcontracting clause is struck and sends it for signature.', doc: 'Supply agreement' },
          { at: 'Mon Sep 21', who: 'sh_supplier', text: 'Says half the plates will be late, and names a second workshop.' }
        ],
        ai: [
          { at: 'Mon Aug 3', who: 'merch_buyer', text: 'Names the factory, the plates and the first order.', doc: 'New supplier request' },
          { at: 'Aug 3 to 17', who: 'ai', text: 'Collects the documents, finds them in date and in scope, and marks a struck subcontracting clause.' },
          { at: 'Tue Aug 18', who: 'merch_sourcing', spent: 1, text: 'Reads the findings and then the audit: 38 workers, one kiln, about 5,000 plates a month.' },
          { at: 'Wed Aug 19', who: 'merch_sourcing', spent: 1, text: 'Asks Hestholm where the rest will be fired. Answer: at a neighbor\'s workshop.', doc: 'Compliance documents' },
          { at: 'Thu Aug 20', who: 'fin_ap', spent: 0.5, text: 'Calls the bank contact on a number from the company register and confirms the account.', doc: 'Vendor setup request' },
          { at: 'Mon Aug 24', who: 'merch_buyer', spent: 1.5, text: 'Puts the clause back and splits the order: 6,000 now, 6,000 after an audit.', doc: 'Supply agreement' }
        ],
        decision: 'Hestholm is approved for its own factory and for 6,000 plates. The neighbor\'s workshop fires nothing until it has been audited. Two months of one kiln make about 10,000 plates, not 12,000, and the factory has other customers. The buyer accepts half a launch.',
        result: [
          ['Supplier approved', 'Monday, September 14', 'Monday, August 24'],
          ['Second workshop known', 'after the order', 'before the order']
        ]
      },
      wrong: [
        { what: 'A certificate is genuine but covers another site or another product.', seen: 'A product fails a test, or an agency asks for the evidence and the addresses do not match.', then: 'Sales of the item stop, the specialist asks the testing lab to confirm the report, and a new sample is tested.' },
        { what: 'Somebody sends new bank details in the supplier\'s name.', seen: 'The real supplier asks where its money is.', then: 'Finance freezes the vendor record, calls on the known number and reports the fraud to the bank the same day.' }
      ],
      words: [
        ['Factory audit', 'A visit by an inspector who checks working conditions, safety and records.'],
        ['Subcontracting', 'Passing part of an order to another workshop the buyer may not know.'],
        ['Food contact test', 'A lab check that nothing harmful passes from an item into food.'],
        ['Vendor record', 'The entry in the finance system without which nobody can be paid.']
      ],
      real: [
        {
          who: 'Casey\'s General Stores',
          year: '2022',
          went: 'well',
          did: 'This American convenience store chain had a team entering and checking supplier data by hand. In 2022 it chose a portal where suppliers enter and maintain their own data, which is validated automatically, while the team still looks at every form.',
          result: 'The average onboarding takes ten days, and 78% of suppliers are approved within one week. The chain is said to save over 100 hours of work a week.',
          by: 'Graphite Connect, which sells the portal. The choice: a news release of September 2022',
          kind: 'vendor',
          url: ['https://www.graphiteconnect.com/customer-story/caseys-general-stores', 'https://www.prnewswire.com/news-releases/caseys-selects-graphite-connect-to-bring-increased-simplicity-and-speed-to-procurement-process-301620109.html']
        },
        {
          who: 'e.l.f. Cosmetics',
          year: '2012 to 2017',
          went: 'badly',
          did: 'This American cosmetics company imported false eyelash kits from two Chinese suppliers. Its supplier checks looked at quality and failed to discover that the suppliers were using materials from North Korea.',
          result: 'About 80% of the kits from those two suppliers held such materials. In January 2019 the company agreed to pay $996,080 to settle 156 apparent violations of sanctions rules.',
          by: 'The US Treasury\'s sanctions office, OFAC',
          kind: 'regulator',
          url: 'https://ofac.treasury.gov/media/7041/download?inline='
        }
      ]
    },

    promo_planning: {
      about: [
        'Every quarter the Campaign Manager and the buyers decide which goods go on offer, in which week and how deep the discount is. Out comes a promotions calendar that Supply Chain orders inventory against, plus a brief for stores, the online store and the creative team.',
        'A busy till is easy to mistake for a good offer. Some shoppers would have paid full price, some buy the cheaper item instead of the dearer one, and some only buy earlier. Without counting all three, a loss gets repeated every spring.'
      ],
      hand: [
        'Last year sits in several spreadsheets, and the offer names differ between them. The units are there. What would have sold without the offer has to be guessed from the weeks before.',
        'The buyer knows which supplier will pay part of a discount and which items are already overstocked. A supplier often pays more for a deeper cut or a front page, which pulls the offer that way.',
        'Uplift is usually last year\'s figure, adjusted by feel. The margin sum covers the item on offer. Its full-price neighbor on the same shelf is rarely looked at.',
        'The planner checks stock on hand, open orders and weeks to delivery. An imported item that has to come by sea cannot be topped up once the offer is running.',
        'The store brief says where the table goes and how many extra hands the Saturday needs. A change of discount after this point means three briefs rewritten.',
        'A week or two after the last day, sales and leftover inventory are set against the forecast. By then the next calendar is nearly agreed, and the review is often read after the decision it should inform.'
      ],
      ai: [
        'Each old offer is split into extra sales, sales taken from other items and sales pulled forward from later weeks. Where two offers ran at once, it cannot cleanly tell them apart.',
        'It compares discount depths, each with its margin and the units needed. It knows only the supplier money that has been typed in, not what a supplier would agree to on the phone.',
        'The store orders change once the offer is agreed, so nobody retypes the calendar. A wrong uplift travels just as fast.',
        'The buyer negotiates the funding and the Campaign Manager picks the theme. The best number in a simulation may be an offer no supplier will pay for.',
        'The Directors of Marketing and Merchandising see forecast, funding and the loss if sales come in low, and they sign the calendar as a whole.'
      ],
      example: {
        title: 'Nine hundred pots, and a loss',
        start: 'On Monday, March 9, the Campaign Manager opens the plan for kitchen week in May. Last year 30% off the €80 cast iron casserole sold 900 pots instead of the usual 250, and everybody remembers it as a hit. The proposal is to do it again.',
        hand: [
          { at: 'Mon Mar 9, 09:00', who: 'mkt_campaign_mgr', spent: 5, text: 'Digs out last year: 900 pots against a normal 250. Writes "repeat".' },
          { at: 'Tue Mar 10, 10:00', who: 'merch_buyer', spent: 2, text: 'Agrees 30% off. Sorvane Cookware will pay €8 per pot for a front page.', doc: 'Funding agreement' },
          { at: 'Wed Mar 11, 09:30', who: 'mkt_campaign_mgr', spent: 3, text: 'Forecasts 900 pots, plus €7,200 from the supplier.' },
          { at: 'Thu Mar 12, 11:00', who: 'supply_planner', spent: 1, text: 'Confirms that 900 pots can be in the warehouse by May.' },
          { at: 'Fri Mar 13, 09:00', who: 'mkt_campaign_mgr', spent: 3, text: 'Splits the media budget and sends the briefs.', doc: 'Promotions calendar' },
          { at: 'Tue May 26, 14:00', who: 'mkt_campaign_mgr', spent: 2, text: 'Reports 880 pots sold, close to forecast. The dearer enamel pot goes unmentioned.', doc: 'Post-promotion review' }
        ],
        ai: [
          { at: 'Mon Mar 9, 09:00', who: 'ai', text: 'Rescores last year: 200 buyers switched from the €110 enamel pot and 100 only bought early. The offer lost €9,400.' },
          { at: '09:05', who: 'ai', text: 'Simulates depths. At 30% even the €8 leaves a loss of €2,200. At 20% with no funding the loss is €1,960.' },
          { at: '10:00', who: 'mkt_campaign_mgr', spent: 2, text: 'Checks the switch in the till data and asks the buyer what Sorvane would pay at 20%.' },
          { at: 'Tue Mar 10, 10:00', who: 'merch_buyer', spent: 1.5, text: 'Gets €6 a pot at 20% off, without the front page.', doc: 'Funding agreement' },
          { at: '14:00', who: 'mkt_campaign_mgr', spent: 1.5, text: 'Picks 20% off and 520 pots, and writes the briefs.', doc: 'Promotions calendar' },
          { at: 'Wed Mar 11, 09:00', who: 'mkt_head', spent: 0.5, text: 'Approves the calendar together with Merchandising.' },
          { at: '09:30', who: 'cmo', spent: 0.5, text: 'Signs the calendar for Merchandising.' },
          { at: 'Tue May 26, 14:00', who: 'mkt_campaign_mgr', spent: 1, text: 'Reads the scored result, enamel pot included.', doc: 'Post-promotion review' }
        ],
        decision: '20% off with €6 a pot from the supplier: about €1,160 ahead, where a repeat would have lost €2,200 even with funding. The 900 was a true count. It mostly showed people trading down and buying early. Only the buyer could find out what Sorvane would pay.',
        result: [
          ['Pots planned', '900', '520'],
          ['Expected effect on margin', 'thought to be a gain', 'a €1,160 gain']
        ]
      },
      wrong: [
        { what: 'The extra demand is far above the forecast.', seen: 'Empty shelves by the second day and a queue of rain checks.', then: 'The offer is pulled from the media plan, and the buyer asks what the supplier can send fast.' },
        { what: 'An item on offer takes sales from one that nobody listed beside it.', seen: 'A category that sells more units and earns less.', then: 'The two items are linked, so the next simulation counts them together.' }
      ],
      words: [
        ['Uplift', 'Sales above what would have sold anyway.'],
        ['Cannibalization', 'Sales that an offer takes from another item of the same company.'],
        ['Pull forward', 'A purchase made early because of the offer, and missing later.'],
        ['Supplier funding', 'Money a supplier pays toward a discount on its goods.']
      ],
      real: [
        {
          who: 'CVS',
          year: '2003',
          went: 'well',
          did: 'This US drugstore chain, working with a university researcher and consultants, measured the net effect of every promotion of 2003 and ran a field test of dropping the worst ones.',
          result: 'More than 50% of promotions did not make money. Dropping them in 15 categories was projected to cut sales by about $7.8 million and lift profit by about $52.6 million.',
          by: 'Ailawadi, Harlam, César and Trounce in the journal Marketing Science, 2007',
          kind: 'study',
          url: 'https://econpapers.repec.org/RePEc:inm:ormksc:v:26:y:2007:i:4:p:566-575'
        },
        {
          who: 'Hoover\'s British arm',
          year: '1992',
          went: 'badly',
          did: 'This maker of vacuum cleaners offered two free flights with any purchase of £100 or more, later including flights to America, and counted on few buyers claiming them.',
          result: 'An estimated 300,000 people bought qualifying products, about ten times the projection. A £119 cleaner earned £30, and the two flights were worth at least £600.',
          by: 'The Hustle, in a history of the promotion',
          kind: 'press',
          url: 'https://thehustle.co/the-worst-sales-promotion-in-history/?amp=1'
        }
      ]
    },

    campaign_production: {
      about: [
        'A campaign brief names the offer, the audience and the channels. From it come one key visual, the headlines, and then 40 or more versions: banners, search ads, emails, shelf cards and window posters. Each carries a price and a date, and the Campaign Manager signs off the prices.',
        'A price can be right to the cent and the advertisement still wrong. A picture shows a whole room, and the shopper reads the price as the price of what they see. Designers who spend the week resizing have the least time to ask what each version promises.'
      ],
      hand: [
        'The same offer is written for a subject line, a search ad with very few characters and a sign read from three meters. A late change of price means finding every version again.',
        'One picture has to work as a tall poster and as a flat banner, so the designer leaves room around the product. Approval often comes with changes, and the printer\'s date does not move.',
        'The longest and dullest part. Text that fits the wide banner breaks on the narrow one, and each of the 40 formats is opened and nudged by hand.',
        'Every format is read against the promotion list. The list says what an item costs. It says nothing about the other things in the photograph.',
        'Each receiver wants its own sizes and file names. An ad platform rejects a file for too much text, and the printer\'s proof comes back the next morning.'
      ],
      ai: [
        'It writes several headlines per channel inside the length limits. "The dining room for €349" sounds good to it, although only the table costs that.',
        'The approved picture is cropped and extended to each size. A narrow crop can keep all the chairs and lose the small line at the bottom that says they cost extra.',
        'Each price, date and item name is held against the promotion list. It proves that €349 belongs to the table. It cannot tell what a shopper expects to get for it.',
        'The idea, the light and the styling of the shoot stay with the Designer, who also looks at every finished format once, as a shopper would.',
        'The Director of Marketing approves the look from the key visual and samples. The Campaign Manager signs the prices, because an advertised price binds the company.'
      ],
      example: {
        title: 'Every price matched the list',
        start: 'On Monday, March 2, the brief for the spring campaign reaches the Designer: the oak dining table for €349 from Thursday, March 12. The photograph will show it with six chairs, which cost €69 each. Posters go to the printer on Monday, March 9.',
        hand: [
          { at: 'Mon Mar 2, 10:00', who: 'mkt_campaign_mgr', text: 'Briefs the offer: table €349, chairs sold separately.', doc: 'Campaign brief' },
          { at: '14:00', who: 'mkt_content', spent: 6, text: 'Writes the headlines and the line about the chairs.', doc: 'Copy deck' },
          { at: 'Tue Mar 3, 09:00', who: 'mkt_designer', spent: 12, text: 'Shoots the table with six chairs and builds the key visual.' },
          { at: 'Wed Mar 4, 11:00', who: 'mkt_designer', spent: 16, text: 'Resizes into 46 formats, moving "chairs not included" up by hand on narrow ones.', doc: 'Creative proof' },
          { at: 'Fri Mar 6, 09:00', who: 'mkt_campaign_mgr', spent: 4, text: 'Checks all 46 against the promotion list and signs.' },
          { at: 'Mon Mar 9, 09:00', who: 'mkt_designer', spent: 2, text: 'Sends files to the online team, ad platforms and printer.', doc: 'Ad asset pack' }
        ],
        ai: [
          { at: 'Mon Mar 2, 10:00', who: 'mkt_campaign_mgr', text: 'Briefs the offer: table €349, chairs sold separately.', doc: 'Campaign brief' },
          { at: '10:20', who: 'ai', text: 'Drafts the headlines and the line about the chairs.' },
          { at: 'Tue Mar 3, 09:00', who: 'mkt_designer', spent: 12, text: 'Shoots the table with six chairs and builds the key visual.' },
          { at: 'Wed Mar 4, 09:00', who: 'ai', text: 'Makes 46 formats and finds every price and name equal to the list.' },
          { at: '10:00', who: 'mkt_head', spent: 2, text: 'Approves the visual and the sample formats.', doc: 'Creative proof' },
          { at: '14:00', who: 'mkt_designer', spent: 1.5, text: 'Flips through all 46. One of twelve phone formats shows six chairs, €349 and no line.' },
          { at: '15:30', who: 'mkt_designer', spent: 1, text: 'Joins price and line into one block that no crop can split.' },
          { at: 'Thu Mar 5, 15:00', who: 'mkt_campaign_mgr', spent: 1.5, text: 'Signs the prices on the rebuilt set.' },
          { at: 'Mon Mar 9, 09:00', who: 'ai', text: 'Sends the signed files to the online team, ad platforms and printer.' }
        ],
        decision: 'The chairs stay in the picture, because a bare table looks like a desk. But every format now reads "Table €349, chairs €69 each" as one block. A shopper who expected the set would have owed €414 more at the till. No price was wrong, so no price check could have found it.',
        result: [
          ['Formats released without the chair line', 'none', 'none, one caught'],
          ['Files ready for the printer', 'Mar 9', 'Mar 9']
        ]
      },
      wrong: [
        { what: 'A poster shows an old price.', seen: 'A shopper holds it up at the till beside a higher one.', then: 'The store honors the lower price, the sign comes down and a reprint is ordered overnight.' },
        { what: 'The product in a generated format is not quite the product sold.', seen: 'A customer returns a cushion because the piping in the picture is missing.', then: 'The format is withdrawn and product pictures are locked, so only backgrounds may be extended.' }
      ],
      words: [
        ['Key visual', 'The main picture and layout from which all other versions are made.'],
        ['Format', 'One version in a fixed size, such as a tall story or a shelf card.'],
        ['Crop', 'Cutting a picture down to fit a different shape.'],
        ['Proof', 'A sample shown for approval before files go out or are printed.']
      ],
      real: [
        {
          who: 'Zalando',
          year: '2025',
          went: 'well',
          did: 'This European online fashion seller uses generative AI to make campaign and app pictures fast enough to follow short-lived trends, and says traditional shoots are still needed.',
          result: 'Producing pictures went from six to eight weeks to about three to four days, and costs fell 90%. About 70% of its editorial campaign images in late 2024 were AI-generated.',
          by: 'Zalando\'s vice president of content solutions, to Reuters in May 2025',
          kind: 'company',
          url: 'https://english.aawsat.com/fashion/5140301-zalando-uses-ai-speed-marketing-campaigns-cut-costs'
        },
        {
          who: 'Home Discount',
          year: '2013',
          went: 'badly',
          did: 'This British seller listed a divan bed on Amazon with a photograph showing a drawer in its base, while drawers were a choice and the bed on sale had none.',
          result: 'The advertising regulator upheld a shopper\'s complaint: from the photograph, buyers would expect a drawer for the price. The company said the picture was only an illustration.',
          by: 'Advertising Standards Authority, ruling of June 2013',
          kind: 'regulator',
          url: 'https://www.asa.org.uk/rulings/home-discount-ltd-a13-226301.html'
        }
      ]
    },

    loyalty_email: {
      about: [
        'Every Thursday morning the members who said yes to email get one from Marlow & Finch: a few products and sometimes a member offer. The CRM and Loyalty Specialist decides who gets which version, makes sure the goods are in stock and sends it.',
        'One email for 48,000 people is safe to build and easy to ignore. Cutting the list finer sells more, but each cut guesses something about a person, and a wrong guess lands in their private inbox.'
      ],
      hand: [
        'Purchases come out as sales lines, returns as separate negative lines. The segments are built with spreadsheet filters, and there is rarely time for more than two.',
        'The list from E-commerce favors items with deep stock and margin. An item that sells out by ten on Thursday leaves the other members a dead link.',
        'One template, with the pictures and prices swapped. Three subject lines are written, and the best one is picked by a test on a small part of the list.',
        'The same email looks different on a phone, in dark mode and in an old mail program. An offer code that fails at checkout fills the care queue within an hour.',
        'The send is set for 07:00. A week later, orders are counted from the link and the code, which misses the member who reads the email and then walks into the store.'
      ],
      ai: [
        'It proposes groups from purchases, browsing and a predicted next order. It sees that something was bought. It does not know for whom, or why.',
        'Products, copy and subject lines differ by group and are drawn from live inventory. A line that sounds warm for one member can be painful for another.',
        'Each member gets the email at the hour they usually open one, and the report fills itself. The members who unsubscribed stand next to the revenue.',
        'The specialist approves audience, offer and frequency, checks that everyone on the list gave consent, and strikes what a shop assistant would never say to a face.'
      ],
      example: {
        title: 'The crib that came back',
        start: 'On Monday, October 5, the CRM Specialist starts Thursday\'s email, which features the new crib range. 1,900 opted-in members have bought a crib or crib bedding since August. A version just for them looks like the obvious sale.',
        hand: [
          { at: 'Mon Oct 5, 09:00', who: 'mkt_crm', spent: 2.5, text: 'Exports sales lines and sees crib returns among them. Takes out those 160 members.' },
          { at: '14:00', who: 'ecom_site_merch', text: 'Sends this week\'s products, cribs included.', doc: 'Featured product list' },
          { at: '15:00', who: 'mkt_crm', spent: 3, text: 'Builds two versions, one for the 1,740 and one for everybody else.' },
          { at: 'Tue Oct 6, 10:00', who: 'mkt_crm', spent: 1.5, text: 'Tests on a phone, fixes a broken picture and a code, and schedules Thursday.' },
          { at: '14:00', who: 'mkt_crm', text: 'Sends the test version up for approval.', doc: 'Email proof' },
          { at: 'Thu Oct 15, 09:00', who: 'mkt_crm', spent: 1, text: 'Reports opens, orders and unsubscribes.', doc: 'Campaign results report' }
        ],
        ai: [
          { at: 'Mon Oct 5, 09:00', who: 'ai', text: 'Proposes a nursery group of 1,900 with the subject "Ready for the little one?"' },
          { at: '09:01', who: 'ai', text: 'Builds four versions from live inventory and predicts that the nursery one will earn most.' },
          { at: '10:00', who: 'mkt_crm', spent: 1, text: 'Asks what else these members did: 160 returned the crib within eight weeks.' },
          { at: '11:00', who: 'mkt_crm', spent: 1, text: 'Removes the 160 and changes the subject to "The rest of the room".' },
          { at: '12:00', who: 'mkt_crm', spent: 1, text: 'Checks consent and frequency and approves the send.', doc: 'Email proof' },
          { at: 'Thu Oct 8, 07:00', who: 'ai', text: 'Sends at each member\'s usual hour, starting now.', doc: 'Loyalty email' }
        ],
        decision: 'The 160 get the general email, and nobody is greeted with a baby. A returned crib can mean a wrong size, and it can mean a lost pregnancy. The data cannot say which. A crib also does not prove a baby: grandparents buy them too.',
        result: [
          ['Segments built', '2', '4'],
          ['Members with a return who got the nursery email', 'none', 'none, after the check']
        ]
      },
      wrong: [
        { what: 'People who never agreed to marketing get the email.', seen: 'Complaints to care or to the data protection authority.', then: 'The send is stopped, the list is compared with the consent record, and the source of the extra names is closed.' },
        { what: 'The featured item is gone by the time the email is read.', seen: 'Clicks without orders and chats asking when it comes back.', then: 'The block is swapped for a second product in the emails not yet opened.' }
      ],
      words: [
        ['Segment', 'A group of members who get the same version of the email.'],
        ['Consent', 'A yes to marketing email that the person gave themselves.'],
        ['Predicted next order', 'A guess at what somebody will buy next and when.'],
        ['Email proof', 'A test copy sent for approval before the real send.']
      ],
      real: [
        {
          who: 'Halfords',
          year: '2020',
          went: 'badly',
          did: 'This British seller of bikes and car parts emailed customers about a government bike repair voucher, to be used in its stores, and treated the message as allowed without consent.',
          result: 'It sent 498,179 emails to people who had not agreed to marketing. The privacy regulator ruled it was advertising and fined the company £30,000.',
          by: 'Information Commissioner\'s Office, reported by Infosecurity Magazine in 2022',
          kind: 'press',
          url: 'https://www.infosecurity-magazine.com/news/privacy-regulator-fines-halfords'
        }
      ]
    },

    forecast_replen: {
      about: [
        'Once a week every item in every store and the warehouse needs an answer: how many will sell before the next delivery can arrive, and how many to order. The result is a pick list for tonight and order proposals for suppliers weeks ahead.',
        'Too few, and the shopper goes elsewhere. Too many, and cash sits in the stockroom until a markdown clears it. A sales history records what was sold, not why, and not what would have sold from an empty shelf.'
      ],
      hand: [
        'Sales and stock by item and store come out as separate files. An item that was sold out shows zero sales, which looks exactly like no demand.',
        'Last year plus a few percent, then corrections for Easter, a promotion or a new item. There is time to think about the top sellers, and the rest is copied.',
        'Each order is rounded up to full cartons and must fit the delivery day. A carton of 20 on a slow item can be half a year of stock.',
        'Long lists are sorted by weeks of cover and read from the top. An empty shelf where the system still shows five pieces does not appear on them.',
        'Lines are keyed one by one, and proposals above the planner\'s limit wait for the Supply Chain Planning Manager. A typed 200 instead of 20 is found when the truck arrives.'
      ],
      ai: [
        'It forecasts each item, store and day from sales, promotions, weather and holidays. A cause that is in none of these, such as a neighbor\'s closed doors, it can only treat as demand.',
        'Orders inside set limits are released without anybody reading them. That covers most lines, and it means a wrong setting repeats every week.',
        'It says which past weeks drive a number and which of them it cannot explain. An honest "no known reason" is the line to read.',
        'New items have no history, and no data warns of a supplier\'s strike. The planner also asks stores what happened in odd weeks.',
        'The Planning Manager decides how often a shelf may run empty and how much money may sit in stock. Those are trade-offs, and no forecast settles them.'
      ],
      example: {
        title: 'The autumn the neighbor was closed',
        start: 'On Tuesday, August 11, the autumn order for wool throws is due at the flagship store. Last October it sold 420 of them. A normal month is about 180. Each throw costs €18, sells for €45, and arrives in cartons of 20.',
        hand: [
          { at: 'Tue Aug 11, 08:00', who: 'supply_replen', spent: 3, text: 'Exports sales and stock for the weekly cycle into spreadsheets.' },
          { at: '11:00', who: 'supply_planner', spent: 4, text: 'Takes last October\'s 420 throws, adds 5% and moves to the next line.', doc: 'Demand forecast' },
          { at: 'Wed Aug 12, 09:00', who: 'supply_replen', spent: 3, text: 'Turns forecasts into orders: 440 throws, 22 cartons.' },
          { at: '13:00', who: 'supply_planner', spent: 2, text: 'Scans the lists for items about to run out or piling up.' },
          { at: '15:00', who: 'supply_replen', spent: 2, text: 'Keys in the orders and supplier proposals.', doc: 'Supplier order proposal' }
        ],
        ai: [
          { at: 'Tue Aug 11, 06:00', who: 'ai', text: 'Forecasts every item and proposes 440 throws for October.', doc: 'Demand forecast' },
          { at: '06:05', who: 'ai', text: 'Releases routine orders and flags the throws: last October\'s jump fits no price, promotion or weather.' },
          { at: '09:00', who: 'supply_planner', spent: 1.5, text: 'Asks the flagship. The manager says Marrowick Home, next door, was shut four weeks for a refit.' },
          { at: '10:30', who: 'supply_planner', spent: 2, text: 'Marks those weeks as unusual, orders 220 and works through the other flagged items.' },
          { at: '15:00', who: 'supply_planning_mgr', spent: 1.5, text: 'Reviews the large orders and the inventory budget, and approves.' }
        ],
        decision: 'The store orders 220 throws, not 440. Last October was real demand, but it belonged to a shop next door that has reopened. The 220 extra throws would have tied up €3,960 and met January\'s markdowns. The system could mark the peak as unexplained. Only somebody who had seen the shutters knew why.',
        result: [
          ['Throws ordered', '440', '220'],
          ['Cash in throws', '€7,920', '€3,960']
        ]
      },
      wrong: [
        { what: 'The system shows stock that is not on the shelf.', seen: 'The item sells nothing for days, and no order is raised.', then: 'Store staff count it, the record is corrected and the order follows.' },
        { what: 'A wrong pack size in the item record.', seen: 'A truck brings twelve times too much, or a shelf gets one piece.', then: 'The record is fixed with the supplier and open orders are checked for the same error.' }
      ],
      words: [
        ['Lead time', 'Days from placing an order until the goods can be sold.'],
        ['Service level', 'How often an item should be on the shelf when a shopper wants it.'],
        ['Pack size', 'The number of pieces in one carton that can be ordered.'],
        ['Exception', 'A line the system will not decide alone and hands to a person.']
      ],
      real: [
        {
          who: 'Morrisons',
          year: '2017',
          went: 'well',
          did: 'This British supermarket chain let software forecast demand for each item and store and raise the orders for about 26,000 long-life and frozen products in all 491 stores.',
          result: 'It reported gaps on shelves down by up to 30%, with a minimum of 18% to 20%, and less money held in stock.',
          by: 'Morrisons, reported by The Grocer in March 2017',
          kind: 'company',
          url: 'https://www.thegrocer.co.uk/service-and-availability/morrisons-hails-success-of-in-store-gap-filling-order-system/550175.article'
        },
        {
          who: 'Nike',
          year: '2000 to 2001',
          went: 'badly',
          did: 'This US shoemaker moved to new demand and supply planning software, which in 2000 ordered thousands more of one basketball shoe than buyers wanted and thousands fewer of its Air Jordans.',
          result: 'The company reported shortages, excess stock and late deliveries. The problem is put at more than 100 million dollars in lost sales, and Nike lowered its profit forecast for the quarter.',
          by: 'CIO magazine, and Computerworld in March 2001 on Nike\'s own warning',
          kind: 'press',
          url: ['https://www.cio.com/article/264637/enterprise-resource-planning-nike-rebounds-how-nike-recovered-from-its-supply-chain-disaster.html', 'https://www.computerworld.com/article/1357667/nike-says-profit-woes-it-based.html']
        }
      ]
    },

    purchase_orders: {
      about: [
        'An approved proposal or a buyer\'s decision becomes a binding order: items, quantity, cost, ship date and delivery terms. The Purchase Order Coordinator sends it, gets the supplier to confirm it, and then follows the goods until they reach the warehouse.',
        'The confirmation is often a little different from the order, and each difference is a new offer. A ship date that moves by a few days looks harmless in an inbox. At a port, where ships leave once a week, it may not be.'
      ],
      hand: [
        'Item numbers, agreed cost and ship date are copied from the proposal. An order above the buyer\'s limit waits for a second signature, while the factory\'s free slot may not.',
        'The order goes out as an attachment. Confirmations come back as a new file, a marked-up copy or a single line in an email, and silence means chasing.',
        'Price, quantity and date are read line against line. The notes under the table, where packing or port changes hide, are easy to skip.',
        'Each message from the supplier or the forwarder means a date retyped. The system shows the last date somebody entered, however old it is.',
        'A dock slot is booked for unloading. Planners hear of a late order when somebody remembers to tell them, often after the promotion calendar has closed.'
      ],
      ai: [
        'Orders are built from approved proposals only, so a typing slip has no place to start. A wrong proposal becomes a wrong order, promptly.',
        'It reads the reply in whatever form it comes and marks each difference. It may not accept a change: an accepted confirmation binds the company.',
        'Tracking and sailing schedules turn a new ship date into a new arrival date. What stands packed on the factory floor is in no feed.',
        'The coordinator phones or writes to the supplier and finds out what can still leave on time, then proposes a split or a rush shipment.',
        'Extra freight or a new price goes to the Buyer. The Demand Planner decides which stores get the first goods when there are too few.'
      ],
      example: {
        title: 'Three days late, one week lost',
        start: 'On Monday, April 13, a purchase order for 1,200 outdoor lanterns at €9 goes to Sunmere Metalcraft, with a ship date of Tuesday, June 2. They are for the summer evenings campaign that starts on Monday, July 13.',
        hand: [
          { at: 'Mon Apr 13, 09:00', who: 'supply_po', spent: 8, text: 'Types the order from the proposal and emails it.', doc: 'Purchase order' },
          { at: 'Fri Apr 17, 10:00', who: 'supply_po', spent: 7, text: 'Chases the confirmation a second time.' },
          { at: '16:00', who: 'sh_supplier', text: 'Confirms price and quantity, with a ship date of June 5.', doc: 'Order confirmation' },
          { at: 'Mon Apr 20, 09:00', who: 'supply_po', spent: 6, text: 'Compares line by line. Three days on a date six weeks out: accepts.' },
          { at: 'Thu Jun 4, 11:00', who: 'supply_po', spent: 9, text: 'Learns that the lanterns missed this week\'s ship. New arrival: July 16.' },
          { at: '11:30', who: 'supply_po', spent: 10, text: 'Moves the dock slot and warns the planner: nothing for the first weekend.' }
        ],
        ai: [
          { at: 'Mon Apr 13, 09:00', who: 'ai', text: 'Creates the order from the approved proposal and passes it to the supplier portal.', doc: 'Purchase order' },
          { at: 'Fri Apr 17, 16:00', who: 'sh_supplier', text: 'Confirms price and quantity, with a ship date of June 5.', doc: 'Order confirmation' },
          { at: '16:05', who: 'ai', text: 'Flags it: June 5 misses the June 3 cut-off, so arrival moves from July 9 to July 16.' },
          { at: 'Mon Apr 20, 09:00', who: 'supply_po', spent: 8, text: 'Phones Sunmere: 500 lanterns can be packed by June 2, the rest by June 5.' },
          { at: '11:00', who: 'merch_buyer', spent: 2, text: 'Accepts €380 of extra freight for two shipments.' },
          { at: '14:00', who: 'supply_planner', spent: 2, text: 'Sees that 500 cover the first week, expected to sell 450.' }
        ],
        decision: 'The order is split: 500 lanterns sail on June 4 and 700 a week later, for €380 more. The change was three days, but it fell across the weekly cut-off and cost seven. Air freight for all of them cost more than the €10,800 paid for the goods, and waiting would have opened the campaign with empty tables.',
        result: [
          ['Delay noticed', 'June 4', 'April 17'],
          ['Lanterns for July 13', 'none', '500']
        ]
      },
      wrong: [
        { what: 'The supplier confirms a higher cost and the order is shipped anyway.', seen: 'The invoice and the order disagree, and Finance holds the payment.', then: 'The Buyer either accepts the new cost or disputes it with the emails in hand.' },
        { what: 'The shipping notice and the carton contents differ.', seen: 'Receiving counts fewer pieces than announced.', then: 'The shortage is noted at the dock the same day and claimed from the supplier.' }
      ],
      words: [
        ['Order confirmation', 'The supplier\'s reply that accepts the order or changes it.'],
        ['Cut-off', 'The last moment a container can be handed in for a certain ship.'],
        ['Forwarder', 'A company that books and arranges the transport of goods.'],
        ['Dock slot', 'A booked time to unload at the warehouse.'],
        ['Split shipment', 'One order sent in two or more parts on different days.']
      ],
      real: [
        {
          who: 'Achter Land & Cattle',
          year: '2021 to 2024',
          went: 'badly',
          did: 'This Canadian farm company got a photo of a flax purchase contract by text with a request to confirm it, answered with a thumbs-up and later did not deliver.',
          result: 'Two courts held that the contract was binding, the appeal by two judges to one, given how the two had dealt before. The buyer was awarded over 82,000 Canadian dollars.',
          by: 'Saskatchewan courts, as reported by the law firms DLA Piper and McCarthy Tétrault',
          kind: 'court',
          url: ['https://www.mccarthy.ca/en/insights/blogs/techlex/emoji-signature-divided-court-appeal-makes-new-law-bad-flax', 'https://www.dlapiper.com/en/insights/publications/2023/10/canadian-court-a-thumbs-up-emoji-sent-by-mobile-phone-constitutes-an-electronic-signature']
        }
      ]
    },

    inventory_planning: {
      about: [
        'Once a month Supply Chain, buying, the stores, the warehouse and Finance agree one plan: how much of each category to hold, what to order in the next three months and where the warehouse will run out of room. Out come order budgets and safety stock rules.',
        'Each team arrives with its own wish. Buying wants no empty shelf, Finance wants less cash in stock, the warehouse wants no pallets in the aisle. The plan then rests on averages, such as lead times, that few people ever open.'
      ],
      hand: [
        'Forecast and actual sales are set side by side by category. A category can look exact because one item sold double and another half.',
        'Order and receipt dates are copied into a table and averaged per supplier. A rush shipment flown in once pulls the average down, unless somebody takes it out.',
        'The warehouse answers in pallets and labor hours per week. A peak that fits on average may not fit in the two weeks when the containers land together.',
        'A higher service level costs much more stock near the top: the last few points are the dearest. The budget is usually last year\'s, stretched.',
        'Slides are built the night before. The meeting spends its first half on whose number is right, and the peak buy waits until the end.'
      ],
      ai: [
        'Accuracy and weeks of supply are recalculated every night, so the meeting starts from one set of figures. A category total can still hide two misses that cancel.',
        'It takes order and receipt dates from the warehouse system. They say how long goods took, not how they traveled or whether that will happen again.',
        'It prices several cases: more demand, a late ship, a full warehouse. It can only vary the things somebody thought of putting in.',
        'The Planning Manager opens the lines that changed most since last month and decides which history counts and which was a one-off.',
        'The leaders choose between cash, space and empty shelves. Each of these lands on a different budget, so no calculation can choose for them.'
      ],
      example: {
        title: 'The supplier who got faster',
        start: 'In October the plan for the holidays is due. Grunholt\'s dining chair, €32 to buy and €79 to sell, sells 120 a week in December, and more must land by December 14. The lead time table now says 49 days. It used to say 63.',
        hand: [
          { at: 'Thu Oct 1, 09:00', who: 'supply_planner', spent: 5, text: 'Compares September forecast and sales by category.', doc: 'Forecast accuracy report' },
          { at: 'Fri Oct 2, 09:00', who: 'supply_intern', spent: 4, text: 'Averages Grunholt\'s last six receipts to 49 days.', doc: 'Supplier lead time table' },
          { at: 'Mon Oct 5, 14:00', who: 'supply_planning_mgr', spent: 2, text: 'Asks the warehouse for space and hours in December.' },
          { at: 'Tue Oct 6, 09:00', who: 'supply_planning_mgr', spent: 5, text: 'Sets safety stock. At 49 days the chairs can wait until October 26.', doc: 'Safety stock rules' },
          { at: 'Thu Oct 8, 10:00', who: 'supply_head', spent: 4, text: 'Builds the slides and the meeting agrees. Chairs are ordered on October 26.', doc: 'Sales and operations plan' }
        ],
        ai: [
          { at: 'Thu Oct 1, 02:00', who: 'ai', text: 'Updates the table from actual receipts: Grunholt down from 63 to 49 days.', doc: 'Supplier lead time table' },
          { at: '02:30', who: 'ai', text: 'Simulates the peak and proposes ordering chairs on October 26.' },
          { at: 'Mon Oct 5, 09:00', who: 'supply_planning_mgr', spent: 4, text: 'Opens the six receipts: four took 63 days, two took 21 and came by air.' },
          { at: 'Thu Oct 8, 10:00', who: 'supply_head', spent: 3, text: 'Prepares and runs the meeting with 63 days in the plan.' },
          { at: '10:20', who: 'cfo', spent: 1, text: 'Accepts stock arriving on time over a smaller order budget in October.' },
          { at: '10:40', who: 'dc_head', spent: 1, text: 'Confirms room for the chairs in the week of December 7.', doc: 'Warehouse capacity check' },
          { at: 'Fri Oct 9, 09:00', who: 'supply_replen', text: 'Orders the chairs, due December 11.' }
        ],
        decision: 'The plan uses 63 days and the chairs are ordered on October 9. At 49 days they would have been ordered on October 26 and landed on December 28: two weeks and 240 chairs short, €11,280 of margin. The average hid two emergency deliveries by air among its six.',
        result: [
          ['Lead time in the plan', '49 days', '63 days'],
          ['Chairs arrive', 'December 28', 'December 11']
        ]
      },
      wrong: [
        { what: 'The plan holds more than the warehouse can take.', seen: 'Containers wait at the port and daily storage charges start.', then: 'Arrivals are spread out, some orders move back and rented space is found for the peak.' },
        { what: 'Demand turns and the orders placed months ago keep coming.', seen: 'Weeks of supply climb in one category three months running.', then: 'Open orders are cut or delayed where the supplier agrees, and a markdown is planned for the rest.' }
      ],
      words: [
        ['Weeks of supply', 'How many weeks the stock on hand would last at expected sales.'],
        ['Safety stock', 'Extra units held in case sales run high or a delivery runs late.'],
        ['Lead time', 'The wait between ordering from a supplier and having the goods.'],
        ['Order budget', 'The money that may be committed to new orders in a period.']
      ],
      real: [
        {
          who: 'Target',
          year: '2022',
          went: 'badly',
          did: 'This US discount retailer planned for a slowdown after the stimulus payments but not one that large, and was left with too many bulky goods such as kitchen appliances, TVs and outdoor furniture.',
          result: 'It announced markdowns and canceled orders, and forecast an operating margin of around 2% for the second quarter, after expecting about 5.3% three weeks before.',
          by: 'Target\'s own statements, reported by Supermarket News in June 2022',
          kind: 'press',
          url: 'https://www.supermarketnews.com/retail-financial/target-takes-action-become-more-nimble'
        }
      ]
    },

    invoice_match: {
      about: [
        'Every delivery of chairs, towels or pans is followed by a bill. Before Marlow & Finch pays it, the accounts payable specialist lays it beside two other papers: the purchase order, which says what was agreed, and the goods received note, which says what arrived at the dock. Price and quantity have to hold on every line.',
        'What matches goes into the payment run. A mismatch waits for a buyer or a warehouse to answer. Pay too fast and money leaves that rarely comes back. Wait too long and the supplier holds the next shipment.'
      ],
      hand: [
        'Supplier, invoice number and every line are typed in. One supplier counts in pieces and the next in cartons of six, and a wrong unit here spoils every check that follows.',
        'The purchase order is in one system and the goods received note in another. A supplier who leaves the order number off the invoice sends the specialist searching by date and amount.',
        'Line by line. A few cents of rounding pass within the tolerance. A wrong unit price on a large line does not, however friendly the supplier\'s covering note sounds.',
        'The specialist can see that two prices differ, not which one was agreed. That sits with the buyer, often in an email, and the buyer may be away at a trade fair.',
        'The invoice gets its cost account and waits for the run. A duplicate check compares number, supplier and amount. A bill sent twice under two numbers can still get through.'
      ],
      ai: [
        'It reads each line, also from a scanned page in another language. A smudged digit is marked as unsure and put before a person, next to the picture.',
        'About two invoices in three match within tolerance and are posted without anybody looking. The tolerance is set by Finance, and the software may not widen it.',
        'Order, goods received note and invoice go side by side to whoever can answer. A covering note from the supplier is passed on as their claim, not accepted as fact.',
        'The one invoice in three that needs a person takes about 12 minutes, which makes 4 minutes on average. Here the specialist reads what the buyer sends and decides what is owed.',
        'The controller sees the total, the large amounts and every supplier whose bank details changed. A new account is confirmed by phone, on the old, trusted number.'
      ],
      example: {
        title: '1,200 throws at two prices',
        start: 'On Monday, October 12, Tavrell Weavers bills 1,200 wool throws at €18.00 each, €21,600 before tax. The purchase order says €14.40, the price for the promotion weeks of October 5 to 18. A note on the invoice says the throws arrived on September 28, before those weeks, so the normal price applies.',
        hand: [
          { at: 'Mon Oct 12, 09:00', who: 'fin_ap', spent: 3, text: 'Keys in the invoice with its note.', doc: 'Supplier invoice' },
          { at: '09:03', who: 'fin_ap', spent: 2, text: 'Finds the purchase order and the goods received note: 1,200 throws, September 28.' },
          { at: '09:05', who: 'fin_ap', spent: 2, text: 'Compares: quantity right, price €3.60 too high per throw, €4,320 in all.' },
          { at: '09:07', who: 'fin_ap', spent: 2, text: 'Asks the buyer which price holds.', doc: 'Price difference query' },
          { at: 'Thu Oct 15, 14:00', who: 'merch_buyer', text: 'Back from a trade fair, forwards September mail: Tavrell\'s sales contact agreed to ship early at €14.40.' },
          { at: '15:10', who: 'fin_ap', spent: 3, text: 'Claims back €4,320 and codes the invoice.', doc: 'Debit memo' },
          { at: 'Mon Nov 9, 10:00', who: 'fin_ap', spent: 2, text: 'Puts €17,280 plus tax into the run and checks it for duplicates.', doc: 'Payment run proposal' }
        ],
        ai: [
          { at: 'Mon Oct 12, 07:12', who: 'ai', text: 'Reads the invoice and the note at the foot of it.' },
          { at: '07:13', who: 'ai', text: 'Matches all 1,200 throws to the goods received note. The price is 25% above the purchase order.' },
          { at: '07:14', who: 'ai', text: 'Sends the buyer the three documents, the note marked as the supplier\'s own claim.', doc: 'Price difference query' },
          { at: 'Tue Oct 13, 11:00', who: 'merch_buyer', text: 'Forwards September mail: Tavrell\'s sales contact agreed to ship early at €14.40.' },
          { at: '14:00', who: 'fin_ap', spent: 3, text: 'Reads the thread, holds the order price and claims back €4,320.', doc: 'Debit memo' },
          { at: 'Mon Nov 9, 10:00', who: 'fin_head', spent: 1, text: 'Checks the large amounts and approves the run.', doc: 'Payment run proposal' }
        ],
        decision: 'Tavrell is paid €17,280 plus tax. The contract ties the promotion price to deliveries in the promotion weeks, so the note was no invention. But Marlow & Finch had asked for early delivery and written that the price would stand, and Tavrell\'s own sales contact had agreed. Tavrell\'s accounts office had never seen that email.',
        result: [
          ['Buyer answers', 'after three days', 'the next day'],
          ['Overpayment stopped', '€4,320', '€4,320']
        ]
      },
      wrong: [
        { what: 'The order itself carries the wrong price, so all three documents agree.', seen: 'Weeks later, when the margin of a category is lower than planned.', then: 'The buyer corrects the price list, and payables claims the difference from the next payment.' },
        { what: 'A fraudster writes as the supplier and announces a new bank account.', seen: 'When the real supplier reports that nothing arrived.', then: 'No account is changed on the strength of an email. Somebody calls the number already on file first.' },
        { what: 'The goods received note says 100 cartons where 96 came.', seen: 'At the next stock count, after the invoice is paid.', then: 'Somebody pulls the signed delivery slip at the dock, and a debit memo goes to the supplier.' }
      ],
      words: [
        ['Purchase order', 'What the company ordered, in what number and at what price.'],
        ['Goods received note', 'The warehouse record of what actually arrived at the dock.'],
        ['Three-way match', 'Checking that order, goods received note and invoice say the same.'],
        ['Tolerance', 'The small difference that is let through without a question.'],
        ['Debit memo', 'A note to the supplier that takes an amount off what is paid.']
      ],
      real: [
        {
          who: 'Tesco',
          year: '2013 to 2015',
          went: 'badly',
          did: 'Britain\'s largest supermarket delayed money owed to suppliers, through data input errors, duplicate invoices and deductions it made on its own.',
          result: 'One supplier was owed a multi-million pound sum after price changes were wrongly applied in Tesco\'s systems, and was repaid more than two years after the incorrect charging started. The adjudicator ordered pricing errors fixed within seven days of notice.',
          by: 'Groceries Code Adjudicator, the British regulator for this, January 2016',
          kind: 'regulator',
          url: 'https://www.gov.uk/government/news/tesco-breached-code'
        }
      ]
    },

    sales_recon: {
      about: [
        'Each evening every register says what it sold. Days later the money arrives: cash at the bank, cards and wallets through payment providers, fees already taken off. The sales audit analyst checks that each sale has its money, store by store, and an accountant posts the day into the books.',
        'A gap can be a counting mistake, a late bank file, a broken terminal or a thief. The older it gets, the less anybody at the store remembers, and the longer the same fault keeps taking money.'
      ],
      hand: [
        'Each register report carries totals by payment type and the cash count. A cash count typed with two digits swapped looks exactly like a shortage.',
        'Every provider has its own portal, layout and day cut. Card money arrives two business days after the sale, so on Monday the weekend is still missing everywhere.',
        'Store by store and type by type. Fees are taken off before payout and a refund can come off another day, so totals rarely agree to the cent.',
        'A short message to the store manager, who digs the slips out of a drawer. By then the cashier may not be back before the next weekend.',
        'Sales, tax and each payment type are keyed by store and channel. An unresolved difference is parked in a holding account, where it is easy to forget.'
      ],
      ai: [
        'Registers, online store, providers and bank load overnight. A file that fails to arrive is reported as missing, and its day is not counted as matched.',
        'It pairs transaction with transaction, so one sale without money stands out even inside a good total. It cannot see the slip, the drawer or the screen of a terminal.',
        'Refunds without a sale, many voids by one login or a drawer short twice go to Loss Prevention as questions. It may not call anybody a thief.',
        'The analyst takes what is left to the store, with register, time and amount. Somebody there has to look at the thing itself.',
        'The accountant reads the journal and every amount booked as a loss before posting. Writing off money is not left to matching software.'
      ],
      example: {
        title: 'Approved on the screen, never charged',
        start: 'On Friday evening, October 2, the flagship store gets a new card terminal at register 2. It is left in test mode. On Saturday it shows "approved" 47 times, for €3,940 of towels, pans and lamps that go home with their buyers. No card is charged.',
        hand: [
          { at: 'Mon Oct 5, 09:00', who: 'fin_sales_audit', spent: 0.5, text: 'Collects Saturday\'s register reports and cash counts.', doc: 'End-of-day register report' },
          { at: '09:30', who: 'fin_sales_audit', spent: 0.25, text: 'Downloads the card files. Saturday\'s money is not due before Tuesday.', doc: 'Card settlement file' },
          { at: '10:00', who: 'fin_sales_audit', spent: 1, text: 'Matches by store and type. Cash agrees, and cards wait like every Monday.' },
          { at: 'Tue Oct 6, 10:30', who: 'fin_sales_audit', spent: 0.75, text: 'The payout is €3,940 short, all of it register 2. Writes to the store.', doc: 'Cash difference query' },
          { at: '11:15', who: 'store_manager', text: 'Finds "TEST" in small print on a slip. Since Saturday, €8,560 has gone unpaid.' },
          { at: '14:00', who: 'fin_sales_audit', spent: 0.5, text: 'Posts Saturday, with €3,940 in a holding account.', doc: 'Daily sales journal' }
        ],
        ai: [
          { at: 'Sun Oct 4, 02:00', who: 'ai', text: 'Loads Saturday. The provider has no record of 47 card sales, all from register 2.' },
          { at: '02:05', who: 'ai', text: 'Lists them as unmatched and suggests a terminal not yet registered, or a late file.' },
          { at: '08:15', who: 'fin_sales_audit', spent: 0.25, text: 'Does not wait for a late file. Asks the store to read a slip from register 2.', doc: 'Cash difference query' },
          { at: '08:40', who: 'store_manager', text: 'Reads out "TEST" and closes register 2 before the doors open, until a technician has switched the terminal to live.' },
          { at: 'Mon Oct 5, 09:30', who: 'fin_sales_audit', spent: 0.5, text: 'Finds 19 of the 47 buyers through their loyalty cards, worth €1,870.' },
          { at: '11:00', who: 'fin_accountant', spent: 0.25, text: 'Books €3,940 as a loss from the terminal, not as a cashier shortage, and posts.', doc: 'Daily sales journal' }
        ],
        decision: 'The Finance Operations Manager lets the 19 known buyers be asked once, politely, to pay, and writes off the rest. They did nothing wrong, and a test approval holds no card details to charge later. The cashier is cleared in writing: the screen said approved. No new terminal opens without one real payment of €1 on it.',
        result: [
          ['Test mode found', 'on Tuesday', 'on Sunday morning'],
          ['Sales given away', '€8,560', '€3,940']
        ]
      },
      wrong: [
        { what: 'Two faults cancel each other: one register is €40 over and another €40 short.', seen: 'Only when somebody looks by register instead of by store.', then: 'Both cash counts are reopened, and the store checks who made change between the drawers.' },
        { what: 'A cashier refunds goods that never came back, onto their own card.', seen: 'As refunds without a receipt, bunched in one shift.', then: 'Loss Prevention takes over. Sales audit changes nothing and keeps the records as they are.' },
        { what: 'The software calls a missing amount a timing difference week after week.', seen: 'When the holding account only grows.', then: 'Every item older than five business days gets somebody\'s name and a deadline.' }
      ],
      words: [
        ['Settlement', 'The payout of card money from the payment provider to the bank account.'],
        ['Test mode', 'A setting for trying out a terminal: it shows approvals but moves no money.'],
        ['Reconciliation', 'Proving that two records of the same money agree, and explaining where not.'],
        ['Holding account', 'Where an amount waits in the books until somebody knows what it is.']
      ],
      real: [
        {
          who: 'A company using Cardnet',
          year: '2024',
          went: 'badly',
          did: 'Its card terminals kept dropping offline. On the maker\'s advice it reset them, and each reset deleted payments that were stored but not yet sent. In April it noticed that some had never been paid out.',
          result: 'It put the loss at around £22,000 and later recovered most of it from customers. The ombudsman did not hold Cardnet, the card processor of Lloyds Bank, responsible.',
          by: 'Financial Ombudsman Service, the British office for such disputes, decision DRN-6023714',
          kind: 'regulator',
          url: 'https://www.financial-ombudsman.org.uk/decision/DRN-6023714.pdf'
        }
      ]
    },

    it_tickets: {
      about: [
        'A store rings or writes because something has stopped: a till, a hand scanner, a label printer, a login. The support technician asks what happened, tries the fix that worked before, and sends hardware or goes there when nothing else helps. Then the fix is written down for next time.',
        'A forgotten password costs one person ten minutes. A till that takes no cards on a Saturday costs sales for as long as the queue lasts. Both arrive as a ticket and look alike until somebody reads them.'
      ],
      hand: [
        'Tickets say "till broken" and little else. The cashier who saw the message is serving a queue and cannot stay on the phone to read it out.',
        'Old tickets are closed with "restarted, works now". The wiki page for the card reader was written for the model before this one.',
        'Remote access shows the screen of the till, not the little display of the card reader or the paper coming out of the printer.',
        'A new device goes by courier and misses the weekend. What comes back has no note, and often nothing is wrong with it.',
        'Written hours later, from memory. "Fixed" closes the ticket and teaches the next technician nothing.'
      ],
      ai: [
        'It resets passwords and reopens locked accounts only after a second proof of identity. A shared till login gets no new password in a chat.',
        'It offers what solved similar tickets before. If two causes give the same message, it follows the common one, and the rare one survives.',
        'A till that cannot take cards goes to the top, above any password. The summary keeps the cashier\'s own words and each step already taken.',
        'Card readers and tills that take payments are touched by a technician only, because whoever can change one could divert money or card data.',
        'Access to finance, payment and admin systems waits for the director. The agent may prepare the request and may not grant it.'
      ],
      example: {
        title: 'The till that thought it was 2000',
        start: 'On Saturday, October 10, after a power cut in the night, till 3 of the flagship store declines every card. The queue reaches the candle shelves. Cash still works, so the cashier keeps selling on till 3 and reports the fault.',
        hand: [
          { at: 'Sat Oct 10, 09:40', who: 'store_cashier', text: 'Reports: till 3 says "declined" to every card.', doc: 'IT support ticket' },
          { at: '10:30', who: 'it_support', spent: 4, text: 'Gets to it behind two password resets and calls back.' },
          { at: '10:34', who: 'it_support', spent: 4, text: 'Searches old tickets: the usual answer is a new card reader.' },
          { at: '10:38', who: 'it_support', spent: 5, text: 'Connects and restarts till and reader. Still declined.' },
          { at: '10:45', who: 'it_support', spent: 4, text: 'Before ordering a reader, wants to see a photo of a slip. It is dated January 1, 2000.' },
          { at: '10:50', who: 'it_support', spent: 3, text: 'Sets the clock, orders a clock battery, then closes it.', doc: 'Hardware replacement order' },
          { at: 'Sat Oct 31, 15:00', who: 'store_cashier', text: 'Turns away a shopper returning a lamp: the receipt is years past the 30 days.' }
        ],
        ai: [
          { at: 'Sat Oct 10, 09:40', who: 'store_cashier', text: 'Reports: till 3 says "declined" to every card.', doc: 'IT support ticket' },
          { at: '09:41', who: 'ai', text: 'Finds past tickets that point to a new card reader. It may not let anybody but a technician touch one.' },
          { at: '09:45', who: 'ai', text: 'Marks it as a payment device, top priority, and hands it to the technician.' },
          { at: '09:47', who: 'it_support', spent: 4, text: 'Asks for a photo of a slip, sees the year 2000, sets the clock and tries a card.' },
          { at: '09:55', who: 'it_support', spent: 1, text: 'Asks what else till 3 printed today: 23 cash receipts. Sends their numbers to the returns desk.' },
          { at: 'Mon Oct 12, 08:30', who: 'it_support', spent: 3, text: 'Orders a clock battery and writes up the date as the cause.', doc: 'Hardware replacement order' }
        ],
        decision: 'No new card reader. The clock battery was flat, so the power cut sent till 3 back to the year 2000 and the payment provider refused its dates. The technician would not stop at the cards: every cash receipt of that morning carried the same year, and each shopper holding one would have been turned away.',
        result: [
          ['Cards working again', 'after 70 min', 'after 10 min'],
          ['Wrong receipts noticed', 'three weeks later', 'within the hour']
        ]
      },
      wrong: [
        { what: 'The healthy device is swapped and the fault stays.', seen: 'When the same ticket comes back from the same till two days later.', then: 'Somebody goes to the store, and the old ticket is reopened instead of a new one.' },
        { what: 'Somebody rings as a store manager and asks for a password.', seen: 'Often only when the account is used from a place nobody knows.', then: 'The account is locked, and resets need a second proof of identity, however urgent the caller sounds.' }
      ],
      words: [
        ['Ticket', 'One reported fault or wish, followed until it is solved.'],
        ['Card reader', 'The small device that reads the card and asks for the code.'],
        ['Remote access', 'Seeing and steering a computer in another building over the network.'],
        ['Clock battery', 'A small cell that keeps the date while the machine has no power.']
      ],
      real: [
        {
          who: 'Bank of Queensland',
          year: '2010',
          went: 'badly',
          did: 'Card terminals that this Australian bank supplied to businesses jumped to 2016 when 2010 began, and stamped sales with that year.',
          result: 'Cards that ran out before 2016 looked expired and were refused. A large percentage of the terminals was reported affected, and businesses got by with entering the date by hand.',
          by: 'iTnews, an Australian technology news site, in January 2010',
          kind: 'press',
          url: 'https://www.itnews.com.au/news/bank-of-queensland-hit-by-y201k-glitch-163864'
        }
      ]
    },

    change_delivery: {
      about: [
        'Merchandising, marketing or customer care wants the online store or a link between two systems to behave differently. A developer turns the wish into a ticket, changes the code and, after review and testing, releases it. Prices, stock and payments all run through this code.',
        'A mistake here does not stay on one desk. It is repeated at every checkout in the same second, often at an hour when nobody is watching. And while each change waits its turn, people keep the old workaround in a spreadsheet.'
      ],
      hand: [
        'The request says what somebody wants, rarely what must not happen. A day of questions can go by before the ticket says when it is done.',
        'The price logic has grown over years. One rule sits in the online store, another in the job that sends prices to the tills.',
        'Tests check what the developer thought of. A case that nobody described, such as a store in another time zone, has no test.',
        'The senior engineer reads the changed lines between two other jobs. What the change forgot is not among them.',
        'The business tries it on a test system with one store and today\'s date. Deployment is followed by an hour of watching error messages.'
      ],
      ai: [
        'The agent reads the ticket and the code and writes a plan. It takes the words of the ticket as they stand, also the vague ones.',
        'It writes code and tests and runs them until they pass. A passing test shows that the code matches the ticket, not that the ticket was right.',
        'It catches an exposed password or a slow database query. It has no way to know when a store closes, unless that is written somewhere it reads.',
        'Checkout, payments and inventory always get a human reader, who asks what happens in the shops at the moment the code runs.',
        'The engineering manager weighs the date: what else goes out that week, who is on call, and whether the peak freeze has begun.'
      ],
      example: {
        title: 'Whose midnight?',
        start: 'The site merchandiser wants November prices to switch on by themselves at midnight on Saturday, October 31, instead of somebody pressing a button. The island store runs a 40% evening sale that night, until its own midnight, and it is one hour behind head office.',
        hand: [
          { at: 'Mon Oct 19, 09:00', who: 'ecom_site_merch', text: 'Asks for new prices at midnight, with a first run on October 31.', doc: 'Change request' },
          { at: '10:00', who: 'it_dev', spent: 2, text: 'Writes the ticket: "prices change at 00:00 on the start date".' },
          { at: 'Tue Oct 20', who: 'it_dev', spent: 3, text: 'Reads the price job. It knows one clock, that of head office.' },
          { at: 'Oct 21 to 23', who: 'it_dev', spent: 7, text: 'Writes the scheduler and its tests between other work.' },
          { at: 'Tue Oct 27', who: 'it_sr_dev', spent: 2, text: 'Asks "whose midnight?". The island store would lose its sale at 23:00.' },
          { at: 'Wed Oct 28, 09:00', who: 'it_dev', spent: 1.5, text: 'Gives each store its own time zone, tests and deploys.' },
          { at: '17:00', who: 'it_eng_mgr', spent: 0.5, text: 'Approves the release for the last weekend of October.' }
        ],
        ai: [
          { at: 'Mon Oct 19, 09:00', who: 'ecom_site_merch', text: 'Asks for new prices at midnight, with a first run on October 31.', doc: 'Change request' },
          { at: '10:00', who: 'it_dev', spent: 1.5, text: 'Writes the ticket: "prices change at 00:00 on the start date".' },
          { at: '11:35', who: 'ai', text: 'Plans, codes and tests the scheduler. Every test passes, and its review finds nothing serious.' },
          { at: '14:00', who: 'it_sr_dev', spent: 3, text: 'Reads how prices reach the tills and asks "whose midnight?".' },
          { at: 'Tue Oct 20, 10:00', who: 'it_dev', spent: 2, text: 'Confirms the island sale with the merchandiser, adds store time zones and tries a test till.' },
          { at: '15:00', who: 'it_eng_mgr', spent: 0.5, text: 'Approves the release for the next morning.' },
          { at: 'Wed Oct 21, 09:00', who: 'it_dev', spent: 1, text: 'Deploys and checks the planned switch times of all stores.' }
        ],
        decision: 'The release goes out with one change that nobody had ordered: each store switches at its own midnight. The ticket said midnight and the code did exactly that. Without the question, island shoppers would have paid full price for the last hour of a sale still announced on the door.',
        result: [
          ['Change is live', 'after nine days', 'after two days'],
          ['Island sale', 'full hours', 'full hours']
        ]
      },
      wrong: [
        { what: 'A price is one decimal place off and goes live at night.', seen: 'By a burst of orders for one article before breakfast.', then: 'The article is taken offline, and somebody who may decide it rules on the orders already placed.' },
        { what: 'A change to stock counts lets the online store sell what is not there.', seen: 'When pickers find the shelf empty.', then: 'The release is rolled back, and customer care writes to the buyers affected.' },
        { what: 'A last small fix slips in during the holiday peak.', seen: 'At the busiest checkout hour of the year.', then: 'The peak freeze calendar is enforced, and an exception needs a named person who signs for it.' }
      ],
      words: [
        ['Deploy', 'To put a new version of the code into the running system.'],
        ['Pull request', 'A proposed code change, shown line by line for somebody to check.'],
        ['Scheduler', 'The part that starts a task by itself at a set time.'],
        ['Peak freeze', 'The weeks around the holidays when nothing in the systems may change.']
      ],
      real: [
        {
          who: 'Harvey Norman',
          year: '2015',
          went: 'badly',
          did: 'This retailer\'s New Zealand website showed wrong furniture prices for a big sale from just after midnight until 8 in the morning. Lounge suites went for as little as NZ$103.',
          result: 'The company told 327 customers that it had been an error and offered some of them a NZ$100 voucher in exchange for a refund. The consumer watchdog said it should honor the sales.',
          by: 'SBS News of Australia, with the agency AAP, in October 2015',
          kind: 'press',
          url: 'https://www.sbs.com.au/news/article/harvey-norman-cancels-sales-after-glitch-gave-customers-huge-discounts/95j6r2aba'
        }
      ]
    },

    data_requests: {
      about: [
        'A buyer or planner wants to know something no standard report shows: which towel colors sell only in coastal stores, or how many shoppers came back after the kitchen week. The data analyst turns the question into a query on sales, stock or customer records and sends back numbers with a note.',
        'The number is then acted on: stock is ordered, a budget is set. A wrong one looks exactly like a right one. And when the queue is a week long, people stop asking and build a spreadsheet of their own.'
      ],
      hand: [
        '"Active", "sales" and "last season" each mean several things. Half an hour of email settles what the question is, if the requester answers the same day.',
        'Returns, gift cards and online orders collected in stores sit in different tables. Joined carelessly, one basket counts twice.',
        'The total is held against the weekly report from Finance. A small gap is often one day\'s returns, and finding it can take longer than the query.',
        'A chart, and a note saying what is in and what is out. The note is the part that gets lost when the chart is forwarded.',
        '"And without the clearance items?" The query is opened again, often days later, after the requester has already acted on the first answer.'
      ],
      ai: [
        'It may use only metrics that the analyst has certified, so "net sales" means one thing. A word with two meanings gets whichever was certified for it.',
        'The filters and definitions stand under the number. They are read by whoever wonders about them, which is not everybody.',
        'It can break a change down by store, article or week in the same chat. It does not know what the number is going to be used for.',
        'Which definition counts is agreed with Finance, not guessed. A surprising answer is traced to the rows behind it before anybody repeats it upstairs.',
        'A new filter, a new table or a figure for the lenders is built and tested by hand, then added to what the agent may use.'
      ],
      example: {
        title: 'Three kinds of active customer',
        start: 'On Monday, November 2, the merchandise planner asks how many active customers there are: each is to get a printed spring catalog at €0.90. The print order is due Friday, November 13. Marketing says 31,000, the stores say 86,000 and Finance says 134,000.',
        hand: [
          { at: 'Mon Nov 2, 09:00', who: 'merch_planner', text: 'Asks for the number of active customers.', doc: 'Data request' },
          { at: 'Mon Nov 9, 09:00', who: 'it_data', spent: 0.5, text: 'Reaches the request after a week and asks what the number is for.' },
          { at: '09:30', who: 'it_data', spent: 1, text: 'Finds the customer, order and consent tables and writes the query.', doc: 'Metric definition query' },
          { at: '11:00', who: 'fin_fpa', text: 'Answers that no agreed definition fits a mailing by post.' },
          { at: '11:15', who: 'it_data', spent: 0.75, text: 'Checks against the sales report: bought in 12 months, has an address, allows post.' },
          { at: 'Tue Nov 10, 10:00', who: 'it_data', spent: 0.5, text: 'Sends 97,000 with a chart and a note.', doc: 'Analysis result' },
          { at: '14:00', who: 'it_data', spent: 0.25, text: 'Reruns it without staff accounts when the planner asks. Still about 97,000.' }
        ],
        ai: [
          { at: 'Mon Nov 2, 09:00', who: 'merch_planner', text: 'Asks the AI analyst for the number of active customers.', doc: 'Data request' },
          { at: '09:01', who: 'ai', text: 'Answers 31,000: the certified meaning, an email opened in the last 90 days.' },
          { at: '09:10', who: 'it_data', spent: 0.25, text: 'Is asked to confirm, since 31,000 looks small. Asks what will be sent, and how.' },
          { at: '09:30', who: 'it_data', spent: 0.25, text: 'Asks Finance which definition fits a printed catalog. None does.', doc: 'Metric definition query' },
          { at: '10:15', who: 'it_data', spent: 0.25, text: 'Builds the filter for buyers with an address and consent: 97,000.', doc: 'Analysis result' }
        ],
        decision: 'The planner orders 97,000, which is €87,300. The three numbers were all correct for their own owners and all wrong for a letterbox: 31,000 counted email openers, 86,000 a loyalty card used in a store lately, 134,000 every named buyer, with or without an address. The analyst adds "can be mailed by post" as a metric of its own.',
        result: [
          ['Answer arrives', 'after eight days', 'the same morning'],
          ['Catalogs ordered', '97,000', '97,000']
        ]
      },
      wrong: [
        { what: 'Online orders collected in a store are counted in both channels.', seen: 'When the channels add up to more than the company took in.', then: 'The analyst fixes one rule for where such a sale belongs and reruns what has been sent out.' },
        { what: 'The AI analyst gives a clear number from a feed that stopped on Sunday.', seen: 'When a store that was open shows zero sales.', then: 'The load date is shown with each answer, and stale data is marked as such.' },
        { what: 'A request brings back names and addresses where a count was enough.', seen: 'When the file turns up in somebody\'s mail.', then: 'Personal columns are locked by default, and a list for a mailing goes straight to the mailing house.' }
      ],
      words: [
        ['Query', 'A question put to a database, written in its own language.'],
        ['Certified metric', 'A figure whose formula has been checked and may be quoted.'],
        ['Join', 'Connecting two tables, for instance orders to the customers who placed them.'],
        ['Consent', 'A customer\'s recorded permission to be contacted in a given way.']
      ],
      real: [
        {
          who: 'Twitter',
          year: '2022',
          went: 'badly',
          did: 'This American social media company reported how many daily users could be shown ads. After a 2019 feature let people link their accounts, each linked account was still counted as a separate user.',
          result: 'In April 2022 it admitted having overstated that number by 1.4 million to 1.9 million, depending on the quarter.',
          by: 'TechCrunch, on the company\'s own quarterly report',
          kind: 'press',
          url: 'https://techcrunch.com/2022/04/28/twitter-says-it-overcounted-its-users-over-the-past-3-years-by-as-much-as-1-9m'
        }
      ]
    },

    business_review: {
      about: [
        'The sales week ends on Saturday night. By Monday morning the executives want one pack: sales, margin, stock and online figures against plan and against last year, with a reason for each gap. The strategy and insights analyst builds it from five systems and four departments.',
        'On Monday the pack decides what gets reordered, marked down or left alone. If it arrives late or disagrees with itself, the hour goes to arguing about whose figure is right, and the decision slips a week.'
      ],
      hand: [
        'Each system has its own cut-off and article groups. The online figures count an order when placed, Finance when it ships.',
        'Last year means the same week number, a date range somebody picked once. Holidays that move are not moved with it.',
        'Commentary comes as three lines or three pages, often on Sunday night, and is sometimes written before the figures were final.',
        'Merchandising values margin before supplier rebates, Finance after. Somebody has to find that again and footnote it.',
        'Charts are pasted in one by one. A number corrected late is changed in the table and forgotten in the sentence above it.'
      ],
      ai: [
        'The refresh runs before anybody is up. If one system did not close, its column says so instead of showing last week\'s figure.',
        'It splits each gap by store, category and channel and drafts a sentence. It compares what the template tells it to compare.',
        'Both figures are shown with their sources. Which one is right for the pack is not for the software to choose.',
        'The analyst asks what else differed between the two weeks: weather, a closed store, a holiday, a campaign.',
        'Reordering, cutting prices or waiting is money at risk. The executives decide it, and the minutes record who owns what.'
      ],
      example: {
        title: 'Six percent up, or two percent down',
        start: 'The week of March 23 to 28 brought €4.24 million, 6% more than the same week of 2025. Tableware led. On Monday the Director of Merchandising wants to reorder €180,000 of spring tableware. Easter falls on April 5 this year; last year it was April 20.',
        hand: [
          { at: 'Sun Mar 29, 10:00', who: 'exec_strategy', spent: 4, text: 'Pulls figures from five systems.', doc: 'Weekly sales and margin report' },
          { at: '14:00', who: 'exec_strategy', spent: 3, text: 'Builds the comparisons: €4.24 million against €4.00 million.' },
          { at: '18:00', who: 'exec_strategy', spent: 1.5, text: 'Chases the commentary. Merchandising writes that spring has landed.', doc: 'Category commentary' },
          { at: 'Mon Mar 30, 06:00', who: 'exec_strategy', spent: 2, text: 'Reconciles two margin figures.' },
          { at: '08:55', who: 'exec_strategy', spent: 1.5, text: 'Sends the pack with "up 6%" on page one.', doc: 'Weekly business review pack' },
          { at: '09:40', who: 'ceo', text: 'Approves the €180,000 reorder.' }
        ],
        ai: [
          { at: 'Sun Mar 29, 05:00', who: 'ai', text: 'Refreshes the figures and drafts: up 6%, led by tableware.' },
          { at: '05:05', who: 'ai', text: 'Flags two margin figures that disagree, with their sources.' },
          { at: '10:00', who: 'exec_strategy', spent: 1, text: 'Settles the margin figures and reads the draft.' },
          { at: '11:00', who: 'exec_strategy', spent: 2, text: 'Sets the week against April 7 to 12, 2025, equally close to Easter: €4.33 million.' },
          { at: '16:00', who: 'exec_strategy', spent: 1, text: 'Sends the pack with both comparisons on page one.', doc: 'Weekly business review pack' },
          { at: 'Mon Mar 30, 09:40', who: 'ceo', text: 'Holds the reorder until the week after Easter.' }
        ],
        decision: 'No reorder yet. Against the calendar week, sales are up 6%. Against the week that stood equally far from Easter, they are down about 2%, and tableware is down too: people bought for the holiday table earlier because the holiday came earlier. A reorder of €180,000 would have arrived after the table had been cleared.',
        result: [
          ['Pack reaches the executives', 'Monday 08:55', 'Sunday 16:00'],
          ['Tableware reorder', '€180,000 placed', 'on hold']
        ]
      },
      wrong: [
        { what: 'The drafted commentary explains a jump with a cause that did not happen.', seen: 'When a store manager says the promotion never reached that store.', then: 'The sentence is struck, and the analyst checks causes with the department before they go in.' },
        { what: 'An action is agreed on Monday and nobody does it.', seen: 'The same item is back two weeks later.', then: 'Every action gets a single name and a deadline, and the assistants ask before Friday.' },
        { what: 'Stock is counted at the selling price in one table and at cost in another.', seen: 'When weeks of cover do not fit the order book.', then: 'The pack states the basis under each table, and Finance rules which one is used.' }
      ],
      words: [
        ['Commentary', 'The short written reason that goes with each figure in the pack.'],
        ['Margin', 'What is left of a sale after paying for the goods.'],
        ['Weeks of cover', 'How long the stock would last at the present rate of sale.'],
        ['Markdown', 'A lasting price cut to get goods sold.']
      ],
      real: [
        {
          who: 'British Retail Consortium',
          year: '2026',
          went: 'mixed',
          did: 'This British trade body reports retail sales every month against the year before. In 2026 Easter shopping fell in March, while in 2025 it had fallen in April.',
          result: 'April 2026 showed a drop of 3%. Taken together, March and April were 1.5% up. Its chief executive said the April fall was largely driven by Easter, and that weak consumer confidence played a part too.',
          by: 'British Retail Consortium, in its sales report of May 2026',
          kind: 'study',
          url: 'https://brc.org.uk/news-and-events/news/corporate-affairs/2026/ungated/uncertainty-hits-retail-sales/'
        }
      ]
    },

    lease_review: {
      about: [
        'Each store sits in somebody else\'s building. When a lease nears a renewal option, a break date or its end, the real estate manager reads it with every amendment, sets rent and charges against what the store earns, and recommends: renew, renegotiate or leave. The CFO and the CEO decide.',
        'The dates in it are unforgiving. A notice that arrives one day after the last day is usually treated as no notice at all. And a clause signed years ago can cost money in ways that nobody who signed it had in mind.'
      ],
      hand: [
        'The lease is in a cabinet, the third amendment in somebody\'s mail. A side letter that moved a date is easily missed.',
        'Notice periods, how a notice must be delivered, repair duties, the rent formula. The definitions at the front change the meaning of everything behind them.',
        'Only what has a column gets typed. A turnover rent becomes "6% above €3 million", without the sentence that says of what.',
        'Rent and common area charges against three years of sales and profit. The landlord\'s yearly statement of charges is often taken as it comes.',
        'One recommendation with its dates on top. The committee meets rarely enough that a missed meeting can mean a missed notice.'
      ],
      ai: [
        'It reads every page and quotes the clause beside each term. Where an amendment contradicts the lease, it shows both.',
        'The last day for notice goes into the register with reminders, counted back from the clause. A person confirms it once against the paper.',
        'It sets rent against the sales in the store profit report. It does not know which sales the company has been reporting to the landlord.',
        'The manager opens each quoted clause, compares it with what actually happens in the store, and then talks to the landlord.',
        'Outside counsel reads the lease before anything is signed or admitted. Staying, leaving or paying up is a decision about years of money.'
      ],
      example: {
        title: 'The sales the landlord never saw',
        start: 'The lease of the Tessmar Quay store ends on June 30, 2027. To renew, notice must reach Quennby Estates by September 30, 2026. Rent is €180,000 a year plus 6% of gross sales above €3 million. Last year the tills took €3.4 million.',
        hand: [
          { at: 'Mon Sep 7', who: 'exec_realestate', spent: 1.5, text: 'Finds the lease and three amendments.' },
          { at: 'Tue Sep 8', who: 'exec_realestate', spent: 3, text: 'Reads 80 pages. Gross sales include goods "ordered or delivered at or from the premises".' },
          { at: 'Wed Sep 9', who: 'exec_realestate', spent: 1, text: 'Types the terms and the date of September 30 into the register.' },
          { at: 'Thu Sep 10', who: 'exec_realestate', spent: 2.5, text: 'Finds store sales of €4 million, but €3.4 million in the statements to Quennby.', doc: 'Store profitability report' },
          { at: 'Tue Sep 15', who: 'exec_realestate', spent: 2, text: 'Writes that online orders picked up in the store were never reported.', doc: 'Lease review memo' },
          { at: 'Tue Sep 22', who: 'cfo', text: 'Takes it to the CEO and outside counsel.' }
        ],
        ai: [
          { at: 'Mon Sep 7, 08:00', who: 'ai', text: 'Reads lease and amendments, enters September 30 and quotes the sales clause.' },
          { at: '08:10', who: 'ai', text: 'Drafts the memo: rent paid, €204,000, is 5.1% of €4 million sales.' },
          { at: 'Tue Sep 8, 09:00', who: 'exec_realestate', spent: 1.5, text: 'Checks the clauses: on €4 million of sales the rent should be €240,000, not €204,000.' },
          { at: '11:00', who: 'exec_realestate', spent: 0.5, text: 'Compares the statements: pickup orders, €600,000 last year, were left out.', doc: 'Lease review memo' },
          { at: 'Wed Sep 16', who: 'cfo', text: 'Decides with the CEO, after outside counsel has read the lease, to tell Quennby and pay.' },
          { at: 'Thu Sep 17, 14:00', who: 'exec_realestate', spent: 2, text: 'Tells Quennby, as decided, and offers to renew for a slightly higher base rent without counting pickup orders.', doc: 'Counteroffer' }
        ],
        decision: 'Marlow & Finch tells Quennby Estates and pays the €104,000 it underpaid over four years, €36,000 of it last year; counsel holds that the clause covers pickup orders. It gives notice before September 30, so the option is safe, and offers a slightly higher base rent for leaving such orders out from July 2027. Staying silent would have left a debt growing with every order.',
        result: [
          ['Sales clause and date on the desk', 'after two days', 'within minutes'],
          ['Unreported sales found', 'Sep 10', 'Sep 8']
        ]
      },
      wrong: [
        { what: 'The notice goes by email although the lease demands registered mail.', seen: 'When the landlord answers that no notice was received in time.', then: 'Counsel looks for a way out. From then on the register records how each notice must be sent.' },
        { what: 'An amendment moved the dates and the register still shows the old ones.', seen: 'At the next review, or when the landlord mentions it.', then: 'Every register entry is checked against the latest signed paper, not against the first lease.' },
        { what: 'Common area charges include a roof that the landlord has to pay for.', seen: 'When somebody reads the yearly statement line by line.', then: 'The manager disputes the line in writing within the time the lease allows.' }
      ],
      words: [
        ['Turnover rent', 'Extra rent that rises with the shop\'s sales, at a set percentage.'],
        ['Renewal option', 'The tenant\'s right to extend the lease if it says so in time.'],
        ['Break date', 'A day on which one side may end the lease early.'],
        ['Common area charges', 'The tenant\'s share of running what all tenants use.']
      ],
      real: [
        {
          who: 'John Lewis',
          year: '2026',
          went: 'mixed',
          did: 'The owners of the Brent Cross shopping center in London asked the High Court whether orders collected at this British retailer\'s store there count toward its turnover rent. The lease was agreed in 1979.',
          result: 'The rent is 0.75% of gross receipts above £4 million and one percent past £10 million. John Lewis argues that such a sale happens when the goods leave its distribution center. The case was reported as open in April 2026.',
          by: 'Retail Gazette, April 2026',
          kind: 'press',
          url: 'https://www.retailgazette.co.uk/blog/2026/04/john-lewis-sued-by-brent-cross-owner-in-click-and-collect-rent-row/'
        }
      ]
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
