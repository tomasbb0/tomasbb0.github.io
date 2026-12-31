/* The workflows of Driftwood Car Rental (carrental) in depth: what happens in each step, one invented case from start
   to finish, what goes wrong, the words, and documented cases of real organizations.
   js/ui/workflows.js loads this file when the first workflow of the company is opened.
   Format and rules: handoff/cases/WRITING.md. Sources of the real cases: handoff/cases/SOURCES-carrental.md.
   Check: node tools/test-cases.js carrental */
(function (root) {
  root.ORGSIM_CASES = root.ORGSIM_CASES || {};
  root.ORGSIM_CASES['carrental'] = {
    return_inspection: {
      about: [
        'A renter pulls into the return lane and wants to leave. A check-in agent has a few minutes to say what state the car came back in: new marks, mileage, fuel, anything broken. That note closes the rental agreement, sends the car to cleaning and is the only proof if somebody has to pay.',
        'A scratch that nobody sees tonight is found by the next agent, when the car has already been out again. Then nobody can say who did it. Or the wrong renter is asked to pay, which is worse than losing the money.'
      ],
      hand: [
        'Under floodlights and in rain, a wet door hides a long scratch and a dark wheel hides almost anything. The bottom of the wheels and bumpers gets the fewest looks, because it means crouching.',
        'The diagram is a small car outline with circles and letters from checkout. A circle on the rear door can mean one scratch or three, and nobody drew the wheels.',
        'The handheld accepts whatever is typed. Fuel is read off a needle in eighths, and a renter who says the tank was not full at pickup cannot be answered from the number alone.',
        'The signature has to be taken now. Once the renter has left for the flight, the report says "found after return", and that is far harder to charge.',
        'Closing the agreement fixes the bill and releases the car to the wash. After washing, any mark could be from the wash bay.'
      ],
      ai: [
        'Cameras under an arch take the whole car in seconds, including glass, tires and underbody. They see the outside only, and they see it as it is: wet, dirty or clean.',
        'Each panel is set against the exit scan of this rental. A raindrop, a leaf or a smear can be boxed as a new mark, so a box is a place to look and not a finding.',
        'Mileage and fuel come from the car itself, so nobody argues about a needle. If the car has not sent its data, the agent reads the dashboard.',
        'The agent walks to every orange box and touches it. Only an agent may put a mark on a damage report, because the report leads to a charge on somebody\'s card.',
        'Seats, smell, a forgotten passport: no arch sees them. The renter is shown the two photos side by side while still standing there.'
      ],
      example: {
        title: 'Two orange boxes and one cloth',
        start: 'On Tuesday, September 8, at 22:40, Delia Vantongeren returns a compact SUV at the airport branch in steady rain. The right rear wheel has a fresh curb scrape, about €140 to refinish. The car is booked out again in the morning.',
        hand: [
          { at: 'Tue Sep 8, 22:40', who: 'sh_returner', text: 'Stops in the return lane, keys in hand, shuttle leaving soon.', doc: 'Returned vehicle and keys' },
          { at: '22:41', who: 'lot_checkin', spent: 4, text: 'Walks around with a flashlight. The doors are streaming and the wheel is in shadow.' },
          { at: '22:45', who: 'lot_checkin', spent: 2, text: 'Compares with the checkout diagram and marks nothing.' },
          { at: '22:47', who: 'lot_checkin', spent: 2, text: 'Keys in mileage and six eighths of fuel.' },
          { at: '22:49', who: 'lot_checkin', spent: 1, text: 'Closes the agreement and sends the car to cleaning.', doc: 'Final rental invoice' },
          { at: 'Thu Sep 10, 17:05', who: 'lot_checkin', text: 'At the next return, sees the scrape. That renter shows a photo of it taken at pickup on Wednesday.' }
        ],
        ai: [
          { at: 'Tue Sep 8, 22:40', who: 'sh_returner', text: 'Drives through the scanner arch and stops in the return lane.', doc: 'Returned vehicle and keys' },
          { at: '22:41', who: 'ai', text: 'Boxes two new marks: a small dent on the right rear door and a scrape on the wheel below it.' },
          { at: '22:41', who: 'ai', text: 'Reads mileage and fuel from the car and prepares the agreement for closing.' },
          { at: '22:42', who: 'lot_checkin', spent: 2, text: 'Wipes the door with a cloth: the dent is a drop of water. The scrape is bare metal.', doc: 'Return damage report' },
          { at: '22:44', who: 'lot_checkin', spent: 1, text: 'Looks inside and shows Delia Friday\'s exit photo of a clean wheel. Delia remembers the hotel curb and signs.' }
        ],
        decision: 'Only the wheel goes on the damage report. The door "dent" is removed by the check-in agent, who can do what the scanner cannot: wipe it and look again. Delia is told tonight, with both photos, and the damage team sets the price.',
        result: [
          ['Wheel scrape found', 'two days later, by chance', 'before Delia left'],
          ['Who can be asked to pay', 'nobody', 'Delia, with both photos'],
          ['Water drop read as a dent', 'no such risk', 'cleared in two minutes']
        ]
      },
      wrong: [
        { what: 'Dirt, a shadow or water is boxed as damage and the box goes straight onto a bill.', seen: 'The renter asks for the photo and there is nothing to see in it.', then: 'The charge is refunded, and no flagged mark is billed again without an agent\'s check of the car itself.' },
        { what: 'The exit scan was never taken, for example because the car left by a gate without an arch.', seen: 'The return scan has nothing from this rental to be compared with.', then: 'The agent falls back on the diagram and photos from checkout, and old scans are not treated as proof.' }
      ],
      words: [
        ['Exit scan', 'The photos taken as the car leaves, against which the return is compared.'],
        ['Underbody', 'The underside of the car, which nobody sees on a walk-around.'],
        ['Damage report', 'The signed list of new marks, with photos, on which a later charge rests.'],
        ['Curb scrape', 'Damage to a wheel rim from touching the edge of the pavement.']
      ],
      real: [
        {
          who: 'Hertz',
          year: '2026',
          went: 'mixed',
          did: 'This large US car rental company has scanned returned cars with AI cameras since 2024 and says people monitor the scanners and review queries about charges.',
          result: 'It reports 8.2 million scans, over 98% with no billable damage. A US senator challenged the fairness in December 2026, citing complaints about damage too small to see and high fees. Hertz said it would respond.',
          by: 'Reuters, in Carrier Management, December 2026',
          kind: 'press',
          url: 'https://www.carriermanagement.com/news/2026/12/11/294708.htm'
        }
      ]
    },

    turnaround: {
      about: [
        'A checked-in car is dirty and short of fuel, and somebody has reserved one like it for a set time. The fleet planner decides which car is washed next, the service and preparation agents refuel, clean and check it, and it ends on the ready line with its keys hung and its status updated.',
        'The wrong order shows at the counter. A clean car of a group nobody needs before tomorrow stands on the line, while a family waits for the one still parked in the return lane with sand in the footwells.'
      ],
      hand: [
        'The planner walks the lane and judges dirt through the windows: dog hair, sand, a sticky cup holder. A car returned after the walk is missed until the next one.',
        'Reservations name a car group and never a car. Retired cars waiting for sale look like any other and must not reach the ready line.',
        'The radio is shared, and an order given while a vacuum runs is heard by nobody. The planner learns that a car is done by walking past it.',
        'Washing, vacuuming and the fuel run are where the minutes go. A smell or a stain found now can take a car out of the day.',
        'A car parked but not updated is invisible to the counter. Keys in a pocket are the classic reason a ready car is not rented.'
      ],
      ai: [
        'Each car shows up in the queue with where it stands and how much fuel or charge it has. A car that sends no data still needs somebody to look.',
        'The queue follows pickup times and groups that are running short. Who always comes early and what a car smells like are not in its data.',
        'The next job arrives on the handheld with its due time, and the counter sees when the car will be ready. That time is a promise made from the plan.',
        'The work by hand is the same as before. The agent is the first to open the doors and can stop the job with one note and a photo.',
        'The supervisor moves cars for a late flight, a regular guest or two people out sick. Only the supervisor can take a promised car away from one booking and give it to another.'
      ],
      example: {
        title: 'The 16:30 car that smelled of cigars',
        start: 'On Friday, July 17, Bodo Vandrell is due at 16:30 for a compact SUV, traveling with two children. The only one in the return lane came in at 14:50. It looks fine through the window, and somebody has smoked in it.',
        hand: [
          { at: 'Fri Jul 17, 14:55', who: 'lot_planner', spent: 5, text: 'Walks the lane and marks the compact SUV as lightly soiled.' },
          { at: '15:00', who: 'lot_planner', spent: 3, text: 'Checks reservations and puts it first, for 16:30.' },
          { at: '15:03', who: 'lot_planner', spent: 2, text: 'Radios the wash bay.', doc: 'Turnaround job' },
          { at: '15:30', who: 'lot_prep', spent: 20, text: 'Refuels, washes and vacuums with all doors open in the wind. Nobody sits inside.' },
          { at: '15:55', who: 'lot_service', spent: 4, text: 'Parks it, hangs the keys and sets it ready.' },
          { at: '16:35', who: 'sh_renter', text: 'Opens the door, says somebody smoked in there and waits 40 minutes for another car.' }
        ],
        ai: [
          { at: 'Fri Jul 17, 14:50', who: 'ai', text: 'Puts the SUV first in the queue: compact SUV, due 16:30, fuel at half.' },
          { at: '15:05', who: 'lot_prep', spent: 2, text: 'Opens the door, smells smoke, finds ash in the cup holder and sends a photo.', doc: 'Special cleaning fee report' },
          { at: '15:07', who: 'lot_sup', spent: 2, text: 'Pulls the car and moves up a compact SUV booked for Saturday.' },
          { at: '15:08', who: 'ai', text: 'Sends the new job to the handheld and shows the counter a ready time of 15:45.' },
          { at: '15:30', who: 'lot_prep', spent: 18, text: 'Refuels, washes and checks the second SUV.', doc: 'Wash order' },
          { at: '15:45', who: 'lot_service', spent: 3, text: 'Parks it on the ready line with its keys.' }
        ],
        decision: 'The supervisor gives Bodo the Saturday car and holds the smoky one for an overnight treatment, because airing usually does not get smoke out of seats. Saturday has a whole night to be covered, and 16:30 had none. The photos go to billing, which decides on the €150 cleaning fee.',
        result: [
          ['Smoke found', 'by the renter, at 16:35', 'at 15:05, before washing'],
          ['Renter waits', '40 min', 'none'],
          ['Photos for the cleaning fee', 'none, car already rented out', 'on file before washing']
        ]
      },
      wrong: [
        { what: 'The queue gives a ready time that the wash bay cannot keep, after a breakdown or with one person missing.', seen: 'The counter tells renters 15:45 and the car is not there at 16:00.', then: 'The supervisor changes the order by hand and tells the counter which promises no longer hold.' },
        { what: 'A car on the sale list is washed and parked on the ready line.', seen: 'The buyer\'s truck arrives and the car is out on rent.', then: 'The planner holds back every unit on the collection notice and swaps the renter to another car.' }
      ],
      words: [
        ['Ready line', 'The row of spaces holding cars that can be handed to a renter now.'],
        ['Car group', 'A class of similar cars that a renter books instead of one exact car.'],
        ['Wash bay', 'The place on the lot where cars are washed and vacuumed.'],
        ['Turnaround', 'Everything between the return of a car and its next handover.']
      ],
      real: [
        {
          who: 'Avis Budget Group',
          year: '2026',
          went: 'well',
          did: 'This US car rental group connected its fleet data across airport and local sites, so that field staff see where each car is and what it needs.',
          result: 'In pilot markets, cars returned to service faster and the share out of service fell by around 40%. In the first year, teams made more than 30 million vehicle scans.',
          by: 'PwC, the consultancy that ran the rollout, August 2026',
          kind: 'vendor',
          url: 'https://www.pwc.com/us/en/library/case-studies/avis-budget-group-field-operations.html'
        }
      ]
    },

    checkin: {
      about: [
        'A renter arrives with a booking. A rental sales agent checks the license, ID and card, offers cover and extras, blocks a deposit, has the agreement signed and hands over a key. After that the company has a car worth tens of thousands of euros on the road in the hands of whoever that paper names.',
        'Flights land in groups, so the queue comes all at once and the checks are what gets hurried. A license missed, or a driver nobody asked about, costs nothing until the day of a crash.'
      ],
      hand: [
        'Is the name on the booking, license and card the same, is the license expired, has the holder held it long enough? A good forgery passes a glance.',
        'The same name, address and license number that the booking site often already has, typed again with the renter watching. A wrong digit surfaces when a fine cannot be passed on.',
        'Excess, fuel terms and extras, in the renter\'s second or third language. The question whether anybody else will drive is easy to skip with a line waiting.',
        'The deposit fails on some debit cards, and then the manager has to approve an override. The renter signs what few have read.',
        'The booking is for a car group, so the agent picks whatever is ready. If nothing is, the renter waits at the counter.'
      ],
      ai: [
        'The phone checks the license for signs of forgery and compares the face with the photo on it. It shows who the booker is, not who will sit behind the wheel.',
        'Extras are offered on the screen. An extra driver can be added there, but only if the renter thinks of it.',
        'The deposit is blocked and the signed agreement stored before arrival. The signature covers the drivers named in it and nobody else.',
        'Failed checks, drivers under 25, debit cards and upgrade wishes land with a person, who sees what failed and why.',
        'The last human look. The gate agent asks who is driving and compares the face with the agreement, then records mileage and fuel.'
      ],
      example: {
        title: 'The right license in the passenger seat',
        start: 'On Friday, May 22, Bruno Verhaege picks up a station wagon for four days, to Tuesday. Bruno\'s license is genuine and has been checked. A friend, Dieter Vos, is going to do the driving and is on no paper at all. The excess is €950.',
        hand: [
          { at: 'Fri May 22, 17:05', who: 'sh_renter', text: 'Bruno reaches the counter alone while Dieter waits outside with the bags.', doc: 'Driver license and payment card' },
          { at: '17:06', who: 'counter_agent', spent: 3, text: 'Finds the booking and checks license, ID and card by eye.' },
          { at: '17:09', who: 'counter_agent', spent: 3, text: 'Types the license and address into the system.' },
          { at: '17:12', who: 'counter_agent', spent: 4, text: 'Explains cover and fuel. With nine people waiting, skips the question about other drivers.' },
          { at: '17:16', who: 'counter_agent', spent: 3, text: 'Blocks the deposit, prints and collects the signature.', doc: 'Rental agreement' },
          { at: '17:19', who: 'counter_agent', spent: 1, text: 'Hands Bruno the key. Dieter drives off.' },
          { at: 'Sun May 24, 14:30', who: 'sh_renter', text: 'Reports that Dieter has clipped a post. The cover does not apply to an unnamed driver.' }
        ],
        ai: [
          { at: 'Fri May 22, 09:10', who: 'ai', text: 'Checks Bruno\'s license and selfie, offers cover, blocks the deposit and stores the agreement.', doc: 'Rental agreement' },
          { at: '17:10', who: 'counter_gate', spent: 2, text: 'Sees Dieter in the driver\'s seat, asks for a name and holds the car.' },
          { at: '17:12', who: 'counter_agent', spent: 3, text: 'Checks Dieter\'s license, adds a second driver for €36 and has both sign.', doc: 'Driver license and payment card' },
          { at: '17:16', who: 'counter_gate', text: 'Opens the gate and records unit, mileage and fuel.', doc: 'Checkout record' }
        ],
        decision: 'The gate agent does not let the car out until Dieter is on the agreement. This is not suspicion of Dieter: cover counts only for named drivers, and without the line Bruno would pay for Dieter\'s mistakes. The €9 a day is Bruno\'s choice; the alternative is that Bruno drives.',
        result: [
          ['Who was allowed to drive', 'only Bruno, and Dieter did', 'both, checked'],
          ['A damaged post on Sunday', 'Bruno pays all of it', 'excess of €950 at most'],
          ['Extra for the second driver', 'never offered', '€36 for four days']
        ]
      },
      wrong: [
        { what: 'A genuine license fails the phone check because of glare, a worn photo or a format the system has not learned.', seen: 'A renter who was told the check was done is stopped at the gate.', then: 'An agent looks at the card itself and decides, and notes why the automatic result was overruled.' },
        { what: 'A forged license passes, and the car does not come back.', seen: 'At the return date, when the phone number on the booking is dead.', then: 'The branch manager gathers the file, reports to the police and sends the check supplier the images.' }
      ],
      words: [
        ['Excess', 'The most a renter with cover still pays for damage to the car.'],
        ['Deposit', 'An amount blocked on the card as security until the car is back.'],
        ['Additional driver', 'A second person named in the agreement and allowed to drive.'],
        ['Rental agreement', 'The signed contract for this car, these dates and these drivers.']
      ],
      real: [
        {
          who: 'Enterprise',
          year: '2025',
          went: 'mixed',
          did: 'This US car rental company, through EAN Holdings, looked at a renter\'s license card, found it valid and saw no sign of impairment. The renter was barred from driving without an alcohol lock, struck a pedestrian and was arrested for drunk driving.',
          result: 'A Connecticut appeals court held that the company owed no database check: the state law asked only for a look at a valid, unexpired card.',
          by: 'Connecticut Appellate Court, reported by Insurance Journal, July 2025',
          kind: 'court',
          url: 'https://www.insurancejournal.com/news/east/2025/07/25/833221.htm'
        }
      ]
    },

    extension: {
      about: [
        'A renter calls or walks in: three more days, please, or something is wrong with the car. A rental sales agent finds the open agreement, checks whether the car is promised to somebody else, prices the new dates, amends the contract and takes a new card authorization. A faulty car has to be exchanged.',
        'An extension agreed and not keyed leaves a car that looks overdue. A fault not asked about stays on the road, and every extra day on it is a day the company has signed for.'
      ],
      hand: [
        'The call waits behind the renters standing at the counter. The agreement is found by name or plate, and a renter often has neither the number nor the paper.',
        'The system shows bookings by car group, so whether this very car is needed takes a look at the day plan and sometimes a call to capacity planning.',
        'The new days are priced at today\'s rate, not the rate booked weeks ago, and the difference has to be explained on the phone.',
        'The card needs a fresh authorization. If it fails, the agreement must not show the new date, and the renter needs a second call.',
        'A replacement is picked from what stands ready. The old car needs a note for the workshop, or it is rented out again with the same fault.'
      ],
      ai: [
        'It checks who is calling and whether the car is free for the new dates. It asks every time whether anything is wrong with the car.',
        'Inside the rules it quotes, amends and reauthorizes in one conversation. A car that is overdue or needed for another booking it may not extend.',
        'It can reserve a replacement and notify the workshop. It cannot tell from a description whether a warning light is harmless, so it does not say that driving on is fine.',
        'The agent checks the car coming back and hands over the other one. The workshop gets the fault in the renter\'s words.',
        'Whether an exchange or upgrade costs anything, and what to do when the group is sold out, is the branch manager\'s call.'
      ],
      example: {
        title: 'The tire light that came with the extension',
        start: 'On Tuesday, September 29, at 16:00, Daphne Birkeland asks to keep a compact hatchback until Friday, at €54 a day. It is due back at 18:00. A tire warning light has been on since Monday, and Daphne has not thought it worth mentioning.',
        hand: [
          { at: 'Tue Sep 29, 16:00', who: 'sh_renter', text: 'Calls and asks for three more days.', doc: 'Extension request' },
          { at: '16:06', who: 'counter_agent', spent: 2, text: 'Finds the open agreement between two renters at the counter.' },
          { at: '16:08', who: 'counter_agent', spent: 4, text: 'Checks that the car is free until Friday.', doc: 'Availability check' },
          { at: '16:12', who: 'counter_agent', spent: 4, text: 'Quotes €162 and explains the rate.' },
          { at: '16:16', who: 'counter_agent', spent: 5, text: 'Amends the agreement and authorizes the card. Nobody asks about the car.', doc: 'Amended rental agreement' },
          { at: 'Wed Sep 30, 12:10', who: 'sh_renter', text: 'Calls from a highway shoulder with a flat tire.' }
        ],
        ai: [
          { at: 'Tue Sep 29, 16:00', who: 'ai', text: 'Verifies Daphne, finds the car free, then asks whether anything is wrong with it.' },
          { at: '16:02', who: 'ai', text: 'Hears about an orange tire light that came back after adding air. Reserves a replacement and notifies the workshop.' },
          { at: '16:03', who: 'counter_bm', spent: 1, text: 'No charge for the exchange. The hatchbacks are all out, so Daphne gets a sedan at the old rate.' },
          { at: '17:30', who: 'counter_agent', spent: 3, text: 'Checks the returned car, hands over the sedan and extends to Friday.', doc: 'Amended rental agreement' },
          { at: '17:35', who: 'counter_sr', spent: 1, text: 'Sends the fault to the workshop, which finds a screw in the tire.', doc: 'Vehicle exchange form' }
        ],
        decision: 'The extension is granted on a different car. A light that returns after adding air usually means that air is getting out, and nobody can see why over the phone. The sedan costs Daphne nothing extra, because the fault is the company\'s and no hatchback is free.',
        result: [
          ['The tire', 'flat on the highway, Wednesday', 'screw found Tuesday evening'],
          ['Car Daphne drives', 'the same hatchback', 'a sedan at the same €54'],
          ['Extension confirmed', 'after 16 min', 'at the 17:30 exchange']
        ]
      },
      wrong: [
        { what: 'The extension is agreed on the phone and never reaches the system.', seen: 'The next morning, on the overdue list, under the name of a renter who did everything right.', then: 'Every contact is checked before anything goes to the renter or the police, and the agent who took the call keys it.' },
        { what: 'The chat agent extends a car that somebody else has booked for Wednesday morning.', seen: 'At the counter, when the booked renter arrives and the space is empty.', then: 'The renter who booked it gets a car of a higher group, and the check against upcoming reservations is fixed.' }
      ],
      words: [
        ['Authorization', 'A hold on the card for an amount, before any money is taken.'],
        ['Agreement amendment', 'A change to the signed contract, here a new return date and total.'],
        ['Vehicle exchange', 'Swapping the rented car for another while the same rental goes on.']
      ],
      real: [
        {
          who: 'New Zealand Disputes Tribunal',
          year: '2025',
          went: 'mixed',
          did: 'This small claims body heard a tourist whose hire firm had refused a replacement after a crash minutes after pickup, on the wrong side of the road. The firm feared for other road users. The tourist had paid for 20 days in advance.',
          result: 'The tribunal found the refusal reasonable but the contract silent on prepaid days, and awarded 1,293 New Zealand dollars for the 19 unused days.',
          by: 'The tribunal\'s decision, reported by NZME on Newstalk ZB, March 2025',
          kind: 'court',
          url: 'https://www.newstalkzb.co.nz/news/national/tourist-wins-1200-rental-refund-after-driving-on-wrong-side-of-road-crashing-and-being-refused-replacement-car'
        }
      ]
    },

    overdue: {
      about: [
        'When a return time passes and no car has been booked back in, a senior rental sales agent works out why. Most renters are stuck in traffic, have missed a flight or think they extended. The agent reaches them, charges the extra days, and at the far end hands a file to the police.',
        'The list says only that the system has no return. Nothing in it shows that the renter kept the car. A company that treats the two as the same ends up demanding money, or an arrest, from somebody who did nothing wrong.'
      ],
      hand: [
        'The list is run once a morning, so a car due at 10:00 is first looked at the next day. Many numbers are foreign, and nobody picks up.',
        'Extensions agreed by phone, payments taken at another desk and keys dropped after hours may all be missing from the record. The agent has to ask around.',
        'The daily rate runs on as long as the agreement is open. Every day charged in error has to be refunded later.',
        'The letter names a date, the running charge and the consequence. Where a car has a tracker, the capacity planner can read its last position; where it has none, nobody can.',
        'Weeks can pass before this is allowed. Once a patrol has the plate, a mistake is hard to call back, and the next renter of that car may be the one who is stopped.'
      ],
      ai: [
        'A text and a call go out within minutes, in the renter\'s language. Silence is noted and is not read as bad faith.',
        'Money and new date are booked at once. The gap in which a promise gets lost on a sticky note closes.',
        'Everything for the decision sits together. A position on a map tells where the car is, not who has it or whether it was handed back.',
        'The manager looks for the thing the system missed: a key, a payment, a promise. Only then does a demand leave the company.',
        'Two managers read the whole record, one after the other. No software and no single person can start a police report.'
      ],
      example: {
        title: 'Overdue on the list, parked in the lot',
        start: 'A station wagon rented to Benicio Duarte at €68 a day is due at Lisbon airport on Monday, June 15, at 10:00. Benicio flew home early and left it at 05:30, key in the after-hours key box. The key slid behind the liner of the box.',
        hand: [
          { at: 'Tue Jun 16, 08:30', who: 'counter_sr', spent: 8, text: 'Finds it on the overdue list, phones and texts. No answer.', doc: 'Overdue rental list' },
          { at: '08:40', who: 'counter_sr', spent: 6, text: 'Looks for an extension or payment and finds none.' },
          { at: 'Wed Jun 17, 09:00', who: 'counter_sr', spent: 4, text: 'Charges the extra days to the card and logs the contact attempts.' },
          { at: 'Thu Jun 18, 09:15', who: 'counter_sr', spent: 12, text: 'Sends a formal demand, then asks where the car is.', doc: 'Return reminder' },
          { at: '11:00', who: 'rev_capacity', text: 'Answers that the car has stood in the airport lot since Monday 05:30.', doc: 'Vehicle location request' }
        ],
        ai: [
          { at: 'Mon Jun 15, 10:01', who: 'ai', text: 'Texts and calls Benicio, offering to extend.', doc: 'Return reminder' },
          { at: '10:30', who: 'ai', text: 'No answer. Puts the agreement, the contacts and the location, the airport lot since 05:30, into one file.', doc: 'Overdue case file' },
          { at: '14:00', who: 'counter_bm', spent: 5, text: 'Reads the file and sees a car that has not moved since before it was due.' },
          { at: '14:05', who: 'counter_bm', spent: 4, text: 'Finds the car, opens the key box and pulls the key from behind the liner.' },
          { at: '14:09', who: 'counter_bm', spent: 3, text: 'Closes the agreement as returned at 05:30 and writes to Benicio.' }
        ],
        decision: 'Nothing extra is charged and no demand is sent. The location alone would not have closed the agreement: a car in the lot is not proof that the renter gave it back. A key in the company\'s own key box is. The box gets a new liner.',
        result: [
          ['Car found', 'Thursday, three days late', 'Monday afternoon'],
          ['Wrongly charged to Benicio', '€204, to be refunded', 'nothing'],
          ['Wagon back on rent', 'Friday at the earliest', 'Monday evening']
        ]
      },
      wrong: [
        { what: 'An extension agreed at a desk or on the phone was never keyed.', seen: 'The renter answers the demand with a text message or a card receipt that shows the new date.', then: 'The demand is withdrawn, the days are repriced and, if the police were told, the report is taken back in writing the same day.' },
        { what: 'The tracker shows an old position because the unit has lost power or signal.', seen: 'Somebody drives to the address and finds no car.', then: 'The time of the last signal goes into the file, and the location is not treated as current.' }
      ],
      words: [
        ['Overdue list', 'The cars with no booked return although the agreed time has passed.'],
        ['Return demand', 'A formal letter asking for the car by a date, with the consequences.'],
        ['Telematics', 'A unit in the car that reports position, mileage and fuel.'],
        ['Key box', 'A locked drop slot where renters leave keys outside opening hours.']
      ],
      real: [
        {
          who: 'Hertz',
          year: '2022',
          went: 'badly',
          did: 'Customers of this US rental company said that it had reported them to the police for theft although they had done nothing wrong. Many had called to extend, and the extensions never properly reached its computer systems.',
          result: 'Some customers were arrested or jailed. In December 2022 the company said it would pay $168 million to settle the claims of 364 people.',
          by: 'NPR, December 2022, on the company\'s announcement and the lawsuits',
          kind: 'press',
          url: 'https://www.npr.org/2022/12/06/1140998674/hertz-false-accusation-stealing-cars-'
        }
      ]
    },

    maintenance_wo: {
      about: [
        'A car reaches its service mileage, shows a fault code or is named in a recall. The junior repair manager finds a day when nobody has booked it, blocks it, writes the work order with jobs, parts and hours, gives it a bay and a technician, and releases it once the repair is signed off.',
        'A day off rent is a lost rental day, so there is always a reason to wait until next week. A car that is never free is the one that gets serviced last, or after it has broken down on the road.'
      ],
      hand: [
        'Return reports show mileage only for cars that came back. A subscription car can be weeks without one, and nobody notices what was never sent.',
        'The calendar is searched car by car. In summer a free weekday may be two weeks away, and a block placed today can be overridden by a counter that needs a car.',
        'Jobs and labor times come from the manufacturer\'s instructions and from memory. A recall names the remedy and the part number, and the whole order waits for that part.',
        'Parts are ordered for one car at a time. Two technicians and three bays are shared with whatever the tow truck brings in.',
        'A recall stays open in the manufacturer\'s records until the remedy is reported. A work order closed without that step looks done and is not.'
      ],
      ai: [
        'It sets every car against fault codes, mileage and recall lists, wherever the car is. It can rank a risk, but not say how long a part will still hold.',
        'It looks for a gap between reservations. A subscription car has none, and the system has no right to take a car from somebody who is paying for it this month.',
        'The draft fills in jobs, parts and hours from earlier cases. A new recall has no history, so the manufacturer\'s instruction decides.',
        'The technician\'s hands and the repair manager\'s signature are what make the car safe. The signature is not given from a screen.',
        'Whether a car is called in today, who gets a substitute and what is claimed from the manufacturer stay with the junior repair manager.'
      ],
      example: {
        title: 'No gap for a car that never comes back',
        start: 'On Tuesday, October 13, a recall arrives for a rear brake hose on nine compact SUVs. Eight come and go through the lot. The ninth is on a monthly subscription to Beatrix Vandersloot and has no free day in the calendar.',
        hand: [
          { at: 'Tue Oct 13, 09:00', who: 'sh_manufacturer', text: 'Sends the recall with nine chassis numbers.', doc: 'Recall notice' },
          { at: '09:30', who: 'shop_jr_repair', spent: 5, text: 'Matches the list against lot notes and finds eight cars.' },
          { at: '09:40', who: 'shop_jr_repair', spent: 8, text: 'Finds days for the eight, none for the ninth, and leaves it for later.', doc: 'Vehicle block request' },
          { at: 'Tue Nov 3, 10:00', who: 'shop_jr_repair', spent: 6, text: 'Sees the ninth still open and writes its work order.', doc: 'Work order' },
          { at: '10:10', who: 'shop_jr_repair', spent: 7, text: 'Orders the hose and books a bay.' },
          { at: 'Thu Nov 5, 15:00', who: 'shop_jr_repair', spent: 4, text: 'Records the repair and releases the car, 23 days after the notice.' }
        ],
        ai: [
          { at: 'Tue Oct 13, 09:00', who: 'sh_manufacturer', text: 'Sends the recall with nine chassis numbers.', doc: 'Recall notice' },
          { at: '09:01', who: 'ai', text: 'Ranks all nine at the top, books slots for eight and flags that the ninth has no gap.' },
          { at: '09:20', who: 'shop_jr_repair', spent: 4, text: 'Phones Beatrix and offers a hatchback for Thursday while the hose is replaced.' },
          { at: 'Thu Oct 15, 08:30', who: 'shop_jr_repair', spent: 4, text: 'Checks the drafted order against the recall instruction and assigns the technician.', doc: 'Work order' },
          { at: '11:00', who: 'shop_tech', text: 'Replaces the hose and bleeds the brakes.', doc: 'Completed work order' },
          { at: '11:30', who: 'shop_repair', spent: 2, text: 'Checks the brakes and signs the car off.', doc: 'Vehicle release note' }
        ],
        decision: 'Beatrix gives up the SUV for a morning. A paying subscription is no reason to leave a recalled brake part on the road, and the company\'s rule allows two days to swap the car. The gap the system could not find was made by a person with a spare car and a phone call.',
        result: [
          ['Ninth car repaired', '23 days after the notice', '2 days after the notice'],
          ['Subscriber asked to swap', 'not until November', 'the same morning']
        ]
      },
      wrong: [
        { what: 'A car with an open recall is rented out because the block sits only in the workshop\'s list.', seen: 'At the counter or, worse, after a fault on the road.', then: 'The unit is blocked in the rental system itself, so that no booking and no walk-in can be given it.' },
        { what: 'A predicted fault is wrong and a sound car is pulled on a busy weekend.', seen: 'The technician finds nothing, and the counter is a car short.', then: 'The manager records the miss and decides which warnings may wait for a quiet weekday.' }
      ],
      words: [
        ['Recall', 'A manufacturer\'s order to fix a safety defect on listed cars.'],
        ['Chassis number', 'The unique number of a car, by which a recall names it.'],
        ['Work order', 'The written list of jobs, parts and hours for one car.'],
        ['Subscription', 'A car rented by the month, which does not return between rentals.']
      ],
      real: [
        {
          who: 'Zipcar',
          year: '2023',
          went: 'badly',
          did: 'This car-sharing network let customers rent vehicles that had open, unrepaired safety recalls. A US law of 2015 forbids rental companies to do that.',
          result: 'In a consent order it agreed with the regulator to a civil penalty of $300,000, half deferred, and a review of the company\'s recall procedures. It was its first such action against a rental company.',
          by: 'National Highway Traffic Safety Administration, October 2023',
          kind: 'regulator',
          url: 'https://www.nhtsa.gov/press-releases/nhtsa-announces-consent-order-zipcar'
        }
      ]
    },

    outside_repair: {
      about: [
        'A damaged car needs body work that the workshop cannot do. The junior repair manager sends photos to a body shop, gets back an estimate of parts, labor hours, paint and days, holds it against the agreed rates, approves it or argues, and later checks that the invoice says the same.',
        'Every day of waiting is a day without rent, so there is pressure to nod an estimate through. Lines that are padded then get paid, and a line that is missing comes back as a fault or a second visit.'
      ],
      hand: [
        'Six to eight pictures of the damaged corner and the signed report go out. A second estimate is rare when the car is wanted back and only one shop has a free slot.',
        'Rate and paint price are in the agreement and easy to check. Hours are harder, because the fair time depends on the model and on what has to come off first.',
        'The shop answers between two cars on its lift. A line gets struck or kept according to who argues longer.',
        'The approval fixes the lines and the price. The return date is the shop\'s guess, and capacity planning plans on it.',
        'The invoice is matched weeks later, often by somebody in Finance who sees only the total and the unit number.'
      ],
      ai: [
        'Every line is set against past repairs of the same model and guide times. A new model has few past repairs, so a correct line can look unheard of.',
        'Inside a price limit and with no odd line it approves and books collection. It cannot see damage that only shows once the bumper is off.',
        'Each flag comes with its reason: hours above the guide, a part already billed, a job that does not belong to this corner of the car.',
        'A person asks the shop what the line is for and decides. A safety line may be expensive and still be the one that must stay.',
        'The repair manager looks at paint, gaps and warning lights before the car is taken back. An approved estimate is not a repaired car.'
      ],
      example: {
        title: 'The suspicious line was the honest one',
        start: 'On Monday, August 10, Vellacott Body Works estimates €1,860 for the front bumper of a sedan of this year\'s model. It contains 2.5 hours, €230, to calibrate the radar behind the bumper, and 1.5 hours, €138, to remove a rear lamp.',
        hand: [
          { at: 'Mon Aug 10, 09:00', who: 'shop_jr_repair', spent: 4, text: 'Emails photos and the damage report.', doc: 'Repair request' },
          { at: '15:00', who: 'sh_bodyshop', text: 'Returns the estimate for €1,860.', doc: 'Repair estimate' },
          { at: '15:30', who: 'shop_jr_repair', spent: 9, text: 'Checks the rate and paint, and stops at the calibration line.' },
          { at: '15:40', who: 'shop_jr_repair', spent: 7, text: 'Calls it padding, having approved many bumpers without it. The shop strikes it.' },
          { at: '15:50', who: 'shop_jr_repair', spent: 3, text: 'Approves €1,630, lamp line included.', doc: 'Repair approval' },
          { at: 'Tue Aug 18, 10:00', who: 'shop_jr_repair', spent: 2, text: 'Checks the invoice. The car has a driver assistance warning and goes back for two days.' }
        ],
        ai: [
          { at: 'Mon Aug 10, 15:00', who: 'sh_bodyshop', text: 'Sends the estimate for €1,860.', doc: 'Repair estimate' },
          { at: '15:01', who: 'ai', text: 'Flags two lines: calibration, never seen on this sedan, and a rear lamp on a front bumper job.' },
          { at: '15:30', who: 'shop_jr_repair', spent: 5, text: 'Asks about both. The maker requires calibration after bumper removal; the lamp line was copied from another job.' },
          { at: '15:40', who: 'shop_jr_repair', text: 'Approves €1,722 and sends Finance the lines.', doc: 'Approved estimate copy' },
          { at: 'Mon Aug 17, 14:00', who: 'shop_repair', spent: 3, text: 'Checks paint and gaps and finds no warning light. Accepts the car.' }
        ],
        decision: 'The calibration stays and the lamp line goes: €1,860 less €138 is €1,722. A new line with no history is a question, not a fault. The manufacturer\'s instruction answers it, and a radar that looks a few degrees off can make the car brake late or not at all.',
        result: [
          ['Lamp line, €138', 'paid', 'struck'],
          ['Radar calibration', 'added on a second visit', 'done the first time'],
          ['Days off rent', 'two extra', 'none extra']
        ]
      },
      wrong: [
        { what: 'The tool approves a line because past invoices all carried it, although all of them were too high.', seen: 'When the rate agreement is read against a year of bills, or a new shop quotes far less.', then: 'Guide times replace past invoices as the yardstick for that job, and the shop is asked to explain.' },
        { what: 'The invoice differs from the approved estimate, with extra hours added during the work.', seen: 'Finance sees a total higher than on the approved copy.', then: 'The extra is paid only if somebody approved it in writing with a photo of what was found.' }
      ],
      words: [
        ['Estimate', 'The body shop\'s priced list of parts, hours and paint before work starts.'],
        ['Guide time', 'The published number of hours a given repair should take.'],
        ['Calibration', 'Setting a sensor or camera so that it measures correctly again.'],
        ['Body shop', 'An outside business that repairs dents and paint.']
      ],
      real: [
        {
          who: 'City of Philadelphia fleet office',
          year: '2016',
          went: 'badly',
          did: 'According to charges brought in 2016, a fleet supervisor wrote the first estimates for city cars, approved extra costs and steered work to a body shop.',
          result: 'Prosecutors cited a scratched bumper: about 16 hours were estimated and 113 invoiced. The supervisor later pleaded guilty to theft and conspiracy in a scheme that prosecutors said overcharged the city by more than $400,000.',
          by: 'Government Fleet and Associated Press in Insurance Journal, 2016',
          kind: 'press',
          url: ['https://www.government-fleet.com/news/philadelphia-fleet-supervisor-charged-in-400k-fraud-case', 'https://www.insurancejournal.com/news/east/2016/09/19/426851.htm']
        }
      ]
    },

    damage_charge: {
      about: [
        'A car has come back with a new mark. A damage claims agent opens a file with photos from both ends of the rental, an assessor says whether the mark is new and more than normal wear, a price is put on it, and the renter is charged up to the excess their cover leaves.',
        'This is the workflow where the company takes money from a customer\'s card after they have gone home. A thin file is disputed and lost. A wrong one charges somebody for another person\'s dent, and they do not come back.'
      ],
      hand: [
        'Photos sit on a handheld, the agreement in the rental system, the diagram on paper. A missing checkout photo is often noticed only now.',
        'Two photos taken in different light, from different distances. A stone chip or a light scuff may count as fair wear, and two assessors can see it differently.',
        'The damage matrix gives a fixed price by panel and size. Anything it does not cover waits for a body shop estimate.',
        'Full cover means nothing is owed, a reduced excess means a part. Glass, tires and underbody are often excluded from both.',
        'The charge goes through weeks after the rental if files pile up. The email has to carry the photos, or the renter\'s bank sides with the renter.'
      ],
      ai: [
        'It pulls scans, agreement and return report together. If an exit scan is missing, it takes the last one on file, which may be weeks old.',
        'Each panel gets a price and a certainty score. The score says how sure it is of the dent, not who made it.',
        'The draft notice is ready with cover and excess applied. Nothing is sent and no card is touched.',
        'The assessor checks that the mark appeared during this rental and is beyond wear, looking at what else happened to the car.',
        'The agent approves the charge and speaks with the renter. A file where nobody can be charged goes to the damage manager.'
      ],
      example: {
        title: 'A dent that was already paid for',
        start: 'On Tuesday, November 3, Darko Bellweather returns a compact SUV with a dent in the front bumper, priced at €380. Darko took it out a week earlier through a side gate with no scanner, and the paper diagram showed no dent.',
        hand: [
          { at: 'Tue Nov 3, 11:00', who: 'shop_dmg_agent', spent: 12, text: 'Opens a file with the return photos, the diagram and the agreement.', doc: 'Damage file' },
          { at: '11:30', who: 'shop_assessor', spent: 8, text: 'Sees a clean diagram and a dented bumper and calls it new.' },
          { at: '11:45', who: 'shop_assessor', spent: 8, text: 'Prices it at €380 from the damage matrix.', doc: 'Damage assessment' },
          { at: 'Wed Nov 4, 09:00', who: 'shop_dmg_agent', spent: 6, text: 'Checks the cover: the excess is €950, so Darko owes all of it.' },
          { at: '09:10', who: 'shop_dmg_agent', spent: 6, text: 'Charges the card and emails the notice.', doc: 'Damage charge notice' },
          { at: 'Fri Nov 6, 18:00', who: 'sh_renter', text: 'Writes that the dent was there at pickup and nobody looked.' }
        ],
        ai: [
          { at: 'Tue Nov 3, 11:00', who: 'ai', text: 'Compares with the last exit scan on file, from October 13, and drafts a €380 charge at 94% certainty.', doc: 'Damage file' },
          { at: '14:00', who: 'shop_assessor', spent: 9, text: 'Sees no scan for October 27 and finds a file of October 20: same dent, charged to another renter, never repaired.', doc: 'Damage assessment' },
          { at: '14:15', who: 'shop_assessor', text: 'Orders the repair that was still open.', doc: 'Repair order' },
          { at: '14:20', who: 'shop_dmg_agent', spent: 5, text: 'Closes without a charge and tells Darko, who had signed the return report under protest.' }
        ],
        decision: 'Darko pays nothing. The dent was on the car before this rental, and the company has already had its €380 from the renter of October 20. The certainty of 94% was about there being a dent, which nobody doubted. The open repair is ordered before the next rental.',
        result: [
          ['Charge to Darko', '€380', 'none'],
          ['Dent paid for', 'twice', 'once'],
          ['Repair ordered', 'still not', 'the same day']
        ]
      },
      wrong: [
        { what: 'A charge goes out without a picture from the start of this rental.', seen: 'The renter asks for the before photo and receives one from another day, or none.', then: 'The amount is refunded, and a missing scan closes the charge unless a signed checkout record shows the panel clean.' },
        { what: 'Fair wear is priced as damage, especially tiny chips found only by the scanner.', seen: 'Disputes rise at one branch or on one car group.', then: 'The damage manager sets a minimum size below which nothing is charged.' }
      ],
      words: [
        ['Fair wear and tear', 'Small marks from normal use that a renter does not have to pay for.'],
        ['Damage matrix', 'A table of fixed repair prices by part and size of damage.'],
        ['Certainty score', 'How sure the software is of what it sees, from 0 to 100%.'],
        ['Excess', 'The share of a damage that stays with the renter under the cover bought.']
      ],
      real: [
        {
          who: 'Hertz Australia',
          year: '2013 to 2015',
          went: 'badly',
          did: 'This car rental company told some renters that damage had happened during their rental when it was there before, and charged them. It also presented some repair charges as the actual cost although it got discounts.',
          result: 'In 2016 it gave a court-enforceable undertaking: refunds, a damage review before charging and an independent external auditor.',
          by: 'Australian Competition and Consumer Commission, April 2016',
          kind: 'regulator',
          url: 'https://www.accc.gov.au/media-release/hertz-undertakes-to-refund-consumers-and-improve-damage-assessment-and-charging-practices'
        }
      ]
    },

    reservation_contact: {
      about: [
        'A renter calls, chats or arrives through a broker, a website that sells Driftwood cars and keeps a commission. The telesales agent finds a car for the dates, names the price, takes the driver details and confirms. Later the same booking comes back: a later return, a second driver, a child seat.',
        'A booking is a promise that a car of this group will stand at this branch at this hour. A wrong date, a missing flight number or a price nobody can explain shows up at the counter, with the renter already there and luggage in hand.'
      ],
      hand: [
        'Callers rarely know the car group and say "something for four people and a stroller". The branch decides opening hours, one-way charges and which cars exist, so it is asked before any price.',
        'The system shows a price and a count of free cars. A closed group is not opened by the agent: a long or valuable booking goes to the pricing analyst, and the caller waits or gets a call back.',
        'Driver age and license date decide which groups are allowed. Extras such as a child seat are only a request until the branch has one, and the confirmation has to say so.',
        'Any change reprices the whole rental at today\'s rate, so one extra day can cost far more than one day. The difference is explained before it is saved.',
        'Names arrive swapped, flight numbers missing, car groups that exist only on the comparison site. The money is already with the broker, so only the broker or the team leader may touch the dates.'
      ],
      ai: [
        'It checks name, booking number and one more detail before it reads anything out. Without a match it reveals nothing, not even whether a booking exists.',
        'It books only what the system can sell, at the rate shown. A sold-out date is not argued with: it passes the call on with the dates and the group already noted.',
        'Every voucher is read against the branch rules and the flight times. It may fill in a missing car group code. It may not move a prepaid date, however obvious the mistake looks.',
        'The agent takes the three-country road trip, the wedding with four cars and the caller who has just been turned away. About 5 of the 8 minutes of an average contact fall away.',
        'Handovers are read by reason: was the agent right to stop, and did it stop early enough? A rule that sends every child seat to a person is rewritten.'
      ],
      example: {
        title: 'The pick-up one night too early',
        start: 'Femke Ostrander has a prepaid broker voucher for four days, pick-up at the airport on Friday, August 14, at 00:30. The voucher also says that the flight lands at 23:50 on Friday. The car would be released as a no-show 23 hours before Femke is on the ground.',
        hand: [
          { at: 'Wed Aug 12, 16:05', who: 'sh_renter', text: 'Calls to add a child seat to the booking.', doc: 'Booking request' },
          { at: '16:06', who: 'svc_sales', spent: 1, text: 'Finds the booking and notes the seat.' },
          { at: '16:07', who: 'svc_sales', spent: 2, text: 'Sees a flight that lands almost a day after the pick-up time and opens the voucher.', doc: 'Broker voucher' },
          { at: '16:09', who: 'svc_sales', spent: 2, text: 'Calls the broker, who says the date was typed by the customer and offers to sell a new voucher.' },
          { at: '16:13', who: 'svc_sales', spent: 2, text: 'Reprices Saturday to Wednesday: €26 more at today\'s rate. Asks the team leader to move it at the old price.' },
          { at: '16:20', who: 'svc_sales', spent: 1, text: 'With the team leader\'s yes, sends the new confirmation with the seat and the flight number.', doc: 'Reservation confirmation' }
        ],
        ai: [
          { at: 'Mon Aug 3, 11:00', who: 'ai', text: 'Reads the voucher as it arrives: pick-up 00:30 Friday, flight lands 23:50 Friday. It holds the booking for a person.' },
          { at: '11:01', who: 'ai', text: 'Asks Femke by message which night the flight is. The answer comes the same day: Friday night.' },
          { at: '14:10', who: 'svc_sales', spent: 2, text: 'Reads the flagged voucher and the reply, and prices Saturday 00:30: €26 more today.', doc: 'Broker voucher' },
          { at: '14:20', who: 'svc_tl', spent: 1, text: 'Moves the prepaid booking one night at the voucher price.' },
          { at: '14:21', who: 'ai', text: 'Sends the corrected confirmation.', doc: 'Reservation confirmation' }
        ],
        decision: 'The booking moves to Saturday 00:30 to Wednesday 00:30, and Driftwood carries the €26. The flight number on the voucher shows what Femke meant, and it is still four days. Asking Femke to buy a second voucher would have meant paying twice for one typing slip.',
        result: [
          ['Found before arrival', 'two days before', 'eleven days before'],
          ['Extra cost to Femke', 'none', 'none']
        ]
      },
      wrong: [
        { what: 'A flight after midnight is booked for the wrong date.', seen: 'At 00:30 nobody comes, and a day later a renter stands at a desk with no car held.', then: 'The night desk looks for any car in the group or higher, and the difference is not charged.' },
        { what: 'The AI agent promises an extra that the branch does not have.', seen: 'A family reaches the counter and there is no child seat.', then: 'The wording becomes "requested" until the branch confirms, and the team leader reads that week\'s seat bookings.' }
      ],
      words: [
        ['Broker voucher', 'Proof of a booking prepaid on a comparison site, with what was paid.'],
        ['Car group', 'A class of similar cars sold at one price, not one model.'],
        ['No-show', 'A booking nobody collects, after which the car is given to someone else.'],
        ['Reprice', 'To work out the whole rental again at the rate of today.']
      ],
      real: [
        {
          who: 'Hertz',
          year: '2025',
          went: 'well',
          did: 'This US car rental company put AI-powered chat and call support in front of its customers during 2025, next to easier ways to change a reservation or extend a rental by yourself.',
          result: 'Its chief commercial officer told investors that the AI support now serves 72% of US inbound chats, with faster resolutions, better satisfaction and lower cost. The call gave no figure for those three.',
          by: 'Hertz, transcript of its earnings call of November 4, 2025',
          kind: 'company',
          url: 'https://s204.q4cdn.com/384814028/files/doc_financials/2025/q3/HTZ-USQ_Transcript_2025-11-04.pdf'
        },
        {
          who: 'EconomyBookings',
          year: '2026',
          went: 'badly',
          did: 'A car rental broker based in Latvia showed Australian customers a price early in its booking steps while extras it had pre-selected were not in it. The regulator alleged that this broke consumer law.',
          result: 'The broker paid a penalty of 39,600 Australian dollars. In one example the first price was 147.10 Australian dollars and the total 315.04. Paying is not an admission.',
          by: 'Australian Competition and Consumer Commission, January 2026',
          kind: 'regulator',
          url: 'https://www.accc.gov.au/media-release/car-rental-platform-pays-penalty-over-concerning-pricing-representations'
        }
      ]
    },

    billing_dispute: {
      about: [
        'After the car is back, a renter disagrees with a line on the invoice: fuel, a late day, a toll, a dent. Some write to customer service, others ask their card issuer to take the money back, which is a chargeback. A specialist decides whether the charge stands, is reduced or is returned, and says why.',
        'The proof lies in the agreement, the invoice, the return record and the car itself. A charge nobody can back up is money taken without a reason, and a chargeback left unanswered by its date is lost whether the charge was right or not.'
      ],
      hand: [
        'Complaints arrive as one angry line with no booking number. The plate and the date lead to the agreement, unless the car was exchanged during the rental and there are two.',
        'Records, photos and readings sit with different people, and a car from the key box is read the next morning. A reading taken by hand says what the gauge showed at the check, not when the car came in.',
        'The terms say which reading counts and what a missing eighth of a tank costs. Following them can give a correct sum that is still unfair.',
        'Above €150 the team leader signs. A complaint that repeats at one branch is not visible from inside one file.',
        'The letter shows the evidence, not only the verdict. A chargeback answer goes through the card company\'s portal by its date, with every page attached.'
      ],
      ai: [
        'Agreement, invoice, photos and the car\'s own odometer and fuel messages land in one file. A car without a tracker has only the hand readings.',
        'It applies the terms as written and proposes uphold, reduce or refund. It does not ask whether the reading it was given was fair to take.',
        'The draft letter quotes the clause and shows the pictures. Nothing is sent, and no chargeback is contested, before a person has decided.',
        'The specialist compares times: when the car went into the key box, when it was checked, who had it in between. Damage always gets this look, whatever the proposal says.',
        'A single small refund needs no signature. A batch for many renters does, because it changes what a whole branch has billed.'
      ],
      example: {
        title: 'The fuel that our own car wash used',
        start: 'Henrik Falkenrath left the car in the key box on Sunday, October 11, and was billed €40 for one eighth of a tank: €15 of fuel and the €25 refueling fee. Henrik writes that the tank was full and attaches a station receipt from 18:31 that Sunday.',
        hand: [
          { at: 'Thu Oct 15, 09:10', who: 'sh_renter', text: 'Writes that the tank was full and sends the receipt.', doc: 'Billing complaint' },
          { at: '11:00', who: 'svc_care', spent: 5, text: 'Finds the agreement and the invoice and opens a case.', doc: 'Dispute case file' },
          { at: '14:00', who: 'svc_billing', spent: 8, text: 'Pulls the return record: seven eighths, read Monday at 08:10, odometer 42,318.' },
          { at: '14:08', who: 'svc_billing', spent: 3, text: 'Checks the terms. The reading at the return check counts, so the charge looks right.' },
          { at: '14:11', who: 'svc_billing', spent: 4, text: 'Sees the key drop was Sunday evening and asks fleet support what the car reported then: 42,287.' },
          { at: 'Fri Oct 16, 09:00', who: 'svc_billing', spent: 5, text: 'Learns that movers drove it to the outside wash before the check. Refunds €40.', doc: 'Refund instruction' }
        ],
        ai: [
          { at: 'Thu Oct 15, 09:10', who: 'sh_renter', text: 'Writes that the tank was full and sends the receipt.', doc: 'Billing complaint' },
          { at: '09:12', who: 'ai', text: 'Builds the file, proposes to uphold on the Monday reading and drafts the letter.', doc: 'Dispute case file' },
          { at: '10:00', who: 'svc_billing', spent: 3, text: 'Sees 31 km between the Sunday key drop and the Monday check, with the car wash run in between.' },
          { at: '10:03', who: 'svc_billing', spent: 3, text: 'Refunds €40 and has the agent list every fuel charge since October 1 with such a gap.', doc: 'Refund instruction' },
          { at: '10:20', who: 'ai', text: 'Finds 13 more rentals at the same branch, €520 together.' },
          { at: '11:30', who: 'svc_tl', spent: 2, text: 'Approves the batch and stops wash runs before the fuel reading.', doc: 'Refund approval request' }
        ],
        decision: 'Henrik gets the €40 back, and so do the 13 others. The terms count the reading at the check, but they assume that nobody at Driftwood drives the car before it. The receipt alone proved little: it was the 31 km after the key drop that showed who had used the fuel.',
        result: [
          ['Henrik has an answer', 'next day', 'same day'],
          ['Renters refunded', '1', '14']
        ]
      },
      wrong: [
        { what: 'A chargeback answer misses its date.', seen: 'The money leaves the account although the photos would have won.', then: 'Cases are sorted by the card company\'s deadline, not by the day they arrived.' },
        { what: 'A toll or fine is billed to the second car of an exchanged rental.', seen: 'The renter shows that they had already handed that car back.', then: 'The times of the exchange are checked against the notice before the charge is defended.' }
      ],
      words: [
        ['Chargeback', 'The card company takes a payment back after the cardholder disputes it.'],
        ['Key box', 'A locked box for returning keys when the counter is closed.'],
        ['Return check', 'The moment staff read fuel and mileage and look over the car.'],
        ['Refueling fee', 'A fixed charge for filling the tank, on top of the fuel itself.']
      ],
      real: [
        {
          who: 'A Europcar franchisee in Tasmania',
          year: '2013',
          went: 'badly',
          did: 'The company, BAJV, charged renters for damage on the basis of inflated repair estimates and did not refund the difference once the cheaper repair was done. In one practice it obtained two invoices for the same repair and showed customers the higher one.',
          result: 'The Federal Court ordered penalties of 200,000 Australian dollars for the company and 40,000 for its director. On appeal in 2014 they rose to 220,000 and 44,000.',
          by: 'Australian Competition and Consumer Commission, releases of July 2013 and May 2014',
          kind: 'regulator',
          url: ['https://www.accc.gov.au/node/20924', 'https://www.accc.gov.au/media-release/full-federal-court-decision-allows-accc-appeal-and-bajv-cross-appeal']
        }
      ]
    },

    fines_tolls: {
      about: [
        'Speed cameras, parking wardens and toll gates know only the plate, so their letters come to Driftwood as the registered owner. The fines and tolls agent finds out who had the car at that minute, names that driver or pays, bills the handling fee and sends the renter a copy.',
        'The letters arrive weeks after the rental, when the renter has flown home. Every missed deadline leaves the fine with the company. And a wrong match sends a penalty, with a police file behind it, to somebody who did nothing.'
      ],
      hand: [
        'Each authority has its own letter, language and portal. The date that matters is the reply deadline, which usually counts from the day of sending, not from the day somebody opens the envelope.',
        'The plate and the minute lead to one agreement. Where a car was swapped mid-rental, or came back and went out the same day, the counter has to say who had the keys.',
        'Naming the driver is a statement to an authority: name, address, license number. Paying instead closes the file and leaves Driftwood to collect from a card that may refuse.',
        'The admin fee of €30 goes to the card on file. A toll goes with it, and a notice naming the wrong person means both have to come back.',
        'The renter gets the copy and the reason for the fee. Proof of the reply is filed, because authorities do lose answers.'
      ],
      ai: [
        'Scanned letters and portal messages give plate, offense, time, amount and deadline. A plate it cannot read clearly is not guessed.',
        'It looks up the agreement open at that minute, exchanges included. Where the car has a tracker, its position at that minute is checked against the town on the notice.',
        'Clean matches go out without a person: driver form to the authority, copy and €30 fee to the renter. Anything that does not fit stays unsent.',
        'The agent looks at what the records cannot settle: a staff drive, a car already sold, a plate that may have been copied. A report to the police is signed by a person.',
        'An objection gets a person, the notice and the evidence. If the case goes to court, the agent collects the agreement, the handover time and the signature.'
      ],
      example: {
        title: 'Three doors in the camera picture',
        start: 'A notice for €120 says that a Driftwood hatchback was speeding in Setúbal on Saturday, September 26, at 14:12. The plate is right, and on that day the car was on rent to Odile Ferrant, from Friday to Monday. The reply is due November 2.',
        hand: [
          { at: 'Mon Oct 19, 09:00', who: 'svc_fines', spent: 1, text: 'Opens the letter and notes plate, time, amount and deadline.', doc: 'Traffic fine notice' },
          { at: '09:01', who: 'svc_fines', spent: 2, text: 'Finds one agreement open at 14:12 that Saturday: Odile.' },
          { at: '09:03', who: 'svc_fines', spent: 2, text: 'Names Odile as the driver.', doc: 'Driver identification form' },
          { at: '09:05', who: 'svc_fines', spent: 1, text: 'Charges the €30 fee to the card on the agreement.' },
          { at: '09:06', who: 'svc_fines', spent: 1, text: 'Emails Odile the copy and files the proof.', doc: 'Fine and admin fee notice' },
          { at: 'Wed Nov 4, 10:00', who: 'svc_care', text: 'Passes on a furious answer: Odile spent that Saturday in Sintra.', doc: 'Fee objection' },
          { at: '14:00', who: 'svc_fines', spent: 3, text: 'Gets the camera picture from the portal. It shows a three-door car, and ours has five.' },
          { at: '14:10', who: 'svc_fines', spent: 2, text: 'Writes to the authority that the plate was copied, and refunds the €30.' }
        ],
        ai: [
          { at: 'Mon Oct 19, 09:00', who: 'ai', text: 'Reads the notice and matches it to the agreement of Odile Ferrant.', doc: 'Traffic fine notice' },
          { at: '09:01', who: 'ai', text: 'Sees that the tracker had the car parked in Sintra at 14:12, far from Setúbal. It sends nothing and bills nothing.' },
          { at: '11:00', who: 'svc_fines', spent: 2, text: 'Opens the camera picture and counts three doors on a car with our plate. Ours has five.' },
          { at: '11:02', who: 'svc_fines', spent: 1, text: 'Sends the authority the tracker record and the car\'s papers, and reports a copied plate.' }
        ],
        decision: 'Nobody is named and Odile pays nothing. The tracker alone could have been faulty, so the agent did not rely on it. The picture settles it: a car with our plate and the wrong number of doors is another car. That is a matter for the police, not for a renter.',
        result: [
          ['Odile is wrongly charged', 'yes, then refunded', 'no'],
          ['Copied plate reported', 'sixteen days after the letter', 'the same day']
        ]
      },
      wrong: [
        { what: 'A notice for a sold car or a staff drive is billed to a renter.', seen: 'The renter shows a boarding pass from before the offense.', then: 'The sale date and the drivers\' log are checked, the fee is returned and the authority gets a correction.' },
        { what: 'A letter waits in a branch drawer past its deadline.', seen: 'A second notice with a surcharge arrives at head office.', then: 'All branches scan post on arrival, and the oldest deadline is worked first.' }
      ],
      words: [
        ['Registered owner', 'The name on the vehicle papers, who gets the letters first.'],
        ['Admin fee', 'What the rental company charges for handling a fine or toll.'],
        ['Copied plate', 'A false plate with the number of another, real car.'],
        ['Tracker', 'A small unit fitted to a car that sends out its position.']
      ],
      real: [
        {
          who: 'Dollar Thrifty',
          year: '2019',
          went: 'badly',
          did: 'These two car rental brands were accused of charging a $15 fee for each cashless toll, up to $105, without disclosing it clearly. Renters also complained of being misled about an optional toll product at $10.49 a day.',
          result: 'A settlement requires clear disclosure of every toll fee, online and at the counter, and refunds on claim for renters charged between January 1, 2011 and January 7, 2019.',
          by: 'ClickOrlando, reporting the Florida Attorney General in 2019',
          kind: 'press',
          url: 'https://www.clickorlando.com/news/deadline-to-file-claim-for-rental-car-fee-refunds-approaches'
        }
      ]
    },

    fleet_plan: {
      about: [
        'Once a month Fleet Planning decides how many cars of each group Driftwood should hold in every month ahead, and so how many to buy, move between branches and sell. Bookings, last year\'s rentals, holding cost, the financing line and expected resale prices all go in. A signed plan and a buying budget come out.',
        'A car costs money every month, rented or not, and it cannot be bought on a Friday for the weekend. Too few cars turn renters away in August; too many stand in the lot in November and are sold into a weak market.'
      ],
      hand: [
        'Sold-out days hide demand: a day with no cars records no rentals. The analyst has to estimate how many renters were turned away, branch by branch.',
        'One sheet, one row per group and branch, one column per month. A car bought or sold in the middle of a month has to be counted by hand.',
        'Guide values and interest come from other people in other files. Return dates for buyback cars stand in the purchase contracts, not in the sheet, unless somebody has typed them in.',
        'Revenue wants cars for the peak, Finance wants a smaller loan. Each arrives with a different month\'s figures, and the meeting is partly about whose are current.',
        'By signature the bookings are weeks older than the sheet. Delivery slots and lease offers that were open at the start may be gone.'
      ],
      ai: [
        'It learns from bookings, events and past seasons. A new event or a lost flight route has no past, and the revenue manager has to add it.',
        'It takes holding cost, limits, resale forecasts and every contract return date it has been given. A date that nobody keyed in does not exist for it.',
        'Each option is shown with its cost and the share of days a car must be rented to pay for itself. The notes say what each figure rests on.',
        'Which risk to take is a choice about the company, not a forecast. The three heads argue idle cars against turned-away renters with one set of numbers.',
        'The signature commits real money, so the Chief Business Officer asks what happens in a bad August before signing.'
      ],
      example: {
        title: '120 SUVs that leave before the summer',
        start: 'On Monday, February 2, bookings show that the SUVs will be short in July and August. Driftwood has 120 of them under a buyback deal that ends on June 30. Keeping them two months longer looks cheaper than finding other cars.',
        hand: [
          { at: 'Mon Feb 2, 09:00', who: 'fleet_analyst', spent: 6, text: 'Pulls bookings, last year\'s rentals and sold-out days.', doc: 'Demand forecast' },
          { at: 'Wed Feb 4, 09:00', who: 'fleet_analyst', spent: 6, text: 'Builds the months and counts the 120 SUVs as available until the end of August.' },
          { at: 'Fri Feb 6, 09:00', who: 'fleet_analyst', spent: 4, text: 'Adds holding cost, loan limits and resale values.', doc: 'Holding cost update' },
          { at: 'Thu Feb 12, 10:00', who: 'fleet_head', spent: 3, text: 'Argues with Revenue and Finance over whether to buy 40 more SUVs.' },
          { at: 'Thu Feb 19, 11:00', who: 'fleet_mgr', spent: 1, text: 'Reads the draft: "Those 120 go back on June 30, or we lose the price."' },
          { at: 'Mon Feb 23, 09:00', who: 'fleet_analyst', spent: 3, text: 'Rebuilds July and August without them.', doc: 'Draft fleet plan' },
          { at: 'Tue Mar 3, 14:00', who: 'fleet_head', spent: 1, text: 'Settles on leasing 80. The leasing firm now has only 50 left.' },
          { at: 'Wed Mar 4, 10:00', who: 'cbo', spent: 1, text: 'Signs the plan with 50 leased SUVs.', doc: 'Fleet plan' }
        ],
        ai: [
          { at: 'Mon Feb 2, 06:00', who: 'ai', text: 'Forecasts the summer, sees the 120 leaving on June 30 and prices three answers: keep, lease or go without.' },
          { at: '10:00', who: 'fleet_analyst', spent: 4, text: 'Checks the contract date and gets a lease offer: 80 cars at €950 a month each.', doc: 'Draft fleet plan' },
          { at: 'Tue Feb 3, 09:00', who: 'tfp_controller', spent: 1, text: 'Confirms the €520 holding cost and the room on the financing line.', doc: 'Holding cost update' },
          { at: '11:00', who: 'rev_mgr', spent: 1, text: 'Says July and August could fill anywhere from 65% to 85%.' },
          { at: 'Wed Feb 4, 09:00', who: 'fleet_head', spent: 3, text: 'Agrees with revenue and finance: return all 120, lease 80, accept some sold-out days.' },
          { at: 'Thu Feb 5, 15:00', who: 'cbo', spent: 1, text: 'Asks for the bad case, then signs.', doc: 'Fleet plan' }
        ],
        decision: 'All 120 go back on June 30 and 80 are leased. At 80% full a car earns about €3,370 in July and August. Keeping costs €2,940 of that (€1,900 lost buyback price and €1,040 holding), leasing €1,900. A kept car loses money below about 70% full, which the revenue manager does not rule out.',
        result: [
          ['Plan signed', 'March 4', 'February 5'],
          ['Leased SUVs secured', '50', '80'],
          ['Margin from them, at 80% full', 'about €74,000', 'about €118,000']
        ]
      },
      wrong: [
        { what: 'The forecast takes a sold-out week for a quiet one.', seen: 'The same branch runs out of cars again the next summer.', then: 'Refused bookings are logged with the reason and added to demand.' },
        { what: 'Used-car prices fall faster than the plan assumed.', seen: 'Auction bids come in under the reserve month after month.', then: 'The resale forecast is rewritten and sales are spread over more months and channels.' }
      ],
      words: [
        ['Buyback', 'The maker promises to take a car back at a set price and date.'],
        ['Holding cost', 'What a car costs per month just by being owned: value lost, interest, insurance.'],
        ['Financing line', 'The largest loan the banks allow for buying cars.'],
        ['Resale value', 'The price a used car is expected to fetch when sold.']
      ],
      real: [
        {
          who: 'A large US rental car company',
          year: 'undated',
          went: 'well',
          did: 'The consultancy AlixPartners, which does not name its client, rebuilt the data flows and built an AI optimization engine for the planning of a fleet of 500,000 vehicles.',
          result: 'Producing a fleet plan went from 14 days to one day. The consultancy also claims more than $120 million a year in added operating profit.',
          by: 'AlixPartners, its own case study',
          kind: 'vendor',
          url: 'https://www.alixpartners.com/what-we-do/case-studies/major-rental-car-company/'
        },
        {
          who: 'Hertz',
          year: '2024',
          went: 'badly',
          did: 'This US car rental company had bet on electric cars. It then announced the sale of about 20,000 of them, a third of its electric fleet, citing weak demand from renters and costly damage.',
          result: 'It expected a charge of $245 million for the extra loss of value on the cars it was selling.',
          by: 'The Register, January 2024, on the company\'s filing with the US securities regulator',
          kind: 'press',
          url: 'https://www.theregister.com/2024/01/12/hertz_electric_vehicle_cuts'
        }
      ]
    },

    fleet_order: {
      about: [
        'The fleet plan says how many cars are missing. Purchasing turns that into models, colors and equipment, agrees price, delivery months and buyback terms with the maker, and gets the order signed. Then somebody follows every car until it has plates, a record in the rental system, insurance and a toll tag.',
        'An order placed wrongly cannot be taken back once the cars are built. And a delivered car earns nothing while a paper, a plate or a record is missing, although the loan for it is already running.'
      ],
      hand: [
        'A plan says "14 cargo vans". Which roof height, which tow bar and which tail lift is decided here, from what branches say renters ask for.',
        'Price, delivery slot and buyback go back and forth by email. A buyback price depends on a mileage limit and a return month that have to fit the plan.',
        'The order value is set against the room left on the financing line. A signature that waits for a week can lose the delivery slot.',
        'Makers give build weeks, not days. The administrator keeps a spreadsheet and chases, and a transporter is often announced the afternoon before.',
        'Chassis numbers, keys, papers, transport damage. Then each car is registered and plates are ordered, and one missing document holds the whole load.',
        'The car group is picked from a list, mostly from what the order called the car. Only then can it be booked, tracked, insured and tolled.'
      ],
      ai: [
        'It takes numbers from the plan, resale results and lead times and drafts the list. Which equipment renters will pay for is still a judgment.',
        'Portals give build and delivery status, and late cars are flagged. A maker without a portal is followed by reading its emails.',
        'It reads delivery notes and registration papers, down to the maximum permitted mass, and prepares the record. Where papers and car group rules disagree, it holds the record.',
        'The maker\'s account manager is a person, and so is the trade: volume against price against buyback. The Chief Business Officer signs.',
        'Someone walks around each car. A scratch from the transporter that is not written on the delivery note that day becomes Driftwood\'s scratch.'
      ],
      example: {
        title: 'Vans too heavy for an ordinary license',
        start: 'Driftwood orders 14 cargo vans with a tail lift, meant for people moving house on an ordinary car license, which stops at 3,500 kg. The minutes below are one van\'s share of the order.',
        hand: [
          { at: 'Mon Jan 12, 09:00', who: 'fleet_buyer', spent: 5, text: 'Turns the plan into a buy list with tail lift, color and tow bar.', doc: 'Buy list' },
          { at: 'Thu Jan 15, 11:00', who: 'fleet_buyer', spent: 5, text: 'Agrees price, May delivery and buyback by email.' },
          { at: 'Fri Jan 16, 10:00', who: 'fleet_buyer', spent: 4, text: 'Raises the order against the financing line.', doc: 'Purchase order approval request' },
          { at: 'Mon Jan 19, 09:00', who: 'cbo', spent: 1, text: 'Signs, and the order goes to the maker.' },
          { at: 'Mon Mar 2, 14:00', who: 'fleet_admin', spent: 5, text: 'Enters build weeks in the spreadsheet and chases two late vans.' },
          { at: 'Mon May 4, 08:00', who: 'fleet_admin', spent: 15, text: 'Checks chassis numbers, keys and paint. Every van matches the order.', doc: 'Delivery note' },
          { at: 'Tue May 5, 09:00', who: 'fleet_admin', spent: 10, text: 'Registers the van and orders plates.' },
          { at: 'Wed May 6, 09:00', who: 'fleet_admin', spent: 8, text: 'Creates it as a car-license van, as the buy list calls it.' },
          { at: 'Thu May 7, 09:00', who: 'fleet_admin', spent: 7, text: 'Books insurance and toll tag and reports the van ready.', doc: 'New unit notice' },
          { at: 'Sat May 16, 11:30', who: 'sh_authority', text: 'Stops a renter at a weigh check: the papers say 3,650 kg. The renter\'s license does not cover that.' }
        ],
        ai: [
          { at: 'Mon Jan 12, 09:00', who: 'ai', text: 'Drafts the buy list from the plan, with tail lifts as the branches asked.', doc: 'Buy list' },
          { at: 'Thu Jan 15, 11:00', who: 'fleet_buyer', spent: 5, text: 'Negotiates price, May delivery and buyback.' },
          { at: 'Fri Jan 16, 10:00', who: 'cbo', spent: 1, text: 'Signs the order for all 14 vans.', doc: 'Purchase order approval request' },
          { at: 'Mon May 4, 08:00', who: 'fleet_admin', spent: 10, text: 'Walks around the van for transport damage and counts the keys.', doc: 'Delivery note' },
          { at: '08:30', who: 'ai', text: 'Reads the papers: 3,650 kg, above the limit of the car-license group. It holds the record.' },
          { at: '09:00', who: 'fleet_admin', spent: 3, text: 'Checks the weight on the plate inside the door. It also says 3,650.' },
          { at: '10:00', who: 'fleet_buyer', spent: 3, text: 'Asks the maker to certify all 14 at 3,500 kg.' },
          { at: 'Wed May 13, 09:00', who: 'ai', text: 'Reads the new papers, creates the record and reports the van ready.', doc: 'New unit notice' }
        ],
        decision: 'The maker certifies the vans at 3,500 kg for €180 each, €2,520 in all, and each carries 150 kg less. A group for truck licenses would have kept the payload and lost most of the people the vans were bought for. The order was right line by line; it never asked what the lift does to the weight.',
        result: [
          ['Van open for booking', 'May 7, as the wrong group', 'May 13'],
          ['Weight problem found', 'by the police, on a renter', 'on the day of delivery']
        ]
      },
      wrong: [
        { what: 'New cars stand in the compound because one paper is missing.', seen: 'Branches turn renters away while unregistered cars are counted as delivered.', then: 'The administrator lists every car by what it waits for and chases the oldest first.' },
        { what: 'A car is delivered with one key.', seen: 'Months later, when a renter loses it, or the buyback inspector counts.', then: 'Keys are counted at the transporter and a missing one is written on the delivery note.' }
      ],
      words: [
        ['In-fleeting', 'Everything between delivery of a new car and its first rental.'],
        ['Maximum permitted mass', 'The legal weight of vehicle plus load, printed on the registration papers.'],
        ['Buy list', 'The models and numbers to order for each delivery month.'],
        ['Tail lift', 'A platform at the back of a van that raises heavy goods.']
      ],
      real: [
        {
          who: 'Police Service of Northern Ireland',
          year: '2025',
          went: 'badly',
          did: 'This police force buys its own vehicles and has to fit them out before use. Staff and capacity were short, and charging points lagged behind its purchase of electric vehicles.',
          result: 'Getting a vehicle into service took nine months on average, almost 25% took over a year, and 100 bought electric vehicles had stood unused for nearly a year.',
          by: 'Northern Ireland Audit Office, news release of April 2025',
          kind: 'audit',
          url: 'https://www.niauditoffice.gov.uk/files/niauditoffice/documents/2025-04/NI%20Audit%20Office%20Media%20Release%20-%20PSNI%20Fleet%20Management.pdf'
        }
      ]
    },

    remarketing: {
      about: [
        'A car reaches its age or mileage, or used prices say sell now. Somebody takes it off the rental list, has it checked and photographed, decides what to repair, and sends it back to the maker under a buyback, to an auction or to a dealer. It ends with money received and the papers handed over.',
        'Each waiting week costs value and rental days. But whatever the listing says about the car is a promise to the buyer, and a wrong one comes back as a canceled sale, a claim or a case with a regulator.'
      ],
      hand: [
        'The spreadsheet shows age and last known mileage. The car itself may be out on rent for three more weeks, so the list and the lot rarely agree.',
        'The mileage is read off the dashboard, the damage is noted on a form and photos are taken wherever there is light. Dealers distrust a report that shows only the good side.',
        'A repair is worth it only if it adds more than it costs, including the days it takes. The manager decides from an estimate and experience.',
        'Guide prices are for an average car of that age. Buyback cars have a set price but also a return date, a mileage limit and a list of deductions.',
        'Bids come by portal, email and phone. A bid under the reserve waits for the head of fleet, and the car waits with it.',
        'The invoice, registration papers, both keys and the service history leave together. A sale that is undone later brings back transport, refunds and a car that has aged.'
      ],
      ai: [
        'It ranks by age, mileage, repairs coming up and the forecast price. A booking already made for a car still has to be moved by somebody.',
        'Guided photos give the same views of every car, with damage marked. The mileage it takes from the dashboard picture is only what the dashboard shows.',
        'It proposes channel, country and reserve from live listings of similar cars. Similar is judged from the data it has, so a wrong mileage gives a confident wrong price.',
        'The specialist checks anything that disagrees with another record before the car is listed, then approves the price and answers dealers.',
        'Repairs and buyback deductions are argued with a photo from the return day and the maker\'s own rules in hand.'
      ],
      example: {
        title: 'The dashboard that started again at zero',
        start: 'On Monday, June 8, a compact SUV comes up for sale with 38,900 km on the dashboard. In May 2025 the workshop had replaced its instrument cluster at 22,500 km, and the new one began at zero. The car has really done 61,400 km.',
        hand: [
          { at: 'Mon Jun 8, 09:00', who: 'fleet_remarketing', spent: 10, text: 'Picks the SUV from the spreadsheet and pulls it from rental.', doc: 'Defleet preparation order' },
          { at: 'Tue Jun 9, 10:00', who: 'fleet_prep', spent: 15, text: 'Strips and photographs it, with the dashboard showing 38,900.' },
          { at: '14:00', who: 'shop_jr_repair', spent: 20, text: 'Checks tires and brakes and writes the report.', doc: 'Pre-sale condition report' },
          { at: 'Wed Jun 10, 09:00', who: 'fleet_mgr', spent: 10, text: 'Decides to sell it as it is.' },
          { at: '11:00', who: 'fleet_remarketing', spent: 10, text: 'Looks up the guide price for 38,900 km and sets €21,000.' },
          { at: 'Wed Jun 17, 15:00', who: 'fleet_remarketing', spent: 15, text: 'Accepts €21,400 from Ottersby Motors, a dealer.' },
          { at: 'Fri Jun 19, 09:00', who: 'fleet_remarketing', spent: 5, text: 'Sends the papers and keys.', doc: 'Vehicle sale invoice request' },
          { at: 'Mon Jun 29, 11:00', who: 'fleet_remarketing', spent: 5, text: 'Ottersby finds 61,400 km in the maker\'s service records. The sale is undone, €350 of transport is lost and the SUV goes for €19,300 in July.' }
        ],
        ai: [
          { at: 'Mon Jun 8, 09:00', who: 'ai', text: 'Ranks the SUV for sale and has it pulled from rental.', doc: 'Defleet preparation order' },
          { at: 'Tue Jun 9, 10:00', who: 'fleet_prep', spent: 12, text: 'Takes the guided photos, dashboard included.' },
          { at: '10:20', who: 'ai', text: 'Writes the report with 38,900 km and flags that the tracker has counted far more.' },
          { at: '11:00', who: 'fleet_remarketing', spent: 8, text: 'Finds the cluster replacement in the workshop order: the true figure is 61,400.' },
          { at: 'Wed Jun 10, 09:00', who: 'fleet_mgr', spent: 6, text: 'Has the replacement and both readings written into the listing.' },
          { at: 'Tue Jun 16, 14:00', who: 'fleet_remarketing', spent: 12, text: 'Approves a reserve of €19,500 and accepts a bid of €19,700.', doc: 'Vehicle sale invoice request' }
        ],
        decision: 'The SUV is sold as a 61,400 km car, with the cluster replacement stated, for €19,700. The €21,400 bid was for a car that did not exist. Selling on the dashboard figure would have misdescribed it, however honestly the number was copied.',
        result: [
          ['Money kept', '€18,950', '€19,700'],
          ['Buyer told the true mileage', 'no', 'yes']
        ]
      },
      wrong: [
        { what: 'Personal data stays in the car.', seen: 'The buyer finds phone contacts and home addresses in the navigation.', then: 'Every car is reset at defleet, and the reset is a line on the check that somebody signs.' },
        { what: 'The maker deducts for damage that happened on its transporter.', seen: 'The buyback report lists a dent that the pickup photos do not show.', then: 'Cars are photographed at handover with the driver present, and the deduction is disputed with those pictures.' }
      ],
      words: [
        ['Defleet', 'To take a car out of the rental fleet for good.'],
        ['Reserve price', 'The lowest bid the seller accepts without asking again.'],
        ['Instrument cluster', 'The dashboard unit with speed, warnings and the mileage counter.'],
        ['Buyback deduction', 'What the maker takes off the agreed price for damage or missing items.']
      ],
      real: [
        {
          who: 'Grays',
          year: '2024',
          went: 'badly',
          did: 'This Australian online auction house listed cars with wrong descriptions: the wrong year or transmission, features the car did not have, or obvious faults left out. It admitted the conduct.',
          result: 'The Federal Court ordered a penalty of 10 million Australian dollars. There were false descriptions in at least 750 car listings, and an estimated 3.86 million Australian dollars in losses to consumers.',
          by: 'Australian Competition and Consumer Commission, July 2024',
          kind: 'regulator',
          url: 'https://www.accc.gov.au/media-release/grays-to-redress-consumers-and-pay-10-million-in-penalties-for-misleading-descriptions-of-cars-for-sale-by-auction'
        }
      ]
    },

    pricing: {
      about: [
        'Every car group at every branch has its own daily price for every pick-up date and rental length. Each morning a pricing analyst reads what competitors ask, how fast Driftwood is booking and how many cars will be free, then raises, cuts or closes. The new rates go to the website, the counters and the comparison sites.',
        'A rental day nobody bought cannot be recovered. Price too high and compacts stand on the lot in August. Price too low and they are gone by June, to people who would have paid more, while the traveler who books late finds nothing left.'
      ],
      hand: [
        'Rates are read site by site, and a seven-day rental costs a different daily rate than a three-day one. A full shop of one airport takes half an hour.',
        'Booking pace means little without last year beside it. Cars due back late or out for repair still show as available, so the fleet column flatters.',
        'A small move is the analyst\'s own call. A cut of more than 15% needs the Revenue Manager, who may be in another meeting while the competitor moves again.',
        'Every broker has different screens, so one price is typed five or six times. A single forgotten website leaves yesterday\'s figure on sale.',
        'A test booking on two websites shows whether the price arrived. By the second round, the morning\'s competitor rates are often already gone.'
      ],
      ai: [
        'The shop runs across every date and group. It records what a site shows, including a competitor\'s own loading errors.',
        'The forecast blends pace, season and competitor rates into one price. It cannot ask why a competitor suddenly charges half.',
        'Moves of up to 15% in either direction go live by themselves. Anything larger, and any rate under the floor, waits for a person.',
        'The assistant names what drove the figure. The analyst then reads the raw prices, since a reason built on a bad number sounds just as convincing.',
        'Following a price war, holding a premium or closing a group puts money and reputation at stake, so the Director of Revenue decides.'
      ],
      example: {
        title: 'Nineteen euros for a nine-seat van',
        start: 'On Tuesday, June 16, the morning shop shows Mirolux Rent at Faro airport offering compacts for the second week of August at €19 a day. Driftwood asks €46. It has booked 41 of 96 compacts, and by this date last year it had booked 55.',
        hand: [
          { at: 'Tue Jun 16, 07:30', who: 'rev_analyst', spent: 0.5, text: 'Downloads the compact rates at Faro and sees Mirolux at €19, down from €44.', doc: 'Rate shop sheet' },
          { at: '08:00', who: 'rev_analyst', spent: 0.75, text: 'Sets the pace beside it, 14 bookings behind, and proposes €29.', doc: 'Rate change proposal' },
          { at: '08:50', who: 'rev_mgr', spent: 0.25, text: 'Approves the cut between two meetings.' },
          { at: '09:00', who: 'rev_analyst', spent: 0.5, text: 'Keys €29 into the reservation system and the broker extranets.', doc: 'Rate and availability update' },
          { at: '09:30', who: 'rev_analyst', spent: 0.25, text: 'Books a test rental on two sites. Both show €29.' },
          { at: '12:30', who: 'rev_analyst', spent: 0.25, text: 'Finds Mirolux back at €52 and restores €46. By then 17 renters have booked at €29.' }
        ],
        ai: [
          { at: 'Tue Jun 16, 07:00', who: 'ai', text: 'Collects the rates, forecasts demand and recommends €27, a cut of 41%.' },
          { at: '07:02', who: 'ai', text: 'Holds that one as outside the guardrails and writes the other rates back.' },
          { at: '07:45', who: 'rev_analyst', spent: 0.4, text: 'Asks for the reasons. The assistant answers: one competitor cut deeply, and pace is behind.' },
          { at: '08:10', who: 'rev_analyst', spent: 0.1, text: 'Opens the raw shop. Mirolux shows €19 for every group, the nine-seat van and the convertible included. Keeps €46.' },
          { at: '08:30', who: 'rev_head', spent: 0.25, text: 'Orders that a competitor with one price for every group is left out until its prices differ again.' }
        ],
        decision: 'Driftwood holds €46 and looks at the week again on Friday. A van at the price of a compact is no price war, it is a loading error. The gap to last year is real, but it does not justify cutting 41% in one morning against a number that nobody can have meant.',
        result: [
          ['Compact rate for that week at 09:30', '€29', '€46'],
          ['Bookings taken at the cut price', '17', 'none'],
          ['Revenue given away on seven-day rentals', '€2,023', 'none']
        ]
      },
      wrong: [
        { what: 'A group stays closed after the cars have come back.', seen: 'Compacts stand on the lot while the website offers only bigger cars.', then: 'Every stop-sell gets an end date, and the Capacity Planner\'s forecast is read against the open groups each morning.' },
        { what: 'One broker keeps the old, cheaper rate.', seen: 'Bookings arrive at a price the reservation system no longer has.', then: 'Driftwood honors them, and the analyst loads that extranet again and test-books it.' },
        { what: 'The floor is set on last year\'s costs.', seen: 'A busy month earns less per car than the plan, with every rate inside the guardrails.', then: 'The Revenue Manager recalculates the floors when car prices, insurance or interest change.' }
      ],
      words: [
        ['Rate shop', 'A collection of what competitors charge, by branch, car group and date.'],
        ['Booking pace', 'How many bookings have come in so far, compared with the same day last year.'],
        ['Guardrail', 'A limit inside which the system may change a price without asking anybody.'],
        ['Stop-sell', 'Closing a car group for certain dates, so that nobody can book it.'],
        ['Broker extranet', 'The website on which a comparison site lets a supplier enter its prices.']
      ],
      real: [
        {
          who: 'National Car Rental',
          year: '1994',
          went: 'well',
          did: 'This American car rental company faced liquidation in 1993. It began managing capacity, prices and reservations together with mathematical models, and in July 1994 it installed a full revenue management system.',
          result: 'The system improved revenues by $56 million in its first year, according to the article about it.',
          by: 'Geraghty and Johnson, one of them at National, in the journal Interfaces, 1997',
          kind: 'study',
          url: 'https://econpapers.repec.org/RePEc:inm:orinte:v:27:y:1997:i:1:p:107-127'
        },
        {
          who: 'Two booksellers on Amazon',
          year: '2011',
          went: 'badly',
          did: 'Each let software set the price of the same biology textbook once a day from the other\'s price. One asked 0.9983 times the rival\'s figure, the other 1.270589 times. No limit stopped either of them.',
          result: 'The price climbed to $23,698,655.93 plus shipping on April 18. The next day one seller was down to $106.23.',
          by: 'The Register, from the account of the biologist who found it',
          kind: 'press',
          url: 'https://www.theregister.com/2011/04/26/amazon_pricing_algorithms/'
        }
      ]
    },

    fleet_moves: {
      about: [
        'Faro will run out of compacts on Saturday while Lisbon has cars standing still. Each day the Capacity Planner counts what each branch can rent, sets it against the bookings of the next three days and decides what moves, and whether people drive it or a truck carries it.',
        'A transfer costs money and takes a car off the market while it travels. Move too late and a family at the counter has a booking and no car. Move too many and they stand idle at the other end, and next week somebody pays to bring them back.'
      ],
      hand: [
        'The system says a car is at the branch even when it waits for a tire. So the planner also phones, and each branch counts differently.',
        'Bookings of three days are set against cars due back. A late return or a one-way renter going elsewhere changes the answer within the hour.',
        'A driver is quick but puts kilometers on the car and has to get home. A truck carries many, has to be booked a day ahead and costs the same half empty.',
        'Drivers and transporters are booked by phone and email. If the booking comes after noon, the cheap truck slots are often gone.',
        'Arrival is recorded when somebody at the branch gets to it. Until then the system shows it where it no longer is.'
      ],
      ai: [
        'Position comes from the car itself, returns and releases from the rental and workshop systems. A car that is there is not yet a car that can go out.',
        'It searches for the cheapest set of moves that covers the forecast shortage. It sees only what the systems record, and nothing that was merely said.',
        'Jobs and bookings are written but not sent. No driver is called and no truck ordered before somebody approves.',
        'The planner asks what the plan cannot see: a broken charger, a road closed for a race, a fleet of renters landing at night.',
        'The cars still need hours on the road. Fuel, mileage and new scratches are recorded on arrival, before the next renter gets the key.'
      ],
      example: {
        title: 'Fourteen idle cars and one charger',
        start: 'On Thursday, August 13, Faro airport has 52 compact bookings for Saturday and will have 43 compacts. Lisbon airport has 14 standing idle, so the count says that nine can go. Nine of the 14 are electric. On Monday one of two chargers in Faro stopped working.',
        hand: [
          { at: 'Thu Aug 13, 09:00', who: 'rev_capacity', spent: 0.5, text: 'Counts compacts from the system: nine short in Faro, 14 idle in Lisbon.', doc: 'Fleet position report' },
          { at: '09:30', who: 'rev_capacity', spent: 0.25, text: 'Phones both branches. The supervisor in Faro mentions the dead charger.' },
          { at: '10:00', who: 'rev_capacity', spent: 0.25, text: 'Checks the three days of bookings again.', doc: 'Booking pace chart' },
          { at: '10:30', who: 'rev_capacity', spent: 0.25, text: 'Picks five petrol compacts and four petrol cars one group up.' },
          { at: '12:30', who: 'rev_capacity', spent: 0.5, text: 'No truck slot is left. Books nine drivers at €110 each. Two of the petrol compacts have been rented since morning, so electric ones replace them.', doc: 'Transfer order' },
          { at: 'Fri Aug 14, 17:00', who: 'rev_capacity', spent: 0.25, text: 'Updates the locations. Both electric cars arrived nearly empty, and one charger could not fill both.' }
        ],
        ai: [
          { at: 'Thu Aug 13, 09:00', who: 'ai', text: 'Counts from the cars\' positions, returns due and workshop releases: nine short in Faro on Saturday.' },
          { at: '09:02', who: 'ai', text: 'Proposes a truck for seven electric and two petrol compacts, €810, and drafts the booking.', doc: 'Transfer order' },
          { at: '09:20', who: 'rev_capacity', spent: 0.5, text: 'Reads the Faro supervisor\'s message about the charger. Swaps in five petrol compacts and four petrol cars one group up.' },
          { at: '09:55', who: 'rev_capacity', spent: 0.2, text: 'Approves the truck. The five compacts are blocked from new bookings in Lisbon.' },
          { at: 'Fri Aug 14, 16:00', who: 'lot_sup', spent: 0.2, text: 'Confirms nine arrivals with fuel and mileage.', doc: 'Transfer arrival confirmation' }
        ],
        decision: 'The electric cars stay in Lisbon, which has chargers and renters who drive in town. Four Faro renters get a bigger car at the compact price. That gives away some upgrade money, but an empty electric car behind a single charger on a Saturday is not a car anyone can rent.',
        result: [
          ['Transfer cost', '€990, nine drivers', '€810, one truck'],
          ['Cars ready to rent in Faro on Saturday morning', '8 of 9', '9 of 9']
        ]
      },
      wrong: [
        { what: 'A car counted as idle is already promised.', seen: 'A renter in the sending branch arrives after the truck has left.', then: 'Cars on a transfer order are blocked at once, and the planner finds the renter another car nearby.' },
        { what: 'The cars arrive dirty, empty or scratched.', seen: 'At arrival, or worse, by the next renter at the counter.', then: 'The receiving supervisor confirms fuel, mileage and damage, and damage from the drive is not charged to any renter.' }
      ],
      words: [
        ['Rentable car', 'A car that is clean, roadworthy, on site and not promised to anyone.'],
        ['Transfer', 'Moving an empty car from one branch to another, by driver or truck.'],
        ['One-way offer', 'A low price for renters who take a car where the company needs it.'],
        ['Telematics', 'A device in the car that reports where it is, its mileage and fuel.']
      ],
      real: [
        {
          who: 'Europcar',
          year: '2019',
          went: 'well',
          did: 'This European car rental company built a decision system with a consultancy that forecasts demand up to six months ahead, supports purchases, sales and transfers of cars, and feeds its rental pricing.',
          result: 'The authors report that managers in nine countries use its output as the starting point for all daily operations. The published summary names no amount saved.',
          by: 'Europcar and ACT Operations Research staff, in the journal Interfaces, January 2019',
          kind: 'study',
          url: 'https://ideas.repec.org/a/inm/orinte/v49y2019i1p1-40.html'
        }
      ]
    },

    corporate_rate: {
      about: [
        'A company that rents often wants one price list instead of the daily rate. It sends its travel policy and its questions. A sales manager looks up what the account really rented, prices each car group and season above the floor, and writes the offer. The Chief Business Officer signs off the discount.',
        'The agreement runs for a year and the counter has to honor every line of it. A discount guessed too deep loses money on each rental day, and a promise copied from an old offer can bind branches that never heard of it.'
      ],
      hand: [
        'The price tables get read first. The duties hide further back, in the travel policy: cover, billing, how fast a car must be ready.',
        'Rental days, damage and no-shows come from the Revenue Manager, who pulls them between pricing rounds. The request can wait two days.',
        'Each car group and season is a row. The floor says what a day must earn to pay for holding the car at forecast demand.',
        'Most answers are pasted over from an earlier tender. Nobody remembers which of them were promises made to one particular customer.',
        'A discount goes up with expected days and margin. Once approved, the rates are loaded under a corporate code that the counter enters at pick-up.'
      ],
      ai: [
        'Each duty is listed with its page, by city and car group, including those that are not about price.',
        'It reports days, seasons, damage and no-shows as recorded. Why a month was quiet is nowhere in those records.',
        'Rates are proposed above the floor, with the margin beside each. It may not go below, and it cannot grant a discount.',
        'Answers come from approved wording. A sentence that is true for a normal request can be attached to a question it does not answer.',
        'The customer pushes on price and service. What Driftwood gives up for what is a trade the sales manager makes and the Chief Business Officer approves.'
      ],
      example: {
        title: 'A car within two hours, on page 11',
        start: 'On Monday, September 7, Morvane Surveys asks to renew its rate agreement, about 2,400 rental days a year, by Friday, September 18. Graça Meirim, who runs their travel, sends a new policy. Page 11 demands a car of the booked group within two hours of the call, at any branch, all year.',
        hand: [
          { at: 'Mon Sep 7, 09:00', who: 'rev_sales', spent: 1, text: 'Reads the request and skims the policy for car groups and billing.' },
          { at: '10:00', who: 'rev_sales', spent: 0.25, text: 'Asks for the account\'s history.', doc: 'Account history request' },
          { at: 'Wed Sep 9, 14:00', who: 'rev_mgr', spent: 1.25, text: 'Pulls last year\'s 2,400 rental days and sends the floors, €33 for a compact.', doc: 'Price floor check' },
          { at: 'Thu Sep 10, 09:00', who: 'rev_sales', spent: 2.5, text: 'Prices the groups in a spreadsheet and puts compacts at €38.' },
          { at: 'Mon Sep 14, 09:00', who: 'rev_sales', spent: 2, text: 'Writes the offer. Copies "Yes" for guaranteed availability from last year\'s answers.' },
          { at: 'Wed Sep 16, 11:00', who: 'cbo', spent: 0.5, text: 'Approves the discount from rates, days and margin.', doc: 'Discount approval request' },
          { at: 'Thu Sep 17, 16:00', who: 'rev_sales', spent: 0.5, text: 'Sends the rates to be loaded. The agreement promises two hours everywhere.', doc: 'Corporate rate load' }
        ],
        ai: [
          { at: 'Mon Sep 7, 09:00', who: 'ai', text: 'Reads request and policy, lists the two-hour duty from page 11 and summarizes last year\'s 2,400 rental days.' },
          { at: '09:10', who: 'ai', text: 'Proposes €38 for a compact and drafts the answer: "Yes. A car is guaranteed when booked 48 hours ahead."' },
          { at: '10:00', who: 'rev_sales', spent: 1, text: 'Stops at that line. Sees last year\'s 40 short-notice bookings: 34 at Lisbon airport, 6 at Porto.' },
          { at: 'Mon Sep 14, 14:00', who: 'rev_sales', spent: 1.75, text: 'Offers Graça two hours at Lisbon and Porto airports outside July and August, otherwise the usual 48 hours. Graça accepts, at €38.' },
          { at: 'Wed Sep 16, 11:00', who: 'cbo', spent: 0.25, text: 'Approves the discount and the narrower promise.', doc: 'Discount approval request' },
          { at: '14:00', who: 'rev_sales', spent: 0.5, text: 'Checks the loaded rates and sends the counter the agreement.', doc: 'Corporate rate agreement' }
        ],
        decision: 'Morvane gets €38 and a two-hour promise only where it uses it and where cars can be held: Lisbon and Porto airports, outside July and August. A small branch in summer can have nothing left by noon. A guarantee was the expensive part of this offer, and no price sheet shows it.',
        result: [
          ['Two-hour guarantee signed for', 'every branch, all year', 'two airports, ten months'],
          ['Offer agreed', 'Thu Sep 17', 'Wed Sep 16']
        ]
      },
      wrong: [
        { what: 'The counter does not apply the agreement.', seen: 'An employee of the account is charged the walk-up rate or sold cover already included.', then: 'The invoice is corrected, and the corporate code and included cover are checked in the branch system.' },
        { what: 'The promised rental days never come.', seen: 'After two quarters the account has rented half of what the discount assumed.', then: 'The sales manager reopens the rates, if the agreement ties them to volume. If it does not, they run until the agreement expires.' }
      ],
      words: [
        ['Travel policy', 'The rules a company sets for what its staff may book and what a supplier must provide.'],
        ['Price floor', 'The lowest daily rate that still pays for holding the car.'],
        ['Corporate code', 'The number that brings up an account\'s agreed rates and rules at booking.'],
        ['No-show', 'A booked car that nobody collects and nobody cancels.']
      ],
      real: [
        {
          who: 'State of Connecticut',
          year: '2007',
          went: 'mixed',
          did: 'Its state auditors checked how agencies used a rental contract with Enterprise, which set the rates and included insurance.',
          result: 'They found cars charged above the class requested, insurance billed although the rate included it, and sales tax the state did not owe. One four-day request for a compact was charged at the luxury rate.',
          by: 'Auditors of Public Accounts, report of August 2007',
          kind: 'audit',
          url: 'https://wp.cga.ct.gov/apa/wp-content/cgacustom/reports/special/SPECIAL_Enterprise%20Rent-A-Car%20Contract_20070824.pdf'
        }
      ]
    },

    campaign_reporting: {
      about: [
        'Search engines, social networks and affiliates each report what Driftwood spent with them and what they say it brought. Every Monday somebody sets those claims against real bookings and the month\'s budget, market by market, writes down what happened and moves money from where it works badly to where it works well.',
        'The platforms grade their own work, and each may claim the same booking. Without the match to the reservation system, money follows the loudest report. Without the pacing check, a market can spend its month by the twentieth.'
      ],
      hand: [
        'Each platform has its own export, its own date format and its own idea of which day a booking belongs to. An hour goes by before anything is compared.',
        'Campaign names differ by market and language. One misspelled name drops its spend out of the total without any warning.',
        'Matching runs on the booking reference or on the identifier an ad click carries. What matches neither is filed as direct.',
        'Spend to date is set against the share of the month gone, market by market. A weekend or a holiday makes a market look behind when it is not.',
        'The commentary explains every red number. Often the true answer is that nobody has found out yet.',
        'Budgets are typed into each platform. A move made Monday shows its effect days later, mixed with everything else that changed.'
      ],
      ai: [
        'Loading needs no hands. A platform that changes a column can still leave a day empty, and an empty day looks like a cheap one.',
        'It joins each claimed conversion to a real reservation and its margin. A booking whose trail broke on the way looks as if no ad had brought it.',
        'The draft gives a likely cause for each jump. Likely is not checked, and the agent reads nothing outside the warehouse.',
        'Moves of up to 10% of a market\'s daily budget are applied. Anything larger waits, with its numbers, for a person.',
        'A large cut or a new test stakes real bookings. The head of performance marketing decides and says what would prove the decision wrong.'
      ],
      example: {
        title: 'Germany, at double the cost per booking',
        start: 'On Monday, October 12, last week\'s figures show Germany spending its usual €8,000 while bookings matched to ads fell from 380 to 210. Cost per booking went from €21 to €38. The month\'s budget is tight, and Germany is the obvious place to take money from.',
        hand: [
          { at: 'Mon Oct 12, 08:30', who: 'mkt_perf', spent: 1, text: 'Exports last week from every platform.' },
          { at: '09:30', who: 'mkt_perf', spent: 1.25, text: 'Pastes them into the master sheet and repairs names and dates.' },
          { at: '10:45', who: 'mkt_perf', spent: 1.75, text: 'Matches conversions to reservations. Germany shows 210.' },
          { at: '13:00', who: 'mkt_perf', spent: 0.5, text: 'Sets spend against the plan: Germany is on budget but expensive.' },
          { at: '13:30', who: 'mkt_perf', spent: 1, text: 'Writes that German ads have stopped working and emails the report.' },
          { at: '14:30', who: 'mkt_perf', spent: 0.5, text: 'Cuts the German daily budgets by 25%, €2,000 a week.', doc: 'Budget change' }
        ],
        ai: [
          { at: 'Mon Oct 12, 06:00', who: 'ai', text: 'Flags Germany: cost per booking up 81%. Proposes a 25% cut and, being over its limit, applies nothing.', doc: 'Anomaly alert' },
          { at: '09:00', who: 'mkt_perf', spent: 0.5, text: 'Reads the alert and passes on the proposal.', doc: 'Budget reallocation proposal' },
          { at: '09:30', who: 'mkt_perf_head', spent: 0.5, text: 'Looks up all German bookings, however they arrived: 649, against 655 the week before.' },
          { at: '10:00', who: 'mkt_martech', text: 'Finds that the website release of Tuesday, October 6, drops the click identifier on German pages.' },
          { at: '14:00', who: 'mkt_perf_head', spent: 0.5, text: 'Refuses the cut, asks Tech for a fix and marks the week\'s German figures as unreliable.', doc: 'Weekly marketing report' }
        ],
        decision: 'The German budget stays. Almost as many Germans booked as the week before, so the ads had not stopped working: their bookings were arriving unlabeled and being counted as direct. A cost per booking depends on an unbroken trail from click to reservation.',
        result: [
          ['German weekly budget after Monday', '€6,000', '€8,000'],
          ['Broken tracking found', 'not found', 'Mon Oct 12']
        ]
      },
      wrong: [
        { what: 'Two platforms claim the same booking.', seen: 'Their conversions, added together, exceed the reservations in the system.', then: 'The report counts reservations first and shares each among channels by one written rule.' },
        { what: 'Canceled bookings stay in the return figure.', seen: 'A campaign looks profitable and the branches see few of its renters.', then: 'Returns are restated a few weeks later, after cancellations and no-shows, before any large move.' }
      ],
      words: [
        ['Pacing', 'Whether spend so far matches the share of the month that has passed.'],
        ['Conversion', 'What an ad platform counts as success, here a booking it says it brought.'],
        ['Click identifier', 'A code in the web address that ties a booking to the ad clicked.'],
        ['Cost per booking', 'Ad spend divided by the bookings counted for it.']
      ],
      real: [
        {
          who: 'Uber',
          year: '2017',
          went: 'mixed',
          did: 'This American ride-hailing company removed some ads over where they appeared and saw no significant drop in new users. A closer look found networks reporting more daily clicks than they had users, and claiming sign-ups that came on their own.',
          result: 'It cut two thirds of an ad budget of about $150 million with no negative effects, and sued over ad fraud.',
          by: 'The Hustle, a business newsletter, retelling an Uber executive\'s account',
          kind: 'press',
          url: 'https://thehustle.co/01072021-uber-ad-spend'
        }
      ]
    },

    search_bidding: {
      about: [
        'People type what they want into a search engine, and Driftwood bids to be shown. For each market and language somebody reads the queries, adds the ones worth buying, blocks the rest, and raises or lowers what a booking may cost. Sold-out dates and changed prices have to reach the ads too.',
        'Every click is paid for, whether or not a car can follow. Bids set on last week\'s results keep buying searches for dates that are now full, while dates with a lot full of idle cars go unadvertised.'
      ],
      hand: [
        'Thousands of lines, most with one click. In French, "sans permis" means a small car driven without a license, which Driftwood does not rent.',
        'A blocked word applies to every search that contains it. Block "gratuit" and "annulation gratuite", free cancellation, goes with it.',
        'Pricing answers when the morning round is done. The answer names car groups and pick-up dates, but campaigns are built by city.',
        'Each campaign has its own target. A change needs days of bookings before anybody can say whether it was right.',
        'Pausing takes one click. Remembering to switch on again takes a note, and the note is in somebody\'s calendar.',
        'The log says what changed. A week later, prices, weather and competitors have changed as well, so cause stays a guess.'
      ],
      ai: [
        'Similar queries are grouped, in every language. A proposed negative is only a proposal until somebody who reads the language approves it.',
        'The platform bids on what it is told a booking is worth. Margin that arrives late or counts cancellations teaches it to buy the wrong customers.',
        'Availability lowers targets and pauses campaigns without asking. The signal is by pick-up date, and a campaign has no pick-up date.',
        'The manager reads the list of changes, not only the results. A paused campaign spends nothing and therefore never appears among the costly ones.',
        'Guardrails say how far the automation may go. An experiment keeps a test group and a control group, or it proves nothing.'
      ],
      example: {
        title: 'Sold out in August, silent in October',
        start: 'On Monday, July 13, Faro airport closes compact and economy cars for August 8 to 22. The French campaign for car rental at Faro brought 96 bookings last week, and 61 of them were for pick-up in September or later.',
        hand: [
          { at: 'Mon Jul 13, 09:00', who: 'mkt_perf', spent: 2.5, text: 'Reads the French search terms line by line.', doc: 'Search terms report' },
          { at: '14:00', who: 'mkt_perf', spent: 1.5, text: 'Adds keywords and negatives.', doc: 'Keyword and negative list' },
          { at: 'Tue Jul 14, 09:00', who: 'mkt_perf', spent: 0.5, text: 'Asks what is sold out and hears: Faro, compact and economy.', doc: 'Sold-out and price change notice' },
          { at: '10:00', who: 'mkt_perf', spent: 1.5, text: 'Lowers targets on the other campaigns.' },
          { at: '14:00', who: 'mkt_perf', spent: 0.5, text: 'Pauses the whole Faro campaign and notes "back on after August".' },
          { at: 'Mon Jul 20, 09:00', who: 'mkt_perf', spent: 0.5, text: 'Checks the week. French bookings for autumn at Faro have dropped from 61 to 14. Switches it back on.' }
        ],
        ai: [
          { at: 'Mon Jul 13, 06:00', who: 'ai', text: 'Sees availability fall at Faro and pauses the French campaign, as its rule says.', doc: 'Bid and target update' },
          { at: '06:05', who: 'ai', text: 'Clusters the search terms and proposes keywords and negatives.' },
          { at: 'Tue Jul 14, 09:00', who: 'mkt_perf', spent: 1, text: 'Approves the French lists and strikes "gratuit".', doc: 'Keyword and negative list' },
          { at: '10:00', who: 'mkt_perf', spent: 0.5, text: 'Reads the changes, finds the pause and the 61 autumn bookings, and switches it on.' },
          { at: '11:00', who: 'mkt_ai_automation', spent: 1, text: 'Changes the rule: a pause needs most of the next 90 days full, otherwise only the target drops.' }
        ],
        decision: 'The campaign runs on with a lower return target, and the August dates show as sold out on the landing page. Two sold-out weeks do not make Faro full: somebody searching in July is as likely to want a car in October. The signal was right about the cars and wrong about the searches.',
        result: [
          ['French Faro campaign switched off for', 'six days', 'one day'],
          ['Mistake noticed', 'Mon Jul 20', 'Tue Jul 14']
        ]
      },
      wrong: [
        { what: 'A blocked word takes good searches with it.', seen: 'Bookings from one language fall while its clicks get cheaper.', then: 'The negative list is searched for the word, and new negatives are tested against last month\'s booked queries first.' },
        { what: 'The platform learns from a wrong value.', seen: 'It buys more and more one-day rentals that get canceled.', then: 'The value sent back is corrected to margin after cancellations, and the targets are held steady while it relearns.' }
      ],
      words: [
        ['Search term', 'What a person actually typed before the ad appeared.'],
        ['Negative keyword', 'A word that stops the ad from showing for searches containing it.'],
        ['Return target', 'How much booking value the platform should bring for each euro of ads.'],
        ['Conversion value', 'The worth of one booking, as reported back to the ad platform.']
      ],
      real: [
        {
          who: 'eBay',
          year: '2014',
          went: 'mixed',
          did: 'This American online marketplace switched search ads off in large controlled experiments, to measure what they caused and not merely what followed a click.',
          result: 'Ads on its own brand name had no measurable short-term benefit. Ads on other words swayed new and infrequent users, but the average return was negative.',
          by: 'Blake, Nosko and Tadelis, who worked with eBay Research Labs, in a 2014 paper for Econometrica',
          kind: 'study',
          url: 'https://faculty.haas.berkeley.edu/stadelis/BNT_ECMA_rev.pdf'
        }
      ]
    },

    creative_production: {
      about: [
        'An autumn offer needs headlines, pictures and a page to land on, in every market and every ad format. The marketing team writes the brief, gets drafts made, checks each price and picture against what a renter can really book and do, and loads the files into the ad platforms.',
        'Ads wear out: people who have seen one often enough stop clicking. When a set takes two weeks to make, the old one runs on. When hundreds of versions appear in an hour, somebody still has to look at each promise they make.'
      ],
      hand: [
        'The brief names offer, markets and the price that may be claimed. Then the wait begins: first drafts take days, and a change means another round.',
        'A headline has about 30 characters. German words for car groups eat half of that, so each language is written again, not translated.',
        'One picture becomes square, tall and wide. In the tall crop the car is often cut in half.',
        'The page comes from a template, but Tech publishes it, and the ad cannot go live before the page does.',
        'Comments arrive in separate emails and contradict each other. The price is checked against a sheet that may already be a week old.',
        'Each platform takes its own upload. A file named by hand and named wrong cannot be matched to its results later.'
      ],
      ai: [
        'One brief gives copy and pictures for each group, market and format. Generated scenes look like photographs of places that never were.',
        'It checks logo, price claim and whether the car is in the fleet. What a renter is forbidden to do with that car is in none of those checks.',
        'The page pulls the price live, so whoever clicks reads the same figure in both places.',
        'The manager looks at each variant as a renter would, and as the lawyer of a renter would after a damage bill.',
        'Which versions meet in a test is a choice. After two weeks somebody has to judge the figures, because clicks and kept bookings can disagree.'
      ],
      example: {
        title: 'The hatchback on the beach',
        start: 'On Monday, August 31, Driftwood wants ads for an autumn offer in the Algarve: compacts from €24 a day on rentals of seven days, for Portugal, Britain, Germany and France. The rental agreement excludes damage from driving on beaches and unpaved tracks.',
        hand: [
          { at: 'Mon Aug 31, 09:00', who: 'mkt_perf', spent: 2, text: 'Writes the brief for an outside agency.', doc: 'Creative brief' },
          { at: 'Fri Sep 4', who: 'mkt_perf', spent: 5, text: 'Writes headlines in four languages around the agency\'s photo: a compact on the beach at sunset.' },
          { at: 'Mon Sep 7', who: 'mkt_perf', spent: 5, text: 'Resizes the pictures for every placement.' },
          { at: 'Tue Sep 8', who: 'mkt_perf', spent: 3, text: 'Builds the page and asks Tech to publish it.', doc: 'Landing page request' },
          { at: 'Thu Sep 10', who: 'mkt_brand', spent: 2, text: 'Reviews eight versions and adds "seven days or more" beside the price. The picture stays.' },
          { at: 'Mon Sep 14', who: 'mkt_perf', spent: 3, text: 'Uploads and names the files.', doc: 'Ad upload' },
          { at: 'Mon Oct 5', who: 'sh_returner', text: 'Answers a damage bill for a car stuck in the sand with a screenshot of the ad.' }
        ],
        ai: [
          { at: 'Mon Aug 31, 09:00', who: 'mkt_perf', spent: 1, text: 'Writes the brief with the confirmed price and its conditions.', doc: 'Creative brief' },
          { at: '10:00', who: 'ai', text: 'Makes 48 variants. All pass the checks for logo, price and fleet.', doc: 'Generated variant set' },
          { at: 'Tue Sep 1, 09:00', who: 'mkt_brand', spent: 3, text: 'Rejects 14, among them every one with a compact parked on the sand.', doc: 'Approved asset pack' },
          { at: '14:00', who: 'mkt_perf', spent: 1, text: 'Asks Tech to publish the page variants.', doc: 'Landing page request' },
          { at: 'Wed Sep 2, 09:00', who: 'mkt_perf', spent: 1, text: 'Uploads the 34 approved files.', doc: 'Ad upload' },
          { at: '11:00', who: 'mkt_perf', spent: 0.5, text: 'Picks what to test against what.' },
          { at: 'Wed Sep 16, 09:00', who: 'mkt_perf', spent: 1.5, text: 'Reads the results: the coast road beats the old town street in three markets.' }
        ],
        decision: 'The beach pictures are thrown out, and "cars stay on paved ground in every scene" goes into the brand rules. Nothing was wrong with the car, the logo or the number. But an ad that shows the car on sand invites exactly the drive whose damage the renter would have to pay.',
        result: [
          ['Ads live, versions to test', 'Sep 14, 8', 'Sep 2, 34'],
          ['The car on the sand is noticed', 'after a damage bill, Oct 5', 'before anything runs']
        ]
      },
      wrong: [
        { what: 'The price in the ad can no longer be booked.', seen: 'Clicks rise and bookings do not, or a renter complains with a screenshot.', then: 'The from-price is tied to the live rate, and the ad stops when no car is left at it.' },
        { what: 'A translated condition loses its meaning.', seen: 'One market books one-day rentals expecting the weekly price.', then: 'A reader of that language checks every condition line, and the corrected wording becomes the approved one.' }
      ],
      words: [
        ['Creative', 'The pictures, videos and words that make up an ad.'],
        ['Variant', 'One version of an ad, differing in picture, headline or format.'],
        ['Landing page', 'The page a click leads to, built for that one offer.'],
        ['From-price', 'The lowest price an ad names, which must really be bookable.']
      ],
      real: [
        {
          who: 'Sixt',
          year: '2017',
          went: 'badly',
          did: 'This car rental company ran online display ads whose "from" price per day was filled in from a data feed, based on a long prepaid rental from one station.',
          result: 'Britain\'s Advertising Standards Authority sided with a customer who complained. The example shown was a 12-day rental booked six months ahead, and the ad was found likely to mislead and banned in that form.',
          by: 'Advertising Standards Authority, ruling of November 2017',
          kind: 'regulator',
          url: 'https://www.asa.org.uk/rulings/sixt-rent-a-car-ltd-a17-389286.html'
        }
      ]
    },

    platform_change: {
      about: [
        'Pricing wants a new fee shown, marketing wants a new field in the booking form, a branch wants the app to stop offering a car group it does not have. Each wish becomes a ticket, then a change to the code of the website, the app or the rental system, then a release that reaches every customer at once.',
        'The booking funnel is where the money comes in, so a small slip there is expensive. A wrong price on the screen binds the company. A broken payment button loses bookings until somebody notices. That is why a second pair of eyes stands before every release.'
      ],
      hand: [
        'Pricing, marketing and the branches all call their request urgent. What the renter must see, in which language and before which button is settled in meetings, and a missed question there comes back as rework a week later.',
        'Most of the time goes into finding where the old rule lives. A fee may be worked out in the rental system, repeated on the website and typed once more into the confirmation email.',
        'The reviewer has their own work to finish. A small request can sit two days, and the longer the pull request, the thinner the reading.',
        'A test booking on each of three platforms, with a test card, then cancel it. Screens in other languages often get a glance for layout, because the tester cannot read them.',
        'Releases go out on set weekdays, never just before a weekend. Payments are watched for an hour, and the release note tells the service desk what callers will see.'
      ],
      ai: [
        'The plan is read before any code exists. It lists every place the rule appears, and questions such as whether the fee also applies to vans go back to a person.',
        'The agent writes the tests as well as the code. So a passing test proves that the code does what the agent understood, and pricing may have meant something else.',
        'A second model catches missing tests, leaked keys and forgotten error cases. What was said in the pricing meeting is beyond it, and its approval does not count for the merge.',
        'The engineer answers for every line, including text in a language they do not speak. For that they need a person who does, and the agent cannot vouch for itself.',
        'The new version goes to a small share of visitors first. If completed bookings drop or card payments fail, the platform engineer switches back and asks questions afterwards.'
      ],
      example: {
        title: 'A German sentence that said the opposite',
        start: 'From October 1, a car returned without a full tank costs the missing fuel plus a €25 refueling fee. Pricing wants that on the payment page in all six languages. About 900 bookings a week are made in German, and nobody on the engineering team reads it.',
        hand: [
          { at: 'Mon Sep 7, 10:00', who: 'tfp_head', spent: 0.5, text: 'Puts the fuel notice ahead of two other requests.', doc: 'Change priority list' },
          { at: 'Tue Sep 8, 10:00', who: 'tfp_eng_mgr', spent: 2.5, text: 'Meets pricing and the service desk twice and writes the ticket.', doc: 'Ticket with acceptance criteria' },
          { at: 'Mon Sep 14, 09:00', who: 'tfp_engineer', spent: 5, text: 'Collects five translations by email, then writes the change and its tests.' },
          { at: 'Tue Sep 15, 14:00', who: 'tfp_platform', spent: 1.5, text: 'Reviews the pull request and wants one more test.', doc: 'Pull request' },
          { at: 'Wed Sep 16, 09:00', who: 'tfp_engineer', spent: 3, text: 'Makes test bookings on web, iOS and Android and sends pricing screenshots.', doc: 'Rate display check' },
          { at: 'Tue Sep 22, 10:00', who: 'tfp_platform', spent: 1.5, text: 'Releases, watches payments and writes what agents will hear about.', doc: 'Release note' }
        ],
        ai: [
          { at: 'Tue Sep 8, 10:00', who: 'tfp_eng_mgr', spent: 1, text: 'Writes the ticket with the exact English sentence pricing wants.', doc: 'Ticket with acceptance criteria' },
          { at: '11:00', who: 'ai', text: 'Names four places to change and asks whether vans pay the same fee.' },
          { at: '11:15', who: 'tfp_engineer', spent: 0.5, text: 'Answers the question and lets the agent start.' },
          { at: '11:45', who: 'ai', text: 'Writes the change and 40 tests, all green, and reviews its own pull request.', doc: 'Pull request' },
          { at: 'Wed Sep 9, 09:00', who: 'tfp_engineer', spent: 3, text: 'Reads every line. The German file reuses a key named for the old prepaid fuel option.' },
          { at: '13:00', who: 'svc_tl', spent: 0.5, text: 'Reads that German line aloud: there is no need to bring the car back full.' },
          { at: '14:00', who: 'tfp_engineer', spent: 1, text: 'Replaces the line, has all six read by speakers and sends pricing screenshots.', doc: 'Rate display check' },
          { at: 'Thu Sep 10, 10:00', who: 'tfp_platform', spent: 2, text: 'Releases to a tenth of visitors first, then to all.', doc: 'Release note' }
        ],
        decision: 'The release waits a day until a person has read every language. All 40 tests had passed: they checked that each language had a sentence and that it fit the screen, not what it promised. Renters told that a full tank is not needed could rightly refuse to pay for the missing fuel and the fee.',
        result: [
          ['From ticket to release', '2 weeks', '2 days']
        ]
      },
      wrong: [
        { what: 'A fee changes on the website but not in the app.', seen: 'A renter shows a phone at the counter with the old amount on it.', then: 'The counter honors what was shown, and engineering looks for every other copy of the rule.' },
        { what: 'A release breaks payment on one kind of phone only.', seen: 'Completed bookings from that phone fall while the website looks normal.', then: 'The platform engineer rolls back first. The missing test is written before the next attempt.' },
        { what: 'The agent changes more than the ticket asked for.', seen: 'The pull request touches files that the plan never named.', then: 'The engineer sends it back and has it split.' }
      ],
      words: [
        ['Booking funnel', 'The row of screens from choosing dates to paying.'],
        ['Pull request', 'A proposed code change, held back until somebody approves it.'],
        ['Translation key', 'The internal name under which each language stores its own sentence.'],
        ['Roll back', 'To put the previous version live again.']
      ],
      real: [
        {
          who: 'Airbnb',
          year: '2025',
          went: 'well',
          did: 'This home rental platform had language models rewrite nearly 3.5 thousand test files of its web code for a new testing tool, with automatic checks after each step.',
          result: 'The job took six weeks instead of an estimated 1.5 years. The pipeline finished 97% of the files by itself, and engineers fixed the rest by hand.',
          by: 'Airbnb, on its engineering blog',
          kind: 'company',
          url: 'https://airbnb.tech/uncategorized/accelerating-large-scale-test-migration-with-llms/'
        },
        {
          who: 'METR',
          year: '2025',
          went: 'mixed',
          did: 'This research group gave 16 experienced programmers real tasks in their own open-source projects and decided by lot whether AI tools were allowed.',
          result: 'With AI, tasks took 19% longer, although the programmers believed they had been faster. In February 2026 METR wrote that developers are probably sped up more than a year before, but that the size is very uncertain.',
          by: 'METR, study of July 2025 and update of February 2026',
          kind: 'study',
          url: ['https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/', 'https://metr.org/blog/2026-02-24-uplift-update/']
        }
      ]
    },

    broker_recon: {
      about: [
        'Many renters pay a broker on a comparison site weeks before they travel. They reach the counter with a voucher, and the broker owes Driftwood the rent less its commission. Each month the broker sends a statement of what it believes it owes. An accountant has to hold every line against what really happened at the counter.',
        'The two sides see different things. The broker knows what was sold, Driftwood knows who turned up, which car they got and how long they kept it. Left unchecked, the gap is settled the way the statement says, and after a few months nobody can prove otherwise.'
      ],
      hand: [
        'Each broker has its own layout and its own name for the voucher number. Columns are moved around before a single line can be compared.',
        'The voucher number should be on the rental agreement, but a counter agent in a rush types it wrong or not at all. Then the search goes by name and pick-up date.',
        'A difference is not yet a claim. An upgrade sold at the counter was paid there by the renter, so the broker owes nothing for it.',
        'Each disputed line needs its proof: the signed agreement, the return time, the invoice. Contracts set a deadline for disputes, and a line sent late is lost.',
        'What the broker pays is booked, and what is disputed stays open by broker and month. Small remainders pile up there, because chasing €40 costs more than an hour of work.'
      ],
      ai: [
        'Spreadsheets, PDF files and extranet exports are read alike. A voucher number with two digits swapped is matched by name and date, and marked as a guess.',
        'The cause comes from the records: return time against booked days, car group against group sold. A record shows that nobody collected a car, never why.',
        'The list is a draft. Lines that rest on a guessed match are kept apart, so that nothing goes to a broker on a likeness.',
        'No-shows and large amounts are opened one by one. The accountant asks whether the claim is fair as well as provable, and sends nothing they would not defend on the phone.',
        'Items older than a quarter are agreed with the broker in one call or written off. A write-off goes up for signature with its reason, so that the same gap cannot vanish every month.'
      ],
      example: {
        title: 'Nine no-shows and a locked counter',
        start: 'The September statement from Tidewren Holidays lists 340 vouchers. On 46 of them it does not agree with the rental records. Nine are bookings that nobody collected, worth a no-show fee of €80 each. All nine are at a regional airport.',
        hand: [
          { at: 'Mon Oct 5, 09:00', who: 'tfp_accountant', spent: 0.5, text: 'Saves the statement and rearranges its columns.', doc: 'Broker statement' },
          { at: '09:30', who: 'tfp_accountant', spent: 3.5, text: 'Matches vouchers to agreements one by one and skips gaps of one day or less.' },
          { at: '14:00', who: 'tfp_accountant', spent: 0.5, text: 'Lists what is left, with all nine no-shows taken from the counter report.', doc: 'No-show report' },
          { at: '14:30', who: 'tfp_accountant', spent: 0.5, text: 'Sends a claim of €1,480 with the agreements attached.', doc: 'Voucher dispute list' },
          { at: 'Tue Oct 6, 10:00', who: 'tfp_accountant', spent: 0.5, text: 'Books the payment and carries the open lines forward.' },
          { at: 'Wed Oct 28, 11:00', who: 'tfp_controller', spent: 0.5, text: 'Goes through old items on the phone with the broker.', doc: 'Broker balance report' }
        ],
        ai: [
          { at: 'Mon Oct 5, 08:00', who: 'ai', text: 'Matches 294 vouchers cleanly and finds differences on the other 46.', doc: 'Broker statement' },
          { at: '08:05', who: 'ai', text: 'Sorts them: 18 extra days, 9 upgrades, 9 no-shows, 6 cancellations, 4 wrong rates.' },
          { at: '08:10', who: 'ai', text: 'Drafts a claim of €2,520 for extra days, rates and all nine no-shows.' },
          { at: '10:00', who: 'tfp_accountant', spent: 1.25, text: 'Opens the no-shows. Seven flights landed after 23:00, when that counter closes.' },
          { at: '11:15', who: 'tfp_accountant', spent: 0.25, text: 'Drops those seven and sends €1,960, naming the renters who found nobody there.', doc: 'Voucher dispute list' },
          { at: 'Wed Oct 28, 11:00', who: 'tfp_controller', spent: 0.5, text: 'Settles old items with Tidewren and raises the closing hour with Branch Operations.', doc: 'Broker balance report' }
        ],
        decision: 'The seven are not claimed. The vouchers carried the flight numbers, and the delayed flights landed after the counter had closed. Those renters did not stay away: they could not get a car. Claiming €560 would have charged the broker, and perhaps in the end the renters, for Driftwood\'s own locked door.',
        result: [
          ['Claim sent', '€1,480', '€1,960'],
          ['No-shows claimed that were not', '7', 'none']
        ]
      },
      wrong: [
        { what: 'A voucher is matched to the wrong rental.', seen: 'The broker sends back an agreement with another pick-up date than the voucher.', then: 'The accountant unpicks both lines, and guessed matches are held for a person from then on.' },
        { what: 'The broker still uses an old commission rate.', seen: 'Every line is short by the same small share.', then: 'The controller sends the signed rate sheet and claims all months since the change together.' },
        { what: 'The same shortfall is written off month after month.', seen: 'A yearly total for one broker that nobody had added up.', then: 'The sales manager gets the figure before the contract is renewed.' }
      ],
      words: [
        ['Voucher', 'The proof that a renter has already paid the broker for a booking.'],
        ['No-show', 'A booking where nobody collects the car.'],
        ['Commission', 'The share of the rent that the broker keeps.'],
        ['Write-off', 'Giving up an amount in the books because it will not be collected.']
      ],
      real: [
        {
          who: 'TUI Travel',
          year: '2010',
          went: 'badly',
          did: 'This European travel group ran one British system for bookings in its shops and website and another for tour operations. After cost cuts, the checks that the two held the same data lapsed, and discounts were recorded wrongly.',
          result: 'It wrote off £117 million and restated a year. By its annual report, revenue had been overstated by £87 million over six years, plus £30 million in unmatched credits.',
          by: 'TUI Travel, statement of 2010, and its annual report as quoted by Travolution',
          kind: 'press',
          url: ['https://www.breakingtravelnews.com/news/article/tui-travel-plc-restatement-of-prior-year-financial-results', 'https://www.travolution.com/news/travel-sectors/tour-operators/thomson-system-error-caused-tuis-117m-accounts-hole/']
        }
      ]
    },

    seasonal_hiring: {
      about: [
        'From June the airports fill up, and the branches need more people to clean cars, move them and serve the counter. The branch says how many and from which week. Talent acquisition advertises, sorts the applicants and arranges interviews, the branch decides who joins, and a contract, a uniform and system accounts must be ready on the first day.',
        'The window is short and the same people are courted by hotels, caterers and parcel firms. A branch that is three drivers short in July has clean cars standing in the wrong place while renters wait at the counter. A rushed hire who may not legally do the job is worse still.'
      ],
      hand: [
        'Three jobs, three ads. A driver ad that says nothing about early starts, weekend shifts or gearboxes brings in people who have to be turned down later.',
        'The calls happen when applicants are at work or in class, so many take three tries. "Do you have a driving license?" gets a yes that leaves much unsaid.',
        'The branch manager is free between two waves of returns, the applicant on another afternoon. Each change costs a new round of calls, and by then some have taken another job.',
        'The license card is read front and back: category, validity and the codes printed beside it. Code 78 means the holder may drive only automatic cars.',
        'Uniform sizes go to the supplier, the account request to IT and the bank details to payroll. A missing handheld means the new starter watches for a day.'
      ],
      ai: [
        'The chat works at night and on Sundays, when seasonal applicants have time. It asks only what the job needs, and it takes each answer at its word.',
        'The ranking puts license, shifts and languages against what the branch asked for. It may not use age, origin or a gap in a résumé, and nobody is rejected on rank alone.',
        'The applicant picks a free slot and gets a reminder the day before. Managers block the hours with the most returns, so that nothing is booked into them.',
        'Ten minutes of talk and a short drive in the lot show what a form does not: punctuality, care around cars, how somebody speaks to a tired customer.',
        'The originals are compared with what was typed into the chat. No offer goes out until a person has held the work permit and the license.'
      ],
      example: {
        title: 'A perfect test drive in the only possible car',
        start: 'An airport branch asks for drivers from June to move cars between the return lane, the wash bay and the ready line. Kerstin Quandel applies on April 13, has a category B license and can work every shift. In that branch, 72 of every 100 cars have a manual gearbox.',
        hand: [
          { at: 'Mon Apr 13, 09:00', who: 'tfp_people', spent: 0.5, text: 'Writes the driver ad and posts it.', doc: 'Seasonal staffing request' },
          { at: 'Mon Apr 20, 10:00', who: 'tfp_people', spent: 1.5, text: 'Reads applications and reaches Kerstin on the third call. License: yes.' },
          { at: 'Tue Apr 21, 14:00', who: 'tfp_people', spent: 0.75, text: 'Finds an interview time and sends the branch the list.', doc: 'Candidate shortlist' },
          { at: 'Tue Apr 28, 10:00', who: 'lot_sup', spent: 1, text: 'Interviews, takes the nearest car for the test drive and says yes.', doc: 'Interview feedback' },
          { at: 'Wed Apr 29, 09:00', who: 'tfp_people', spent: 0.5, text: 'Turns over the license card and finds code 78 beside category B.' },
          { at: '10:00', who: 'tfp_people', spent: 0.75, text: 'Offers the counter job instead and prepares the contract.', doc: 'Payroll setup form' }
        ],
        ai: [
          { at: 'Mon Apr 13, 21:40', who: 'ai', text: 'Asks Kerstin about license, shifts and languages. Category B: yes.' },
          { at: '21:45', who: 'ai', text: 'Ranks Kerstin near the top for driver and books an interview for Thursday.', doc: 'Candidate shortlist' },
          { at: 'Thu Apr 16, 14:00', who: 'lot_sup', spent: 1, text: 'Interviews, takes the nearest car, an automatic, and says yes.', doc: 'Interview feedback' },
          { at: 'Fri Apr 17, 09:00', who: 'tfp_people', spent: 0.25, text: 'Turns over the license card: code 78, automatic cars only.' },
          { at: '09:20', who: 'tfp_people', spent: 0.25, text: 'Calls, explains and offers the counter job. Kerstin accepts.' },
          { at: '10:00', who: 'tfp_people', spent: 0.5, text: 'Signs the contract and asks for accounts and a handheld.', doc: 'New starter notice' }
        ],
        decision: 'Kerstin is hired as a rental sales agent, not as a driver. The answer in the chat was true, and the test drive went well because the car happened to be automatic. In a manual car Kerstin would be driving without the right to, and the next dent would be a matter for police and insurer. The chat now asks about code 78.',
        result: [
          ['From application to offer', '16 days', '4 days']
        ]
      },
      wrong: [
        { what: 'A screening question turns away applicants who would have been fine.', seen: 'Few applicants from one group ever reach an interview.', then: 'Talent acquisition goes back through some of the turned-down applications, rewrites the question and invites those it wronged.' },
        { what: 'Half of a new group of car movers may drive automatics only.', seen: 'In the first June week, manual cars stay standing in the return lane.', then: 'The supervisor swaps shifts so that each one has manual drivers, and the ad is corrected.' },
        { what: 'A starter has no account on day one.', seen: 'The new agent cannot open an agreement and works on a colleague\'s login.', then: 'IT creates the account the same hour. The shared login is not allowed to continue.' }
      ],
      words: [
        ['Category B', 'The ordinary car license in Europe.'],
        ['Code 78', 'A note on the license: automatic gearbox only.'],
        ['Ready line', 'The row of cleaned and fueled cars waiting for renters.'],
        ['Shortlist', 'The applicants worth an interview, with the facts the branch needs.']
      ],
      real: [
        {
          who: '7-Eleven',
          year: 'undated',
          went: 'well',
          did: 'This convenience store chain lets a chat assistant, sold by Workday, take applications by text message, screen them and book interviews into the calendars of store leaders.',
          result: 'According to the vendor, 85% of applicants were scheduled in less than an hour, and hiring became seven days faster.',
          by: 'Workday, the maker of the software, in a customer story',
          kind: 'vendor',
          url: 'https://www.workday.com/en-sg/customer-stories/a-h/7-eleven-streamlines-hiring-conversational-ai.html'
        },
        {
          who: 'Workday',
          year: '2025',
          went: 'mixed',
          did: 'A job applicant sued this maker of hiring software in the United States, claiming that its tools for ranking and screening put older applicants and others at a disadvantage.',
          result: 'A federal court let the age claim go ahead for a whole group, a first step and no ruling on the merits. In its filings Workday put the applications rejected with its tools at 1.1 billion.',
          by: 'The court order of May 2025, described by the law firm Proskauer',
          kind: 'court',
          url: 'https://www.proskauer.com/blog/ai-bias-lawsuit-against-workday-reaches-next-stage-as-court-grants-conditional-certification-of-adea-claim'
        }
      ]
    },

    monthly_pack: {
      about: [
        'The owners and the financing banks see Driftwood mostly through one document a month. It shows how many days the cars were out on rent, what each rental day earned, what the fleet cost, what was damaged and whether the loan conditions still hold. Each department supplies its part, and the Executive Office turns the parts into one account of the month.',
        'The banks lend against the fleet, so a wrong or quietly redefined figure is more than an embarrassment. Two systems rarely count cars the same way, because one looks at what can be rented today and the other at what has been paid for.'
      ],
      hand: [
        'The requests go out on the first working day with last month\'s file attached. Each department answers in its own layout, and commentary arrives later than numbers, if at all.',
        'The rental system and the books disagree on revenue, because a rental that runs over the month end is split differently. Each gap takes an email and a wait.',
        'Utilization is days on rent divided by days available. Which cars count as available decides the result, and that rule is nowhere in the spreadsheet itself.',
        'The loan agreement sets its own definitions of fleet value and debt, and they are used even where Finance usually counts differently. A missed ratio can let a bank call in the loan.',
        'Three people mark up the same draft. Sentences are polished late at night while a figure underneath them is still changing.'
      ],
      ai: [
        'Each number is stamped with its system, its query and the hour of the pull. A figure that only exists in somebody\'s email is shown as unconfirmed.',
        'Last month\'s definitions are applied again. When the number of cars or the meaning of a status changes, it says so beside the table.',
        'The commentary states which figure changed and by how much. Why it moved it can only guess from tickets and notes, so causes stay marked as open until a department confirms them.',
        'The analyst traces each ratio back to the loan agreement, and the CFO signs for it. A bank will hold the company to the figure, not the software.',
        'Which news goes first, including the unwelcome kind, is settled by the executives. Approval is a person\'s name on the cover.'
      ],
      example: {
        title: 'Sixty cars that left the count',
        start: 'September has closed. The branch figures put utilization at 75.6 percent, above the budget of 75. The rental system counts 2,580 cars. The financing schedule lists 2,640 that the banks have lent against. Which number of cars is right?',
        hand: [
          { at: 'Thu Oct 1, 09:00', who: 'exec_ea', spent: 1.5, text: 'Sends every department its request.', doc: 'Department report request' },
          { at: 'Mon Oct 5, 09:00', who: 'exec_strategy', spent: 6, text: 'Chases two late reports and reconciles revenue.', doc: 'Branch operations report' },
          { at: 'Tue Oct 6, 09:00', who: 'exec_strategy', spent: 8, text: 'Builds the tables. Utilization comes out at 75.6 percent.', doc: 'Revenue and utilization report' },
          { at: 'Thu Oct 8, 09:00', who: 'exec_strategy', spent: 4, text: 'Sees 60 cars missing against the loan schedule and hunts for them.', doc: 'Fleet value and financing schedule' },
          { at: 'Fri Oct 9, 10:00', who: 'cfo', spent: 2.5, text: 'Checks the ratios and decides how the 60 are shown.', doc: 'Covenant compliance check' },
          { at: 'Mon Oct 12, 09:00', who: 'exec_strategy', spent: 5, text: 'Redoes the tables and writes the summary.', doc: 'Draft monthly pack' },
          { at: 'Tue Oct 13, 14:00', who: 'exec_cos', spent: 3, text: 'Edits, collects comments and releases the pack.', doc: 'Final board pack' }
        ],
        ai: [
          { at: 'Thu Oct 1, 07:00', who: 'ai', text: 'Reads all three systems and flags that September has 60 fewer cars than August.' },
          { at: '07:05', who: 'ai', text: 'Shows why: since September, cars waiting for body parts are booked as off fleet.' },
          { at: '10:00', who: 'exec_strategy', spent: 4, text: 'Confirms with Branch Operations that all 60 are still in its yards, damaged.', doc: 'Branch operations report' },
          { at: 'Fri Oct 2, 10:00', who: 'cfo', spent: 2, text: 'Checks the ratios and rules that all 2,640 cars count.', doc: 'Covenant compliance check' },
          { at: 'Mon Oct 5, 09:00', who: 'exec_strategy', spent: 2, text: 'Corrects the draft commentary and adds a line for standing cars.', doc: 'Draft monthly pack' },
          { at: 'Tue Oct 6, 10:00', who: 'exec_cos', spent: 3, text: 'Moves the standing cars to page one and releases the pack.', doc: 'Final board pack' }
        ],
        decision: 'The pack reports 73.9 percent on all 2,640 cars and shows the 60 on their own line. The budget of 75 was set with damaged cars in the count, so leaving them out would have turned a miss into a beat by changing a status. The cars had not left. They were standing still, still financed and earning nothing.',
        result: [
          ['Pack released', 'Oct 13', 'Oct 6'],
          ['Gap in the car count noticed', 'on day 6', 'on day 1']
        ]
      },
      wrong: [
        { what: 'A definition changes between two months.', seen: 'A ratio jumps although nothing at the branches has changed.', then: 'The analyst restates the earlier months the same way and prints a note under the table.' },
        { what: 'The drafted commentary invents a plausible reason.', seen: 'A director asks about the rainy weekends and no department has mentioned any.', then: 'Causes without a named source are deleted before the draft leaves the analyst.' },
        { what: 'A corrected figure reaches one table and not the summary.', seen: 'Page one and page six disagree, and a bank is the first to notice.', then: 'A corrected pack goes to every reader with the change marked, never silently.' }
      ],
      words: [
        ['Utilization', 'The share of available car days on which a car was out on rent.'],
        ['Covenant', 'A condition in the loan that the borrower must keep, such as a ratio.'],
        ['Off fleet', 'A status for cars that no longer count as available to rent.'],
        ['Restate', 'To publish earlier figures again, corrected or recounted.']
      ],
      real: [
        {
          who: 'Hertz',
          year: '2012 to 2014',
          went: 'badly',
          did: 'This car rental company, pressed to meet its budgets, changed estimates in its own favor, an American regulator found. It also did not properly disclose that it was keeping much of its US fleet longer.',
          result: 'Hertz restated its accounts, identifying $235 million of pretax income that broke accounting rules, and agreed to pay $16 million. It neither admitted nor denied what the regulator had found.',
          by: 'US Securities and Exchange Commission, announcing its order',
          kind: 'regulator',
          url: 'https://www.sec.gov/enforce/33-10601-s'
        }
      ]
    },

    concession_bid: {
      about: [
        'To rent cars inside an airport terminal a company needs a concession: counters, parking spaces and the right to meet arriving passengers. The airport tenders these every few years. The bid offers a service and a payment, and the highest score wins the best spaces.',
        'For the winner the offer becomes a debt that runs for five years. The airport usually takes a share of revenue, with a minimum that is due even when flights are canceled. Bid too little and the branch is moved to a shuttle bus stop. Bid too much and every quiet year is paid from somewhere else.'
      ],
      hand: [
        'Requirements hide in appendices, draft contract clauses and later answers to other bidders\' questions. One missed form, or one missed signature, and the bid is not opened further.',
        'Five years of figures were kept under different headings. What counts as revenue in the books is not what the tender counts, for instance fuel charges or damage recoveries.',
        'The last bid\'s spreadsheet is reused, with its old assumptions inside. It usually asks what a good year earns, and rarely what a bad one costs.',
        'Last time\'s answers are copied and then found to describe a wash bay that no longer exists. Promises made here become contract duties, with penalties.',
        'The signatures need both Co-Chief Executives, the bank guarantee needs days, and the portal closes on the minute. Late terms from counsel leave no time to reprice.'
      ],
      ai: [
        'It returns each requirement with its page number and flags clauses that move money. A person still reads those pages in full, and sends questions before the airport\'s cut-off.',
        'Drafts come fast and sound confident. Every figure and every promise about staff or vehicles is confirmed by Branch Operations before it stays in.',
        'The model is run with fewer passengers, a late terminal and a weak year after a strong one. It shows what each offer would cost and recommends none.',
        'Each item on the list must point to a page of the bid. An unsigned form slips through a careless check, so signatures are listed one by one.',
        'How much risk to carry for this airport is a choice about the whole company. Counsel says which clauses can be questioned and which must be accepted as written.'
      ],
      example: {
        title: 'The minimum that climbs after a good year',
        start: 'The airport tenders five years of counters and parking from 2027. Finance expects €20 million of revenue in a normal year. The team first wants to offer 12 percent of revenue, with a guaranteed minimum of €1.8 million, to win the spaces next to arrivals.',
        hand: [
          { at: 'Mar 2 to 13', who: 'exec_concessions', spent: 24, text: 'Reads 412 pages and lists the requirements.', doc: 'Tender requirement list' },
          { at: 'Mar 16 to 27', who: 'exec_strategy', spent: 18, text: 'Rebuilds five years of airport revenue.', doc: 'Branch revenue history' },
          { at: 'Mar 30 to Apr 17', who: 'exec_strategy', spent: 22, text: 'Fills the old bid model. Even a weak year looks covered by €1.8 million.', doc: 'Airport demand outlook' },
          { at: 'Apr 20 to May 8', who: 'exec_concessions', spent: 34, text: 'Writes the answers on service, fleet, staff and the return lane.', doc: 'Operations plan for the bid' },
          { at: 'May 11 to 15', who: 'exec_legal', spent: 14, text: 'Finds on page 211 that each year\'s minimum is at least 85 percent of last year\'s payment.', doc: 'Draft concession bid' },
          { at: 'May 18 to 20', who: 'exec_strategy', spent: 4, text: 'Reruns the model in a hurry.', doc: 'Bid model' },
          { at: 'Thu May 21', who: 'cfo', spent: 2, text: 'Cuts the offer to 11 percent and €1.7 million.' },
          { at: 'Fri May 22', who: 'ceo', spent: 2, text: 'Signs a week before the deadline.', doc: 'Final concession bid' }
        ],
        ai: [
          { at: 'Mon Mar 2', who: 'ai', text: 'Lists 186 requirements and 23 forms, and flags the 85 percent clause on page 211.' },
          { at: 'Mar 3 to 6', who: 'exec_concessions', spent: 10, text: 'Checks the list and asks the airport whether the minimum ever falls back.', doc: 'Tender requirement list' },
          { at: 'Mar 9 to 13', who: 'exec_strategy', spent: 8, text: 'Matches the revenue history to the tender\'s definition.', doc: 'Branch revenue history' },
          { at: 'Mon Mar 16', who: 'ai', text: 'Runs a year with 30 percent fewer rentals after a normal one: €2.04 million due.' },
          { at: 'Mar 17 to 20', who: 'exec_strategy', spent: 6, text: 'Puts the three offers side by side for the CFO.', doc: 'Bid model' },
          { at: 'Mar 23 to Apr 10', who: 'exec_concessions', spent: 20, text: 'Corrects the drafted answers with Branch Operations.', doc: 'Operations plan for the bid' },
          { at: 'Apr 13 to 17', who: 'exec_legal', spent: 10, text: 'Reviews the terms. The airport has answered: the minimum does not fall back.', doc: 'Draft concession bid' },
          { at: 'Mon Apr 20', who: 'ai', text: 'Checks the bid against the list and finds one form without its second signature.' },
          { at: 'Tue Apr 21', who: 'cfo', spent: 3, text: 'Recommends 11 percent and €1.7 million.' },
          { at: 'Wed Apr 22', who: 'ceo', spent: 3, text: 'Decides with the other Co-Chief Executive and signs.', doc: 'Final concession bid' }
        ],
        decision: 'The offer is 11 percent with a €1.7 million minimum. At 12 percent, a normal year pays €2.4 million, so a following year with 30 percent fewer rentals owes €2.04 million on revenue that earns €1.68 million. At 11 percent that bill is €1.87 million. A few points in the scoring are given up so that one bad summer stays affordable.',
        result: [
          ['Clause on page 211 noticed', 'in week 11', 'on day 1'],
          ['Airport asked about it', 'never', 'in week 1']
        ]
      },
      wrong: [
        { what: 'A form is missing or unsigned.', seen: 'The airport declares the bid non-responsive and does not score it.', then: 'Only a formal objection is left. Next time, signatures are collected a week early.' },
        { what: 'The bid promises what the branch cannot deliver.', seen: 'In the first summer the return lane overflows and the airport issues penalty notices.', then: 'Branch Operations adds staff at its own cost, or asks the airport to amend the plan.' },
        { what: 'The minimum was set on hopeful passenger numbers.', seen: 'The percentage fee stays below the guarantee month after month.', then: 'The company asks for relief, which the airport may refuse, and counts the cost of leaving.' }
      ],
      words: [
        ['Concession', 'The right to do business on the airport\'s property, against payment.'],
        ['Minimum annual guarantee', 'The least the winner pays each year, however few cars are rented.'],
        ['Non-responsive', 'A bid that misses a formal requirement and is therefore not scored.'],
        ['Clarification question', 'A written question to the airport. The answer goes to all bidders.']
      ],
      real: [
        {
          who: 'Shilla and Shinsegae',
          year: '2023 to 2025',
          went: 'badly',
          did: 'These two South Korean retailers won duty free concessions at Incheon Airport by offering a fee per passenger 68% and 61% above the minimum the airport had set.',
          result: 'Duty free sales at the airport stayed well below 2019. After talks on lower rent failed, both gave up those zones in 2025, about two years into ten-year licenses.',
          by: 'The Asia Business Daily, a Korean newspaper, in two reports of 2025',
          kind: 'press',
          url: ['https://www.asiae.co.kr/en/article/2025103016060576631', 'https://www.asiae.co.kr/en/article/2025091817311403364']
        }
      ]
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
