(function (root) {
  root.ORGSIM_DATA = root.ORGSIM_DATA || {};
  root.ORGSIM_DATA['carrental'] = {
    id: 'carrental',
    label: 'Car rental company',
    company: 'Driftwood Car Rental',
    sector: 'Premium car rental and mobility group',
    summary: 'Wins bookings online and through partners, then rents cars and vans by the day or on subscription from airport and city branches. Money is made when each car earns more in rental days and extras than it costs to buy, hold, repair and resell.',
    valueChain: ['Price the rental day', 'Win the booking online', 'Hand over the car', 'Check in the return', 'Bill and recover costs', 'Sell the used car'],

    you: { role: 'mkt_ai_automation', note: 'Your future seat' },

    stakeholders: [
      { id: 'sh_renter', name: 'Renter', kind: 'customer', site: 'airport',
        about: 'Books a car, signs the rental agreement at the counter and pays for the days, the extras and any damage.',
        onsite: { dept: 'counter', place: 'counter', count: [1, 3, 6], doing: [
          'Showing a driver license and credit card to pick up reservation RES-{n}',
          'Asking what the collision damage waiver covers and how high the excess is',
          'Signing the rental agreement on the counter tablet',
          'Declining the prepaid fuel option and asking where to refuel',
          'Waiting in the queue with luggage after a delayed flight'
        ] } },
      { id: 'sh_returner', name: 'Returning Renter', kind: 'customer',
        about: 'The same customer at the end of the rental: hands back the car and the keys, sometimes with a new scratch.',
        onsite: { dept: 'lot', place: 'vehicle', count: [1, 2, 5], doing: [
          'Pulling into the return lane with the fuel gauge at three quarters',
          'Walking around the car with a check-in agent looking at a bumper scuff',
          'Taking photos of all four sides before handing over the keys',
          'Asking for the final invoice by email before running to departures',
          'Loading suitcases into a compact SUV on the ready line'
        ] } },
      { id: 'sh_ota', name: 'Online Travel Agency', kind: 'partner',
        about: 'Sells Driftwood cars on comparison sites and broker platforms and keeps a commission on every booking.' },
      { id: 'sh_adplatform', name: 'Ad Platform', kind: 'supplier', site: 'datacenter',
        about: 'Search engines and social networks that auction ad space, send the clicks and bill the spend every month.' },
      { id: 'sh_manufacturer', name: 'Car Manufacturer', kind: 'supplier',
        about: 'Sells new cars to the fleet in bulk, often with an agreed buyback price, and issues recalls and warranty terms.' },
      { id: 'sh_bodyshop', name: 'Body Shop', kind: 'supplier',
        about: 'Repairs accident damage the workshop cannot fix in house and recovers broken-down rentals from the roadside.',
        onsite: { dept: 'workshop', place: 'vehicle', count: [0, 1, 2], doing: [
          'Unloading a towed hatchback from the flatbed at the workshop door',
          'Walking around a dented rear door with the damage assessor to agree the estimate',
          'Collecting a sedan for a bumper respray quoted at {amt}',
          'Handing over a repaired car with the repair invoice and the old parts'
        ] } },
      { id: 'sh_authority', name: 'Traffic and Toll Authority', kind: 'authority',
        about: 'Police, municipalities and toll operators that send fines and unpaid tolls to the registered owner of the car.' }
    ],

    execs: [
      { id: 'ceo', title: 'Co-Chief Executive Officer', short: 'CoCEO', sizes: [1, 1, 1], tasks: [
        'Preparing the bid for the airport concession that expires next year',
        'Reviewing fleet utilization for the week: {pct}% of cars idle at city branches',
        'Agreeing with the other Co-CEO who answers the owners on growth and who on cost',
        'Calling the franchise partner that runs the island branches about its renewal',
        'Deciding whether to open a branch at the central train station',
        'Weighing a pilot of car sharing by the minute in the city center'
      ] },
      { id: 'ceo2', title: 'Co-Chief Executive Officer', short: 'CoCEO', sizes: [1, 1, 1], reportsTo: 'ceo', tasks: [
        'Reviewing the share of customer contacts the AI agent resolved without a person',
        'Listening to live calls in the Customer Service Hub for an hour',
        'Deciding which back-office teams move into the service hub next',
        'Approving the hiring plan for {count} engineers and data scientists',
        'Reading the customer satisfaction score of the airport branch by pick-up hour',
        'Testing the new app check-in by renting a car unannounced'
      ] },
      { id: 'cfo', title: 'Chief Financial Officer', short: 'CFO', sizes: [0, 1, 1], tasks: [
        'Reviewing the fleet financing facility of {bigamt} with the bank',
        'Checking depreciation per car against current used-car prices',
        'Approving the monthly concession fee payment to the airport',
        'Reviewing unrecovered damage costs for the quarter',
        'Signing off the supplier payment run of {bigamt}',
        'Asking why paid media spend ran {pct}% over the monthly budget'
      ] },
      { id: 'coo', title: 'Chief Operating Officer', short: 'COO', sizes: [0, 1, 1], tasks: [
        'Walking the return lane at {time} to see why cars wait for the wash bay',
        'Checking the ready line: {count} reservations due in the next two hours',
        'Approving overtime for fleet service agents on the holiday weekend',
        'Reviewing counter wait times against the 10 minute target',
        'Agreeing shuttle bus stops with the airport during terminal works',
        'Checking days out of service in the repair report with the Regional Fleet Manager'
      ] },
      { id: 'cbo', title: 'Chief Business Officer', short: 'CBO', sizes: [0, 1, 1], tasks: [
        'Reviewing revenue per rental day by channel with the pricing team',
        'Negotiating commission rates with an online travel agency',
        'Signing a corporate rate agreement with {co}',
        'Approving a purchase order for {count} compact SUVs worth {bigamt}',
        'Deciding how much budget moves from comparison sites to paid search next quarter',
        'Negotiating buyback terms with a manufacturer for next season'
      ] }
    ],

    departments: [
      {
        id: 'lot',
        name: 'Vehicle Lot and Returns',
        purpose: 'Checks returned cars in, cleans and refuels them and lines them up ready for the next renter.',
        exec: 'coo',
        kind: 'lot',
        meetings: ['Shift handover briefing', 'Ready line check', 'Weekly missed damage review', 'Peak day planning'],
        roles: [
          { id: 'lot_head', title: 'Head of Branch Operations', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Comparing cars ready with reservations due before {time}',
            'Reviewing average turnaround time per car for the week',
            'Planning lot staffing for {count} extra returns on Sunday evening',
            'Reviewing damage that was found only after the renter had left',
            'Agreeing wash tunnel maintenance downtime with the supplier'
          ] },
          { id: 'lot_sup', title: 'Fleet Service Supervisor', level: 'manager', sizes: [0, 1, 4], station: 'floor', reportsTo: 'lot_head', tasks: [
            'Assigning check-in agents to the return lane as a flight bank lands',
            'Radioing the wash bay to prioritize a minivan due out at {time}',
            'Checking that {count} cars on the ready line have keys and contracts matched',
            'Signing off a return damage report on unit {n}',
            'Moving two fleet service agents to shuttle duty during a bus breakdown'
          ] },
          { id: 'lot_planner', title: 'Fleet Planner', level: 'senior', sizes: [0, 1, 2], station: 'desk', reportsTo: 'lot_sup', tasks: [
            'Matching the reservations of tomorrow morning to the cars due back tonight',
            'Sequencing the wash queue so reserved car groups come out first',
            'Updating the status of unit {n} from dirty to ready in the rental system',
            'Telling the counter that no automatic compact will be ready before {time}',
            'Booking a transfer driver to bring {count} cars from the downtown branch',
            'Flagging a car with a warning light to the Junior Repair Manager'
          ] },
          { id: 'lot_checkin', title: 'Check-In Agent', level: 'staff', sizes: [1, 2, 8], station: 'floor', reportsTo: 'lot_sup', tasks: [
            'Walking around a returned SUV and comparing it with the checkout photos',
            'Recording mileage and fuel level for rental agreement RA-{n}',
            'Photographing a new scratch on the rear bumper with the renter present',
            'Asking {name} to sign the return damage report on the handheld',
            'Checking the trunk and glovebox for lost property',
            'Scanning the key tag of unit {n} into the return lane'
          ] },
          { id: 'lot_service', title: 'Fleet Service Agent', level: 'staff', sizes: [2, 2, 11], station: 'floor', reportsTo: 'lot_sup', tasks: [
            'Driving a returned car from the return lane to the fuel pump',
            'Parking a cleaned sedan in ready line space {count}',
            'Fitting a child seat for a reservation due at {time}',
            'Topping up washer fluid and checking tire pressures',
            'Plugging a returned electric hatchback into the fast charger',
            'Hanging the keys of unit {n} on the key wall'
          ] },
          { id: 'lot_prep', title: 'Vehicle Preparation Agent', level: 'staff', sizes: [1, 1, 8], station: 'bay', reportsTo: 'lot_sup', tasks: [
            'Vacuuming the seats and trunk of a returned minivan',
            'Running a compact through the wash tunnel and drying it by hand',
            'Photographing sand and pet hair for a special cleaning fee report',
            'Wiping the dashboard, touchscreen and door handles',
            'Checking for smoke smell before releasing the car to the ready line'
          ] },
          { id: 'lot_driver', title: 'Transfer and Shuttle Driver', level: 'staff', sizes: [0, 1, 5], station: 'floor', reportsTo: 'lot_sup', tasks: [
            'Driving the shuttle bus from the arrivals hall to the rental branch',
            'Bringing a one-way return back from the downtown branch',
            'Delivering a van to a business customer and walking through the handover',
            'Radioing the counter that {count} renters are on the way',
            'Refueling the shuttle bus between flight banks'
          ] }
        ],
        workflows: [
          {
            id: 'return_inspection',
            name: 'Vehicle return inspection',
            trigger: 'A renter drives a car into the return lane.',
            manual: {
              steps: [
                'Walk around the car and look for new scratches, dents and glass chips',
                'Compare what you see with the paper diagram or photos from checkout',
                'Read mileage and fuel from the dashboard and key them into the handheld',
                'Photograph any new damage and get the renter to sign the damage report',
                'Close the rental agreement and send the car to cleaning'
              ],
              time: { value: 9, unit: 'min', per: 'return' },
              pain: 'In a rush or in the dark, small damage is missed and nobody can prove later when it happened.'
            },
            ai: {
              summary: 'A drive-through scanner photographs every car at exit and return and flags the differences for a person to confirm.',
              tools: ['UVeye', 'ProovStation', 'Ravin AI (phone and CCTV inspection)', 'Geotab (mileage and fuel readings)'],
              steps: [
                { by: 'ai', text: 'Scanner photographs body, glass, tires and underbody as the car drives through' },
                { by: 'ai', text: 'New damage is found by comparing the return scan with the exit scan' },
                { by: 'ai', text: 'Mileage and fuel are read from the connected car and the agreement is closed' },
                { by: 'human', text: 'Check-in agent checks every flagged mark on the car before a damage report is raised' },
                { by: 'human', text: 'Check-in agent handles interior damage, lost property and the talk with the renter' }
              ],
              time: { value: 3, unit: 'min', per: 'return' }
            },
            saving: { pct: 67, perWeek: 'about 12 hours per check-in agent' },
            basis: 'Estimate. Based on scans that take seconds (UVeye, ProovStation) against a walk-around of 5 to 10 minutes. Vendor-reported by Ravin AI: 25% fewer damage disputes. A consumer watchdog reported false flags in 2026, so human review stays.',
            flows: [
              { doc: 'Returned vehicle and keys', from: 'sh_returner', to: 'lot_checkin', what: 'The renter hands back the car in the return lane with the keys, the fuel level and the mileage driven.' },
              { doc: 'Return check-in report', from: 'lot_checkin', to: 'lot_planner', what: 'Mileage, fuel, time of return and cleaning needs, so the car can be queued for turnaround.' },
              { doc: 'Return damage report', from: 'lot_checkin', to: 'shop_dmg_agent', what: 'Photos, position and size of new damage, signed by the renter or marked as found after they left.' },
              { doc: 'Mechanical fault report', from: 'lot_checkin', to: 'shop_jr_repair', what: 'A warning light, worn tire or noise noticed at return that needs a technician.' },
              { doc: 'Final rental invoice', from: 'lot_checkin', to: 'sh_returner', what: 'Days, extras, fuel and mileage charges, emailed when the agreement is closed.' }
            ]
          },
          {
            id: 'turnaround',
            name: 'Cleaning and turnaround dispatch',
            trigger: 'A returned car is checked in and has to be ready for its next reservation.',
            manual: {
              steps: [
                'Walk the return lane and note which cars arrived and how dirty they are',
                'Check the reservations to see which car groups are due out first and hold back retired cars',
                'Radio the wash bay and the service agents with the order of cars',
                'Refuel or recharge, wash, vacuum and quality check the car',
                'Park it on the ready line, hang the keys and update the status in the system'
              ],
              time: { value: 34, unit: 'min', per: 'car' },
              pain: 'Cars wait dirty while the wrong ones get washed, and renters queue at the counter for a car that is not ready.'
            },
            ai: {
              summary: 'A dispatch agent ranks returned cars by the reservations waiting for them and sends each service agent the next job. Washing stays manual.',
              tools: ['Geotab or Zubie (location, fuel, charge level)', 'Claude Sonnet 5.6 as the dispatch agent'],
              steps: [
                { by: 'ai', text: 'Returned cars enter the queue with fuel, charge and location from telematics' },
                { by: 'ai', text: 'Queue is ranked by which reservations are due and which car groups are short' },
                { by: 'ai', text: 'Each service agent gets the next car and task on a handheld; the counter sees a ready time' },
                { by: 'human', text: 'Service and preparation agents refuel, clean and check the car by hand' },
                { by: 'human', text: 'Supervisor overrides the queue for flight delays, VIP renters and staff shortages' }
              ],
              time: { value: 25, unit: 'min', per: 'car' }
            },
            saving: { pct: 26, perWeek: 'about 5 hours per fleet service agent' },
            basis: 'Estimate. No published benchmark for rental lot dispatch. Based on removing the walking, radio calls and status typing (about 9 of 34 minutes). Wash and refuel time does not change.',
            flows: [
              { doc: 'Weekend car plan', from: 'counter_trainee', to: 'lot_planner', what: 'Reservations from Friday to Sunday by car group and hour, to agree which cars are washed first.' },
              { doc: 'Defleet collection notice', from: 'fleet_prep', to: 'lot_planner', what: 'Retired cars to hold back from the ready line and the day each one is collected for sale.' },
              { doc: 'Turnaround job', from: 'lot_planner', to: 'lot_service', what: 'Which car to fetch, what it needs (fuel, wash, child seat) and when it is due out.' },
              { doc: 'Wash order', from: 'lot_service', to: 'lot_prep', what: 'A car delivered to the wash bay with its cleaning level and due time.' },
              { doc: 'Ready car notice', from: 'lot_planner', to: 'counter_agent', what: 'Unit number, parking space and key location of a car that is clean, fueled and ready to rent.' },
              { doc: 'Car group shortage alert', from: 'lot_planner', to: 'rev_capacity', what: 'Warns that reservations for a car group exceed the cars that can be ready in time.' },
              { doc: 'Special cleaning fee report', from: 'lot_prep', to: 'svc_billing', what: 'Photos of smoke smell, stains or pet hair that justify an extra cleaning charge.' }
            ]
          }
        ]
      },

      {
        id: 'counter',
        name: 'Rental Counter',
        purpose: 'Checks renters in, explains cover and extras, signs the rental agreement and hands over the keys.',
        exec: 'coo',
        kind: 'branch',
        meetings: ['Shift briefing and sales targets', 'Weekly upsell coaching', 'Overbooking and walk-up review', 'Overdue rental review'],
        roles: [
          { id: 'counter_head', title: 'Area Manager', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing extras revenue per rental against the monthly target for each branch',
            'Checking counter wait times by hour for yesterday',
            'Planning counter cover for the {time} flight bank with the Branch Managers',
            'Reading a complaint about a cover product sold at the counter',
            'Agreeing the upgrade policy for sold-out car groups with Revenue Management'
          ] },
          { id: 'counter_bm', title: 'Branch Manager', level: 'manager', sizes: [0, 1, 3], station: 'floor', reportsTo: 'counter_head', tasks: [
            'Opening a second counter position because {count} renters are in the queue',
            'Approving a free upgrade for a renter whose car group is sold out',
            'Overriding a declined deposit after a call with the card issuer',
            'Coaching an agent on explaining the excess without pressure',
            'Reviewing the extras revenue of yesterday with a Management Trainee',
            'Reading an overdue case file before any formal return demand goes out'
          ] },
          { id: 'counter_sr', title: 'Senior Rental Sales Agent', level: 'senior', sizes: [1, 1, 5], station: 'counter', reportsTo: 'counter_bm', tasks: [
            'Checking in a corporate renter from {co} on the negotiated rate',
            'Explaining to {name} why a debit card needs a larger deposit',
            'Handling a renter whose driver license expired last month',
            'Rebooking a walk-up customer into the last available minivan',
            'Reconciling card receipts and open agreements at the end of the shift'
          ] },
          { id: 'counter_agent', title: 'Rental Sales Agent', level: 'staff', sizes: [1, 3, 13], station: 'counter', reportsTo: 'counter_bm', tasks: [
            'Pulling up reservation RES-{n} and checking the driver license',
            'Blocking a deposit of {amt} on a credit card',
            'Offering the collision damage waiver and a child seat',
            'Printing rental agreement RA-{n} and marking where to sign',
            'Handing over the keys and pointing to parking space {count}',
            'Adding a second driver to an open rental agreement'
          ] },
          { id: 'counter_gate', title: 'Exit Gate Agent', level: 'staff', sizes: [0, 0, 4], station: 'counter', reportsTo: 'counter_bm', tasks: [
            'Matching the rental agreement to the license plate at the exit booth',
            'Checking the driver license of the person behind the wheel',
            'Noting a windshield chip the renter points out before leaving',
            'Sending a car back to the counter because the agreement shows a different unit'
          ] },
          { id: 'counter_loyalty', title: 'Loyalty and Subscription Desk Agent', level: 'staff', sizes: [0, 0, 3], station: 'counter', reportsTo: 'counter_bm', tasks: [
            'Preparing keys and agreements for {count} loyalty members arriving today',
            'Handing over a subscription car and explaining the monthly swap option',
            'Checking a corporate booking against the travel policy of {co}',
            'Enrolling a frequent renter in the skip-the-counter program',
            'Answering a travel manager who needs an invoice with a cost center'
          ] },
          { id: 'counter_trainee', title: 'Management Trainee', level: 'intern', sizes: [0, 1, 3], station: 'counter', reportsTo: 'counter_bm', tasks: [
            'Working a counter shift as a Rental Sales Agent during the morning rush',
            'Shadowing the Branch Manager through the weekly branch results review',
            'Planning the cars for the weekend reservations with the Fleet Planner',
            'Practicing the check-in script for cover and fuel options',
            'Presenting an idea to cut counter wait times to the Area Manager'
          ] }
        ],
        workflows: [
          {
            id: 'checkin',
            name: 'Counter check-in and rental agreement',
            trigger: 'A renter arrives at the counter with a reservation.',
            manual: {
              steps: [
                'Find the reservation and check driver license, ID and credit card by eye',
                'Type license and address details into the rental system',
                'Explain cover options, fuel and extras and add what the renter chooses',
                'Block the deposit, print the rental agreement and collect signatures',
                'Pick a ready car of the booked group and hand over the keys'
              ],
              time: { value: 14, unit: 'min', per: 'rental' },
              pain: 'Every renter repeats the same data entry while the queue grows after each flight.'
            },
            ai: {
              summary: 'Renters verify their license and accept the agreement on their phone before arrival. Agents see only exceptions and questions.',
              tools: ['IDVerse (LexisNexis Risk Solutions)', 'Incode', 'Verra Mobility AutoKinex Virtual Agent', 'Claude Sonnet 5.6 for agreement questions'],
              steps: [
                { by: 'ai', text: 'Driver license and selfie are checked for forgery and matched to the booking' },
                { by: 'ai', text: 'Cover, fuel and extras are offered in the app or on the car screen and added' },
                { by: 'ai', text: 'Deposit is authorized and the signed rental agreement is stored' },
                { by: 'human', text: 'Agent handles failed checks, young drivers, debit cards and upgrade requests' },
                { by: 'human', text: 'Gate agent confirms the driver and the car before it leaves' }
              ],
              time: { value: 5, unit: 'min', per: 'rental' }
            },
            saving: { pct: 64, perWeek: 'about 13 hours per rental sales agent' },
            basis: 'Estimate. Based on digital check-in as run by the largest renters (IDVerse and Incode case studies) and a counter transaction of 10 to 15 minutes. Incode, citing IDScan.net: fake ID attempts at rental and dealer counters rose 21% in 2025.',
            flows: [
              { doc: 'Reservation', from: 'svc_sales', to: 'counter_agent', what: 'Car group, dates, rate and extras booked, waiting at the branch for pick-up.' },
              { doc: 'Skip-the-counter list', from: 'counter_loyalty', to: 'counter_gate', what: 'Members who go straight to their car today, with the license check done and the unit number.' },
              { doc: 'Driver license and payment card', from: 'sh_renter', to: 'counter_agent', what: 'Proof of who is driving and a card for the deposit and the charges.' },
              { doc: 'Deposit override request', from: 'counter_agent', to: 'counter_bm', what: 'Asks to accept a debit card or a lower deposit outside the standard rules.' },
              { doc: 'Rental agreement', from: 'counter_agent', to: 'sh_renter', what: 'The contract: car, dates, rate, cover, excess, fuel terms and the condition at checkout.' },
              { doc: 'Checkout record', from: 'counter_gate', to: 'lot_planner', what: 'Which unit left, at what time, with what mileage and fuel, so the ready line is updated.' },
              { doc: 'Counter wait time study', from: 'counter_trainee', to: 'counter_head', what: 'Minutes in line and at the counter by hour, with one idea to shorten the wait at the next flight bank.' }
            ]
          },
          {
            id: 'extension',
            name: 'Rental extension and vehicle exchange',
            trigger: 'A renter asks to keep the car longer or reports a problem with it.',
            manual: {
              steps: [
                'Take the call or see the renter at the counter and find the open agreement',
                'Check whether the car is needed for another reservation',
                'Recalculate the price for the new return date and explain it',
                'Amend the rental agreement and take a new card authorization',
                'For an exchange or a subscription swap, pick the next car and move the contract to it'
              ],
              time: { value: 15, unit: 'min', per: 'request' },
              pain: 'A simple date change takes the same counter time as a real problem with the car.'
            },
            ai: {
              summary: 'A chat or voice agent extends rentals inside set rules and prepares exchanges. Staff do the physical swap.',
              tools: ['Decagon', 'Sierra', 'Parloa (voice)'],
              steps: [
                { by: 'ai', text: 'Agent verifies the renter and checks the car against upcoming reservations' },
                { by: 'ai', text: 'New price is quoted, the agreement is amended and the card is reauthorized' },
                { by: 'ai', text: 'For a faulty car, a replacement is reserved and the workshop is notified' },
                { by: 'human', text: 'Counter agent hands over the replacement car and checks the returned one' },
                { by: 'human', text: 'Branch manager decides goodwill and extensions on overdue or sold-out cars' }
              ],
              time: { value: 5, unit: 'min', per: 'request' }
            },
            saving: { pct: 67, perWeek: 'about 4 hours per rental sales agent' },
            basis: 'Estimate. Based on one large US renter that pilots reservation changes and extensions through its Decagon agent (November 2026) and says AI handles nearly three quarters of its US inbound chats and calls. No resolution rate is published.',
            flows: [
              { doc: 'Upgrade and exchange policy', from: 'counter_head', to: 'counter_bm', what: 'When an upgrade or a replacement car is free and when it is charged, by car group.' },
              { doc: 'Extension request', from: 'sh_renter', to: 'counter_agent', what: 'The renter asks for more days on an open rental agreement.' },
              { doc: 'Availability check', from: 'counter_agent', to: 'rev_capacity', what: 'Asks whether the car can stay out or is needed for a booked reservation.' },
              { doc: 'Amended rental agreement', from: 'counter_agent', to: 'sh_renter', what: 'New return date and new total on the same terms, accepted by the renter.' },
              { doc: 'Subscription swap request', from: 'sh_renter', to: 'counter_loyalty', what: 'A subscriber asks to change the monthly car for another car group from a set date.' },
              { doc: 'Swap car booking', from: 'counter_loyalty', to: 'lot_planner', what: 'Which car the subscriber gets next, when it must be ready and when the old one comes back.' },
              { doc: 'Vehicle exchange form', from: 'counter_sr', to: 'shop_jr_repair', what: 'The faulty unit, the reported problem and the replacement unit given to the renter.' }
            ]
          },
          {
            id: 'overdue',
            name: 'Overdue rentals and unreturned cars',
            trigger: 'A car is not back by the return time on its rental agreement.',
            manual: {
              steps: [
                'Run the overdue list each morning and phone or text every renter on it',
                'Check for extensions, payments or exchanges that were agreed but never keyed',
                'Charge the extra days to the card and note every contact attempt',
                'Send a formal return demand and ask the capacity planner where the car is',
                'After the legal waiting period, report the car to the police with the full file'
              ],
              time: { value: 30, unit: 'min', per: 'overdue car' },
              pain: 'Most overdue cars are honest delays, yet each one is chased by hand, and a keying gap can turn a customer into a suspect.'
            },
            ai: {
              summary: 'An agent contacts each overdue renter, offers an extension and locates the car. A person decides anything that involves the police.',
              tools: ['Decagon or Sierra (renter contact)', 'Parloa (voice)', 'Geotab or Zubie (car location)'],
              steps: [
                { by: 'ai', text: 'Renter is contacted by text, chat and voice as soon as the return time passes' },
                { by: 'ai', text: 'Extension is offered and paid in the same conversation and the agreement is updated' },
                { by: 'ai', text: 'Contact log, payments and the live car location are gathered into one case file' },
                { by: 'human', text: 'Branch manager checks every file for unkeyed extensions before a formal demand goes out' },
                { by: 'human', text: 'A police report needs two managers: branch and area manager both check the whole record' }
              ],
              time: { value: 12, unit: 'min', per: 'overdue car' }
            },
            saving: { pct: 60, perWeek: 'about 3 hours per senior rental sales agent' },
            basis: 'Estimate. No published benchmark. Based on automating reminders, payment checks and location lookups (about 18 of 30 minutes). One large US renter paid $168 million in 2022 to settle wrong theft reports, some caused by extensions that were never keyed.',
            flows: [
              { doc: 'Overdue rental list', from: 'rev_capacity', to: 'counter_sr', what: 'Cars that are past their return time, with the renter, the agreement and the hours overdue.' },
              { doc: 'Return reminder', from: 'counter_sr', to: 'sh_renter', what: 'Asks the renter to bring the car back or extend, and states the daily charge until then.' },
              { doc: 'Vehicle location request', from: 'counter_sr', to: 'rev_capacity', what: 'Asks where the telematics unit last saw a car whose renter cannot be reached.' },
              { doc: 'Overdue case file', from: 'counter_sr', to: 'counter_bm', what: 'Agreement, payments, every contact attempt and the car location, for a decision.' },
              { doc: 'Police report approval', from: 'counter_bm', to: 'counter_head', what: 'A case file ready for the police, for a second manager to check for missed extensions and payments.' },
              { doc: 'Unreturned vehicle report', from: 'counter_bm', to: 'sh_authority', what: 'Reports a car as not returned after the legal waiting period, with the full case file.' }
            ]
          }
        ]
      },

      {
        id: 'workshop',
        name: 'Fleet Workshop and Damage',
        purpose: 'Keeps every car safe and rentable, steers repairs in house and at body shops, and prices new damage so it is charged or recovered.',
        exec: 'coo',
        kind: 'garage',
        meetings: ['Morning bay allocation', 'Out-of-service review', 'Open damage file review', 'Recall and warranty check'],
        roles: [
          { id: 'shop_head', title: 'Regional Fleet Manager', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing cars out of service: {count} units waiting for parts',
            'Comparing repair cost per car by model with the Repair Managers',
            'Negotiating labor rates with an outside body shop',
            'Checking that every car with an open recall is blocked from rental',
            'Reviewing how much of the damage cost of last month was charged or recovered',
            'Planning the winter tire changeover at {count} cars a day'
          ] },
          { id: 'shop_repair', title: 'Repair Manager', level: 'manager', sizes: [0, 1, 2], station: 'floor', reportsTo: 'shop_head', tasks: [
            'Allocating bays and technicians for the morning shift',
            'Signing off a brake job and releasing unit {n} back to the lot',
            'Deciding whether a transmission fault is repaired in house or sent out',
            'Auditing a body shop on repair quality and days in the shop',
            'Reporting days out of service to the Regional Fleet Manager'
          ] },
          { id: 'shop_jr_repair', title: 'Junior Repair Manager', level: 'senior', sizes: [0, 1, 3], station: 'desk', reportsTo: 'shop_repair', tasks: [
            'Opening work order WO-{n} for a service due at 30,000 km',
            'Blocking unit {n} in the rental system until its recall is done',
            'Comparing a body shop estimate of {amt} with the last three similar repairs',
            'Booking a mobile glass fitter for a chipped windshield',
            'Filing a warranty claim with the manufacturer for a failed water pump',
            'Chasing a body shop for a car that has been away {count} days'
          ] },
          { id: 'shop_tech', title: 'Automotive Technician', level: 'staff', sizes: [1, 2, 11], station: 'bay', reportsTo: 'shop_repair', tasks: [
            'Diagnosing a battery warning on an electric hatchback',
            'Replacing front brake discs and pads on unit {n}',
            'Changing oil and filters on a compact due for service',
            'Swapping summer tires for winter tires and measuring the tread depth',
            'Reading fault codes with the diagnostic tablet',
            'Writing the brake pad thickness on work order WO-{n}'
          ] },
          { id: 'shop_dmg_mgr', title: 'Damage Manager', level: 'manager', sizes: [0, 1, 1], station: 'desk', reportsTo: 'shop_head', tasks: [
            'Checking {count} damage files that have been open for more than 60 days',
            'Approving a write-off on file DM-{n} because no liable driver can be proven',
            'Updating the price matrix for scratches, dents and glass with the Repair Managers',
            'Reviewing how many scanner flags the assessors rejected this week',
            'Negotiating a bulk settlement of {count} open claims with a motor insurer',
            'Answering a consumer protection body about a damage charge a renter disputes'
          ] },
          { id: 'shop_assessor', title: 'Vehicle Damage Assessor', level: 'senior', sizes: [0, 1, 4], station: 'bench', reportsTo: 'shop_dmg_mgr', tasks: [
            'Pricing a rear bumper scuff on unit {n} from the return scan photos',
            'Comparing a body shop estimate of {amt} with the labor guide times',
            'Deciding whether a door dent is new damage or fair wear and tear',
            'Checking the checkout photos to see if a wheel scratch was already there',
            'Rejecting a scanner flag that turns out to be dirt on the door sill',
            'Writing a total loss report on a sedan with a bent chassis'
          ] },
          { id: 'shop_dmg_agent', title: 'Damage Claims Agent', level: 'staff', sizes: [0, 1, 6], station: 'desk', reportsTo: 'shop_dmg_mgr', tasks: [
            'Opening damage file DM-{n} from a return damage report',
            'Checking whether {name} bought the damage waiver and how high the excess is',
            'Charging {amt} to the card on file and emailing the photos and the estimate',
            'Sending a recovery demand to the insurer of the other driver after a collision',
            'Asking the counter for the checkout record of rental agreement RA-{n}',
            'Sending the evidence pack for a disputed charge to the Customer Service Hub'
          ] }
        ],
        workflows: [
          {
            id: 'maintenance_wo',
            name: 'Maintenance scheduling and work orders',
            trigger: 'A car reaches a service interval, shows a fault or gets a recall.',
            manual: {
              steps: [
                'Check mileage reports and notes from the lot for cars that are due',
                'Find a day when the car is not reserved and block it in the rental system',
                'Write the work order with the jobs, parts and labor time',
                'Order parts and assign a bay and a technician',
                'Record what was done, close the work order and release the car'
              ],
              time: { value: 30, unit: 'min', per: 'work order' },
              pain: 'Services are found late, cars are pulled at peak demand and every day off rent is a lost rental day.'
            },
            ai: {
              summary: 'Connected-car data and return scans predict what each car needs, and the system books it into a gap between rentals.',
              tools: ['Geotab (predictive maintenance)', 'UVeye (tire and underbody scan)', 'Fleetio', 'Zubie (connected-car data for rental fleets)'],
              steps: [
                { by: 'ai', text: 'Fault codes, mileage and scan results are ranked by breakdown risk' },
                { by: 'ai', text: 'A service slot is proposed in a gap between reservations and the car is blocked' },
                { by: 'ai', text: 'Work order is drafted with jobs, parts and labor time from service history' },
                { by: 'human', text: 'Technician diagnoses and repairs the car; the repair manager signs it off as safe' },
                { by: 'human', text: 'Junior repair manager decides on recalls, warranty claims and jobs sent outside' }
              ],
              time: { value: 10, unit: 'min', per: 'work order' }
            },
            saving: { pct: 67, perWeek: 'about 9 hours per junior repair manager' },
            basis: 'Estimate. Based on the share of planning steps automated; wrench time does not change. Vendor-reported: Fleetio says vehicles guided by its Service Advisor spend 16% fewer hours in the shop, and Geotab says its models flag faults before they happen.',
            flows: [
              { doc: 'Recall notice', from: 'sh_manufacturer', to: 'shop_jr_repair', what: 'A safety defect on listed chassis numbers that must be fixed before the car is rented again.' },
              { doc: 'Towed vehicle notice', from: 'svc_roadside', to: 'shop_jr_repair', what: 'Tells the workshop which car is arriving on a tow truck after a breakdown, and why.' },
              { doc: 'Vehicle block request', from: 'shop_jr_repair', to: 'rev_capacity', what: 'Takes a car out of rentable stock for a service slot on a set day.' },
              { doc: 'Work order', from: 'shop_jr_repair', to: 'shop_tech', what: 'The jobs, parts and labor time for one car, with the reported fault.' },
              { doc: 'Completed work order', from: 'shop_tech', to: 'shop_repair', what: 'What was done, parts used and measurements, for sign-off before release.' },
              { doc: 'Vehicle release note', from: 'shop_repair', to: 'lot_planner', what: 'The car is safe and back in rentable stock, ready for cleaning.' },
              { doc: 'Warranty claim', from: 'shop_jr_repair', to: 'sh_manufacturer', what: 'Asks the manufacturer to pay for a part that failed inside the warranty period.' }
            ]
          },
          {
            id: 'outside_repair',
            name: 'Outside repair estimate approval',
            trigger: 'A damaged car needs body work the workshop cannot do in house.',
            manual: {
              steps: [
                'Send photos and the damage report to one or two body shops',
                'Wait for estimates and compare parts, labor hours and paint with the agreed rates by hand',
                'Phone the body shop to question lines that look too high',
                'Approve the repair, arrange collection and note the expected return date',
                'Check the invoice against the approved estimate when the car comes back'
              ],
              time: { value: 25, unit: 'min', per: 'estimate' },
              pain: 'Estimates sit in inboxes while the car earns nothing, and overcharges slip through.'
            },
            ai: {
              summary: 'AI reads each estimate, compares it with past repairs and labor guides, approves routine ones and flags the rest.',
              tools: ['Fleetio Service Advisor', 'Tractable', 'CCC Intelligent Solutions'],
              steps: [
                { by: 'ai', text: 'Estimate lines are read and compared with similar repairs and guide times' },
                { by: 'ai', text: 'Routine estimates inside set limits are approved and collection is booked' },
                { by: 'ai', text: 'Unusual lines, duplicate jobs and high labor hours are flagged with reasons' },
                { by: 'human', text: 'Junior repair manager or assessor negotiates flagged estimates with the body shop' },
                { by: 'human', text: 'Repair manager inspects the repaired car before it is accepted back' }
              ],
              time: { value: 8, unit: 'min', per: 'estimate' }
            },
            saving: { pct: 68, perWeek: 'about 6 hours per junior repair manager' },
            basis: 'Estimate. Based on Fleetio Service Advisor (open beta since March 2026), which approves routine repair orders inside a set amount and flags the rest; vendor-reported 16% fewer hours in the shop. Photo estimating is proven mainly in insurance (Tractable, CCC).',
            flows: [
              { doc: 'Body shop rate agreement', from: 'shop_head', to: 'sh_bodyshop', what: 'Agreed labor rates, paint prices and repair times that every estimate is checked against.' },
              { doc: 'Repair request', from: 'shop_jr_repair', to: 'sh_bodyshop', what: 'Photos, damage report and chassis number, asking for an estimate and a repair slot.' },
              { doc: 'Repair estimate', from: 'sh_bodyshop', to: 'shop_jr_repair', what: 'Parts, labor hours, paint and the number of days the repair will take.' },
              { doc: 'Estimate for claim file', from: 'shop_jr_repair', to: 'shop_assessor', what: 'The agreed repair cost, needed to charge the renter or an insurer.' },
              { doc: 'Repair approval', from: 'shop_jr_repair', to: 'sh_bodyshop', what: 'Go-ahead for the agreed lines and price, with a collection time.' },
              { doc: 'Approved estimate copy', from: 'shop_jr_repair', to: 'tfp_accountant', what: 'The agreed repair lines and price, so Finance can check the invoice when it arrives.' },
              { doc: 'Repair invoice', from: 'sh_bodyshop', to: 'tfp_accountant', what: 'The bill for a finished repair, with parts, labor hours and the unit number.' }
            ]
          },
          {
            id: 'damage_charge',
            name: 'Damage assessment and renter charge',
            trigger: 'A return damage report arrives for a car that came back with new damage.',
            manual: {
              steps: [
                'Open a damage file and collect the checkout and return photos and the agreement',
                'Compare the photos by eye to decide whether the damage is new or fair wear',
                'Price the repair from the damage matrix or wait for a body shop estimate',
                'Check the cover the renter bought and work out what they owe up to the excess',
                'Charge the card and email the renter the photos, the estimate and the reasons'
              ],
              time: { value: 40, unit: 'min', per: 'damage file' },
              pain: 'Files wait days for photos and estimates, and a charge sent late or without proof ends as a dispute.'
            },
            ai: {
              summary: 'AI builds the file from scans and photos, prices the repair and drafts the charge. A person confirms the damage and approves it.',
              tools: ['Tractable (AI estimate for fleet and rental)', 'UVeye or ProovStation scan evidence', 'Renthub RhAI (claims and fines)', 'Claude Opus 5.6 for the charge notice'],
              steps: [
                { by: 'ai', text: 'Damage file is built from both scans, the agreement and the return report' },
                { by: 'ai', text: 'Repair cost is estimated from the photos with a certainty score for each panel' },
                { by: 'ai', text: 'Cover and excess are checked and a charge notice with the evidence is drafted' },
                { by: 'human', text: 'Assessor confirms the damage is new and beyond fair wear before anyone is charged' },
                { by: 'human', text: 'Damage claims agent approves each charge and answers the renter in person' }
              ],
              time: { value: 14, unit: 'min', per: 'damage file' }
            },
            saving: { pct: 65, perWeek: 'about 13 hours per damage claims agent' },
            basis: 'Estimate. Based on the share of steps automated (file building, pricing, drafting). One large US renter reports 8.2 million scans, over 98% with no billable damage, yet a US senator questioned its scanner charges in December 2026. People approve every charge.',
            flows: [
              { doc: 'Damage file', from: 'shop_dmg_agent', to: 'shop_assessor', what: 'Checkout and return photos, scans, the agreement and the return report for one damaged car.' },
              { doc: 'Damage assessment', from: 'shop_assessor', to: 'shop_dmg_agent', what: 'Confirms what is new damage, with the repair cost and the days the car is off rent.' },
              { doc: 'Repair order', from: 'shop_assessor', to: 'shop_jr_repair', what: 'Tells the repair team which damage to fix, in house or at a body shop, and the agreed price.' },
              { doc: 'Write-off approval request', from: 'shop_dmg_agent', to: 'shop_dmg_mgr', what: 'A file where nobody can be charged, with the evidence that is missing and the cost to absorb.' },
              { doc: 'Damage charge notice', from: 'shop_dmg_agent', to: 'sh_renter', what: 'Before and after photos, the estimate and the amount charged, up to the excess.' },
              { doc: 'Damage charge instruction', from: 'shop_dmg_agent', to: 'tfp_accountant', what: 'Amount, card and rental agreement for a damage charge that has been approved.' },
              { doc: 'Damage evidence pack', from: 'shop_dmg_agent', to: 'svc_billing', what: 'Scans, photos, the estimate and the reasoning behind a charge the renter disputes.' }
            ]
          }
        ]
      },

      {
        id: 'service',
        name: 'Customer Service Hub',
        purpose: 'Takes bookings and changes by phone and chat, helps renters on the road, settles billing disputes and processes fines and tolls.',
        exec: 'ceo',
        kind: 'callcenter',
        meetings: ['Daily queue and staffing huddle', 'Call quality calibration', 'Billing dispute review', 'Fine deadline check'],
        roles: [
          { id: 'svc_head', title: 'Head of Customer Sales and Service', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Checking the share of contacts answered within 30 seconds',
            'Reviewing the top five reasons renters called this week',
            'Agreeing refund limits for agents with Finance',
            'Reading transcripts where the AI agent handed over to a person',
            'Planning seats for the summer peak with the team leaders',
            'Preparing the weekly service level report for the Co-CEO'
          ] },
          { id: 'svc_tl', title: 'Customer Service Team Leader', level: 'manager', sizes: [0, 1, 3], reportsTo: 'svc_head', tasks: [
            'Moving {count} agents from chat to phones during a storm at the airport',
            'Listening to a recorded call with an agent for coaching',
            'Approving a refund of {amt} above agent authority',
            'Taking over a call from a renter who asks for a supervisor',
            'Updating the wallboard message about a sold-out weekend',
            'Listing the fine notices that reach their reply deadline this week'
          ] },
          { id: 'svc_sales', title: 'Telesales Agent', level: 'staff', sizes: [1, 2, 9], reportsTo: 'svc_tl', tasks: [
            'Booking a 7 day rental for {name} with pick-up at the airport',
            'Quoting a one-way rental to the downtown branch',
            'Changing the pick-up time on reservation RES-{n} to {time}',
            'Explaining the difference between prepaid and pay-at-counter rates',
            'Entering a broker voucher booking that failed to load automatically',
            'Offering a monthly subscription to a caller who needs a car for {count} weeks'
          ] },
          { id: 'svc_care', title: 'Customer Service Agent', level: 'staff', sizes: [1, 2, 9], reportsTo: 'svc_tl', tasks: [
            'Explaining a fuel charge on the invoice for rental agreement RA-{n}',
            'Sending {name} a copy of the final invoice',
            'Logging a complaint about a long wait at the counter',
            'Answering a chat about adding a second driver',
            'Tracing a phone charger left in a returned car'
          ] },
          { id: 'svc_roadside', title: 'Roadside and Replacement Coordinator', level: 'senior', sizes: [0, 0, 3], reportsTo: 'svc_tl', tasks: [
            'Sending a tow truck to a rental with a dead battery on the highway',
            'Arranging a replacement car for {name} at the nearest branch',
            'Taking accident details and telling the renter to call the police',
            'Tracking a tow truck that is {count} minutes away',
            'Opening an incident report for the damage team'
          ] },
          { id: 'svc_billing', title: 'Billing Disputes Specialist', level: 'senior', sizes: [0, 1, 4], reportsTo: 'svc_tl', tasks: [
            'Comparing checkout and return photos for a disputed damage charge',
            'Checking fuel and mileage readings against the invoice',
            'Answering a card chargeback with the signed rental agreement',
            'Refunding a late return fee after a flight delay',
            'Writing to {name} why a toll admin fee was charged'
          ] },
          { id: 'svc_fines', title: 'Fines and Tolls Agent', level: 'staff', sizes: [0, 1, 4], reportsTo: 'svc_tl', tasks: [
            'Opening the mail and sorting {count} traffic fine notices by reply deadline',
            'Matching a speeding fine to the rental agreement that was open at that minute',
            'Naming {name} as the driver on the web portal of the issuing authority',
            'Charging a toll admin fee to the card on rental agreement RA-{n}',
            'Reconciling the monthly toll statement against rentals, plate by plate',
            'Returning a parking fine for a car that was sold three months ago'
          ] }
        ],
        workflows: [
          {
            id: 'reservation_contact',
            name: 'Reservation booking and changes',
            trigger: 'A customer calls, chats or books through a broker.',
            manual: {
              steps: [
                'Answer the call or chat and ask for dates, branch and car group',
                'Search availability and rates in the reservation system and quote the price',
                'Take driver details and extras and confirm the booking by email',
                'For a change, find the reservation, reprice it and explain the difference',
                'Fix broker bookings that arrive with missing or wrong details'
              ],
              time: { value: 8, unit: 'min', per: 'contact' },
              pain: 'Most contacts are simple questions and date changes, yet each one waits in the same queue.'
            },
            ai: {
              summary: 'A voice and chat agent books, changes and cancels inside the rental rules and hands over when a person is needed.',
              tools: ['Decagon', 'Sierra', 'Parloa (voice)', 'Salesforce Agentforce'],
              steps: [
                { by: 'ai', text: 'Agent answers at once, verifies the customer and finds the reservation' },
                { by: 'ai', text: 'Availability and price are checked and the booking is made or changed' },
                { by: 'ai', text: 'Broker bookings are read, corrected and loaded into the system' },
                { by: 'human', text: 'Telesales agent takes complex trips, sold-out dates and upset callers' },
                { by: 'human', text: 'Team leader reviews handovers and updates the rules the agent follows' }
              ],
              time: { value: 3, unit: 'min', per: 'contact' }
            },
            saving: { pct: 63, perWeek: 'about 14 hours per telesales agent' },
            basis: 'Estimate. One large US renter says AI handles nearly three quarters of its US inbound chats and calls (earnings call, November 2025). Vendors report 50% to 76% resolution and independent reviews are lower, so 5 of 8 minutes is assumed saved.',
            flows: [
              { doc: 'Booking request', from: 'sh_renter', to: 'svc_sales', what: 'Dates, pick-up and return branch, car group and extras the customer wants.' },
              { doc: 'Broker voucher', from: 'sh_ota', to: 'svc_sales', what: 'A prepaid booking sold on a comparison site, showing what the customer already paid for.' },
              { doc: 'Sold-out escalation', from: 'svc_sales', to: 'rev_analyst', what: 'Asks whether a closed car group can be opened for a long or high-value booking.' },
              { doc: 'Reservation confirmation', from: 'svc_sales', to: 'sh_renter', what: 'Reservation number, price, what to bring and the cancellation terms.' },
              { doc: 'Contact reason digest', from: 'svc_tl', to: 'mkt_crm', what: 'The questions renters asked most this week, so the pre-arrival emails answer them first.' },
              { doc: 'Weekly service level report', from: 'svc_head', to: 'ceo2', what: 'Contacts answered, share resolved by the AI agent, wait times and the top reasons for calling.' }
            ]
          },
          {
            id: 'billing_dispute',
            name: 'Billing disputes and refunds',
            trigger: 'A renter questions a charge on the final invoice or files a card chargeback.',
            manual: {
              steps: [
                'Read the complaint and find the rental agreement and invoice',
                'Pull the checkout and return records, photos, fuel and mileage readings',
                'Check the charge against the agreement terms and the price list',
                'Decide to uphold, reduce or refund and get approval above the limit',
                'Write the reply and post the refund or the chargeback response'
              ],
              time: { value: 25, unit: 'min', per: 'dispute' },
              pain: 'The evidence sits in four systems, so agents spend the time collecting it, not judging the case.'
            },
            ai: {
              summary: 'An agent gathers the evidence, checks the charge against the terms and drafts a decision for a person to approve.',
              tools: ['Decagon', 'Salesforce Agentforce', 'Claude Opus 5.6 for evidence review'],
              steps: [
                { by: 'ai', text: 'Agreement, invoice, photos and telematics readings are pulled into one case file' },
                { by: 'ai', text: 'Charge is checked against the terms and a decision with reasons is proposed' },
                { by: 'ai', text: 'Reply and chargeback response are drafted with the evidence attached' },
                { by: 'human', text: 'Specialist reviews the file and decides; damage disputes always get a person' },
                { by: 'human', text: 'Team leader approves refunds above agent authority' }
              ],
              time: { value: 8, unit: 'min', per: 'dispute' }
            },
            saving: { pct: 68, perWeek: 'about 11 hours per billing disputes specialist' },
            basis: 'Estimate. Based on the share of steps that are evidence collection and drafting (about two thirds). Vendor-reported by Ravin AI: one European renter saw 25% fewer damage disputes once charges came with before and after photos.',
            flows: [
              { doc: 'Billing complaint', from: 'sh_renter', to: 'svc_care', what: 'The renter says a fuel, late return, damage or toll charge is wrong.' },
              { doc: 'Dispute case file', from: 'svc_care', to: 'svc_billing', what: 'Agreement, invoice, photos and readings for a charge that needs a decision.' },
              { doc: 'Damage evidence request', from: 'svc_billing', to: 'shop_dmg_agent', what: 'Asks for the scans, the estimate and the reasoning behind a damage charge.' },
              { doc: 'Refund approval request', from: 'svc_billing', to: 'svc_tl', what: 'A refund above the specialist limit, with the reason for it.' },
              { doc: 'Refund instruction', from: 'svc_billing', to: 'tfp_accountant', what: 'Amount, card and invoice to credit after a dispute is upheld.' },
              { doc: 'Dispute decision letter', from: 'svc_billing', to: 'sh_renter', what: 'Explains whether the charge stands, with the evidence and any refund.' }
            ]
          },
          {
            id: 'fines_tolls',
            name: 'Traffic fines and toll processing',
            trigger: 'A fine notice or a toll statement arrives for a car that was on rent.',
            manual: {
              steps: [
                'Open the letter or portal message and read plate, offense, date, time and deadline',
                'Search the rental system for the agreement that was open at that minute',
                'Name the renter as the driver to the authority, or pay before the deadline',
                'Charge the admin fee, or the toll, to the card on the agreement',
                'Email the renter a copy of the notice and file the proof of reply'
              ],
              time: { value: 12, unit: 'min', per: 'notice' },
              pain: 'Notices arrive weeks late in every format and language, and a missed deadline leaves the company paying the fine.'
            },
            ai: {
              summary: 'AI reads each notice, finds the rental that was open at that minute, names the driver to the authority and bills the fee.',
              tools: ['Verra Mobility (tolls and violations)', 'Renthub RhAI (fine notices)', 'Claude Sonnet 5.6 or Gemini 4 for notice reading'],
              steps: [
                { by: 'ai', text: 'Paper and electronic notices are read: plate, offense, date, time, amount, deadline' },
                { by: 'ai', text: 'Notice is matched to the agreement open at that minute, including car exchanges' },
                { by: 'ai', text: 'Driver details go to the authority and the renter gets the notice and the fee' },
                { by: 'human', text: 'Fines and tolls agent solves unmatched notices: staff drives, sold cars, cloned plates' },
                { by: 'human', text: 'Fines and tolls agent answers renter objections and anything that goes to court' }
              ],
              time: { value: 3, unit: 'min', per: 'notice' }
            },
            saving: { pct: 75, perWeek: 'about 18 hours per fines and tolls agent' },
            basis: 'Estimate. Based on the share of steps automated (reading, matching, replying, billing). Verra Mobility says over 5.6 million violations and 350 million toll transactions were processed for its fleet customers in 2025. No time per notice is published.',
            flows: [
              { doc: 'Traffic fine notice', from: 'sh_authority', to: 'svc_fines', what: 'Plate, offense, place, date and time, the amount and the deadline to reply as owner of the car.' },
              { doc: 'Rental record request', from: 'svc_fines', to: 'counter_sr', what: 'Asks who had the car when the system shows an exchange or two agreements on that day.' },
              { doc: 'Driver identification form', from: 'svc_fines', to: 'sh_authority', what: 'Names the renter who had the car, with address and license number, so the fine is reissued.' },
              { doc: 'Fine and admin fee notice', from: 'svc_fines', to: 'sh_renter', what: 'A copy of the notice, what happens next and the fee charged for handling it.' },
              { doc: 'Toll statement', from: 'sh_authority', to: 'svc_fines', what: 'Unpaid toll passages listed by plate, date, time and toll gate.' },
              { doc: 'Toll and fee charge file', from: 'svc_fines', to: 'tfp_accountant', what: 'Tolls and admin fees per rental agreement, to be charged to the cards on file.' },
              { doc: 'Fee objection', from: 'svc_care', to: 'svc_fines', what: 'A renter says they were not driving or already paid, and asks for the notice and the proof.' }
            ]
          }
        ]
      },

      {
        id: 'fleet',
        name: 'Fleet Planning and Remarketing',
        purpose: 'Decides how many cars of each group to hold, buys them from manufacturers and sells them before they lose too much value.',
        exec: 'cbo',
        kind: 'office',
        meetings: ['Monthly fleet plan review', 'Manufacturer delivery call', 'Weekly defleet list', 'Auction results review'],
        roles: [
          { id: 'fleet_head', title: 'Head of Fleet Planning and Remarketing', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Comparing the fleet plan with summer bookings: {count} compact SUVs short in July',
            'Reviewing holding cost per car per month by model',
            'Agreeing buyback volumes and return dates with a manufacturer',
            'Deciding to sell {count} hatchbacks early because used-car prices are rising',
            'Checking how many days retired cars wait before they are sold',
            'Presenting the electric vehicle share for next year to the Chief Business Officer'
          ] },
          { id: 'fleet_analyst', title: 'Senior Fleet Analyst', level: 'senior', sizes: [0, 1, 2], reportsTo: 'fleet_head', tasks: [
            'Updating the fleet plan: cars in and out per month for each car group',
            'Modeling what {pct}% more summer bookings would do to the fleet size',
            'Calculating the cheapest month to sell the two-year-old compact SUVs',
            'Comparing forecast used-car values with the book value of {count} units',
            'Checking which car groups were sold out most often last quarter'
          ] },
          { id: 'fleet_buyer', title: 'Fleet Purchasing Manager', level: 'senior', sizes: [0, 1, 2], reportsTo: 'fleet_head', tasks: [
            'Negotiating price and delivery slots for {count} minivans with a manufacturer',
            'Comparing a buyback offer with the price the same model fetches at auction',
            'Raising purchase order PO-{n} for {count} automatic compacts',
            'Chasing a manufacturer about a delivery that slipped from May to July',
            'Checking color and equipment choices against what sells well as a used car',
            'Asking Finance whether the financing line covers an order of {bigamt}'
          ] },
          { id: 'fleet_admin', title: 'Fleet Administrator', level: 'staff', sizes: [1, 1, 4], reportsTo: 'fleet_buyer', tasks: [
            'Checking a transporter delivery of {count} cars against the purchase order',
            'Registering new unit {n} and ordering its license plates',
            'Creating a new car in the rental system with car group, color and equipment',
            'Adding {count} new cars to the fleet insurance schedule',
            'Booking the telematics unit and toll tag fitting for new arrivals',
            'Filing the registration papers and spare key of unit {n}'
          ] },
          { id: 'fleet_mgr', title: 'Remarketing Manager', level: 'manager', sizes: [0, 0, 1], reportsTo: 'fleet_head', tasks: [
            'Choosing between buyback, auction and dealer sale for {count} cars',
            'Setting reserve prices for the Thursday sale with the remarketing specialists',
            'Reviewing why {count} cars took more than 30 days to sell',
            'Auditing an auction partner on fees, time to sale and condition report accuracy',
            'Agreeing a monthly volume of ex-rental cars with a dealer group'
          ] },
          { id: 'fleet_remarketing', title: 'Remarketing Specialist', level: 'senior', sizes: [0, 1, 3], reportsTo: 'fleet_mgr', tasks: [
            'Listing {count} ex-rental hatchbacks on an online dealer auction',
            'Setting a reserve price of {amt} from current used-car listings',
            'Accepting a dealer bid on unit {n} that is {pct}% above the reserve',
            'Preparing the return of {count} buyback cars to the manufacturer',
            'Answering a dealer who asks for the service history of a car',
            'Arguing a buyback deduction for a scratch the inspector calls excess wear'
          ] },
          { id: 'fleet_prep', title: 'Defleet Coordinator', level: 'staff', sizes: [0, 0, 2], reportsTo: 'fleet_mgr', tasks: [
            'Pulling {count} cars from the branches for the defleet list of this week',
            'Ordering a smart repair for a scuffed alloy wheel before the sale',
            'Removing rental stickers, the telematics unit and the toll tag from unit {n}',
            'Photographing a retired sedan from every side for its condition report',
            'Booking a transporter to take {count} cars to the auction site'
          ] }
        ],
        workflows: [
          {
            id: 'fleet_plan',
            name: 'Seasonal fleet plan',
            trigger: 'The monthly planning round starts, or bookings drift away from the plan.',
            manual: {
              steps: [
                'Pull bookings, rentals of last year and sold-out days by branch and car group',
                'Build the month by month need for cars in a spreadsheet',
                'Add holding cost, financing limits and guide values for the cars to be sold',
                'Argue the numbers with Revenue Management and Finance by email and in meetings',
                'Fix the plan: cars to buy, move and sell each month, and get it signed'
              ],
              time: { value: 25, unit: 'h', per: 'monthly plan' },
              pain: 'A plan rebuilt by hand once a month is out of date as soon as demand or used-car prices shift.'
            },
            ai: {
              summary: 'Forecast and plan refresh every week from bookings and used-car prices and show what each choice costs. People decide.',
              tools: ['Pigment or Anaplan (fleet plan)', 'RateGain Rev-AI (demand forecast)', 'INDICATA Market Tracker (used-car values)', 'Claude Opus 5.6 for scenario notes'],
              steps: [
                { by: 'ai', text: 'Demand per branch and car group is forecast from bookings, events and past seasons' },
                { by: 'ai', text: 'Plan is rebuilt with holding cost, financing limits and forecast resale values' },
                { by: 'ai', text: 'Scenarios are compared and the differences explained in plain language' },
                { by: 'human', text: 'Fleet, revenue and finance heads agree which risk to take: short cars or idle cars' },
                { by: 'human', text: 'Chief Business Officer signs the plan and the buying budget' }
              ],
              time: { value: 10, unit: 'h', per: 'monthly plan' }
            },
            saving: { pct: 60, perWeek: 'about 3.5 hours per senior fleet analyst, averaged over the month' },
            basis: 'Estimate. A consultancy reports that an AI optimization engine cut fleet plan production at a US renter with 500,000 vehicles from 14 days to one. Discounted here because a smaller renter has less to automate and people still agree the plan.',
            flows: [
              { doc: 'Demand forecast', from: 'rev_mgr', to: 'fleet_analyst', what: 'Expected rental days by branch, car group and month, with the risk of selling out.' },
              { doc: 'Holding cost update', from: 'tfp_controller', to: 'fleet_analyst', what: 'Depreciation, interest and insurance per car per month, and the room left on the financing line.' },
              { doc: 'Resale value forecast', from: 'fleet_mgr', to: 'fleet_analyst', what: 'Expected sale price by model and month, from auction results and market listings, for the cars the plan will sell.' },
              { doc: 'Draft fleet plan', from: 'fleet_analyst', to: 'fleet_head', what: 'Cars to buy, move and sell each month, with the cost of each scenario.' },
              { doc: 'Fleet plan', from: 'fleet_head', to: 'cbo', what: 'The agreed plan and the buying budget, for signature.' },
              { doc: 'Defleet targets', from: 'fleet_head', to: 'fleet_remarketing', what: 'How many cars of each car group must leave the fleet in each month.' },
              { doc: 'Defleet progress list', from: 'fleet_prep', to: 'fleet_mgr', what: 'Cars collected, stripped and photographed against the monthly target, and the ones still at the branches.' }
            ]
          },
          {
            id: 'fleet_order',
            name: 'Vehicle ordering and in-fleeting',
            trigger: 'The fleet plan shows more bookings than cars for the coming season.',
            manual: {
              steps: [
                'Turn the fleet plan into a buy list by car group, model, color and equipment',
                'Agree price, delivery slots and buyback terms with manufacturers by email',
                'Raise the purchase order and get it approved against the financing line',
                'Track build and delivery dates in a spreadsheet and chase late cars',
                'Check each delivered car against the order, register it and order plates',
                'Create the car in the rental system and book telematics, toll tag and insurance'
              ],
              time: { value: 60, unit: 'min', per: 'vehicle' },
              pain: 'New cars stand in the compound for days after delivery because papers and system records are not ready.'
            },
            ai: {
              summary: 'AI tracks every order to delivery, reads the delivery and registration papers and creates the car record. People negotiate and sign.',
              tools: ['GM OnStar Fleet Intelligence (order tracking)', 'Verra Mobility Title and Registration (US)', 'Pigment or Anaplan (fleet plan)', 'Claude Opus 5.6 for delivery documents'],
              steps: [
                { by: 'ai', text: 'Buy list is drafted from the fleet plan, resale results and delivery lead times' },
                { by: 'ai', text: 'Order status is pulled from manufacturer portals and late deliveries are flagged' },
                { by: 'ai', text: 'Delivery and registration papers are read, matched to the order and keyed as car records' },
                { by: 'human', text: 'Purchasing manager negotiates price, volume and buyback; the Chief Business Officer signs' },
                { by: 'human', text: 'Administrator checks each delivered car for transport damage and missing keys' }
              ],
              time: { value: 22, unit: 'min', per: 'vehicle' }
            },
            saving: { pct: 63, perWeek: 'about 10 hours per fleet administrator in the delivery season' },
            basis: 'Estimate. Based on the share of admin steps automated; negotiation is unchanged. Verra Mobility says its AI title and registration service cuts fleet activation time by up to 80% (vendor-reported, US only). GM added order tracking with an AI assistant in 2026.',
            flows: [
              { doc: 'Buy list', from: 'fleet_head', to: 'fleet_buyer', what: 'Models and numbers to order for each delivery month, taken from the fleet plan.' },
              { doc: 'Purchase order approval request', from: 'fleet_buyer', to: 'cbo', what: 'Order value, financing needed and expected resale value, for signature.' },
              { doc: 'Vehicle purchase order', from: 'fleet_buyer', to: 'sh_manufacturer', what: 'Models, numbers, colors, equipment, price, delivery months and the agreed buyback terms.' },
              { doc: 'Order confirmation', from: 'sh_manufacturer', to: 'fleet_buyer', what: 'Build weeks and delivery dates for each car on the order.' },
              { doc: 'Delivery note', from: 'sh_manufacturer', to: 'fleet_admin', what: 'Chassis numbers, keys and papers of the cars that arrive on the transporter.' },
              { doc: 'New unit notice', from: 'fleet_admin', to: 'rev_capacity', what: 'Unit number, car group and branch of a new car that can be opened for booking.' },
              { doc: 'Vehicle purchase invoice', from: 'sh_manufacturer', to: 'tfp_accountant', what: 'The bill for delivered cars, to be matched to the purchase order and the delivery notes.' }
            ]
          },
          {
            id: 'remarketing',
            name: 'Defleet and used-car remarketing',
            trigger: 'A car reaches its planned age or mileage, or used-car prices say it is time to sell.',
            manual: {
              steps: [
                'Pick cars from a spreadsheet by age and mileage and pull them from the rental fleet',
                'Inspect each car, photograph it and write the condition report by hand',
                'Decide on repairs before sale and send the car to the workshop or a smart repairer',
                'Look up guide prices and choose buyback, auction or dealer sale and a reserve price',
                'List the car, answer buyer questions and accept or reject bids',
                'Invoice the buyer and hand over the registration papers, keys and service history'
              ],
              time: { value: 90, unit: 'min', per: 'vehicle' },
              pain: 'Every day a retired car waits for photos, repairs or a decision, it loses value and earns nothing.'
            },
            ai: {
              summary: 'AI picks the sale date and channel from live market data, writes the condition report from photos and proposes the reserve price.',
              tools: ['INDICATA (Autorola) used-car market data', 'Autorola Fleet Monitor', 'OPENLANE Visual Boost AI', 'Manheim Next Inspect'],
              steps: [
                { by: 'ai', text: 'Cars are ranked for sale by age, mileage, coming repairs and forecast used price' },
                { by: 'ai', text: 'Condition report is written from guided photos with the damage marked on each image' },
                { by: 'ai', text: 'Channel, country and reserve price are proposed from live market listings' },
                { by: 'human', text: 'Remarketing specialist approves prices, accepts bids and answers dealers' },
                { by: 'human', text: 'Manager decides repairs before sale and argues buyback deductions with the maker' }
              ],
              time: { value: 38, unit: 'min', per: 'vehicle' }
            },
            saving: { pct: 58, perWeek: 'about 10 hours per remarketing specialist' },
            basis: 'Estimate. Based on the share of steps automated; photos, bids and disputes stay human. Vendor-reported: Autorola says Fleet Monitor cuts stocking days and cross-border selling adds about 1,000 euros a car. OPENLANE marks damage on report photos with AI.',
            flows: [
              { doc: 'Defleet list', from: 'fleet_remarketing', to: 'rev_capacity', what: 'Units to close for new bookings, with the last day each one may be rented.' },
              { doc: 'Defleet preparation order', from: 'fleet_remarketing', to: 'shop_jr_repair', what: 'The check, repairs, cleaning and removals needed before a car is sold or returned.' },
              { doc: 'Pre-sale condition report', from: 'shop_jr_repair', to: 'fleet_remarketing', what: 'Damage, tires, brakes and service status of a car after its defleet check in the workshop.' },
              { doc: 'Buyback return notice', from: 'fleet_remarketing', to: 'sh_manufacturer', what: 'Chassis numbers, mileage and return date of cars going back under the buyback agreement.' },
              { doc: 'Buyback inspection report', from: 'sh_manufacturer', to: 'fleet_remarketing', what: 'The maker lists the damage and missing items it will deduct from the buyback price.' },
              { doc: 'Sale approval request', from: 'fleet_remarketing', to: 'fleet_head', what: 'A bid below the reserve price, with the market data and the cost of waiting.' },
              { doc: 'Vehicle sale invoice request', from: 'fleet_remarketing', to: 'tfp_accountant', what: 'Buyer, unit, price and sale date, so the car is invoiced and taken off the books.' }
            ]
          }
        ]
      },

      {
        id: 'revenue',
        name: 'Revenue & Capacity Management',
        purpose: 'Sets the price of every car group for every day and branch and keeps the right cars in the right place.',
        exec: 'cbo',
        kind: 'control',
        meetings: ['Morning rate and pace check', 'Weekly fleet distribution call', 'Peak period pricing review', 'Offer and bidding signal sync'],
        roles: [
          { id: 'rev_head', title: 'Director of Revenue & Capacity Management', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing revenue per rental day against plan for each branch',
            'Setting how far the August weekend may be overbooked given the no-show rate',
            'Agreeing the low season price floor with the Chief Business Officer',
            'Checking utilization: {pct}% of cars idle at the downtown branch this week',
            'Reviewing the rate changes the pricing system made overnight without a person',
            'Explaining to Fleet Planning why minivans sold out {count} days in a row'
          ] },
          { id: 'rev_mgr', title: 'Revenue Manager', level: 'manager', sizes: [0, 1, 2], reportsTo: 'rev_head', tasks: [
            'Forecasting rental days for the Easter week by branch and car group',
            'Testing a {pct}% price rise on automatic SUVs for July arrivals',
            'Setting length of rent rules so one-day rentals do not block a full week',
            'Tightening the guardrails that limit how far the pricing system may move a rate',
            'Explaining a drop in booking pace at the morning rate and pace check',
            'Agreeing with Performance Marketing where bids drop because cars are short'
          ] },
          { id: 'rev_analyst', title: 'Pricing Analyst', level: 'staff', sizes: [0, 1, 4], reportsTo: 'rev_mgr', tasks: [
            'Comparing rates for a 7 day rental in August with {count} competitors',
            'Raising the compact rate at the airport by {pct}% for a trade fair week',
            'Loading new rates into the reservation system and the broker extranets',
            'Closing the minivan group for {count} sold-out dates',
            'Answering Telesales about opening a closed car group for a long booking',
            'Confirming the from-price an ad may promise for the winter campaign'
          ] },
          { id: 'rev_ds', title: 'Revenue Management Data Scientist', level: 'senior', sizes: [0, 1, 2], reportsTo: 'rev_head', tasks: [
            'Retraining the demand forecast on the bookings of the last {count} weeks',
            'Estimating how a {pct}% price rise changes bookings by car group and lead time',
            'Publishing expected margin per booking by branch and date as a bidding signal',
            'Reviewing an uplift test on member prices with the Revenue Manager',
            'Checking why the forecast missed the trade fair week at the airport',
            'Agreeing test and control markets for a bidding experiment with Marketing'
          ] },
          { id: 'rev_capacity', title: 'Capacity Planner', level: 'senior', sizes: [1, 1, 4], reportsTo: 'rev_head', tasks: [
            'Counting rentable cars per branch and car group for the next 72 hours',
            'Ordering {count} compacts moved from downtown to the airport by {time}',
            'Blocking unit {n} from booking for a service slot on Thursday',
            'Telling the counter that a renter can keep the car three more days',
            'Opening {count} new cars for booking after their in-fleet notice',
            'Chasing a one-way rental that should have been back at the airport yesterday'
          ] },
          { id: 'rev_sales', title: 'Corporate and Partner Sales Manager', level: 'senior', sizes: [0, 1, 2], reportsTo: 'rev_head', tasks: [
            'Negotiating the commission rate with an online travel agency',
            'Preparing a corporate rate proposal for {co} from its rental history',
            'Checking why bookings from one comparison site fell {pct}% this month',
            'Fixing a broker listing that shows the wrong insurance package',
            'Reviewing the no-show rate of prepaid broker vouchers',
            'Pitching van and truck rental to a logistics customer for its peak season'
          ] },
          { id: 'rev_intern', title: 'Revenue Management Intern', level: 'intern', sizes: [0, 0, 2], reportsTo: 'rev_mgr', tasks: [
            'Collecting competitor rates for {count} pick-up dates into the rate shop sheet',
            'Checking that the rates loaded last night show correctly on three comparison sites',
            'Building a chart of booking pace against last year for the weekly review',
            'Learning how length of rent rules protect a sold-out weekend'
          ] }
        ],
        workflows: [
          {
            id: 'pricing',
            name: 'Dynamic pricing and rate updates',
            trigger: 'Every morning, and again whenever demand or competitor prices move.',
            manual: {
              steps: [
                'Download competitor rates for each branch, car group, pick-up date and rental length',
                'Compare them with own booking pace and the cars available in a spreadsheet',
                'Decide which rates to raise or cut and which car groups to close',
                'Key the new rates into the reservation system and each broker extranet',
                'Spot check the websites for loading errors and repeat the round later in the day'
              ],
              time: { value: 2.5, unit: 'h', per: 'pricing round' },
              pain: 'Competitors change prices several times a day, so rates set by hand each morning are stale by noon.'
            },
            ai: {
              summary: 'A pricing system forecasts demand, shops competitor rates and updates prices inside guardrails. Analysts review the exceptions.',
              tools: ['RateGain Rev-AI (with Rev-AI Clarity)', 'WeYield', 'RateHighway'],
              steps: [
                { by: 'ai', text: 'Competitor rates and own booking pace are collected for every date and car group' },
                { by: 'ai', text: 'Demand is forecast and a price is recommended for each branch, group and day' },
                { by: 'ai', text: 'Rates inside the guardrails are written back to the reservation system and brokers' },
                { by: 'human', text: 'Analyst reviews changes outside the guardrails and asks the assistant for the reasons' },
                { by: 'human', text: 'Director sets strategy: price floors, premium or volume, price war or not' }
              ],
              time: { value: 0.75, unit: 'h', per: 'pricing round' }
            },
            saving: { pct: 70, perWeek: 'about 9 hours per pricing analyst' },
            basis: 'Estimate. No vendor publishes analyst time saved. Based on automating rate shopping, comparison and loading. RateGain launched Rev-AI Clarity, an assistant that explains each price recommendation, in December 2025. Strategy and exceptions stay human.',
            flows: [
              { doc: 'Rate shop sheet', from: 'rev_intern', to: 'rev_analyst', what: 'Competitor prices by branch, car group, pick-up date and rental length, collected this morning.' },
              { doc: 'Fleet availability forecast', from: 'rev_capacity', to: 'rev_analyst', what: 'Rentable cars per branch and car group for the coming weeks.' },
              { doc: 'Rate change proposal', from: 'rev_analyst', to: 'rev_mgr', what: 'A price move outside the guardrails, with competitor rates and booking pace.' },
              { doc: 'Rate and availability update', from: 'rev_analyst', to: 'sh_ota', what: 'New prices and open or closed car groups, loaded to the comparison sites.' },
              { doc: 'Stop-sell notice', from: 'rev_analyst', to: 'svc_sales', what: 'Car groups and dates that are closed, so agents stop offering them.' },
              { doc: 'Upgrade guidance', from: 'rev_analyst', to: 'counter_bm', what: 'Which car groups are plentiful today, so agents offer paid upgrades into them.' },
              { doc: 'Weekly revenue report', from: 'rev_head', to: 'cbo', what: 'Revenue per rental day, utilization and booking pace against plan.' }
            ]
          },
          {
            id: 'fleet_moves',
            name: 'Moving cars between branches',
            trigger: 'One branch is short of cars for its bookings while another has cars standing idle.',
            manual: {
              steps: [
                'Count rentable cars per branch and car group from the system and by phone',
                'Compare the count with the reservations for the next three days',
                'Decide which cars move where, and whether drivers or a truck take them',
                'Book transfer drivers or a transporter and tell both branches',
                'Update the location of each car in the rental system when it arrives'
              ],
              time: { value: 2, unit: 'h', per: 'daily plan' },
              pain: 'The count is wrong as soon as the next car is returned, so cars move too late or to the wrong branch.'
            },
            ai: {
              summary: 'Live car positions and the demand forecast feed a planner that proposes transfers and one-way offers. Planners approve, drivers drive.',
              tools: ['Geotab or Zubie (live car location)', 'RateGain Rev-AI (demand forecast)', 'Imoova (relocation rentals)', 'Claude Opus 5.6 as the planning agent'],
              steps: [
                { by: 'ai', text: 'Rentable cars are counted from telematics, returns due and workshop releases' },
                { by: 'ai', text: 'Shortages for the next days are predicted and the cheapest set of transfers is proposed' },
                { by: 'ai', text: 'Driver jobs, truck bookings and one-way offers are drafted for approval' },
                { by: 'human', text: 'Capacity planner approves the plan and weighs transfer cost against lost bookings' },
                { by: 'human', text: 'Drivers move the cars and the supervisor confirms arrival and condition' }
              ],
              time: { value: 0.9, unit: 'h', per: 'daily plan' }
            },
            saving: { pct: 55, perWeek: 'about 5.5 hours per capacity planner' },
            basis: 'Estimate. No published benchmark for branch transfers. Based on automating counting, matching and job booking, a little over half of the planning time. The driving does not change, and telematics and relocation vendors publish no time savings.',
            flows: [
              { doc: 'Out-of-service list', from: 'shop_head', to: 'rev_capacity', what: 'Cars off rent, what each one waits for and the day it should be back, so planners count only rentable cars.' },
              { doc: 'Fleet position report', from: 'rev_capacity', to: 'rev_head', what: 'Cars on rent, idle, in the workshop and in transit at each branch this morning.' },
              { doc: 'Booking pace chart', from: 'rev_intern', to: 'rev_capacity', what: 'Reservations per branch against the same week last year, to see where cars will run short first.' },
              { doc: 'Transfer order', from: 'rev_capacity', to: 'lot_planner', what: 'Which cars go to which branch, by when, and whether drivers or a truck take them.' },
              { doc: 'Transfer driver job', from: 'lot_planner', to: 'lot_driver', what: 'Unit, destination branch, route and the ride back for one transfer drive.' },
              { doc: 'One-way rate request', from: 'rev_capacity', to: 'rev_analyst', what: 'Asks for a cheaper one-way price toward the short branch so that renters move the cars.' },
              { doc: 'Transfer arrival confirmation', from: 'lot_sup', to: 'rev_capacity', what: 'The cars that arrived, with mileage, fuel and any damage from the drive.' }
            ]
          },
          {
            id: 'corporate_rate',
            name: 'Corporate rate proposal',
            trigger: 'A company asks for negotiated rates, or its rate agreement is up for renewal.',
            manual: {
              steps: [
                'Read the request and the travel policy: car groups, cities, cover and billing',
                'Pull the rental history of the account: days, branches, car groups, damage, no-shows',
                'Price each car group and season in a spreadsheet and check the margin',
                'Write the proposal and the rate agreement and answer the tender questions',
                'Get approval for the discount, then load the agreed rates under the corporate code'
              ],
              time: { value: 8, unit: 'h', per: 'proposal' },
              pain: 'Each proposal is rebuilt from old spreadsheets, so answers are slow and discounts are guesses.'
            },
            ai: {
              summary: 'AI profiles the account from its rental history, drafts prices, the proposal and the tender answers. People set the discount.',
              tools: ['Salesforce Agentforce', 'Clay (company research)', 'Claude Opus 5.6 for proposals and tender answers'],
              steps: [
                { by: 'ai', text: 'Request and travel policy are read and the needs are listed by city and car group' },
                { by: 'ai', text: 'Account history is summarized: rental days, seasons, damage rate and no-shows' },
                { by: 'ai', text: 'Rates per car group and season are proposed above the price floor, with the margin' },
                { by: 'ai', text: 'Proposal, rate agreement and tender answers are drafted from approved wording' },
                { by: 'human', text: 'Sales manager negotiates and the Chief Business Officer approves the discount' }
              ],
              time: { value: 3.5, unit: 'h', per: 'proposal' }
            },
            saving: { pct: 56, perWeek: 'about 4.5 hours per corporate and partner sales manager' },
            basis: 'Estimate. No published rental benchmark. Based on the share of steps that are reading, data pulling and drafting (about 4.5 of 8 hours). The negotiation and the discount decision are unchanged.',
            flows: [
              { doc: 'Account history request', from: 'rev_sales', to: 'rev_mgr', what: 'Asks for rental days, revenue and damage per branch for one corporate account.' },
              { doc: 'Price floor check', from: 'rev_mgr', to: 'rev_sales', what: 'Lowest rate per car group and season that still covers the holding cost at forecast demand.' },
              { doc: 'Discount approval request', from: 'rev_sales', to: 'cbo', what: 'Proposed rates, expected rental days and margin for a corporate account.' },
              { doc: 'Corporate rate load', from: 'rev_sales', to: 'rev_analyst', what: 'Rates and rules to load in the reservation system under the new corporate code.' },
              { doc: 'Corporate rate agreement', from: 'rev_sales', to: 'counter_sr', what: 'Agreed rates, included cover and billing rules, so the counter applies them at pick-up.' },
              { doc: 'Central billing setup', from: 'rev_sales', to: 'tfp_accountant', what: 'Invoice address, cost center rules and payment terms for the account.' }
            ]
          }
        ]
      },

      {
        id: 'marketing',
        name: 'Marketing and E-Commerce',
        purpose: 'Wins direct bookings on the website and the app through brand, paid search and social, partners and CRM, and measures what each euro brings.',
        exec: 'ceo2',
        kind: 'studio',
        meetings: ['Weekly performance and pacing review', 'Bidding and pricing sync with RM', 'Creative review and brand check', 'Monthly budget reallocation'],
        roles: [
          { id: 'mkt_head', title: 'Director of Marketing and E-Commerce', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing direct bookings on the website and the app against the monthly target',
            'Deciding with the CBO how much budget moves from comparison sites to paid search',
            'Approving the summer brand campaign for airports and social video',
            'Reading the weekly marketing report: spend, bookings and cost per booking by channel',
            'Ranking the booking funnel changes to ask of the Engineering Manager this sprint',
            'Asking why cost per booking in paid search rose {pct}% in a sold-out week'
          ] },
          { id: 'mkt_perf_head', title: 'Head of Performance Marketing', level: 'manager', sizes: [0, 1, 1], reportsTo: 'mkt_head', tasks: [
            'Splitting the budget of {bigamt} for next month across search, social and affiliates',
            'Reviewing return on ad spend by market with the channel managers',
            'Agreeing with the Revenue Manager to cut bids where the fleet is nearly sold out',
            'Approving a test that moves {pct}% of brand search budget into AI Max campaigns',
            'Signing off an automation that may pause campaigns on its own within set limits',
            'Preparing the quarterly channel review for the Director of Marketing and E-Commerce'
          ] },
          { id: 'mkt_ai_automation', title: 'Performance Marketing, AI & Automation Manager', level: 'senior', sizes: [1, 1, 1], reportsTo: 'mkt_perf_head', tasks: [
            'Building a Python pipeline on the Google Ads API that loads spend and bookings every night',
            'Tuning the agent that watches {count} search and social campaigns for spend anomalies',
            'Passing margin and fleet availability from Revenue Management into value-based bidding',
            'Generating {count} ad copy and image variants per car group for the brand check',
            'Writing guardrails so budget automation moves at most {pct}% of a daily budget unasked',
            'Automating price and link checks on affiliate and comparison site listings'
          ] },
          { id: 'mkt_perf', title: 'Performance Marketing Manager', level: 'staff', sizes: [0, 1, 4], reportsTo: 'mkt_perf_head', tasks: [
            'Adding negative keywords after reading the search terms report for airport rentals',
            'Raising the return on ad spend target on a campaign that sold out the fleet',
            'Building a paid social campaign for weekend van rentals',
            'Checking month to date spend against the budget of {amt} for one market',
            'Briefing {count} new ad variants for the winter holiday campaign',
            'Fixing an affiliate link that lands on a page with the wrong pick-up branch'
          ] },
          { id: 'mkt_crm', title: 'CRM Manager', level: 'senior', sizes: [0, 1, 2], reportsTo: 'mkt_head', tasks: [
            'Building the lifecycle journey that follows a first rental with a member offer',
            'Segmenting {count} lapsed renters for a win-back email before the summer',
            'Testing two subject lines for the pre-arrival upgrade email',
            'Sending the list of recent renters to paid social as an exclusion audience',
            'Checking the unsubscribe rate after a push notification to app users'
          ] },
          { id: 'mkt_martech', title: 'MarTech Manager', level: 'senior', sizes: [0, 0, 1], reportsTo: 'mkt_head', tasks: [
            'Checking that the booking confirmation event fires once per reservation',
            'Sending server-side conversions with booking value to the ad platforms',
            'Mapping consent choices from the cookie banner to each marketing tag',
            'Connecting the customer data platform to the CRM tool',
            'Comparing attributed bookings in the ad platforms with bookings in the warehouse'
          ] },
          { id: 'mkt_brand', title: 'Brand and Creative Manager', level: 'senior', sizes: [0, 1, 2], reportsTo: 'mkt_head', tasks: [
            'Reviewing {count} generated ad variants against the brand guidelines',
            'Rejecting an ad image that shows a car model the fleet does not carry',
            'Briefing the agency on the airport billboard for the summer campaign',
            'Updating the tone of voice guide that the creative tools read',
            'Approving the landing page for the new subscription offer'
          ] }
        ],
        workflows: [
          {
            id: 'campaign_reporting',
            name: 'Campaign reporting and budget pacing',
            trigger: 'Every Monday, and each morning when spend or bookings drift from the plan.',
            manual: {
              steps: [
                'Export spend, clicks and conversions from each ad platform and the affiliate network',
                'Paste the exports into the master spreadsheet and fix names, currencies and dates',
                'Match platform conversions to real bookings and revenue from the reservation system',
                'Compare month to date spend with the budget for every market and channel',
                'Write the commentary and email the weekly report to the head of the team',
                'Change budgets by hand in each platform where a market runs over or under'
              ],
              time: { value: 6, unit: 'h', per: 'weekly cycle' },
              pain: 'Half the week goes to exports and matching numbers, and overspend is noticed days after it happened.'
            },
            ai: {
              summary: 'Pipelines load every platform into the warehouse each night. An agent watches pacing and anomalies, drafts the report and proposes budget moves.',
              tools: ['Supermetrics into Google BigQuery', 'Google Ads Advisor and Analytics Advisor', 'Claude on Google Ads MCP and Meta Ads AI Connectors', 'Optmyzr (budget pacing and alerts)'],
              steps: [
                { by: 'ai', text: 'Spend, clicks and conversions load from every platform into the warehouse each night' },
                { by: 'ai', text: 'Platform conversions are matched to real bookings and margin from the reservation system' },
                { by: 'ai', text: 'An agent checks pacing and anomalies each morning and drafts the report with reasons' },
                { by: 'ai', text: 'Budget moves inside set limits are applied; larger ones are proposed with the numbers' },
                { by: 'human', text: 'Head of performance marketing approves larger moves and decides what to test next' }
              ],
              time: { value: 1.5, unit: 'h', per: 'weekly cycle' }
            },
            saving: { pct: 75, perWeek: 'about 4.5 hours per performance marketing manager' },
            basis: 'Estimate. No independent benchmark. Based on the steps automated: exports, matching, pacing checks and the first draft, about 4.5 of 6 hours. Google and Meta opened their ad accounts to outside AI agents in 2025 and 2026. Budget decisions stay human.',
            flows: [
              { doc: 'Spend and conversion report', from: 'sh_adplatform', to: 'mkt_ai_automation', what: 'Daily spend, clicks and conversions per campaign, pulled through the platform API.' },
              { doc: 'Booking and margin extract', from: 'rev_ds', to: 'mkt_ai_automation', what: 'Real bookings, cancellations and margin per reservation, to check what the platforms claim.' },
              { doc: 'Anomaly alert', from: 'mkt_ai_automation', to: 'mkt_perf', what: 'A campaign whose spend, clicks or cost per booking left its normal range overnight, with the likely cause.' },
              { doc: 'Budget reallocation proposal', from: 'mkt_perf', to: 'mkt_perf_head', what: 'Moves budget between markets and channels for the rest of the month, with the expected bookings.' },
              { doc: 'Budget change', from: 'mkt_perf', to: 'sh_adplatform', what: 'New daily budgets and targets per campaign, set in the ad account.' },
              { doc: 'Weekly marketing report', from: 'mkt_perf_head', to: 'mkt_head', what: 'Spend, bookings, cost per booking and return on ad spend by channel and market.' },
              { doc: 'Paid media performance summary', from: 'mkt_head', to: 'cbo', what: 'What marketing spent, what it brought in direct bookings and what changes next month.' }
            ]
          },
          {
            id: 'search_bidding',
            name: 'Search bidding and keyword management',
            trigger: 'Daily, and whenever prices, fleet availability or competitor ads change in a market.',
            manual: {
              steps: [
                'Download the search terms report and read thousands of queries line by line',
                'Add new keywords and negatives by hand for every market and language',
                'Ask pricing which car groups are short and which dates are sold out',
                'Change bids or return targets campaign by campaign in the ad platform',
                'Pause ads for branches with no cars and switch them back on later',
                'Note each change in a log and check the results a week later'
              ],
              time: { value: 7, unit: 'h', per: 'market per week' },
              pain: 'Bids follow last week, so the company pays most for clicks on days when the cars are already sold out.'
            },
            ai: {
              summary: 'Bidding runs on booking value. Margin and availability signals from Revenue Management steer targets, and scripts handle keywords and pauses.',
              tools: ['Google Ads AI Max for Search', 'Smart Bidding Exploration (Google Ads, SA360)', 'Skai (Celeste AI)', 'Claude Code (Python on the Google Ads API)'],
              steps: [
                { by: 'ai', text: 'Search terms are clustered and new keywords and negatives are proposed per market' },
                { by: 'ai', text: 'Booking value with margin is sent back to the platform as the conversion value' },
                { by: 'ai', text: 'Targets drop and ads pause where availability falls, and recover when cars return' },
                { by: 'human', text: 'Channel manager approves keyword lists and reviews what the automation changed' },
                { by: 'human', text: 'AI and automation manager sets guardrails and reads each experiment with data science' }
              ],
              time: { value: 2.5, unit: 'h', per: 'market per week' }
            },
            saving: { pct: 64, perWeek: 'about 4.5 hours per performance marketing manager for each market' },
            basis: 'Estimate. No independent time study. Based on automating query review, bid changes and pauses, about 4.5 of 7 hours. Google reports 19% more conversions with Smart Bidding Exploration (its own data, 2025). Results depend on the value signal sent.',
            flows: [
              { doc: 'Search terms report', from: 'sh_adplatform', to: 'mkt_perf', what: 'The queries people typed before clicking an ad, with cost and bookings for each.' },
              { doc: 'Availability and margin signal', from: 'rev_ds', to: 'mkt_ai_automation', what: 'Expected margin per booking and how full each branch and car group is, by pick-up date.' },
              { doc: 'Sold-out and price change notice', from: 'rev_analyst', to: 'mkt_perf', what: 'Car groups and dates that closed or changed price today, so ads stop promising them.' },
              { doc: 'Bidding experiment plan', from: 'mkt_ai_automation', to: 'rev_ds', what: 'Hypothesis, test and control markets, budget and the metric that decides the result.' },
              { doc: 'Keyword and negative list', from: 'mkt_perf', to: 'sh_adplatform', what: 'New keywords, negatives and match settings for each market and language.' },
              { doc: 'Bid and target update', from: 'mkt_ai_automation', to: 'sh_adplatform', what: 'Return targets, conversion values and campaign pauses pushed through the platform API.' },
              { doc: 'Demand signal from search', from: 'mkt_ai_automation', to: 'rev_mgr', what: 'Search volume and click prices by destination and date, an early sign of demand for pricing.' }
            ]
          },
          {
            id: 'creative_production',
            name: 'Ad creative and landing page production',
            trigger: 'A campaign, a new market or a seasonal offer needs ads and a page to land on.',
            manual: {
              steps: [
                'Write the brief and wait for the agency or the designer to return first drafts',
                'Write headlines and descriptions for each car group, market and language by hand',
                'Resize every image and video for each placement and ad format',
                'Build the landing page from a template and ask Tech to publish it',
                'Send everything for brand and legal review and collect comments by email',
                'Upload the assets to each ad platform and name them by hand'
              ],
              time: { value: 20, unit: 'h', per: 'campaign' },
              pain: 'A campaign takes two weeks to produce, so few variants are tested and most ads run long after they tire.'
            },
            ai: {
              summary: 'Generation tools produce on-brand copy, images and page variants from one brief. People pick, correct and approve before anything goes live.',
              tools: ['Adobe GenStudio for Performance Marketing', 'Google Ads Asset Studio', 'Meta Advantage+ creative', 'Claude Opus 5.6 for copy in every language'],
              steps: [
                { by: 'ai', text: 'Copy and images are generated per car group, market and format from one brief' },
                { by: 'ai', text: 'Each variant is checked against brand rules, price claims and the fleet list' },
                { by: 'ai', text: 'Landing page variants are drafted from the template with live prices' },
                { by: 'human', text: 'Brand and creative manager rejects off-brand or misleading variants and approves the rest' },
                { by: 'human', text: 'Channel manager chooses what to test and reads the results after two weeks' }
              ],
              time: { value: 8, unit: 'h', per: 'campaign' }
            },
            saving: { pct: 60, perWeek: 'about 4 hours per performance marketing manager' },
            basis: 'Estimate. Based on the drafting, resizing and upload steps automated, about 12 of 20 hours; review time does not shrink. An Adobe-sponsored survey reports about 2 hours a week saved per marketer on content. No independent benchmark for rental ads.',
            flows: [
              { doc: 'Creative brief', from: 'mkt_perf', to: 'mkt_brand', what: 'Offer, audience, markets, formats and the claim the campaign may make.' },
              { doc: 'Offer and price confirmation', from: 'rev_analyst', to: 'mkt_perf', what: 'The from-price, dates and conditions an ad may promise, so no ad shows a price that cannot be booked.' },
              { doc: 'Generated variant set', from: 'mkt_ai_automation', to: 'mkt_brand', what: 'Copy and image variants per car group and market, each tagged with the rule checks it passed.' },
              { doc: 'Approved asset pack', from: 'mkt_brand', to: 'mkt_perf', what: 'The variants that passed the brand check, ready to upload, with the rejected ones explained.' },
              { doc: 'Landing page request', from: 'mkt_perf', to: 'tfp_engineer', what: 'Template, offer, markets and tracking needed for a campaign page on the website.' },
              { doc: 'Ad upload', from: 'mkt_perf', to: 'sh_adplatform', what: 'Headlines, images and videos with their final names, loaded into the campaigns.' },
              { doc: 'Co-marketing banner set', from: 'mkt_perf', to: 'sh_ota', what: 'Offer banners and texts for a paid placement on a comparison site.' }
            ]
          }
        ]
      },

      {
        id: 'tfp',
        name: 'Tech, Finance and People',
        purpose: 'Builds and runs the booking platform and the rental systems, keeps the books for every car and hires the people for the branches.',
        exec: 'cfo',
        kind: 'engineering',
        meetings: ['Sprint planning and release review', 'Incident and outage review', 'Month-end close checklist', 'Seasonal hiring stand-up'],
        roles: [
          { id: 'tfp_head', title: 'Head of Tech and Business Services', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Ranking the change requests from marketing, pricing and the branches',
            'Agreeing when the rental system can go down for an upgrade',
            'Reviewing the month-end close: {count} reconciliations still open',
            'Approving the summer hiring budget for {count} seasonal branch staff',
            'Checking the overdue balances of brokers and corporate accounts',
            'Reviewing cloud and software costs against the budget'
          ] },
          { id: 'tfp_eng_mgr', title: 'Engineering Manager', level: 'manager', sizes: [0, 0, 1], reportsTo: 'tfp_head', tasks: [
            'Planning the two week sprint with {count} tickets from marketing and pricing',
            'Reviewing an incident where the booking funnel was down for {count} minutes',
            'Deciding whether a coding agent may open pull requests on the payment service',
            'Interviewing a backend engineer for the booking platform team',
            'Explaining to the Director of Marketing and E-Commerce why a release slipped'
          ] },
          { id: 'tfp_engineer', title: 'Software Engineer', level: 'senior', sizes: [0, 1, 7], reportsTo: 'tfp_eng_mgr', tasks: [
            'Fixing the sync bug that stops handhelds from uploading return inspections',
            'Building the landing page template for the winter campaign',
            'Reviewing a pull request that changes how fees show in the booking funnel',
            'Writing the endpoint that returns available car groups by branch and date',
            'Pairing with a coding agent on ticket ENG-{n} and reading every line it wrote',
            'Restoring the link between the rental system and a broker platform'
          ] },
          { id: 'tfp_platform', title: 'Platform Engineer', level: 'senior', sizes: [0, 1, 3], reportsTo: 'tfp_eng_mgr', tasks: [
            'Granting the marketing pipeline read access to the bookings table',
            'Releasing the app update and watching payments for the first hour',
            'Automating account and handheld setup for {count} seasonal starters',
            'Checking why the nightly load into the data warehouse ran {count} minutes late',
            'Rotating the API keys that the ad platform connectors use',
            'Rolling back a release after the error rate in the booking funnel doubled'
          ] },
          { id: 'tfp_controller', title: 'Financial Controller', level: 'manager', sizes: [0, 1, 2], reportsTo: 'tfp_head', tasks: [
            'Approving the weekly supplier payment run of {bigamt}',
            'Posting monthly depreciation for {count} cars bought in the spring',
            'Reconciling card settlements with closed rental agreements',
            'Preparing the monthly concession fee statement for the airport',
            'Updating the holding cost per car per month for Fleet Planning',
            'Booking the ad spend accrual before the platform invoices arrive'
          ] },
          { id: 'tfp_accountant', title: 'Accountant', level: 'staff', sizes: [1, 1, 8], reportsTo: 'tfp_controller', tasks: [
            'Matching a broker statement line by line against rental agreements',
            'Matching a body shop invoice to the approved estimate for unit {n}',
            'Sending the monthly invoice to {co} with a cost center on each rental',
            'Refunding {amt} to a card after an upheld billing dispute',
            'Charging tolls and admin fees from the charge file of this week',
            'Preparing the payment run for {count} suppliers'
          ] },
          { id: 'tfp_people', title: 'Talent Acquisition Partner', level: 'senior', sizes: [0, 1, 3], reportsTo: 'tfp_head', tasks: [
            'Posting job ads for {count} seasonal fleet service agents',
            'Checking that a new shuttle driver holds the right license category',
            'Calling {name} to arrange an interview for a Rental Sales Agent job',
            'Preparing contracts and uniform orders for the summer starters',
            'Screening applicants for a Management Trainee intake of {count}',
            'Talking to a fleet service supervisor about overtime on the holiday weekend'
          ] }
        ],
        workflows: [
          {
            id: 'platform_change',
            name: 'Booking platform change and release',
            trigger: 'Marketing, pricing or a branch asks for a change to the website, the app or the rental system.',
            manual: {
              steps: [
                'Rank the requests, turn each into a ticket and clarify what is needed in two or three meetings',
                'Read the existing code and write the change and its tests by hand',
                'Open a pull request and wait for a colleague to review it',
                'Test the booking funnel by hand on web, iOS and Android',
                'Deploy in the release window, watch the dashboards and write the release note'
              ],
              time: { value: 14, unit: 'h', per: 'change' },
              pain: 'Small changes queue for weeks behind large ones, so marketing and pricing wait on work that takes a day.'
            },
            ai: {
              summary: 'A coding agent drafts the change, the tests and the release note from the ticket. Engineers review, decide and own what ships.',
              tools: ['Claude Code', 'Cursor', 'GitHub Copilot coding agent'],
              steps: [
                { by: 'ai', text: 'Ticket is turned into a plan that names the files, the risks and the open questions' },
                { by: 'ai', text: 'Agent writes the change and the tests and runs them until they pass' },
                { by: 'ai', text: 'Pull request gets a first review for bugs, security and missing tests' },
                { by: 'human', text: 'Engineer reads every line, corrects the design and approves the merge' },
                { by: 'human', text: 'Platform engineer releases, watches payments and bookings and rolls back if needed' }
              ],
              time: { value: 8, unit: 'h', per: 'change' }
            },
            saving: { pct: 43, perWeek: 'about 7 hours per software engineer' },
            basis: 'Estimate. Evidence is mixed: GitHub measured a task done 55% faster with Copilot in a 2022 lab test, while a 2025 METR trial found experienced developers 19% slower on their own code. A cautious 43% is assumed; review and release stay human.',
            flows: [
              { doc: 'Tracking change request', from: 'mkt_martech', to: 'tfp_eng_mgr', what: 'A new conversion event or consent rule that the website and the app must send.' },
              { doc: 'Data pipeline change request', from: 'mkt_ai_automation', to: 'tfp_platform', what: 'A new table or API permission the marketing pipelines need, with the data owner named.' },
              { doc: 'Change priority list', from: 'tfp_head', to: 'tfp_eng_mgr', what: 'What gets built next and what has to wait, among the requests from marketing, pricing and the branches.' },
              { doc: 'Ticket with acceptance criteria', from: 'tfp_eng_mgr', to: 'tfp_engineer', what: 'What to build, how it will be tested and which teams must sign off.' },
              { doc: 'Rate display check', from: 'tfp_engineer', to: 'rev_analyst', what: 'Asks pricing to confirm that prices and fees show correctly before a funnel change ships.' },
              { doc: 'Pull request', from: 'tfp_engineer', to: 'tfp_platform', what: 'The code change with its tests, for review and release through the pipeline.' },
              { doc: 'Release note', from: 'tfp_platform', to: 'svc_tl', what: 'What changed in the website, the app or the rental system, so agents know before customers call.' }
            ]
          },
          {
            id: 'broker_recon',
            name: 'Broker voucher and commission reconciliation',
            trigger: 'A broker sends its monthly statement of prepaid bookings and commission.',
            manual: {
              steps: [
                'Download the statement from the broker extranet or open the spreadsheet sent by email',
                'Match each voucher to a rental agreement and to what was actually rented',
                'List the differences: no-shows, extra days, upgrades, cancellations, wrong rates',
                'Email the broker the disputed lines with agreements and invoices as proof',
                'Post the payment net of commission and carry the open items to next month'
              ],
              time: { value: 6, unit: 'h', per: 'broker statement' },
              pain: 'Thousands of lines are matched by eye, so small shortfalls on every statement are never claimed.'
            },
            ai: {
              summary: 'AI matches every voucher line to the rental record, sorts the differences by cause and drafts the dispute list for a person to send.',
              tools: ['BlackLine (transaction matching)', 'FloQast', 'Claude Opus 5.6 for the dispute list'],
              steps: [
                { by: 'ai', text: 'Statement is read in any format and each voucher is matched to its rental agreement' },
                { by: 'ai', text: 'Differences are sorted by cause: no-show, extension, upgrade, cancellation, rate' },
                { by: 'ai', text: 'Dispute list is drafted with the agreement and the invoice attached to each line' },
                { by: 'human', text: 'Accountant checks the unusual lines and sends the disputes to the broker' },
                { by: 'human', text: 'Controller settles old items with the broker and gets every write-off signed off' }
              ],
              time: { value: 2, unit: 'h', per: 'broker statement' }
            },
            saving: { pct: 67, perWeek: 'about 8 hours per accountant' },
            basis: 'Estimate. Based on the share of steps automated: reading, matching and sorting the differences, about two thirds of the hours. Investigating and arguing the breaks stays manual. No vendor figure is cited.',
            flows: [
              { doc: 'Broker statement', from: 'sh_ota', to: 'tfp_accountant', what: 'The prepaid vouchers of the month and the amount due after commission.' },
              { doc: 'No-show report', from: 'counter_sr', to: 'tfp_accountant', what: 'Prepaid bookings that were never picked up, so the right no-show fee is claimed.' },
              { doc: 'Voucher dispute list', from: 'tfp_accountant', to: 'sh_ota', what: 'Lines where the broker paid too little or took too much commission, with the proof.' },
              { doc: 'Commission invoice', from: 'sh_ota', to: 'tfp_accountant', what: 'What the broker charges for bookings that the renter paid at the counter.' },
              { doc: 'Broker balance report', from: 'tfp_accountant', to: 'tfp_controller', what: 'Open items for each broker and the amounts proposed for write-off.' },
              { doc: 'Broker write-off approval', from: 'tfp_controller', to: 'tfp_head', what: 'Old broker items that cannot be collected, with the reason and the amount, for sign-off.' },
              { doc: 'Broker performance figures', from: 'tfp_controller', to: 'rev_sales', what: 'Net revenue, commission and no-show rate of each broker, for the next negotiation.' }
            ]
          },
          {
            id: 'seasonal_hiring',
            name: 'Seasonal hiring of branch staff',
            trigger: 'The summer plan shows the lot and the counter need extra people from June.',
            manual: {
              steps: [
                'Write and post the job ads for fleet service agents, drivers and rental sales agents',
                'Read every application and phone candidates about license and availability',
                'Arrange interviews around shifts by phone and email',
                'Check driver license, right to work and references by hand',
                'Prepare the contract, the uniform order, system accounts and the training day'
              ],
              time: { value: 5, unit: 'h', per: 'hire' },
              pain: 'Good candidates take another job while the branch waits two weeks for an interview slot.'
            },
            ai: {
              summary: 'A hiring assistant screens applicants by chat, checks the basics and books interviews at once. Branch managers interview and decide.',
              tools: ['Paradox (Workday)', 'Workday Recruiting agents (HiredScore)', 'Workable'],
              steps: [
                { by: 'ai', text: 'Chat assistant answers applicants at any hour and asks the screening questions' },
                { by: 'ai', text: 'Applicants are ranked against the job needs: license, shifts, languages' },
                { by: 'ai', text: 'Interviews are booked straight into the calendars of the branch managers' },
                { by: 'human', text: 'Branch manager interviews, takes the candidate on a test drive and decides' },
                { by: 'human', text: 'Talent acquisition partner checks the documents, makes the offer and signs the contract' }
              ],
              time: { value: 2, unit: 'h', per: 'hire' }
            },
            saving: { pct: 60, perWeek: 'about 9 hours per talent acquisition partner before the season' },
            basis: 'Estimate. Based on Workday figures for its HiredScore and Paradox agents (57% less screening time and far faster interview scheduling, vendor-reported), with interviews, test drives and document checks kept manual.',
            flows: [
              { doc: 'Seasonal headcount approval', from: 'lot_head', to: 'coo', what: 'Extra service agents, preparation agents and drivers for the summer and what they cost, for sign-off.' },
              { doc: 'Approved hiring budget', from: 'tfp_head', to: 'tfp_people', what: 'Wages, job ads and agency fees the summer hiring may cost, by branch and month.' },
              { doc: 'Seasonal staffing request', from: 'lot_head', to: 'tfp_people', what: 'How many service agents, preparation agents and drivers the branch needs, and from which week.' },
              { doc: 'Candidate shortlist', from: 'tfp_people', to: 'lot_sup', what: 'Screened applicants with license details and the shifts they can work.' },
              { doc: 'Interview feedback', from: 'lot_sup', to: 'tfp_people', what: 'Who to hire after the interview and the test drive, and who not.' },
              { doc: 'New starter notice', from: 'tfp_people', to: 'tfp_platform', what: 'Name, role, branch and start date, so accounts and a handheld are ready on day one.' },
              { doc: 'Payroll setup form', from: 'tfp_people', to: 'tfp_controller', what: 'Contract, bank details and hourly rate of a new seasonal employee.' }
            ]
          }
        ]
      },

      {
        id: 'exec_office',
        name: 'Executive Office',
        purpose: 'Sets direction, decides how much fleet to carry, answers to the owners and the financing banks and bids for airport concessions.',
        exec: 'ceo',
        kind: 'exec',
        meetings: ['Weekly executive committee', 'Monthly fleet and funding review', 'Board preparation', 'Airport concession steering group'],
        roles: [
          { id: 'exec_cos', title: 'Chief of Staff', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Drafting the agenda for the weekly executive committee',
            'Tracking the actions agreed at the last board meeting',
            'Preparing the Co-CEOs for a meeting with the airport about the new terminal',
            'Aligning the fleet plan, the price plan and the hiring plan for the summer',
            'Coordinating the reply to a consumer authority about automated damage scans'
          ] },
          { id: 'exec_strategy', title: 'Strategy and Performance Analyst', level: 'senior', sizes: [0, 1, 2], reportsTo: 'exec_cos', tasks: [
            'Updating the weekly dashboard: utilization, revenue per day and damage cost',
            'Benchmarking airport prices against five competitors for the board',
            'Modeling a new branch at the central train station with {count} cars',
            'Calculating what a {pct}% drop in used-car prices would do to the profit',
            'Writing the monthly commentary for the banks that finance the fleet',
            'Comparing cost per rental day across the branches'
          ] },
          { id: 'exec_concessions', title: 'Airport Concessions and Property Manager', level: 'senior', sizes: [0, 1, 1], reportsTo: 'exec_cos', tasks: [
            'Reading the tender documents for the airport rental car concession',
            'Calculating the minimum guarantee the company can offer the airport',
            'Negotiating {count} extra parking spaces next to the return lane',
            'Checking the monthly concession fee statement before it goes to the airport',
            'Renewing the lease of the downtown branch'
          ] },
          { id: 'exec_legal', title: 'Legal and Compliance Counsel', level: 'senior', sizes: [0, 0, 1], reportsTo: 'exec_cos', tasks: [
            'Updating the rental terms for the new damage inspection process',
            'Reviewing how long scans, photos and location data of renters are kept',
            'Answering a consumer authority about a disputed damage charge',
            'Checking the commission and cancellation clauses of a broker contract',
            'Reviewing what an AI agent may change in an ad account without a person'
          ] },
          { id: 'exec_ea', title: 'Executive Assistant', level: 'staff', sizes: [0, 1, 2], reportsTo: 'exec_cos', tasks: [
            'Scheduling the board meeting for {time} and booking the room',
            'Collecting department reports for the monthly pack',
            'Booking travel for a Co-CEO to a manufacturer fleet event',
            'Preparing visitor passes for a delegation from the airport',
            'Printing and binding the concession bid for signature'
          ] }
        ],
        workflows: [
          {
            id: 'monthly_pack',
            name: 'Monthly board and lender pack',
            trigger: 'The month has closed and the board and the financing banks expect their report.',
            manual: {
              steps: [
                'Ask every department for its numbers and commentary by email',
                'Chase late reports and fix figures that disagree between systems',
                'Build utilization, revenue per day, fleet cost and damage tables in a spreadsheet',
                'Check the fleet value and the financing covenants with Finance',
                'Write the summary, circulate drafts and merge the comments'
              ],
              time: { value: 30, unit: 'h', per: 'monthly pack' },
              pain: 'Days go into chasing and reconciling numbers, so little time is left to explain what they mean.'
            },
            ai: {
              summary: 'AI pulls the figures from the rental, fleet and finance systems, drafts the commentary and flags numbers that disagree.',
              tools: ['Pigment', 'Workday Adaptive Planning', 'Microsoft 365 Copilot', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Figures are pulled from the rental, fleet and finance systems with the source noted' },
                { by: 'ai', text: 'Utilization, revenue per day, fleet cost and covenant tables are rebuilt each month' },
                { by: 'ai', text: 'Variance commentary is drafted and numbers that disagree are flagged' },
                { by: 'human', text: 'Analyst and CFO check the covenant figures before anything goes to the banks' },
                { by: 'human', text: 'Chief of Staff and the executives edit the message and approve the pack' }
              ],
              time: { value: 11, unit: 'h', per: 'monthly pack' }
            },
            saving: { pct: 63, perWeek: 'about 4 hours per strategy and performance analyst, averaged over the month' },
            basis: 'Estimate. Based on the collecting, reconciling and first-draft steps automated on a 30-hour pack. Finance teams report reporting cycles cut from weeks to days with planning AI (vendor-reported by Workday). Covenant figures are always checked by a person.',
            flows: [
              { doc: 'Department report request', from: 'exec_ea', to: 'lot_head', what: 'Asks for the monthly numbers and commentary of Branch Operations.' },
              { doc: 'Branch operations report', from: 'lot_head', to: 'exec_strategy', what: 'Turnaround time, cars ready on time, missed damage and staffing for the month.' },
              { doc: 'Revenue and utilization report', from: 'rev_head', to: 'exec_strategy', what: 'Revenue per rental day, utilization and booking pace by branch and car group.' },
              { doc: 'Fleet value and financing schedule', from: 'tfp_controller', to: 'exec_strategy', what: 'Book value of the fleet, the loan drawn against it and the covenant ratios.' },
              { doc: 'Covenant compliance check', from: 'exec_strategy', to: 'cfo', what: 'Fleet value, debt and the ratios the banks test, for sign-off before the pack goes out.' },
              { doc: 'Draft monthly pack', from: 'exec_strategy', to: 'exec_cos', what: 'The assembled pack with draft commentary, for editing.' },
              { doc: 'Final board pack', from: 'exec_cos', to: 'ceo', what: 'The approved pack for the directors and the financing banks.' }
            ]
          },
          {
            id: 'concession_bid',
            name: 'Airport concession bid',
            trigger: 'The airport opens the tender for rental counters and parking spaces for the next five years.',
            manual: {
              steps: [
                'Read several hundred pages of tender documents and list every requirement',
                'Collect five years of branch revenue, rentals and staffing from Finance',
                'Model the bid: minimum guarantee, percentage fee, counters and parking spaces',
                'Write the answers on service, fleet, sustainability and staffing',
                'Check the legal terms, assemble the forms and get the bid signed on time'
              ],
              time: { value: 120, unit: 'h', per: 'bid' },
              pain: 'A bid comes once in five years, nobody remembers how the last one was built, and one missing form disqualifies it.'
            },
            ai: {
              summary: 'AI lists the requirements, drafts the written answers from past bids and checks the bid for gaps. People decide what to offer the airport.',
              tools: ['Loopio', 'Microsoft 365 Copilot', 'Pigment (bid model)', 'Claude Opus 5.6 for tender reading'],
              steps: [
                { by: 'ai', text: 'Tender documents are read and every requirement, form and deadline is listed' },
                { by: 'ai', text: 'Written answers are drafted from earlier bids and current branch data' },
                { by: 'ai', text: 'Bid model is filled with revenue history and tested against demand scenarios' },
                { by: 'ai', text: 'Finished bid is checked against the requirement list for gaps and missing forms' },
                { by: 'human', text: 'Co-CEOs and CFO decide the guarantee and the fee to offer; counsel reviews the terms' }
              ],
              time: { value: 60, unit: 'h', per: 'bid' }
            },
            saving: { pct: 50, perWeek: 'about 5 hours per person on the bid team while a tender is open' },
            basis: 'Estimate. Based on a Loopio customer case (50% faster tender turnaround, vendor-reported) and on the reading, data collection and first-draft steps automated. The financial offer and the legal review keep their full time.',
            flows: [
              { doc: 'Tender requirement list', from: 'exec_concessions', to: 'exec_strategy', what: 'Every requirement, form and deadline in the tender, with an owner for each.' },
              { doc: 'Branch revenue history', from: 'tfp_controller', to: 'exec_strategy', what: 'Five years of airport revenue by category, the base for the fee offer.' },
              { doc: 'Airport demand outlook', from: 'rev_head', to: 'exec_strategy', what: 'Expected rentals at the airport over the concession period, by season.' },
              { doc: 'Bid model', from: 'exec_strategy', to: 'cfo', what: 'What the company can afford to guarantee the airport at different demand levels.' },
              { doc: 'Operations plan for the bid', from: 'lot_head', to: 'exec_concessions', what: 'Staffing, opening hours and the return lane and wash bay layout promised to the airport.' },
              { doc: 'Draft concession bid', from: 'exec_concessions', to: 'exec_legal', what: 'The full bid with forms and contract terms, for legal review.' },
              { doc: 'Final concession bid', from: 'exec_concessions', to: 'ceo', what: 'The complete bid with the financial offer, for signature before the deadline.' }
            ]
          }
        ]
      }
    ],

    quests: [
      {
        id: 'rental_journey',
        title: 'Follow a rental from the first click to the return',
        intro: 'A traveler searches for a car at the airport, clicks an ad and books a compact for a week. Follow the booking from the ad auction to the counter and back to the lot.',
        xp: 170,
        steps: [
          { type: 'stakeholder', stakeholder: 'sh_adplatform', text: 'Find the Ad Platform gate. A traveler searching for a car at the airport sees an ad there.', learn: 'Most direct bookings start with a paid click. An auction decides who is seen and what the click costs.' },
          { type: 'role', role: 'mkt_ai_automation', text: 'Go to Marketing and E-Commerce and find the Performance Marketing, AI & Automation Manager.', learn: 'This seat builds the pipelines, bidding signals and agents that decide where the next ad euro goes.' },
          { type: 'doc', doc: 'Availability and margin signal', text: 'Turn on satellite view and catch an Availability and margin signal arriving from Revenue Management.', learn: 'Bids should follow what a booking is worth and whether a car is free. That data comes from pricing.' },
          { type: 'workflow', workflow: 'search_bidding', text: 'Open Search bidding and keyword management and compare manual with AI.', learn: 'The platform sets the bid in every auction. People set the value signal, the guardrails and the tests.' },
          { type: 'doc', doc: 'Reservation', text: 'The traveler clicks and books. Catch a Reservation on its way to the counter.', learn: 'A reservation promises a car group, not a specific car. The branch picks the car on the day.' },
          { type: 'stakeholder', stakeholder: 'sh_renter', text: 'Go to the Rental Counter and click a Renter.', learn: 'The counter checks who drives, how they pay and which cover they take.' },
          { type: 'workflow', workflow: 'checkin', text: 'Open Counter check-in and rental agreement and compare manual with AI.', learn: 'Digital check-in removes the typing. Failed checks and special cases still need an agent.' },
          { type: 'role', role: 'lot_checkin', text: 'A week later the car comes back. Find a Check-In Agent in the lot.', learn: 'The return check records mileage, fuel and damage. It decides what goes on the final invoice.' }
        ]
      },
      {
        id: 'scratch_journey',
        title: 'Follow a scratch from return inspection to recovered money',
        intro: 'A renter brings back a car with a fresh scratch on the rear bumper. Follow the damage until someone has paid for it.',
        xp: 160,
        steps: [
          { type: 'stakeholder', stakeholder: 'sh_returner', text: 'Find a Returning Renter beside a car in the return lane.', learn: 'Vendors estimate that about one return in ten shows new damage. Most of it is small.' },
          { type: 'workflow', workflow: 'return_inspection', text: 'Open Vehicle return inspection and compare the walk-around with the scanner.', learn: 'A scanner can find a mark. A person still has to confirm it before anyone is charged.' },
          { type: 'doc', doc: 'Return damage report', text: 'Turn on satellite view and catch a Return damage report leaving the lot.', learn: 'Without dated photos from checkout and return, nobody can prove when the scratch happened.' },
          { type: 'dept', dept: 'workshop', text: 'Go up to the Fleet Workshop and Damage floor.', learn: 'This team repairs the car and turns the damage report into money from the renter, an insurer or nobody.' },
          { type: 'role', role: 'shop_assessor', text: 'Find a Vehicle Damage Assessor and click them.', learn: 'The assessor separates new damage from fair wear and tear and prices the repair.' },
          { type: 'workflow', workflow: 'damage_charge', text: 'Open Damage assessment and renter charge and compare manual with AI.', learn: 'AI builds the file and prices the repair. A person approves every charge to a renter.' },
          { type: 'doc', doc: 'Damage charge notice', text: 'Catch a Damage charge notice on its way to the renter.', learn: 'A charge that arrives with dated before and after photos is much harder to dispute.' },
          { type: 'role', role: 'svc_billing', text: 'The renter objects. Find a Billing Disputes Specialist in the Customer Service Hub.', learn: 'Disputes are decided on evidence. What cannot be proven is refunded and becomes a loss to the company.' }
        ]
      },
      {
        id: 'car_lifecycle',
        title: 'Follow a car from purchase order to used-car sale',
        intro: 'A rental car stays in the fleet for a year or two. Follow one from the factory order to the day it is sold.',
        xp: 140,
        steps: [
          { type: 'dept', dept: 'fleet', text: 'Go to the Fleet Planning and Remarketing floor.', learn: 'Owning the cars, through depreciation and interest, is usually the largest cost of a rental company.' },
          { type: 'role', role: 'fleet_buyer', text: 'Find the Fleet Purchasing Manager and click them.', learn: 'Cars are ordered in bulk months ahead, often with a price at which the maker buys them back.' },
          { type: 'doc', doc: 'Vehicle purchase order', text: 'Turn on satellite view and catch a Vehicle purchase order.', learn: 'One order fixes models, numbers, price and delivery months for a whole season.' },
          { type: 'stakeholder', stakeholder: 'sh_manufacturer', text: 'Find the Car Manufacturer gate that receives the order.', learn: 'The manufacturer is supplier, warranty provider and often the buyer of the used car.' },
          { type: 'workflow', workflow: 'fleet_order', text: 'Open Vehicle ordering and in-fleeting and compare manual with AI.', learn: 'A delivered car earns nothing until it is registered, fitted and in the rental system.' },
          { type: 'role', role: 'rev_capacity', text: 'Go to Revenue & Capacity Management and find a Capacity Planner.', learn: 'The capacity planner decides which branch a car serves and blocks it for service or sale.' },
          { type: 'workflow', workflow: 'remarketing', text: 'Back on the fleet floor, open Defleet and used-car remarketing.', learn: 'The sale price is the last big number in the life of a rental car. Each idle day lowers it.' },
          { type: 'doc', doc: 'Vehicle sale invoice request', text: 'Catch a Vehicle sale invoice request on its way to Finance.', learn: 'When the car is sold, Finance books the gain or loss against the value left on the books.' }
        ]
      }
    ],

    quiz: [
      { q: 'A traveler books a "compact" online. What has the rental company promised?', options: ['One specific car with a known plate', 'Any ready car from the compact group', 'The newest car at the branch', 'The exact car shown in the photo'], answer: 1, why: 'Reservations are for a car group. The branch hands over whichever car of that group is ready.' },
      { q: 'What does the excess on a rental agreement mean?', options: ['The fee for returning the car late', 'The deposit blocked on the card', 'The most the renter pays toward damage', 'The kilometers above the allowance'], answer: 2, why: 'With a damage waiver the renter pays for damage only up to the excess. The company carries the rest.' },
      { q: 'A speed camera catches a rental car. Who receives the fine notice first?', options: ['The rental company, as registered owner', 'The renter who was driving', 'The broker that sold the booking', 'The motor insurer'], answer: 0, why: 'Authorities write to the registered owner, who must name the driver in time or ends up paying.' },
      { q: 'What does fleet utilization measure?', options: ['The share of renters who buy extras', 'The fuel used per rental', 'The share of cars with new damage', 'The share of fleet days that cars are out on rent'], answer: 3, why: 'Utilization is rented days divided by available fleet days. An idle car still costs depreciation and interest.' },
      { q: 'A branch is almost sold out for next weekend. What should paid search do for those dates?', options: ['Bid more, because demand is high', 'Lower the bids or pause the ads', 'Nothing, bids ignore the fleet', 'Move the budget to billboards'], answer: 1, why: 'A click costs money even when no car is left to rent, so bids should follow availability and margin.' },
      { q: 'What does a rental company pay the airport for its counters and parking spaces?', options: ['A share of branch revenue, with a guaranteed minimum', 'Nothing, because the airport wants the service', 'A fee per passenger paid by the airlines', 'A commission on every car it buys'], answer: 0, why: 'Airports tender rental concessions and take a share of revenue, usually with a guaranteed minimum.' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
