/* Retailer dataset: Marlow & Finch, a fictional home goods retail chain.
   Headquarters above the flagship store, with a distribution center and an online store. */
(function (root) {
  root.ORGSIM_DATA = root.ORGSIM_DATA || {};
  root.ORGSIM_DATA['retailer'] = {
    id: 'retailer',
    label: 'Retailer',
    company: 'Marlow & Finch',
    sector: 'Home goods retail chain with an online store',
    summary: 'Buys furniture, textiles and kitchenware from suppliers and sells them at a markup in stores and online. Profit depends on buying the right quantities, selling at full price and keeping inventory moving.',
    valueChain: ['Plan the assortment', 'Buy from suppliers', 'Receive and distribute', 'Sell in store and online', 'Ship the order', 'Handle returns'],

    stakeholders: [
      { id: 'sh_shopper', name: 'Shopper', kind: 'customer', site: 'home',
        about: 'Walks into the flagship store to browse, buy, pick up an online order or bring something back.',
        onsite: { dept: 'store', place: 'browsing', count: [2, 4, 8], doing: [
          'Comparing two duvet sets in the bedding aisle',
          'Measuring a side table against notes on a phone',
          'Looking for a sales associate to ask about sofa delivery',
          'Carrying a returned lamp to the service desk',
          'Browsing the clearance shelves near the entrance'
        ] } },
      { id: 'sh_online_customer', name: 'Online Customer', kind: 'customer', site: 'home',
        about: 'Orders from the online store, waits for the package at home and contacts customer care when something goes wrong.' },
      { id: 'sh_supplier', name: 'Supplier', kind: 'supplier', site: 'factory',
        about: 'Factories and brands that make the products, ship them against purchase orders and send the invoices.',
        onsite: { dept: 'merch', place: 'meeting', count: [0, 1, 2], doing: [
          'Presenting samples for next season to a buyer',
          'Negotiating cost prices on a {count}-line order',
          'Explaining why a container of patio furniture is late',
          'Walking a buyer through a new line of stoneware'
        ] } },
      { id: 'sh_driver', name: 'Delivery Driver', kind: 'partner', site: 'depot',
        about: 'Drives for the freight and parcel carriers that bring supplier deliveries in and take customer orders out.',
        onsite: { dept: 'dc', place: 'vehicle', count: [1, 2, 4], doing: [
          'Waiting at the dock for a receiving clerk to sign the delivery receipt',
          'Unstrapping {count} pallets of boxed cookware',
          'Scanning parcels onto the evening carrier pickup',
          'Loading roll cages for the store delivery tonight',
          'Checking the trailer seal number against the bill of lading'
        ] } },
      { id: 'sh_landlord', name: 'Landlord', kind: 'supplier', site: 'office',
        about: 'Owns the store buildings and sets the rent, common area charges and lease terms.' },
      { id: 'sh_payment', name: 'Payment Provider', kind: 'payer', site: 'bank',
        about: 'Processes card and wallet payments, pays the proceeds into the bank account and passes on chargebacks.' },
      { id: 'sh_consumer_agency', name: 'Consumer Protection Agency', kind: 'authority', site: 'government',
        about: 'Enforces product safety, pricing and refund rules and can order a recall or a fine.' }
    ],

    execs: [
      { id: 'ceo', title: 'Chief Executive Officer', short: 'CEO', sizes: [1, 1, 1], tasks: [
        'Reviewing comparable store sales against last year before the Monday meeting',
        'Walking the flagship store with the Director of Stores',
        'Approving the capital plan for {count} store remodels',
        'Calling the bank about a seasonal credit line of {bigamt}',
        'Deciding whether to renew the lease on an underperforming store',
        'Reading the weekly customer complaint summary'
      ] },
      { id: 'cmo', title: 'Chief Merchandising Officer', short: 'CMO', sizes: [1, 1, 1], tasks: [
        'Signing off the spring assortment plan for home textiles',
        'Negotiating annual terms with {co}',
        'Reviewing sell-through and markdown spend by category',
        'Walking the sample room with the buying team',
        'Approving an open-to-buy increase of {bigamt} for patio furniture'
      ] },
      { id: 'coo', title: 'Chief Operating Officer', short: 'COO', sizes: [0, 1, 1], tasks: [
        'Checking orders shipped on time against the holiday peak target',
        'Reviewing store labor cost as a percent of sales',
        'Approving overtime at the distribution center for the sale weekend',
        'Negotiating parcel rates with {co}',
        'Reviewing shrink by store with the Director of Stores'
      ] },
      { id: 'cco', title: 'Chief Customer Officer', short: 'CCO', sizes: [0, 1, 1], tasks: [
        'Reviewing online conversion and average order value for the week',
        'Approving the campaign budget for the fall launch',
        'Reading customer satisfaction scores by contact reason',
        'Deciding how the catalog should appear in AI shopping assistants',
        'Reviewing loyalty sign-ups: {count} per store per week'
      ] },
      { id: 'cfo', title: 'Chief Financial Officer', short: 'CFO', sizes: [0, 1, 1], tasks: [
        'Reviewing gross margin after markdowns for the month',
        'Approving a supplier payment run of {bigamt}',
        'Checking inventory levels and cash headroom before holiday buying',
        'Preparing the lender covenant report',
        'Challenging the payback on a {bigamt} new store business case'
      ] },
      { id: 'cio', title: 'Chief Information Officer', short: 'CIO', sizes: [0, 0, 1], tasks: [
        'Planning the change freeze for the holiday peak',
        'Reviewing the roadmap for the order management system',
        'Approving a pilot of an AI agent in customer care',
        'Checking payment security audit findings with the Director of IT',
        'Negotiating the e-commerce platform renewal with {co}'
      ] }
    ],

    departments: [
      {
        id: 'store',
        name: 'Flagship Store',
        purpose: 'Sells to walk-in customers, hands over store pickup orders and shows the brand at its best.',
        exec: 'coo',
        kind: 'store',
        meetings: ['Morning store huddle', 'Weekly sales review', 'Schedule planning', 'Shrink review'],
        roles: [
          { id: 'store_head', title: 'Director of Stores', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Comparing sales per labor hour across {count} stores',
            'Reviewing the flagship schedule against the labor budget',
            'Planning the floor layout change for the winter sale',
            'Approving a request for {count} seasonal sales associates',
            'Reviewing shrink results with the Loss Prevention Specialist'
          ] },
          { id: 'store_manager', title: 'Flagship Store Manager', level: 'manager', sizes: [1, 1, 1], station: 'floor', reportsTo: 'store_head', tasks: [
            'Building the schedule for next week around the Saturday peak',
            'Running the morning huddle: sales yesterday, promotions today',
            'Interviewing a candidate for a seasonal sales associate job',
            'Approving a shift swap requested by {name}',
            'Signing off the end-of-day cash count with {name}',
            'Walking the floor to check promotion displays against the guide'
          ] },
          { id: 'store_supervisor', title: 'Department Supervisor', level: 'senior', sizes: [0, 1, 4], station: 'floor', reportsTo: 'store_manager', tasks: [
            'Assigning associates to the bedding, kitchen and lighting zones',
            'Covering a break at the service desk until {time}',
            'Checking that {count} price changes are on the shelf labels',
            'Coaching a new associate on the furniture delivery booking screen',
            'Counting a high-value shelf after an inventory variance alert'
          ] },
          { id: 'store_associate', title: 'Sales Associate', level: 'staff', sizes: [2, 3, 16], station: 'floor', reportsTo: 'store_supervisor', tasks: [
            'Helping {name} choose between two mattress toppers',
            'Refilling the towel wall from the stockroom cart',
            'Booking a home delivery for the sofa {name} just ordered',
            'Picking store pickup order SP-{n} from the shelves',
            'Rebuilding the candle display after the lunchtime rush',
            'Checking inventory of a dinnerware set on the handheld for a shopper'
          ] },
          { id: 'store_cashier', title: 'Cashier and Service Desk Associate', level: 'staff', sizes: [1, 2, 7], station: 'counter', reportsTo: 'store_supervisor', tasks: [
            'Scanning a basket of kitchenware and taking a card payment',
            'Refunding a returned lamp to the original card',
            'Handing over store pickup order SP-{n} to {name}',
            'Helping a shopper at self-checkout with an item that will not scan',
            'Counting the cash drawer before opening',
            'Signing {name} up for the loyalty program'
          ] },
          { id: 'store_stock', title: 'Stockroom Associate', level: 'staff', sizes: [0, 1, 5], station: 'floor', reportsTo: 'store_supervisor', tasks: [
            'Unloading {count} roll cages from the overnight delivery',
            'Checking the store delivery manifest against the cages received',
            'Moving a pallet of boxed cookware to the kitchen aisle',
            'Putting away overstock on the top racking',
            'Printing {count} shelf labels for a new line of bath mats'
          ] },
          { id: 'store_lp', title: 'Loss Prevention Specialist', level: 'senior', sizes: [0, 1, 2], station: 'floor', reportsTo: 'store_manager', tasks: [
            'Reviewing video of a self-checkout alert at {time}',
            'Checking a refund without receipt against the transaction log',
            'Writing an incident report on thefts totaling {amt} this quarter',
            'Tagging high-value small appliances with security labels',
            'Briefing the morning huddle on a known repeat offender'
          ] }
        ],
        workflows: [
          {
            id: 'rostering',
            name: 'Weekly store staff schedule',
            trigger: 'The schedule for the week after next must be posted by Thursday.',
            manual: {
              steps: [
                'Guess customer traffic for each day from last year and the promotions calendar',
                'Collect availability and time-off requests from texts and paper notes',
                'Fill shifts in a spreadsheet so registers, floor and stockroom are covered',
                'Check breaks, rest periods, contracted hours and the labor budget by hand',
                'Post the schedule and handle swaps and call-outs by phone'
              ],
              time: { value: 6, unit: 'h', per: 'weekly schedule' },
              pain: 'The manager loses a day a week to a spreadsheet and the store is still overstaffed Tuesday and short on Saturday.'
            },
            ai: {
              summary: 'AI forecasts demand by hour and builds a schedule that follows the labor rules. The manager adjusts and posts it.',
              tools: ['Legion WFM', 'UKG Pro Workforce Management (Bryte AI)', 'Quinyx', 'Zebra Workcloud Scheduling'],
              steps: [
                { by: 'ai', text: 'Traffic, sales and tasks are forecast by hour from history, promotions and weather' },
                { by: 'ai', text: 'A schedule is generated that fits labor rules, contracts, skills and availability' },
                { by: 'ai', text: 'Open shifts and swaps are offered to qualified staff in the app' },
                { by: 'human', text: 'Store manager reviews the draft, fixes what the model cannot know and posts it' },
                { by: 'human', text: 'Director of Stores approves any spend above the labor budget' }
              ],
              time: { value: 3, unit: 'h', per: 'weekly schedule' }
            },
            saving: { pct: 50, perWeek: 'about 3 hours per store manager' },
            basis: 'Estimate. Based on a vendor-commissioned study for Legion WFM (July 2026) that models manager scheduling time falling from 10 to 3 hours a week; one retailer interviewed reported 7 to 3.5 hours. The more cautious ratio is used.',
            flows: [
              { doc: 'Labor budget', from: 'store_head', to: 'store_manager', what: 'Hours and payroll the store may spend next week, set from the sales plan.' },
              { doc: 'Availability request', from: 'store_associate', to: 'store_supervisor', what: 'Days an associate cannot work or wants off in the schedule period.' },
              { doc: 'Draft schedule', from: 'store_manager', to: 'store_supervisor', what: 'Proposed shifts by zone and hour, for a check before posting.' },
              { doc: 'Posted schedule', from: 'store_supervisor', to: 'store_associate', what: 'The final shifts for the week, sent to every phone.' },
              { doc: 'Approved timesheet', from: 'store_manager', to: 'fin_payroll', what: 'Hours actually worked, signed off for the payroll run.' }
            ]
          },
          {
            id: 'loss_prevention',
            name: 'Theft and refund fraud investigation',
            trigger: 'A self-checkout alert, an inventory gap or an odd refund points to a loss.',
            manual: {
              steps: [
                'Scroll through hours of camera footage to find the moment',
                'Pull the register log and look for voids, no-sales and refunds without a receipt',
                'Match the transaction to the video by time and register number',
                'Write the incident report and save clips as evidence',
                'Share the case with other stores and the police by email'
              ],
              time: { value: 3, unit: 'h', per: 'incident' },
              pain: 'Most of the time goes to finding the footage, so only the biggest losses are ever investigated.'
            },
            ai: {
              summary: 'Computer vision and exception analytics flag the event and assemble the evidence. A person decides what it means.',
              tools: ['Everseen Checkout Intelligence', 'Appriss Secure and Engage', 'Auror', 'Sensormatic Shrink Analyzer'],
              steps: [
                { by: 'ai', text: 'Missed scans at self-checkout are detected on camera and the shopper is asked to rescan' },
                { by: 'ai', text: 'Refunds, voids and discounts that break the pattern are ranked for review' },
                { by: 'ai', text: 'Video, register data and past incidents are linked into one case file' },
                { by: 'human', text: 'Loss prevention specialist reviews the clip and decides if it is theft or a mistake' },
                { by: 'human', text: 'Store manager decides on bans, police reports and employee cases' }
              ],
              time: { value: 1, unit: 'h', per: 'incident' }
            },
            saving: { pct: 67, perWeek: 'about 8 hours per loss prevention specialist' },
            basis: 'Estimate. Based on the share of steps automated: finding footage and building the case file. Everseen reports 30% fewer staff interventions at self-checkout and Appriss Retail a 12% average shrink reduction (both vendor-reported).',
            flows: [
              { doc: 'Refund request without receipt', from: 'sh_shopper', to: 'store_cashier', what: 'A shopper asks for a refund on an item with no proof of purchase.' },
              { doc: 'Self-checkout alert', from: 'store_cashier', to: 'store_lp', what: 'An item left the bagging area without being scanned.' },
              { doc: 'Refund exception report', from: 'fin_sales_audit', to: 'store_lp', what: 'Refunds, voids and discounts that stand out from the normal pattern for a register or an employee.' },
              { doc: 'Incident report', from: 'store_lp', to: 'store_manager', what: 'What happened, the value lost and the video evidence.' },
              { doc: 'Inventory adjustment request', from: 'store_lp', to: 'supply_replen', what: 'Corrects the system count after a confirmed theft so the shelf is reordered.' },
              { doc: 'Monthly shrink report', from: 'store_manager', to: 'store_head', what: 'Known and unknown inventory loss as a percent of sales.' }
            ]
          },
          {
            id: 'seasonal_hiring',
            name: 'Seasonal store hiring',
            trigger: 'The holiday peak is ten weeks away and the store needs extra associates.',
            manual: {
              steps: [
                'Post the job and read every application in the inbox',
                'Phone candidates to check availability, weekend work and work eligibility',
                'Trade messages to book interviews around the store schedule',
                'Interview on the sales floor and note the decision on paper',
                'Send the offer and collect contract, tax and bank forms'
              ],
              time: { value: 5, unit: 'h', per: 'hire' },
              pain: 'Good candidates take another job while the store manager is still trying to book the interview.'
            },
            ai: {
              summary: 'A conversational agent screens and schedules applicants within minutes. Managers only interview and decide.',
              tools: ['Paradox (Workday)', 'Workday Recruiting agents (HiredScore)', 'Workable'],
              steps: [
                { by: 'ai', text: 'Chat agent answers applicants at any hour and asks the screening questions' },
                { by: 'ai', text: 'Interviews are booked straight into free slots in the manager calendar' },
                { by: 'ai', text: 'Offer, contract and onboarding forms are sent and chased automatically' },
                { by: 'human', text: 'Store manager interviews in person and makes the hiring decision' },
                { by: 'human', text: 'HR business partner checks pay, contract terms and work eligibility documents' }
              ],
              time: { value: 2, unit: 'h', per: 'hire' }
            },
            saving: { pct: 60, perWeek: 'about 6 hours per store manager in the hiring weeks' },
            basis: 'Estimate. Based on Workday figures for its HiredScore and Paradox agents (57% less screening time and far faster interview scheduling, vendor-reported), with interviews and document checks kept manual.',
            flows: [
              { doc: 'Seasonal hiring request', from: 'store_manager', to: 'store_head', what: 'How many extra associates the store needs for the peak, by week and by zone.' },
              { doc: 'Approved headcount', from: 'store_head', to: 'exec_hr', what: 'Number of seasonal positions approved, with hours and pay range.' },
              { doc: 'Candidate shortlist', from: 'exec_hr', to: 'store_manager', what: 'Screened applicants with availability and interview times.' },
              { doc: 'Hiring decision', from: 'store_manager', to: 'exec_hr', what: 'Who to hire after the interviews, with start dates.' },
              { doc: 'New hire form', from: 'exec_hr', to: 'fin_payroll', what: 'Contract, tax and bank details needed to pay a new associate.' }
            ]
          }
        ]
      },

      {
        id: 'dc',
        name: 'Distribution Center',
        purpose: 'Receives goods from suppliers, stores them and ships orders to stores and to customers at home.',
        exec: 'coo',
        kind: 'warehouse',
        meetings: ['Shift handover briefing', 'Dock schedule review', 'Peak readiness planning', 'Carrier performance review'],
        roles: [
          { id: 'dc_head', title: 'Director of Distribution', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing the share of orders shipped on time this week',
            'Planning {count} extra shifts for the sale weekend',
            'Comparing cost per parcel across two carriers',
            'Approving a trial of picking robots in the small-item zone',
            'Reviewing damage claims on furniture deliveries'
          ] },
          { id: 'dc_shift_mgr', title: 'Warehouse Shift Manager', level: 'manager', sizes: [0, 1, 3], station: 'floor', reportsTo: 'dc_head', tasks: [
            'Releasing the next wave of {count} online orders to the pickers',
            'Moving two packers to returns to clear a backlog',
            'Briefing the late shift on a delayed supplier truck',
            'Checking pick rates per hour on the shift dashboard',
            'Investigating a short pick on order WO-{n}'
          ] },
          { id: 'dc_shipping', title: 'Shipping Coordinator', level: 'senior', sizes: [0, 1, 2], station: 'desk', reportsTo: 'dc_head', tasks: [
            'Booking the evening carrier pickup with {co}',
            'Printing the carrier manifest for {count} pallets',
            'Tracing a parcel with no scan for three days',
            'Planning the truck load for the store delivery tonight',
            'Filing a damage claim with a carrier for {amt}'
          ] },
          { id: 'dc_receiver', title: 'Receiving Clerk', level: 'staff', sizes: [1, 1, 4], station: 'floor', reportsTo: 'dc_shift_mgr', tasks: [
            'Counting a delivery of {count} pallets against purchase order PO-{n}',
            'Photographing a crushed carton before signing the delivery receipt',
            'Receiving a delivery into the warehouse system',
            'Labeling pallets for putaway in the bulk racking',
            'Reporting a short delivery of dining chairs from {co}'
          ] },
          { id: 'dc_picker', title: 'Order Picker', level: 'staff', sizes: [1, 2, 13], station: 'floor', reportsTo: 'dc_shift_mgr', tasks: [
            'Picking {count} lines for online orders with a handheld scanner',
            'Collecting a boxed floor lamp for order WO-{n} from the bulk aisle',
            'Picking roll cages for the flagship store replenishment order',
            'Reporting an empty pick location to the shift manager',
            'Putting away a pallet of bath towels in the reserve racking'
          ] },
          { id: 'dc_packer', title: 'Packer', level: 'staff', sizes: [1, 1, 8], station: 'bench', reportsTo: 'dc_shift_mgr', tasks: [
            'Packing a set of wine glasses with paper fill',
            'Choosing a carton size for order WO-{n}',
            'Printing the carrier label and sticking it on a parcel',
            'Checking {count} picked items against the packing slip',
            'Wrapping a mirror for white-glove home delivery'
          ] },
          { id: 'dc_returns', title: 'Returns Processor', level: 'staff', sizes: [0, 1, 5], station: 'bench', reportsTo: 'dc_shift_mgr', tasks: [
            'Opening a returned parcel and matching it to return RA-{n}',
            'Grading a returned duvet as resellable, outlet or waste',
            'Photographing a chipped vase for a supplier claim',
            'Releasing refunds worth {amt} after the morning inspections',
            'Relabeling resellable items for putaway'
          ] }
        ],
        workflows: [
          {
            id: 'pick_pack',
            name: 'Order picking, packing and shipping',
            trigger: 'A customer order is paid in the online store and released to the warehouse.',
            manual: {
              steps: [
                'Print pick lists and walk the aisles order by order',
                'Find each item by location code and check it off on paper',
                'Choose a carton by eye, pack the order and add the packing slip',
                'Weigh the parcel and pick a carrier from the rate card',
                'Print the label, stage the parcel and key in the tracking number'
              ],
              time: { value: 9, unit: 'min', per: 'order' },
              pain: 'Pickers spend most of the shift walking, and one wrong item costs more than the profit on the order.'
            },
            ai: {
              summary: 'The warehouse system batches and routes the work, robots carry the totes and software chooses carton and carrier.',
              tools: ['Manhattan Active Warehouse Management', 'Locus Robotics (LocusONE)', 'Blue Yonder Warehouse Management', 'Vimaan PackVIEW'],
              steps: [
                { by: 'ai', text: 'Orders are batched into waves and pick paths by due time, zone and carrier cutoff' },
                { by: 'ai', text: 'Robots bring totes to the picker and carry them to packing' },
                { by: 'ai', text: 'Carton size, carrier and service level are chosen per order and the label is printed' },
                { by: 'human', text: 'Picker picks and scans each item; packer protects fragile goods by hand' },
                { by: 'human', text: 'Shift manager handles short picks, damage and rush orders' }
              ],
              time: { value: 5, unit: 'min', per: 'order' }
            },
            saving: { pct: 44, perWeek: 'about 13 hours per picker and packer' },
            basis: 'Estimate. Based on Locus Robotics figures of 2 to 3 times the picking productivity (vendor-reported), discounted because packing fragile and bulky home goods stays manual. No independent figure was found.',
            flows: [
              { doc: 'Online order', from: 'sh_online_customer', to: 'dc_shift_mgr', what: 'Items, delivery address and promised date, released to the warehouse for the next pick wave.' },
              { doc: 'Pick list', from: 'dc_shift_mgr', to: 'dc_picker', what: 'A batch of order lines with shelf locations in walking order.' },
              { doc: 'Picked tote', from: 'dc_picker', to: 'dc_packer', what: 'The scanned items for one or more orders, ready to pack.' },
              { doc: 'Packed parcel', from: 'dc_packer', to: 'dc_shipping', what: 'A labeled parcel placed in the staging lane for its carrier.' },
              { doc: 'Carrier manifest', from: 'dc_shipping', to: 'sh_driver', what: 'List of parcels and pallets handed to the carrier, signed at pickup.' },
              { doc: 'Shipping confirmation', from: 'dc_shipping', to: 'sh_online_customer', what: 'Tells the customer the order has shipped, with a tracking link.' },
              { doc: 'Short pick report', from: 'dc_shift_mgr', to: 'ecom_care_rep', what: 'An ordered item could not be found, so the customer must be told or offered a swap.' }
            ]
          },
          {
            id: 'returns',
            name: 'Returns processing and refunds',
            trigger: 'A customer asks to send an order back or a returned parcel reaches the returns bench.',
            manual: {
              steps: [
                'Read the return request email and check the order against the policy',
                'Email a return label and wait for the parcel',
                'Open the parcel and search for the order by name or postal code',
                'Inspect the item and decide by eye: restock, outlet, repair or waste',
                'Key in the result and trigger the refund to the card by hand'
              ],
              time: { value: 14, unit: 'min', per: 'return' },
              pain: 'Customers wait two weeks for their money while good inventory sits unsellable in the returns area.'
            },
            ai: {
              summary: 'A returns portal approves and labels the return, scores it for abuse and proposes the grade. Staff inspect and confirm.',
              tools: ['Loop Returns', 'Narvar Shield', 'Blue Yonder Returns Management', 'Appriss Engage'],
              steps: [
                { by: 'ai', text: 'Portal checks the policy, offers an exchange or store credit and issues the label' },
                { by: 'ai', text: 'Each return is scored for abuse; low-risk customers are refunded at the carrier scan' },
                { by: 'ai', text: 'Scanning the parcel opens the order with reason, photos and a proposed disposition' },
                { by: 'human', text: 'Returns processor inspects the item and confirms or changes the grade' },
                { by: 'human', text: 'Customer care decides disputed, damaged and flagged returns' }
              ],
              time: { value: 6, unit: 'min', per: 'return' }
            },
            saving: { pct: 57, perWeek: 'about 12 hours per returns processor' },
            basis: 'Estimate. Based on the share of steps automated (request, label, lookup and refund). Blue Yonder says returned items are sellable again about 25% faster with its returns product (vendor-reported). Inspection stays manual.',
            flows: [
              { doc: 'Return request', from: 'sh_online_customer', to: 'ecom_care_rep', what: 'Order number, item, reason for the return and photos if it arrived damaged.' },
              { doc: 'Return authorization', from: 'ecom_care_rep', to: 'dc_returns', what: 'Approved return with a reason code, so the bench knows what is coming back.' },
              { doc: 'Returned parcel', from: 'sh_driver', to: 'dc_returns', what: 'The item itself, brought back by the carrier.' },
              { doc: 'Inspection result', from: 'dc_returns', to: 'ecom_care_rep', what: 'Grade of the returned item and whether a full refund is due.' },
              { doc: 'Refund instruction', from: 'dc_returns', to: 'sh_payment', what: 'Tells the payment provider to return the money to the original card after inspection.' },
              { doc: 'Refund confirmation', from: 'ecom_care_rep', to: 'sh_online_customer', what: 'Tells the customer the refund amount and when it reaches the card.' },
              { doc: 'Faulty product report', from: 'dc_returns', to: 'merch_sourcing', what: 'Photos and counts of a repeated defect, for a claim against the supplier.' }
            ]
          },
          {
            id: 'receiving',
            name: 'Goods receiving and putaway',
            trigger: 'A supplier truck arrives at the dock with a delivery against a purchase order.',
            manual: {
              steps: [
                'Find the purchase order and the dock appointment on paper',
                'Unload and count cartons and pallets against the packing list',
                'Open sample cartons to check product, barcode and units per pack',
                'Write shortages and damage on the delivery receipt and sign it',
                'Key the receipt into the inventory system and pick a free rack location'
              ],
              time: { value: 2.5, unit: 'h', per: 'delivery' },
              pain: 'Goods sit on the dock unsellable for a day, and miscounts surface weeks later as invoice disputes.'
            },
            ai: {
              summary: 'Advance shipping notices, camera scanning and directed putaway turn receiving into checking exceptions.',
              tools: ['Manhattan Active Warehouse Management', 'Vimaan PalletSCAN', 'TradeBeyond Shipment ASN', 'Blue Yonder Warehouse Management'],
              steps: [
                { by: 'ai', text: 'Advance shipping notice is matched to the purchase order before the truck arrives' },
                { by: 'ai', text: 'Cameras read pallet and carton labels at the dock door and count what came in' },
                { by: 'ai', text: 'Shortages and damage are logged with photos and a supplier claim is drafted' },
                { by: 'ai', text: 'Putaway locations are assigned by size, demand and pick path' },
                { by: 'human', text: 'Receiving clerk unloads, checks damaged or mismatched pallets and signs for the load' }
              ],
              time: { value: 1.5, unit: 'h', per: 'delivery' }
            },
            saving: { pct: 40, perWeek: 'about 10 hours per receiving clerk' },
            basis: 'Estimate. Based on the share of steps automated: paperwork, counting and keying. Unloading and putaway are physical and stay. Vimaan reports up to 80% lower labor cost on counting tasks (vendor-reported); far less is assumed here.',
            flows: [
              { doc: 'Inbound delivery schedule', from: 'supply_logistics', to: 'dc_receiver', what: 'Which trucks and containers are booked for each dock appointment this week.' },
              { doc: 'Bill of lading', from: 'sh_driver', to: 'dc_receiver', what: 'The carrier paperwork for the load: shipper, pallet count, weight and purchase order number.' },
              { doc: 'Signed delivery receipt', from: 'dc_receiver', to: 'sh_driver', what: 'Signature for the load, with any shortage or damage noted on it.' },
              { doc: 'Goods received note', from: 'dc_receiver', to: 'supply_po', what: 'Quantities actually received against each purchase order line.' },
              { doc: 'Receiving discrepancy report', from: 'dc_receiver', to: 'merch_asst_buyer', what: 'Short, damaged or wrong items, with photos, for a claim against the supplier.' },
              { doc: 'Putaway task', from: 'dc_shift_mgr', to: 'dc_picker', what: 'Pallets to move from the dock to their rack locations.' },
              { doc: 'Dock-to-stock report', from: 'dc_shift_mgr', to: 'dc_head', what: 'Hours from truck arrival to inventory available for sale, by delivery.' }
            ]
          }
        ]
      },

      {
        id: 'ecom',
        name: 'E-commerce and Customer Care',
        purpose: 'Runs the online store and answers customers by chat, email and phone before and after they buy.',
        exec: 'cco',
        kind: 'callcenter',
        meetings: ['Contact queue stand-up', 'Weekly online sales meeting', 'Site release review', 'Quality calibration session'],
        roles: [
          { id: 'ecom_head', title: 'Director of E-commerce and Customer Care', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing online sales, conversion and return rate for the week',
            'Checking contacts per order against the service target',
            'Deciding which contact reasons the AI agent may resolve alone',
            'Planning care staffing for a sale weekend forecast {pct}% above normal',
            'Reviewing how products appear in AI shopping assistants'
          ] },
          { id: 'ecom_care_mgr', title: 'Customer Care Manager', level: 'manager', sizes: [0, 1, 2], reportsTo: 'ecom_head', tasks: [
            'Listening to {count} calls for the weekly quality review',
            'Rebalancing the chat and email queues after a carrier delay',
            'Approving goodwill refunds totaling {amt} for the week',
            'Coaching a representative on a damaged-delivery complaint',
            'Updating the help articles after the return policy change'
          ] },
          { id: 'ecom_care_sr', title: 'Senior Customer Care Representative', level: 'senior', sizes: [0, 1, 4], reportsTo: 'ecom_care_mgr', tasks: [
            'Resolving a complaint from {name} about a sofa delivered damaged',
            'Reviewing conversations the AI agent handed over as unclear',
            'Arranging a replacement for a dinnerware set that arrived broken',
            'Answering a customer who was charged twice for order WO-{n}',
            'Reviewing a held order with a mismatched billing address',
            'Writing up a recurring product fault for the buying team'
          ] },
          { id: 'ecom_care_rep', title: 'Customer Care Representative', level: 'staff', sizes: [1, 3, 15], reportsTo: 'ecom_care_mgr', tasks: [
            'Answering a chat from {name} asking where order WO-{n} is',
            'Changing the delivery address on an order before it ships',
            'Booking return RA-{n} for a rug that is the wrong size',
            'Checking carrier tracking for a parcel marked delivered but not received',
            'Explaining the delivery options for a dresser by phone',
            'Issuing a refund for order WO-{n}, which never arrived'
          ] },
          { id: 'ecom_site_merch', title: 'Site Merchandiser', level: 'senior', sizes: [1, 1, 3], reportsTo: 'ecom_head', tasks: [
            'Reordering the bedding category page by sell-through and inventory',
            'Scheduling the homepage change for the sale launch at {time}',
            'Checking that a search for duvet shows in-stock products first',
            'Reviewing search terms that returned no results last week',
            'Approving {count} new product pages before they go live'
          ] },
          { id: 'ecom_content', title: 'Product Content Specialist', level: 'staff', sizes: [0, 1, 5], reportsTo: 'ecom_site_merch', tasks: [
            'Writing the title and description for a new linen bedding line',
            'Filling in dimensions, materials and care instructions for {count} products',
            'Cropping and color-correcting supplier photos of a floor lamp',
            'Fixing a wrong mattress size on product page SKU-{n}',
            'Mapping new products to the marketplace category tree'
          ] },
          { id: 'ecom_intern', title: 'E-commerce Intern', level: 'intern', sizes: [0, 0, 2], reportsTo: 'ecom_site_merch', tasks: [
            'Tagging {count} product photos with alt text',
            'Checking new product pages for broken images',
            'Shadowing a customer care representative on live chat',
            'Compiling the weekly list of products with no reviews'
          ] }
        ],
        workflows: [
          {
            id: 'care_contacts',
            name: 'Customer care contact handling',
            trigger: 'A customer asks about an order, a delivery or a product by chat, email or phone.',
            manual: {
              steps: [
                'Read the message and find the order in the order system',
                'Open the carrier site in another tab and check the tracking',
                'Look up the delivery, return or warranty policy that applies',
                'Type the reply, or call the warehouse or the carrier and wait for an answer',
                'Issue the refund, reshipment or voucher and log the contact reason'
              ],
              time: { value: 8, unit: 'min', per: 'contact' },
              pain: 'About half of all contacts ask where an order is, and each one takes several screens to answer.'
            },
            ai: {
              summary: 'An AI agent answers routine contacts from order, carrier and policy data and hands the rest to people with a summary.',
              tools: ['Gorgias AI Agent', 'Sierra', 'Intercom Fin', 'Zendesk AI agents'],
              steps: [
                { by: 'ai', text: 'Agent identifies the customer and the order and reads live carrier tracking' },
                { by: 'ai', text: 'Order status, address changes, cancellations and simple refunds are settled in the chat' },
                { by: 'ai', text: 'Other contacts reach a representative with a summary and a drafted reply' },
                { by: 'human', text: 'Representatives handle damage, complaints, large refunds and upset customers' },
                { by: 'human', text: 'Care manager samples AI conversations and sets what the agent may decide' }
              ],
              time: { value: 4, unit: 'min', per: 'contact' }
            },
            saving: { pct: 50, perWeek: 'about 16 hours per customer care representative' },
            basis: 'Estimate. Based on a 2026 benchmark of 13 e-commerce AI agents run by Gorgias: the median resolved 48% of conversations with no human, the best about 70% (vendor-run, strict definition). Other contacts are assumed no faster.',
            flows: [
              { doc: 'Order inquiry', from: 'sh_online_customer', to: 'ecom_care_rep', what: 'A question or complaint about an order, a delivery or a product.' },
              { doc: 'Delivery trace request', from: 'ecom_care_rep', to: 'dc_shipping', what: 'Asks where a parcel is when tracking has stopped or shows delivered.' },
              { doc: 'Proof of delivery', from: 'dc_shipping', to: 'ecom_care_rep', what: 'Carrier scan, signature or photo showing where the parcel was left.' },
              { doc: 'Escalated complaint', from: 'ecom_care_rep', to: 'ecom_care_sr', what: 'A contact the representative cannot settle: damage, repeat failure or a demand for compensation.' },
              { doc: 'Goodwill refund approval', from: 'ecom_care_sr', to: 'ecom_care_mgr', what: 'Asks to refund or compensate above the representative limit.' },
              { doc: 'Customer care reply', from: 'ecom_care_rep', to: 'sh_online_customer', what: 'The answer, with the refund, replacement or new delivery date.' },
              { doc: 'Contact reason report', from: 'ecom_care_mgr', to: 'ecom_head', what: 'Weekly counts of why customers got in touch, with the top product and delivery problems.' }
            ]
          },
          {
            id: 'listings',
            name: 'Product listing creation',
            trigger: 'A new product is approved for the assortment and needs a page before inventory arrives.',
            manual: {
              steps: [
                'Copy sizes, materials and care details from the supplier spreadsheet',
                'Write the title, description and bullet points in the brand voice',
                'Fill in 30 or more attributes and pick the category by hand',
                'Crop, retouch and upload the photos and write alt text',
                'Publish the page, rebuild the feeds for marketplaces and ads and fix rejected items'
              ],
              time: { value: 45, unit: 'min', per: 'product' },
              pain: 'New items reach the warehouse before their pages are live, so inventory sits unsold for weeks.'
            },
            ai: {
              summary: 'AI turns supplier data and photos into a complete listing and feeds it to every channel. A specialist checks the facts.',
              tools: ['Akeneo Product Cloud', 'Salsify Intelligence Suite', 'Shopify Sidekick and Agentic Storefronts', 'Claude Sonnet 5.6 or GPT-6.3'],
              steps: [
                { by: 'ai', text: 'Supplier sheets in any format are read and mapped to the product record' },
                { by: 'ai', text: 'Title, description, attributes and alt text are drafted in the brand voice' },
                { by: 'ai', text: 'Photos are cropped and cleaned; missing sizes or materials are flagged' },
                { by: 'ai', text: 'Listing goes to the online store, marketplaces and AI shopping channels such as Gemini and ChatGPT' },
                { by: 'human', text: 'Content specialist checks dimensions, materials and safety claims and approves' }
              ],
              time: { value: 15, unit: 'min', per: 'product' }
            },
            saving: { pct: 67, perWeek: 'about 15 hours per product content specialist' },
            basis: 'Estimate. Based on Akeneo customer figures (a furniture retailer cut product enrichment time by 50%, vendor-reported) plus the drafting and feed steps automated. Fact checking stays manual.',
            flows: [
              { doc: 'Product data sheet', from: 'sh_supplier', to: 'merch_asst_buyer', what: 'Sizes, materials, care instructions, barcodes and photos for each new item.' },
              { doc: 'New item setup form', from: 'merch_asst_buyer', to: 'ecom_content', what: 'The approved item with cost, price, launch date and supplier data, ready for a listing.' },
              { doc: 'Product photo request', from: 'ecom_content', to: 'mkt_designer', what: 'Asks for lifestyle and detail shots where supplier photos are not good enough.' },
              { doc: 'Alt text batch', from: 'ecom_intern', to: 'ecom_content', what: 'One-line descriptions of the new product photos for shoppers who use a screen reader, to check before they go live.' },
              { doc: 'Draft listing', from: 'ecom_content', to: 'ecom_site_merch', what: 'Title, description, attributes and images for approval before going live.' },
              { doc: 'Feed disapproval list', from: 'mkt_perf', to: 'ecom_content', what: 'Products the ad platforms rejected, with the missing or wrong attribute to fix in each listing.' },
              { doc: 'Listing correction', from: 'ecom_care_sr', to: 'ecom_content', what: 'A product page that customers say is wrong, for example a size or a material.' }
            ]
          },
          {
            id: 'fraud_review',
            name: 'Online order fraud review',
            trigger: 'An online order is held because the payment or the delivery details look risky.',
            manual: {
              steps: [
                'Open each held order and compare billing, delivery and card details',
                'Check the customer history and search the address and email',
                'Phone the customer or wait for a reply to confirm the order',
                'Release or cancel the order and note the reason',
                'Gather evidence when the bank sends a chargeback weeks later'
              ],
              time: { value: 7, unit: 'min', per: 'held order' },
              pain: 'Real customers wait a day for release, while the fraud that slips through comes back as chargebacks.'
            },
            ai: {
              summary: 'A fraud model approves or declines almost every order in seconds and can carry the chargeback risk. People review the gray zone.',
              tools: ['Signifyd Guaranteed Fraud Protection', 'Shopify Protect', 'Stripe Radar'],
              steps: [
                { by: 'ai', text: 'Every order is scored at checkout on identity, device and behavior signals' },
                { by: 'ai', text: 'Clear orders are released at once and clear fraud is declined' },
                { by: 'ai', text: 'Chargeback disputes are assembled with order and delivery evidence' },
                { by: 'human', text: 'Senior representative reviews unclear high-value orders and calls the customer' },
                { by: 'human', text: 'Finance decides which chargebacks to fight and watches the loss rate' }
              ],
              time: { value: 1.5, unit: 'min', per: 'held order' }
            },
            saving: { pct: 79, perWeek: 'about 5 hours per senior representative' },
            basis: 'Estimate. Based on the share of held orders a fraud platform decides alone, assumed four in five. Signifyd guarantees approved orders against fraud chargebacks and its case studies report chargebacks cut by up to 93% (vendor-reported).',
            flows: [
              { doc: 'Order verification request', from: 'ecom_care_sr', to: 'sh_online_customer', what: 'Asks the customer to confirm an order whose card, address or basket looks unusual.' },
              { doc: 'Verification reply', from: 'sh_online_customer', to: 'ecom_care_sr', what: 'The customer confirms the order and the address, or says the order was not theirs.' },
              { doc: 'Order release decision', from: 'ecom_care_sr', to: 'dc_shift_mgr', what: 'Releases a reviewed order to the warehouse or cancels it.' },
              { doc: 'Chargeback notice', from: 'sh_payment', to: 'fin_sales_audit', what: 'The cardholder disputed a payment, so the money is pulled back unless evidence is sent.' },
              { doc: 'Chargeback evidence request', from: 'fin_sales_audit', to: 'ecom_care_sr', what: 'Asks for order, delivery and contact records to fight a dispute.' },
              { doc: 'Dispute response', from: 'fin_sales_audit', to: 'sh_payment', what: 'Proof of order and delivery sent to challenge the chargeback.' }
            ]
          }
        ]
      },

      {
        id: 'merch',
        name: 'Merchandising and Buying',
        purpose: 'Decides what the company sells, from which suppliers, in what quantity and at what price.',
        exec: 'cmo',
        kind: 'studio',
        meetings: ['Assortment review', 'Monday sales meeting', 'Supplier line review', 'Markdown meeting'],
        roles: [
          { id: 'merch_head', title: 'Director of Merchandising and Buying', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Signing off the fall assortment plan for the kitchen category',
            'Reviewing initial markup by supplier for the quarter',
            'Agreeing a markdown budget of {bigamt} with Finance',
            'Challenging a buyer on an assortment with too many options',
            'Approving a first order worth {amt} with a new furniture supplier'
          ] },
          { id: 'merch_dmm', title: 'Divisional Merchandise Manager', level: 'manager', sizes: [0, 0, 2], reportsTo: 'merch_head', tasks: [
            'Reviewing sample quality for the new bedding line',
            'Negotiating cost prices with {co} after a freight increase',
            'Balancing good, better and best price points in cookware',
            'Coaching an assistant buyer before a supplier meeting',
            'Approving purchase order PO-{n} above the buyer limit'
          ] },
          { id: 'merch_buyer', title: 'Buyer', level: 'senior', sizes: [1, 2, 5], reportsTo: 'merch_dmm', tasks: [
            'Choosing {count} new items for the spring lighting assortment',
            'Comparing quotes from three ceramics factories',
            'Meeting a supplier to review late deliveries and quality claims',
            'Building the assortment plan for bath textiles by price point',
            'Agreeing promotional funding of {amt} with a brand',
            'Checking competitor prices on a best-selling duvet'
          ] },
          { id: 'merch_asst_buyer', title: 'Assistant Buyer', level: 'staff', sizes: [0, 1, 5], reportsTo: 'merch_buyer', tasks: [
            'Setting up {count} new products with costs, barcodes and dimensions',
            'Chasing a supplier for missing product photos',
            'Logging samples received for the assortment review',
            'Updating the launch calendar for the patio furniture line',
            'Raising a claim for a short delivery on purchase order PO-{n}'
          ] },
          { id: 'merch_planner', title: 'Merchandise Planner', level: 'senior', sizes: [0, 1, 4], reportsTo: 'merch_head', tasks: [
            'Updating the open-to-buy for home textiles after a strong week',
            'Calculating buy quantities by store cluster for a new rug line',
            'Reviewing {count} weeks of supply on slow-selling throw pillows',
            'Reforecasting the season after a late spring',
            'Preparing the sales and inventory pack for the Monday meeting'
          ] },
          { id: 'merch_pricing', title: 'Pricing Analyst', level: 'staff', sizes: [0, 1, 3], reportsTo: 'merch_planner', tasks: [
            'Building the weekly markdown list for end-of-season items',
            'Checking {count} competitor prices on key kitchen items',
            'Modeling the margin effect of a {pct}% price cut on bedding',
            'Loading approved price changes for Thursday',
            'Checking that a compare-at price meets the reference price rules'
          ] },
          { id: 'merch_sourcing', title: 'Sourcing and Compliance Specialist', level: 'senior', sizes: [0, 1, 2], reportsTo: 'merch_head', tasks: [
            'Checking a factory audit report before a first order',
            'Chasing a flammability test certificate for an upholstered chair',
            'Reviewing a new supplier questionnaire from {co}',
            'Answering a product safety inquiry about a glass candle holder',
            'Tracking {count} certificates that expire this quarter'
          ] }
        ],
        workflows: [
          {
            id: 'assortment_planning',
            name: 'Seasonal assortment planning',
            trigger: 'Planning opens for a season that launches in about six months.',
            manual: {
              steps: [
                'Export last season sales, margin and sell-through by item into spreadsheets',
                'Review competitor assortments, trend reports and customer feedback',
                'Decide which items to keep, drop and add at each price point',
                'Work out buy quantities by store cluster inside the open-to-buy budget',
                'Build the assortment boards, review them with the division and present the plan for sign-off'
              ],
              time: { value: 60, unit: 'h', per: 'category assortment plan' },
              pain: 'Weeks go into spreadsheets, so there is little time to look at product, and last year gets repeated.'
            },
            ai: {
              summary: 'Planning software analyzes demand by attribute, proposes option counts and quantities and drafts the plan. Buyers choose the product.',
              tools: ['Toolio', 'Blue Yonder assortment planning', 'Claude Opus 5.6 for review and trend summaries'],
              steps: [
                { by: 'ai', text: 'Past sales are analyzed by attribute, price point and store cluster' },
                { by: 'ai', text: 'Option counts and buy quantities are proposed inside the open-to-buy budget' },
                { by: 'ai', text: 'Customer reviews, return reasons and search terms are summarized by category' },
                { by: 'human', text: 'Buyer selects the products, meets suppliers and negotiates cost' },
                { by: 'human', text: 'Director of Merchandising and Buying challenges and signs off the plan' }
              ],
              time: { value: 36, unit: 'h', per: 'category assortment plan' }
            },
            saving: { pct: 40, perWeek: 'about 5 hours per buyer and planner in planning season' },
            basis: 'Estimate. Based on planning time savings reported by Toolio (35% on average, 50% at one customer, vendor-reported) applied to the analysis and plan-building steps. Product selection and supplier meetings stay manual.',
            flows: [
              { doc: 'Open-to-buy budget', from: 'fin_fpa', to: 'merch_planner', what: 'How much inventory each category may buy this season, at cost, by month.' },
              { doc: 'Sales and sell-through report', from: 'merch_planner', to: 'merch_buyer', what: 'What sold, at what margin and how much was left, by item and store cluster.' },
              { doc: 'Supplier quote', from: 'sh_supplier', to: 'merch_buyer', what: 'Cost price, minimum order quantity and lead time for a sampled product.' },
              { doc: 'Line review notes', from: 'merch_dmm', to: 'merch_buyer', what: 'Samples to drop, price points to fill and cost targets to reach before the plan goes to the director.' },
              { doc: 'Assortment plan', from: 'merch_buyer', to: 'merch_head', what: 'Proposed items, price points, quantities and margin for the season, for sign-off.' },
              { doc: 'Season buy summary', from: 'merch_head', to: 'cmo', what: 'Total buy, margin and open-to-buy position for the season, for final sign-off.' },
              { doc: 'Approved assortment plan', from: 'merch_head', to: 'supply_planner', what: 'Final items, launch dates and quantities to forecast and order.' }
            ]
          },
          {
            id: 'markdowns',
            name: 'Markdown and clearance pricing',
            trigger: 'The weekly price review opens with slow items still holding inventory.',
            manual: {
              steps: [
                'Pull inventory, sales and weeks of supply by item and store into a spreadsheet',
                'Pick the items to mark down and choose 20, 30 or 50 percent by rule of thumb',
                'Estimate the margin cost and check it against the markdown budget',
                'Get the list approved in the markdown meeting',
                'Key the new prices for registers and online and send the list to stores'
              ],
              time: { value: 10, unit: 'h', per: 'weekly price review' },
              pain: 'Blanket discounts go too deep on items that would have sold and too shallow on those that will not.'
            },
            ai: {
              summary: 'A pricing engine recommends the timing and depth of each markdown by item and store group. Analysts set the rules and approve.',
              tools: ['Revionics Markdown (Aptos)', 'Competera Pricing Platform', 'RELEX Pricing Strategy agent'],
              steps: [
                { by: 'ai', text: 'Demand at each price is forecast per item and store group from sales, inventory and season' },
                { by: 'ai', text: 'Depth and timing are recommended to clear the inventory by the end date at the best margin' },
                { by: 'ai', text: 'Approved prices are sent to registers, shelf labels and the online store' },
                { by: 'human', text: 'Pricing analyst sets margin floors, price endings and brand rules and reviews outliers' },
                { by: 'human', text: 'Director approves the markdown spend; sale price claims are checked by a person' }
              ],
              time: { value: 3.5, unit: 'h', per: 'weekly price review' }
            },
            saving: { pct: 65, perWeek: 'about 6.5 hours per pricing analyst' },
            basis: 'Estimate. Based on Competera figures: 50% to 70% less manual pricing effort, and one retailer whose weekly repricing fell to 15 minutes (vendor-reported, July 2026). Rule setting and approval are kept at a few hours.',
            flows: [
              { doc: 'Slow seller report', from: 'merch_planner', to: 'merch_pricing', what: 'Items with too many weeks of supply for the time left in the season.' },
              { doc: 'Markdown proposal', from: 'merch_pricing', to: 'merch_head', what: 'Items, new prices, expected sell-through and the margin cost, for approval.' },
              { doc: 'Approved price change list', from: 'merch_pricing', to: 'store_supervisor', what: 'Items and new prices that take effect Thursday, for shelf labels and sale signs.' },
              { doc: 'Online price update', from: 'merch_pricing', to: 'ecom_site_merch', what: 'The same price changes for the online store, with sale badges and compare-at prices.' },
              { doc: 'Markdown spend report', from: 'merch_head', to: 'fin_fpa', what: 'Margin given away in markdowns against the budget for the season.' },
              { doc: 'Price claim inquiry', from: 'sh_consumer_agency', to: 'merch_pricing', what: 'Asks for proof that a compare-at price was really charged before the sale.' }
            ]
          },
          {
            id: 'supplier_onboarding',
            name: 'New supplier onboarding',
            trigger: 'A buyer wants to place a first order with a supplier the company has not used before.',
            manual: {
              steps: [
                'Email the supplier pack: questionnaire, code of conduct and vendor terms',
                'Chase company, tax, bank and insurance documents for weeks',
                'Read factory audit and product test reports and check dates by eye',
                'Screen the company and its owners against sanctions lists',
                'Key the vendor record into the finance system and verify the bank details',
                'Negotiate and sign the supply agreement'
              ],
              time: { value: 9, unit: 'h', per: 'supplier' },
              pain: 'Onboarding takes six to eight weeks of chasing, and an expired certificate is found only when a product fails.'
            },
            ai: {
              summary: 'A supplier portal collects the documents, AI reads and checks them and watches expiry dates. People approve the risk and the terms.',
              tools: ['TradeBeyond Supplier Management (Athena AI)', 'Ironclad', 'Claude Opus 5.6 for audit and test reports'],
              steps: [
                { by: 'ai', text: 'Portal requests each document and reminds the supplier until the file is complete' },
                { by: 'ai', text: 'Audit reports, test certificates and insurance are read and checked for scope and expiry' },
                { by: 'ai', text: 'Sanctions hits, failed audits and expiring certificates raise alerts' },
                { by: 'ai', text: 'Supply agreement is compared with the standard terms and changes are marked' },
                { by: 'human', text: 'Compliance specialist approves the factory; Finance confirms bank details by phone' }
              ],
              time: { value: 4, unit: 'h', per: 'supplier' }
            },
            saving: { pct: 56, perWeek: 'about 4 hours per sourcing and compliance specialist' },
            basis: 'Estimate. Based on the share of hands-on steps automated and on TradeBeyond customer figures (one retailer reports 70% faster vendor onboarding, vendor-reported, in elapsed time). Negotiation and approval stay manual.',
            flows: [
              { doc: 'New supplier request', from: 'merch_buyer', to: 'merch_sourcing', what: 'The supplier a buyer wants to use, with products, factory address and first order size.' },
              { doc: 'Supplier onboarding pack', from: 'merch_sourcing', to: 'sh_supplier', what: 'Questionnaire, code of conduct, vendor terms and the list of documents required.' },
              { doc: 'Compliance documents', from: 'sh_supplier', to: 'merch_sourcing', what: 'Factory audit, product test reports, insurance and company registration.' },
              { doc: 'Vendor setup request', from: 'merch_sourcing', to: 'fin_ap', what: 'Legal name, tax ID, payment terms and bank details for the vendor record.' },
              { doc: 'Supply agreement', from: 'merch_buyer', to: 'merch_head', what: 'Agreed costs, payment terms, rebates and penalties, for signature.' },
              { doc: 'Product safety inquiry', from: 'sh_consumer_agency', to: 'merch_sourcing', what: 'The agency asks for the test evidence behind a product after a complaint.' },
              { doc: 'Product compliance file', from: 'merch_sourcing', to: 'sh_consumer_agency', what: 'Test reports, supplier declarations and batch records for the product in question.' }
            ]
          }
        ]
      },

      {
        id: 'marketing',
        name: 'Marketing',
        purpose: 'Brings customers to the stores and the online store with campaigns, promotions and the loyalty program.',
        exec: 'cco',
        kind: 'studio',
        meetings: ['Campaign kickoff', 'Promotions calendar review', 'Creative review', 'Weekly performance readout'],
        roles: [
          { id: 'mkt_head', title: 'Director of Marketing', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Approving the creative concept for the fall home campaign',
            'Splitting the media budget between paid social, search and print',
            'Reviewing return on ad spend by channel for the month',
            'Agreeing the promotions calendar with Merchandising',
            'Briefing {co} on the campaign for the new store opening'
          ] },
          { id: 'mkt_campaign_mgr', title: 'Campaign Manager', level: 'manager', sizes: [0, 1, 2], reportsTo: 'mkt_head', tasks: [
            'Writing the brief for the mid-season sale campaign',
            'Agreeing {count} promoted items with the bedding buyer',
            'Checking that every asset shows the right price and end date',
            'Building the campaign timeline back from the launch date',
            'Reviewing a promotion that sold {pct}% above forecast'
          ] },
          { id: 'mkt_crm', title: 'CRM and Loyalty Specialist', level: 'senior', sizes: [0, 1, 3], reportsTo: 'mkt_head', tasks: [
            'Building the audience for the weekly email to loyalty members',
            'Testing two subject lines on {pct}% of the list',
            'Setting up a win-back flow for customers who have not bought in a year',
            'Checking consent flags before a text message send at {time}',
            'Reporting revenue per email for the last campaign'
          ] },
          { id: 'mkt_designer', title: 'Graphic Designer', level: 'staff', sizes: [0, 1, 4], reportsTo: 'mkt_campaign_mgr', tasks: [
            'Resizing the sale key visual into {count} banner formats',
            'Laying out the window poster for the flagship store',
            'Retouching lifestyle photos of the new sofa line',
            'Designing shelf signs for a three-for-two offer',
            'Preparing artwork files for the printer'
          ] },
          { id: 'mkt_content', title: 'Content and Social Media Specialist', level: 'staff', sizes: [1, 1, 3], reportsTo: 'mkt_campaign_mgr', tasks: [
            'Writing captions for a week of social posts on small-space living',
            'Filming a short video on how to layer bedding',
            'Replying to {count} comments on the sale announcement',
            'Drafting the blog post for the new patio line',
            'Scheduling posts for the store event at {time}'
          ] },
          { id: 'mkt_perf', title: 'Performance Marketing Specialist', level: 'senior', sizes: [0, 0, 2], reportsTo: 'mkt_head', tasks: [
            'Adjusting shopping ad bids on products that are out of stock',
            'Checking the product feed for disapproved items',
            'Moving {amt} of budget from search to paid social',
            'Reviewing cost per new customer by campaign',
            'Testing new ad creative for the bedding category'
          ] },
          { id: 'mkt_vm', title: 'Visual Merchandiser', level: 'senior', sizes: [0, 1, 2], reportsTo: 'mkt_head', tasks: [
            'Drawing the layout for the front-of-store promotion tables',
            'Writing the display guide for the spring window',
            'Photographing a model bedroom for the store display guide',
            'Checking photos from {count} stores against the display guide',
            'Choosing props for the fall table setting'
          ] }
        ],
        workflows: [
          {
            id: 'promo_planning',
            name: 'Promotion planning',
            trigger: 'The promotions calendar for next quarter is due to be agreed with Merchandising.',
            manual: {
              steps: [
                'Dig out what ran last year and how it sold from old spreadsheets',
                'Agree items, offer type and discount depth with each buyer',
                'Guess the sales uplift and the margin cost of each offer',
                'Ask Supply Chain whether inventory can cover the extra demand',
                'Split the media budget and brief stores, the online team and the creative team',
                'Add up what the promotion really earned after it ends'
              ],
              time: { value: 16, unit: 'h', per: 'promotion' },
              pain: 'Offers are repeated out of habit, and nobody knows which ones made money after cannibalized sales.'
            },
            ai: {
              summary: 'Promotion software forecasts uplift, cannibalization and margin for each offer and explains past results. People pick the offers.',
              tools: ['RELEX Promotion Strategy and Diagnostics agents', 'Revionics Promotions (Aptos)'],
              steps: [
                { by: 'ai', text: 'Past promotions are scored for true uplift after switching and stockpiling' },
                { by: 'ai', text: 'Candidate offers are simulated for sales, margin and inventory needed' },
                { by: 'ai', text: 'The agreed uplift flows into the demand forecast and the store orders' },
                { by: 'human', text: 'Campaign manager and buyer choose the theme, the items and the supplier funding' },
                { by: 'human', text: 'Directors of Marketing and Merchandising approve the calendar' }
              ],
              time: { value: 7, unit: 'h', per: 'promotion' }
            },
            saving: { pct: 56, perWeek: 'about 5 hours per campaign manager' },
            basis: 'Estimate. Based on the share of steps automated (history, uplift forecast, evaluation). RELEX says promotion setup falls from hours to minutes and cites a customer with 33% more profitable promoted products (vendor-reported, no time study).',
            flows: [
              { doc: 'Promotion proposal', from: 'mkt_campaign_mgr', to: 'merch_buyer', what: 'Suggested items, offer type and dates for a promotion, for the buyer to agree.' },
              { doc: 'Promotional funding request', from: 'merch_buyer', to: 'sh_supplier', what: 'Asks the brand to fund part of the discount in return for display space.' },
              { doc: 'Funding agreement', from: 'sh_supplier', to: 'merch_buyer', what: 'The amount per unit the supplier will pay toward the promotion.' },
              { doc: 'Paid media plan', from: 'mkt_perf', to: 'mkt_campaign_mgr', what: 'Budget by channel for the promotion, with the expected cost of each new customer.' },
              { doc: 'Promotions calendar', from: 'mkt_campaign_mgr', to: 'supply_planner', what: 'Agreed offers by week with expected uplift, so inventory is ordered in time.' },
              { doc: 'Store promotion brief', from: 'mkt_campaign_mgr', to: 'store_manager', what: 'What is on offer next week, where it goes in the store and the staffing peak to expect.' },
              { doc: 'Post-promotion review', from: 'mkt_campaign_mgr', to: 'mkt_head', what: 'Sales, margin and inventory left over against the forecast for each offer.' }
            ]
          },
          {
            id: 'campaign_production',
            name: 'Campaign asset production',
            trigger: 'A campaign brief is approved and every channel needs its assets.',
            manual: {
              steps: [
                'Write headline and copy versions for email, web, social, ads and store signs',
                'Design the key visual and get it approved',
                'Resize and adapt it by hand into 40 or more formats',
                'Check every price, date and legal line against the promotion list',
                'Send files to the online team, the ad platforms and the printer'
              ],
              time: { value: 40, unit: 'h', per: 'campaign' },
              pain: 'Designers spend days resizing banners, and one wrong price on a poster means a reprint.'
            },
            ai: {
              summary: 'Generative tools produce on-brand copy and format variants from the approved key visual. People keep the idea and the approval.',
              tools: ['Adobe GenStudio', 'Canva', 'Jasper'],
              steps: [
                { by: 'ai', text: 'Copy variants are drafted per channel in the brand voice from the brief' },
                { by: 'ai', text: 'The approved key visual is adapted to every size and channel format' },
                { by: 'ai', text: 'Prices, dates and legal lines are checked against the promotion list' },
                { by: 'human', text: 'Designer creates the key visual and directs the photo shoot' },
                { by: 'human', text: 'Director of Marketing approves creative; campaign manager signs off prices' }
              ],
              time: { value: 18, unit: 'h', per: 'campaign' }
            },
            saving: { pct: 55, perWeek: 'about 7 hours per designer in a campaign week' },
            basis: 'Estimate. Based on the share of steps automated: copy variants, resizing and checks. Concept, key visual and approvals stay manual. No independent time study was found.',
            flows: [
              { doc: 'Campaign budget request', from: 'mkt_head', to: 'cco', what: 'Media and production spend for the campaign, for approval.' },
              { doc: 'Campaign brief', from: 'mkt_campaign_mgr', to: 'mkt_designer', what: 'Objective, audience, offer, channels, formats and deadline for the campaign.' },
              { doc: 'Copy deck', from: 'mkt_content', to: 'mkt_designer', what: 'Headlines and body copy for every channel and format.' },
              { doc: 'Creative proof', from: 'mkt_designer', to: 'mkt_head', what: 'The key visual and sample adaptations, for approval before rollout.' },
              { doc: 'Ad asset pack', from: 'mkt_designer', to: 'mkt_perf', what: 'Approved ads in every size and length for search, shopping and social, with start and end dates.' },
              { doc: 'Web banner pack', from: 'mkt_designer', to: 'ecom_site_merch', what: 'Homepage and category banners in every size, with launch times.' },
              { doc: 'Store display guide', from: 'mkt_vm', to: 'store_supervisor', what: 'Photos and a layout plan showing how to build the window and promotion tables.' }
            ]
          },
          {
            id: 'loyalty_email',
            name: 'Weekly loyalty email campaign',
            trigger: 'The weekly email to loyalty members is due to send on Thursday morning.',
            manual: {
              steps: [
                'Export customer lists and cut segments by last purchase and category',
                'Pick the products to feature and check they are in stock',
                'Build the email in the template and write three subject lines',
                'Send tests, fix rendering and check links and offer codes',
                'Schedule the send and report opens, clicks and revenue a week later'
              ],
              time: { value: 8, unit: 'h', per: 'email campaign' },
              pain: 'Everyone gets the same email because there is no time to build more than two segments.'
            },
            ai: {
              summary: 'A marketing agent proposes audiences, content and send times from customer data and builds the campaign. The specialist approves each step.',
              tools: ['Klaviyo Composer (K:AI)', 'Adobe GenStudio', 'Jasper'],
              steps: [
                { by: 'ai', text: 'Audiences are proposed from purchase history, browsing and predicted next order' },
                { by: 'ai', text: 'Products, copy and subject lines are generated per segment from live inventory' },
                { by: 'ai', text: 'Send time is set per customer and results are reported automatically' },
                { by: 'human', text: 'CRM specialist approves audience, offer and frequency and checks consent rules' }
              ],
              time: { value: 3, unit: 'h', per: 'email campaign' }
            },
            saving: { pct: 63, perWeek: 'about 5 hours per CRM specialist' },
            basis: 'Estimate. Based on the share of steps automated: segmentation, build and reporting. Klaviyo describes its Composer agent as planning and launching campaigns with approval at each step; it publishes no time figure.',
            flows: [
              { doc: 'No-review product list', from: 'ecom_intern', to: 'ecom_site_merch', what: 'Products that sell but have no reviews yet, to decide which ones the next email should ask members about.' },
              { doc: 'Featured product list', from: 'ecom_site_merch', to: 'mkt_crm', what: 'Products to push this week, chosen for inventory depth and margin.' },
              { doc: 'Email proof', from: 'mkt_crm', to: 'mkt_head', what: 'Test version of the email with audience size and offer, for approval.' },
              { doc: 'Offer code list', from: 'mkt_crm', to: 'ecom_care_mgr', what: 'Codes, terms and end dates so care can answer questions about the offer.' },
              { doc: 'Loyalty email', from: 'mkt_crm', to: 'sh_online_customer', what: 'Personal picks and a member offer, sent only to customers who opted in.' },
              { doc: 'Campaign results report', from: 'mkt_crm', to: 'mkt_head', what: 'Opens, clicks, orders, revenue and unsubscribes for the send.' }
            ]
          }
        ]
      },

      {
        id: 'supply',
        name: 'Supply Chain and Planning',
        purpose: 'Forecasts demand, orders inventory and keeps stores and the online store in stock without overbuying.',
        exec: 'coo',
        kind: 'office',
        meetings: ['Sales and operations planning', 'Supplier delivery review', 'Inbound container planning', 'Availability review'],
        roles: [
          { id: 'supply_head', title: 'Director of Supply Chain', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing on-shelf availability against the 96% target',
            'Agreeing inventory targets for the holiday peak with Finance',
            'Reviewing on-time delivery for the top {count} suppliers',
            'Deciding whether to air freight a late holiday assortment',
            'Chairing the monthly sales and operations planning meeting'
          ] },
          { id: 'supply_planning_mgr', title: 'Demand and Supply Planning Manager', level: 'manager', sizes: [0, 0, 2], reportsTo: 'supply_head', tasks: [
            'Reviewing forecast accuracy by category for last month',
            'Approving an order proposal of {amt} above the planner limit',
            'Setting safety stock rules for new stores',
            'Coaching a planner on a promotion forecast that missed',
            'Balancing the planner workload across categories'
          ] },
          { id: 'supply_planner', title: 'Demand Planner', level: 'senior', sizes: [0, 1, 4], reportsTo: 'supply_planning_mgr', tasks: [
            'Adjusting the forecast for the holiday weekend',
            'Adding promotion uplift for {count} items in the fall event',
            'Building a launch forecast for a new item from similar products',
            'Explaining why throw pillows sold {pct}% below forecast',
            'Reviewing the exceptions list after the weekly forecast run'
          ] },
          { id: 'supply_replen', title: 'Replenishment Analyst', level: 'staff', sizes: [1, 1, 6], reportsTo: 'supply_planning_mgr', tasks: [
            'Reviewing store order proposals for the kitchen category',
            'Raising an emergency order for a best-selling duvet',
            'Changing the shelf minimum on {count} items after a layout change',
            'Checking why a store received no towels this week',
            'Rebalancing inventory between the online store and the stores'
          ] },
          { id: 'supply_po', title: 'Purchase Order Coordinator', level: 'staff', sizes: [0, 1, 4], reportsTo: 'supply_head', tasks: [
            'Raising purchase order PO-{n} for {count} lines of glassware',
            'Chasing {co} for an overdue order confirmation',
            'Comparing a supplier confirmation with the order line by line',
            'Updating the expected arrival date after a shipping delay',
            'Closing purchase orders that were received in full'
          ] },
          { id: 'supply_logistics', title: 'Inbound Logistics Coordinator', level: 'staff', sizes: [0, 1, 2], reportsTo: 'supply_head', tasks: [
            'Booking a 40-foot container from the port to the distribution center',
            'Checking customs paperwork for a shipment from {co}',
            'Booking dock appointments for {count} supplier deliveries next week',
            'Tracking a vessel that is running five days late',
            'Comparing freight quotes from two forwarders'
          ] },
          { id: 'supply_intern', title: 'Supply Chain Intern', level: 'intern', sizes: [0, 0, 1], reportsTo: 'supply_planner', tasks: [
            'Updating the supplier lead time table',
            'Checking {count} open purchase orders past their ship date',
            'Shadowing a demand planner in the weekly forecast review',
            'Building a chart of weeks of supply by category'
          ] }
        ],
        workflows: [
          {
            id: 'forecast_replen',
            name: 'Demand forecasting and replenishment',
            trigger: 'The weekly ordering cycle opens for every item in every store and the warehouse.',
            manual: {
              steps: [
                'Export sales and inventory by item and store into spreadsheets',
                'Adjust last year by feel for season, promotions and new items',
                'Work out each store order from minimums, pack sizes and delivery days',
                'Scan long lists for likely out-of-stocks and overstocks',
                'Key store orders and supplier order proposals into the inventory system'
              ],
              time: { value: 14, unit: 'h', per: 'weekly planning cycle' },
              pain: 'Planners can only look at the top sellers, so the long tail runs out or piles up unnoticed.'
            },
            ai: {
              summary: 'Machine learning forecasts every item in every location and raises the orders. Planners manage exceptions with an agent that explains them.',
              tools: ['RELEX forecasting and replenishment agents', 'Blue Yonder allocation and replenishment', 'Toolio Allocation'],
              steps: [
                { by: 'ai', text: 'Demand is forecast per item, store and day from sales, promotions, weather and events' },
                { by: 'ai', text: 'Store and supplier orders are calculated and released inside set limits' },
                { by: 'ai', text: 'An agent explains unusual forecasts and order proposals in plain language' },
                { by: 'human', text: 'Planner handles new items, supplier problems and the exceptions the system flags' },
                { by: 'human', text: 'Planning manager sets service levels and inventory budgets and approves large orders' }
              ],
              time: { value: 5, unit: 'h', per: 'weekly planning cycle' }
            },
            saving: { pct: 64, perWeek: 'about 9 hours per planner and replenishment analyst' },
            basis: 'Estimate. Based on the share of steps automated: data pulls, baseline forecast and order calculation. RELEX publishes agent functions and customer profit results but no planner time figure, so none is cited.',
            flows: [
              { doc: 'Demand forecast', from: 'supply_planner', to: 'supply_replen', what: 'Expected sales by item, store and week, including promotion uplift.' },
              { doc: 'Store replenishment order', from: 'supply_replen', to: 'dc_shift_mgr', what: 'What each store needs on its next delivery, to be picked tonight.' },
              { doc: 'Store delivery manifest', from: 'dc_shipping', to: 'store_stock', what: 'List of roll cages and pallets on the truck to the store.' },
              { doc: 'Shelf gap report', from: 'store_stock', to: 'supply_replen', what: 'Items that are empty on the shelf although the system shows inventory.' },
              { doc: 'Supplier order proposal', from: 'supply_replen', to: 'supply_po', what: 'Quantities to buy from each supplier to cover forecast demand and lead time.' },
              { doc: 'Large order approval', from: 'supply_replen', to: 'supply_planning_mgr', what: 'An order proposal above the planner limit, with the forecast behind it and the budget it uses.' },
              { doc: 'Availability report', from: 'supply_planner', to: 'merch_planner', what: 'Items out of stock or at risk, with the sales being lost.' }
            ]
          },
          {
            id: 'purchase_orders',
            name: 'Purchase order creation and follow-up',
            trigger: 'An order proposal is approved or a buyer commits to a new item.',
            manual: {
              steps: [
                'Type the purchase order from the proposal and get it approved when it is above the buyer limit',
                'Email it to the supplier and chase until a confirmation comes back',
                'Compare the confirmation with the order line by line for price, quantity and date',
                'Update the arrival date by hand each time the supplier or forwarder emails',
                'Book the dock appointment and warn planners when an order runs late'
              ],
              time: { value: 40, unit: 'min', per: 'purchase order' },
              pain: 'Coordinators live in their inbox, and a late container is noticed only when the shelf is already empty.'
            },
            ai: {
              summary: 'Orders are created from approved proposals, and an agent reads supplier replies, tracks shipments and flags only what changed.',
              tools: ['TradeBeyond Order Management', 'project44 Movement AI agents', 'NetSuite', 'Claude Sonnet 5.6 or GPT-6.3 for supplier email'],
              steps: [
                { by: 'ai', text: 'Purchase orders are generated from approved proposals and sent to the supplier portal' },
                { by: 'ai', text: 'Confirmations are read and compared; price, quantity or date changes are flagged' },
                { by: 'ai', text: 'Arrival dates update from carrier and vessel tracking, with delay alerts' },
                { by: 'human', text: 'Coordinator resolves mismatches with the supplier and decides on split or rush shipments' },
                { by: 'human', text: 'Buyer approves any cost change; planner decides how to cover a late order' }
              ],
              time: { value: 12, unit: 'min', per: 'purchase order' }
            },
            saving: { pct: 70, perWeek: 'about 12 hours per purchase order coordinator' },
            basis: 'Estimate. Based on the share of steps automated (entry, chasing, comparing and date updates). project44 reports a 50% reduction in manual workflows with its AI agents (vendor-reported); clean orders need almost no touch.',
            flows: [
              { doc: 'Purchase order approval', from: 'merch_buyer', to: 'merch_dmm', what: 'An order above the buyer limit, with cost, margin and what it leaves of the buying budget.' },
              { doc: 'Purchase order', from: 'supply_po', to: 'sh_supplier', what: 'Items, quantities, agreed cost, ship date and delivery terms: the binding order.' },
              { doc: 'Order confirmation', from: 'sh_supplier', to: 'supply_po', what: 'The supplier accepts the order or changes a price, quantity or date.' },
              { doc: 'Cost change request', from: 'supply_po', to: 'merch_buyer', what: 'The supplier confirmed a different cost price, so the buyer must accept or push back.' },
              { doc: 'Advance shipping notice', from: 'sh_supplier', to: 'supply_logistics', what: 'What was shipped, in which container or truck, and when it should arrive.' },
              { doc: 'Delay alert', from: 'supply_logistics', to: 'supply_planner', what: 'An order will arrive late, with the new date and the items affected.' },
              { doc: 'Supplier scorecard', from: 'supply_po', to: 'supply_head', what: 'On-time and in-full delivery by supplier for the quarter.' }
            ]
          },
          {
            id: 'inventory_planning',
            name: 'Monthly sales and operations planning',
            trigger: 'The month closes and sales, buying, the warehouse and finance must agree one inventory plan.',
            manual: {
              steps: [
                'Compare the forecast with actual sales by category and list the big misses',
                'Update the supplier lead time table and draw the weeks of supply chart by hand',
                'Ask the warehouse how many pallets and hours it can take in each coming week',
                'Set service levels and safety stock and work out the inventory each category needs',
                'Build the slides, settle the trade-offs in the meeting and send out the new limits'
              ],
              time: { value: 20, unit: 'h', per: 'monthly cycle' },
              pain: 'Each team brings its own numbers, so the meeting argues about last month and the peak buy is settled late.'
            },
            ai: {
              summary: 'Accuracy, lead times and weeks of supply refresh on their own and scenarios are ready before the meeting. Leaders decide.',
              tools: ['RELEX forecasting and replenishment agents', 'Pigment', 'Microsoft 365 Copilot'],
              steps: [
                { by: 'ai', text: 'Forecast accuracy and weeks of supply are calculated by category every night' },
                { by: 'ai', text: 'Supplier lead times are updated from the actual receipts' },
                { by: 'ai', text: 'Scenarios for demand, inventory and warehouse space are simulated with their cost' },
                { by: 'human', text: 'Planning manager sets service levels and safety stock and explains the exceptions' },
                { by: 'human', text: 'Supply, buying, stores and finance leaders agree one plan in the meeting' }
              ],
              time: { value: 9, unit: 'h', per: 'monthly cycle' }
            },
            saving: { pct: 55, perWeek: 'about 2.5 hours across the planning team, averaged over the month' },
            basis: 'Estimate. Based on the share of steps automated: accuracy, lead times, charts and scenarios. Setting the rules, the meeting and the decisions keep their full time. No vendor figure is cited.',
            flows: [
              { doc: 'Supplier lead time table', from: 'supply_intern', to: 'supply_replen', what: 'Actual days from order to delivery for each supplier, updated from the latest receipts.' },
              { doc: 'Weeks of supply chart', from: 'supply_intern', to: 'supply_planner', what: 'Inventory on hand in weeks of expected sales, by category, with the highest and lowest marked.' },
              { doc: 'Forecast accuracy report', from: 'supply_planner', to: 'supply_planning_mgr', what: 'Forecast against actual sales by category, with the misses that are worth a conversation.' },
              { doc: 'Warehouse capacity check', from: 'dc_head', to: 'supply_planning_mgr', what: 'Pallet spaces and labor hours the warehouse can offer in each week of the coming peak.' },
              { doc: 'Safety stock rules', from: 'supply_planning_mgr', to: 'supply_replen', what: 'Service level and minimum stock by category and store group, to use from the next ordering cycle.' },
              { doc: 'Inventory plan', from: 'supply_planning_mgr', to: 'supply_head', what: 'Planned inventory, service levels and order budget by category for the next three months.' },
              { doc: 'Sales and operations plan', from: 'supply_head', to: 'coo', what: 'The one plan all teams agreed, with the decisions that still need an executive.' }
            ]
          }
        ]
      },

      {
        id: 'finance',
        name: 'Finance',
        purpose: 'Pays suppliers, reconciles store and online sales, runs payroll and reports margin and cash.',
        exec: 'cfo',
        kind: 'office',
        meetings: ['Payment run approval', 'Month-end close review', 'Cash position review', 'Margin and inventory review'],
        roles: [
          { id: 'fin_head', title: 'Controller', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing the month-end inventory valuation and shrink reserve',
            'Approving the weekly supplier payment run of {bigamt}',
            'Checking gross margin by category against the plan',
            'Reviewing the quarterly sales tax return before filing',
            'Answering auditor questions on supplier rebates'
          ] },
          { id: 'fin_mgr', title: 'Finance Operations Manager', level: 'manager', sizes: [0, 0, 2], reportsTo: 'fin_head', tasks: [
            'Clearing the queue of invoices on hold for price differences',
            'Reviewing {count} store cash differences from last week',
            'Checking the payment run file before approval',
            'Rotating duties in the payables team for month-end',
            'Reviewing new vendor records for duplicate bank accounts'
          ] },
          { id: 'fin_accountant', title: 'General Ledger Accountant', level: 'senior', sizes: [0, 1, 3], reportsTo: 'fin_head', tasks: [
            'Posting the accrual for goods received but not invoiced',
            'Reconciling the main bank account for the week',
            'Calculating supplier rebates earned in the quarter',
            'Preparing the inventory journal after counts at {count} stores',
            'Reconciling gift card balances to the ledger'
          ] },
          { id: 'fin_fpa', title: 'Senior FP&A Analyst', level: 'senior', sizes: [0, 1, 2], reportsTo: 'fin_head', tasks: [
            'Building the weekly sales and margin report by category',
            'Cutting the open-to-buy budget by {bigamt} after the latest forecast',
            'Modeling the profit of a store whose lease is up for renewal',
            'Explaining why bedding margin fell after the sale',
            'Preparing the cash forecast for the holiday buying season'
          ] },
          { id: 'fin_ap', title: 'Accounts Payable Specialist', level: 'staff', sizes: [1, 1, 5], reportsTo: 'fin_mgr', tasks: [
            'Matching invoice INV-{n} to the purchase order and goods received note',
            'Querying a price difference of {amt} with the buyer',
            'Keying a freight invoice with no purchase order',
            'Setting up {co} as a new vendor after a callback to confirm bank details',
            'Preparing the weekly payment run',
            'Answering a supplier asking when an invoice will be paid'
          ] },
          { id: 'fin_sales_audit', title: 'Sales Audit Analyst', level: 'staff', sizes: [0, 1, 3], reportsTo: 'fin_mgr', tasks: [
            'Matching card sales from yesterday to the payment provider settlement',
            'Investigating a missing bank deposit of {amt} from one store',
            'Matching refunds released by the returns bench to the settlement file',
            'Gathering evidence for a chargeback on order WO-{n}',
            'Posting the daily sales journal for stores and online'
          ] },
          { id: 'fin_payroll', title: 'Payroll Specialist', level: 'staff', sizes: [0, 1, 2], reportsTo: 'fin_mgr', tasks: [
            'Loading approved store timesheets for the pay run',
            'Setting up {count} seasonal hires before the payroll cutoff',
            'Checking overtime and holiday premiums for warehouse shifts',
            'Answering a pay question from {name}',
            'Reconciling payroll totals to the bank file'
          ] }
        ],
        workflows: [
          {
            id: 'invoice_match',
            name: 'Supplier invoice matching',
            trigger: 'A supplier invoice arrives by email, portal or electronic data interchange.',
            manual: {
              steps: [
                'Open the invoice and key in supplier, number, lines and amounts',
                'Find the purchase order and the goods received note',
                'Compare price and quantity on every line of the three documents',
                'Email the buyer or the warehouse about each difference and wait',
                'Code the invoice, get it approved, add it to the payment run and check the run for duplicates'
              ],
              time: { value: 14, unit: 'min', per: 'invoice' },
              pain: 'A third of invoices have a price or quantity difference, and each one stalls in an inbox for days.'
            },
            ai: {
              summary: 'AI reads each invoice, runs the three-way match and posts clean invoices untouched. People work the differences.',
              tools: ['Vic.ai', 'Stampli', 'Tipalti', 'NetSuite'],
              steps: [
                { by: 'ai', text: 'Invoice is read at line level, whatever the layout or language' },
                { by: 'ai', text: 'Lines are matched to the purchase order and goods received note within tolerance' },
                { by: 'ai', text: 'Differences go to the right buyer or receiver with the three documents side by side' },
                { by: 'human', text: 'Payables specialist resolves short deliveries, price disputes and missing orders' },
                { by: 'human', text: 'Controller approves the payment run; new bank details are confirmed by phone' }
              ],
              time: { value: 4, unit: 'min', per: 'invoice' }
            },
            saving: { pct: 71, perWeek: 'about 13 hours per accounts payable specialist' },
            basis: 'Estimate. Based on the share of steps automated: capture, matching and coding run untouched for invoices that match. A third are assumed to need a person. No vendor figure is cited.',
            flows: [
              { doc: 'Supplier invoice', from: 'sh_supplier', to: 'fin_ap', what: 'The bill for goods shipped: items, quantities, prices and payment terms.' },
              { doc: 'Price difference query', from: 'fin_ap', to: 'merch_buyer', what: 'The invoice price is not the purchase order price; asks which is right.' },
              { doc: 'Debit memo', from: 'fin_ap', to: 'sh_supplier', what: 'Claims back the value of goods that were short, damaged or overcharged.' },
              { doc: 'Payment run proposal', from: 'fin_ap', to: 'fin_head', what: 'Invoices due this week, by supplier, for approval before the bank file is sent.' },
              { doc: 'Payment run check', from: 'fin_mgr', to: 'fin_head', what: 'Duplicate invoices, changed bank details and unusual amounts found in the payment run before it is approved.' },
              { doc: 'Remittance advice', from: 'fin_ap', to: 'sh_supplier', what: 'Tells the supplier which invoices were paid and what was deducted.' },
              { doc: 'Rent invoice', from: 'sh_landlord', to: 'fin_ap', what: 'Monthly rent and common area charges for a store, checked against the lease.' }
            ]
          },
          {
            id: 'sales_recon',
            name: 'Daily sales and cash reconciliation',
            trigger: 'Stores close their registers and the online store day ends.',
            manual: {
              steps: [
                'Collect end-of-day register reports and cash counts from every store',
                'Download settlement files from card, wallet and pay-later providers',
                'Match sales to settlements and bank deposits by store and payment type',
                'Chase stores about shortages, missing deposits and unexplained refunds',
                'Post the daily sales journal by hand'
              ],
              time: { value: 3, unit: 'h', per: 'day of sales' },
              pain: 'Differences are found days later, when nobody at the store remembers what happened at that register.'
            },
            ai: {
              summary: 'Matching software ties every register and online transaction to its settlement and bank line and surfaces only the breaks.',
              tools: ['BlackLine', 'FloQast', 'NetSuite'],
              steps: [
                { by: 'ai', text: 'Register, online store, payment provider and bank data load automatically each night' },
                { by: 'ai', text: 'Transactions are matched across sources; fees and timing differences are explained' },
                { by: 'ai', text: 'Unusual refunds, voids and cash shortages are flagged for Loss Prevention' },
                { by: 'human', text: 'Sales audit analyst investigates unmatched items with the store' },
                { by: 'human', text: 'Accountant reviews and posts the sales journal' }
              ],
              time: { value: 1, unit: 'h', per: 'day of sales' }
            },
            saving: { pct: 67, perWeek: 'about 12 hours across the sales audit team' },
            basis: 'Estimate. Based on the share of steps automated: data collection and transaction matching. Investigating the breaks stays manual. No vendor figure is cited.',
            flows: [
              { doc: 'Card payment', from: 'sh_shopper', to: 'store_cashier', what: 'A basket paid at the register by card or phone wallet.' },
              { doc: 'Sales receipt', from: 'store_cashier', to: 'sh_shopper', what: 'Proof of purchase: items, prices, tax and the return policy.' },
              { doc: 'End-of-day register report', from: 'store_cashier', to: 'fin_sales_audit', what: 'Sales, refunds and payment totals per register, with the cash count.' },
              { doc: 'Card settlement file', from: 'sh_payment', to: 'fin_sales_audit', what: 'Card and wallet payments being paid out, minus fees and chargebacks.' },
              { doc: 'Cash difference query', from: 'fin_sales_audit', to: 'store_manager', what: 'A register or deposit that does not match the recorded sales.' },
              { doc: 'Store cash difference summary', from: 'fin_sales_audit', to: 'fin_mgr', what: 'Stores with repeated shortages or missing deposits last week and what each one explained.' },
              { doc: 'Daily sales journal', from: 'fin_sales_audit', to: 'fin_accountant', what: 'Sales, tax and payment totals by store and channel, ready to post.' }
            ]
          }
        ]
      },

      {
        id: 'it',
        name: 'IT',
        purpose: 'Keeps registers, the online store, the warehouse system and the data that links them running and secure.',
        exec: 'cio',
        kind: 'engineering',
        meetings: ['Daily stand-up', 'Change advisory board', 'Peak readiness review', 'Sprint planning'],
        roles: [
          { id: 'it_head', title: 'Director of IT', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing uptime of the online store and the registers for the month',
            'Planning the change freeze before the holiday peak',
            'Prioritizing the backlog with E-commerce and Supply Chain',
            'Reviewing payment security audit actions',
            'Approving admin access for {name} to the order management system'
          ] },
          { id: 'it_eng_mgr', title: 'Engineering Manager', level: 'manager', sizes: [0, 0, 1], reportsTo: 'it_head', tasks: [
            'Planning the sprint for the checkout redesign',
            'Reviewing a failed inventory sync between the online store and the warehouse',
            'Estimating the work to connect {co} as a new parcel carrier',
            'Running the retrospective after a slow release'
          ] },
          { id: 'it_sr_dev', title: 'Senior Software Engineer', level: 'senior', sizes: [0, 1, 3], reportsTo: 'it_eng_mgr', tasks: [
            'Reviewing a pull request that changes the delivery promise logic',
            'Designing the integration between the online store and a new carrier',
            'Running a load test on checkout ahead of the sale launch',
            'Tracing why {count} orders did not reach the warehouse system',
            'Reviewing code an AI agent wrote for the returns portal'
          ] },
          { id: 'it_dev', title: 'Software Engineer', level: 'staff', sizes: [0, 1, 6], reportsTo: 'it_eng_mgr', tasks: [
            'Fixing bug BUG-{n} that shows the wrong inventory level on product pages',
            'Adding a gift message field to checkout',
            'Writing tests for the price import job',
            'Updating the product feed for a marketplace format change',
            'Deploying a fix to the store handheld app'
          ] },
          { id: 'it_support', title: 'IT Support Technician', level: 'staff', sizes: [0, 1, 4], station: 'counter', reportsTo: 'it_head', tasks: [
            'Resetting a password for a store supervisor',
            'Swapping a faulty handheld scanner for the stockroom',
            'Restarting a frozen register at the flagship store',
            'Setting up laptops for {count} new hires',
            'Answering ticket IT-{n} about a label printer in packing'
          ] },
          { id: 'it_data', title: 'Data Analyst', level: 'senior', sizes: [0, 1, 3], reportsTo: 'it_head', tasks: [
            'Answering {name} in Buying, who asks how rugs sold by store size',
            'Fixing the definition of net sales in the weekly report',
            'Building a dashboard of delivery times by carrier',
            'Checking a number that differs between two reports',
            'Loading return reasons into the data warehouse'
          ] },
          { id: 'it_intern', title: 'IT Intern', level: 'intern', sizes: [0, 0, 1], reportsTo: 'it_support', tasks: [
            'Imaging a batch of {count} new handheld scanners',
            'Logging and tagging returned hardware',
            'Shadowing a technician on a register replacement',
            'Updating the asset list after a store visit'
          ] }
        ],
        workflows: [
          {
            id: 'it_tickets',
            name: 'Store and office IT support',
            trigger: 'A store or office colleague reports a register, scanner, printer or login problem.',
            manual: {
              steps: [
                'Read the ticket or take the call and ask what was tried',
                'Search old tickets and the wiki for the fix',
                'Connect remotely, reset the account or restart the device',
                'Order a replacement or book a visit when it is hardware, then log what came back',
                'Write up the fix and close the ticket'
              ],
              time: { value: 20, unit: 'min', per: 'ticket' },
              pain: 'A register that is down on Saturday waits in the same queue as a password reset.'
            },
            ai: {
              summary: 'An AI agent resolves routine requests in chat and routes the rest with diagnosis and priority attached.',
              tools: ['ServiceNow Now Assist AI agents', 'Atlassian Rovo in Jira Service Management', 'Freshworks Freddy AI Agent'],
              steps: [
                { by: 'ai', text: 'Agent answers in chat, resets passwords and unlocks accounts after identity checks' },
                { by: 'ai', text: 'Known fixes are walked through step by step from past tickets and guides' },
                { by: 'ai', text: 'Remaining tickets are classified, prioritized by sales impact and summarized' },
                { by: 'human', text: 'Technician handles hardware swaps, store visits and anything on payment devices' },
                { by: 'human', text: 'Director of IT approves access to finance, payment and admin systems' }
              ],
              time: { value: 8, unit: 'min', per: 'ticket' }
            },
            saving: { pct: 60, perWeek: 'about 10 hours per support technician' },
            basis: 'Estimate. Based on Freshworks figures for its Freddy AI Agent (about 66% of tickets deflected, vendor-reported), discounted because store hardware faults need hands.',
            flows: [
              { doc: 'IT support ticket', from: 'store_cashier', to: 'it_support', what: 'A register, scanner or login fault, with the store, device and error shown.' },
              { doc: 'Hardware replacement order', from: 'it_support', to: 'it_head', what: 'Asks to buy or ship a replacement for a device that cannot be fixed remotely.' },
              { doc: 'Returned hardware log', from: 'it_intern', to: 'it_support', what: 'Devices sent back by stores with serial number, fault and whether they can be repaired and reused.' },
              { doc: 'Asset list update', from: 'it_intern', to: 'it_support', what: 'Registers and scanners installed or removed on a store visit, by serial number and location.' },
              { doc: 'Access request', from: 'it_support', to: 'it_head', what: 'A colleague needs rights to a finance, payment or admin system.' },
              { doc: 'Payment security audit findings', from: 'it_head', to: 'cio', what: 'Gaps found in how card data and payment devices are protected, with an owner and a date for each fix.' },
              { doc: 'Major incident report', from: 'it_head', to: 'coo', what: 'What failed, how many stores and orders were hit and what prevents a repeat.' }
            ]
          },
          {
            id: 'change_delivery',
            name: 'Online store and integration changes',
            trigger: 'The business asks for a change to the online store, an integration or a report.',
            manual: {
              steps: [
                'Clarify the request, write the ticket with acceptance criteria and estimate the work',
                'Read the existing code and work out where the change goes',
                'Write the code and the tests',
                'Review the pull request and fix the comments',
                'Test with the business, deploy and watch for errors'
              ],
              time: { value: 16, unit: 'h', per: 'change' },
              pain: 'A small team means a queue of months, so business teams work around the systems in spreadsheets.'
            },
            ai: {
              summary: 'Coding agents write and test most of each change from the ticket. Engineers review, own the design and release.',
              tools: ['Claude Code', 'Cursor', 'GitHub Copilot coding agent', 'OpenAI Codex'],
              steps: [
                { by: 'ai', text: 'Agent reads the ticket and the codebase and proposes a plan' },
                { by: 'ai', text: 'Code and tests are written and run until they pass' },
                { by: 'ai', text: 'A first review flags security, performance and style problems' },
                { by: 'human', text: 'Senior engineer reviews every change to checkout, payments and inventory' },
                { by: 'human', text: 'Engineering manager approves the release; nothing ships in the peak freeze' }
              ],
              time: { value: 8, unit: 'h', per: 'change' }
            },
            saving: { pct: 50, perWeek: 'about 10 hours per software engineer' },
            basis: 'Estimate. Based on the share of steps automated (reading code, writing and testing), with clarifying, review and release kept manual. Reported gains from coding agents vary widely by task and codebase.',
            flows: [
              { doc: 'Change request', from: 'ecom_site_merch', to: 'it_dev', what: 'What the online store should do differently and why, with a deadline.' },
              { doc: 'Effort estimate', from: 'it_eng_mgr', to: 'ecom_site_merch', what: 'Days of work, risks and the earliest release date for a requested change.' },
              { doc: 'Sprint plan', from: 'it_eng_mgr', to: 'it_dev', what: 'The changes chosen for the next two weeks, who takes each one and what has to wait.' },
              { doc: 'Pull request', from: 'it_dev', to: 'it_sr_dev', what: 'The code change with tests, waiting for review before it can merge.' },
              { doc: 'Peak freeze calendar', from: 'cio', to: 'it_eng_mgr', what: 'Dates around the holiday peak when nothing may change in the registers, online store or warehouse system.' },
              { doc: 'Release approval', from: 'it_sr_dev', to: 'it_head', what: 'Tested changes proposed for the next release window.' },
              { doc: 'Release note', from: 'it_sr_dev', to: 'ecom_care_mgr', what: 'What changed in the online store today, so care can answer questions.' }
            ]
          },
          {
            id: 'data_requests',
            name: 'Ad hoc sales data requests',
            trigger: 'A buyer or planner asks a question the standard reports do not answer.',
            manual: {
              steps: [
                'Clarify by email what the requester actually means',
                'Find the right tables and write the query',
                'Check the result against a known report and fix the joins',
                'Build a spreadsheet or chart and send it back',
                'Rerun it when the follow-up question arrives'
              ],
              time: { value: 3, unit: 'h', per: 'data request' },
              pain: 'The queue is a week long, so buyers decide on gut feel or build their own conflicting spreadsheets.'
            },
            ai: {
              summary: 'Business users ask an AI analyst in plain language. It answers from governed data and shows how each number was built.',
              tools: ['ThoughtSpot Spotter', 'Databricks Genie Agents', 'Claude Opus 5.6 over a governed semantic layer'],
              steps: [
                { by: 'ai', text: 'Question is turned into a query on approved metrics such as net sales and margin' },
                { by: 'ai', text: 'The answer comes back in seconds with the filters and definitions used' },
                { by: 'ai', text: 'Follow-up questions and why-did-it-change analysis run in the same thread' },
                { by: 'human', text: 'Data analyst defines and certifies the metrics and checks surprising answers' },
                { by: 'human', text: 'Analyst still builds new data models and anything that feeds a formal report' }
              ],
              time: { value: 0.75, unit: 'h', per: 'data request' }
            },
            saving: { pct: 75, perWeek: 'about 12 hours per data analyst' },
            basis: 'Estimate. Based on the share of requests that are simple lookups on existing data, assumed three in four. ThoughtSpot reports 82.8% correct answers for Spotter on a public text-to-SQL benchmark (vendor-reported), so checks stay.',
            flows: [
              { doc: 'Data request', from: 'merch_planner', to: 'it_data', what: 'A question about sales, inventory or customers that no standard report answers.' },
              { doc: 'Metric definition query', from: 'it_data', to: 'fin_fpa', what: 'Asks Finance which definition of net sales or margin applies.' },
              { doc: 'Analysis result', from: 'it_data', to: 'merch_planner', what: 'The numbers, a chart and a note on how they were calculated.' },
              { doc: 'Report change request', from: 'it_data', to: 'it_dev', what: 'A request seen often enough to be built into the weekly report.' }
            ]
          }
        ]
      },

      {
        id: 'exec_office',
        name: 'Executive Office',
        purpose: 'Sets direction, decides where to open and close stores and answers to the owners and lenders.',
        exec: 'ceo',
        kind: 'exec',
        meetings: ['Monday business review', 'Executive committee', 'Board preparation', 'Real estate committee'],
        roles: [
          { id: 'exec_cos', title: 'Chief of Staff', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Drafting the agenda for the executive committee',
            'Tracking {count} open actions from the Monday business review',
            'Preparing the CEO for the lender review',
            'Aligning department plans with the three-year store plan'
          ] },
          { id: 'exec_realestate', title: 'Real Estate and Facilities Manager', level: 'manager', sizes: [0, 1, 1], reportsTo: 'exec_cos', tasks: [
            'Reading a lease renewal proposal from a landlord',
            'Comparing rent to sales for {count} stores',
            'Getting quotes from {co} to repair the flagship store roof',
            'Negotiating an early termination option with a landlord',
            'Checking the build-out budget for a new store'
          ] },
          { id: 'exec_strategy', title: 'Strategy and Insights Analyst', level: 'senior', sizes: [0, 1, 2], reportsTo: 'exec_cos', tasks: [
            'Building the pack for the Monday business review',
            'Benchmarking prices on {count} key items against two competitors',
            'Modeling the sales a new store would take from the online store',
            'Summarizing customer reviews by category for the executives',
            'Updating the store profitability ranking'
          ] },
          { id: 'exec_hr', title: 'HR Business Partner', level: 'senior', sizes: [0, 1, 2], reportsTo: 'exec_cos', tasks: [
            'Screening applications for seasonal store jobs',
            'Preparing offer letters for {count} new warehouse hires',
            'Advising a store manager on a repeated lateness case',
            'Updating pay ranges after the minimum wage change',
            'Planning the orientation day for seasonal staff'
          ] },
          { id: 'exec_ea', title: 'Executive Assistant', level: 'staff', sizes: [0, 1, 2], reportsTo: 'exec_cos', tasks: [
            'Scheduling the board meeting for {time}',
            'Collecting department slides for the Monday business review',
            'Booking travel for the supplier trade show',
            'Preparing the boardroom for the real estate committee'
          ] },
          { id: 'exec_intern', title: 'Strategy Intern', level: 'intern', sizes: [0, 0, 1], reportsTo: 'exec_strategy', tasks: [
            'Pulling weekly sales by store into the review pack template',
            'Checking {count} competitor websites for new store openings',
            'Tidying the lease register spreadsheet',
            'Drafting charts for the board pack'
          ] }
        ],
        workflows: [
          {
            id: 'business_review',
            name: 'Weekly business review pack',
            trigger: 'The sales week closes on Saturday night and the executives meet on Monday morning.',
            manual: {
              steps: [
                'Pull sales, margin, inventory and online numbers from five systems',
                'Build comparisons with last year and with plan in spreadsheets',
                'Ask each department for commentary and chase late replies',
                'Fix numbers that do not agree between Finance and Merchandising',
                'Paste tables and charts into the pack, send it out and chase the actions agreed on Monday'
              ],
              time: { value: 12, unit: 'h', per: 'weekly pack' },
              pain: 'The pack lands minutes before the meeting, so the hour goes to arguing about numbers instead of actions.'
            },
            ai: {
              summary: 'Figures flow from source systems into a standing pack, and AI drafts the commentary and flags what changed.',
              tools: ['Pigment', 'Microsoft 365 Copilot', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Sales, margin, inventory and online figures refresh from source systems overnight' },
                { by: 'ai', text: 'Variances to plan and last year are explained by store, category and channel' },
                { by: 'ai', text: 'Figures that disagree between systems are flagged with their sources' },
                { by: 'human', text: 'Analyst checks the story and adds what the data cannot show' },
                { by: 'human', text: 'Executives decide the actions in the Monday meeting' }
              ],
              time: { value: 4, unit: 'h', per: 'weekly pack' }
            },
            saving: { pct: 67, perWeek: 'about 8 hours per strategy analyst' },
            basis: 'Estimate. Based on the share of steps automated: data pulls, comparisons and first-draft commentary. Checking the numbers and deciding what they mean stay with people. No vendor figure is cited.',
            flows: [
              { doc: 'Store sales table', from: 'exec_intern', to: 'exec_strategy', what: 'Weekly sales by store pulled into the pack template, with late or odd figures marked for a check.' },
              { doc: 'Weekly sales and margin report', from: 'fin_fpa', to: 'exec_strategy', what: 'Sales, margin and markdowns by category and channel against plan and last year.' },
              { doc: 'Category commentary', from: 'merch_head', to: 'exec_strategy', what: 'Why each category was up or down and what Merchandising will do about it.' },
              { doc: 'Store sales notes', from: 'store_head', to: 'exec_strategy', what: 'Traffic, conversion, staffing and local events behind the store numbers.' },
              { doc: 'Online sales notes', from: 'ecom_head', to: 'exec_strategy', what: 'Traffic, conversion and service levels behind the online numbers.' },
              { doc: 'Weekly business review pack', from: 'exec_strategy', to: 'ceo', what: 'One view of the week: sales, margin, inventory, service and the decisions needed.' },
              { doc: 'Open actions list', from: 'exec_cos', to: 'exec_ea', what: 'Actions agreed on Monday, who owes each one and when, for the assistants to chase before Friday.' }
            ]
          },
          {
            id: 'lease_review',
            name: 'Store lease review and renewal',
            trigger: 'A store lease reaches a renewal option, a termination right or its expiry within twelve months.',
            manual: {
              steps: [
                'Find the lease and every amendment in the file cabinet and shared drive',
                'Read 80 pages for rent, renewal options, termination rights and repair duties',
                'Type the key terms into the lease register spreadsheet',
                'Compare rent and common area charges with the sales and profit of the store',
                'Write the recommendation to renew, renegotiate or exit and prepare the committee papers'
              ],
              time: { value: 10, unit: 'h', per: 'lease' },
              pain: 'A missed notice date can lock a loss-making store in for another five years.'
            },
            ai: {
              summary: 'Legal AI extracts the terms and dates from every lease and drafts the review. People negotiate and decide.',
              tools: ['Luminance', 'Harvey', 'Ironclad', 'Claude Opus 5.6 for lease abstraction'],
              steps: [
                { by: 'ai', text: 'Lease and amendments are read and key terms extracted with the clause quoted' },
                { by: 'ai', text: 'Critical dates are loaded into the lease register with reminders' },
                { by: 'ai', text: 'A review memo compares the terms with store sales and nearby rents' },
                { by: 'human', text: 'Real estate manager checks the extraction and negotiates with the landlord' },
                { by: 'human', text: 'CFO and CEO decide to renew, renegotiate or close; outside counsel reviews the lease' }
              ],
              time: { value: 4, unit: 'h', per: 'lease' }
            },
            saving: { pct: 60, perWeek: 'about 1.5 hours for the real estate manager, averaged over the year' },
            basis: 'Estimate. Based on the share of steps automated: finding, reading and abstracting the documents. Negotiation and the decision stay manual. No vendor figure is cited.',
            flows: [
              { doc: 'Lease renewal proposal', from: 'sh_landlord', to: 'exec_realestate', what: 'The landlord proposes the rent and term for the next lease period.' },
              { doc: 'Three-year store plan', from: 'exec_cos', to: 'exec_realestate', what: 'Which stores the company means to keep, move or close, so the lease talks aim for the right term.' },
              { doc: 'Store profitability report', from: 'fin_fpa', to: 'exec_realestate', what: 'Sales, margin, rent and profit for the store over the last three years.' },
              { doc: 'Lease review memo', from: 'exec_realestate', to: 'cfo', what: 'Key terms, critical dates and a recommendation to renew, renegotiate or exit.' },
              { doc: 'Real estate committee papers', from: 'exec_ea', to: 'cfo', what: 'Review memos and store figures for the leases up for decision, in agenda order.' },
              { doc: 'Renewal decision', from: 'cfo', to: 'ceo', what: 'The proposed terms and the case for keeping or closing the store, for approval.' },
              { doc: 'Counteroffer', from: 'exec_realestate', to: 'sh_landlord', what: 'The rent, term and termination option the company is willing to sign.' }
            ]
          }
        ]
      }
    ],

    quests: [
      {
        id: 'product_to_shelf',
        title: 'Follow a product from the buying decision to the shelf',
        intro: 'A buyer has found a new stoneware dinnerware set. Trace it from the assortment plan to a shelf in the flagship store.',
        xp: 150,
        steps: [
          { type: 'dept', dept: 'merch', text: 'Go to the Merchandising and Buying floor.', learn: 'Retail profit is made at the buy. The wrong product or quantity cannot be fixed later.' },
          { type: 'workflow', workflow: 'assortment_planning', text: 'Open Seasonal assortment planning and compare manual with AI.', learn: 'AI does the analysis and the quantities. Choosing the product stays with the buyer.' },
          { type: 'stakeholder', stakeholder: 'sh_supplier', text: 'Find the Supplier meeting the buyers.', learn: 'A retailer makes nothing itself. Everything on the shelf starts with a supplier.' },
          { type: 'doc', doc: 'Purchase order', text: 'Turn on satellite view and catch a Purchase order on its way to the supplier.', learn: 'The purchase order is the binding commitment: item, quantity, cost and date.' },
          { type: 'role', role: 'dc_receiver', text: 'Find a Receiving Clerk in the Distribution Center.', learn: 'Inventory only exists for the company once it is counted and received into the system.' },
          { type: 'doc', doc: 'Goods received note', text: 'Catch a Goods received note leaving the dock.', learn: 'The goods received note proves what arrived. Finance needs it to pay the invoice.' },
          { type: 'workflow', workflow: 'forecast_replen', text: 'Open Demand forecasting and replenishment and compare manual with AI.', learn: 'The forecast decides how much each store gets. Machines handle the long tail better than people.' },
          { type: 'role', role: 'store_stock', text: 'Find the Stockroom Associate in the Flagship Store.', learn: 'The last 50 yards from stockroom to shelf are where availability is won or lost.' }
        ]
      },
      {
        id: 'click_to_doorstep',
        title: 'Follow an online order from click to doorstep',
        intro: 'A customer has just ordered a floor lamp online. Follow the order until it is delivered, and see what happens when it comes back.',
        xp: 140,
        steps: [
          { type: 'stakeholder', stakeholder: 'sh_online_customer', text: 'Find the Online Customer who placed the order.', learn: 'The online customer never enters the building. Every touch is a message, a parcel or a payment.' },
          { type: 'workflow', workflow: 'fraud_review', text: 'Open Online order fraud review and compare manual with AI.', learn: 'Fraud checks were among the first retail decisions handed to machines.' },
          { type: 'doc', doc: 'Pick list', text: 'Go to the Distribution Center and catch a Pick list in satellite view.', learn: 'Orders are batched into pick lists so one walk through the aisles serves many customers.' },
          { type: 'role', role: 'dc_packer', text: 'Find a Packer at a packing bench.', learn: 'Packing is the last check: the right item, protected, in the smallest carton that fits.' },
          { type: 'stakeholder', stakeholder: 'sh_driver', text: 'Find the Delivery Driver at the dock.', learn: 'Once the parcel is on the truck, the customer experience is in the hands of the carrier.' },
          { type: 'workflow', workflow: 'care_contacts', text: 'Open Customer care contact handling and compare manual with AI.', learn: 'Most contacts ask where an order is. AI agents now settle about half of them alone.' },
          { type: 'role', role: 'dc_returns', text: 'Find a Returns Processor at the returns bench.', learn: 'A return is not finished until the item is graded and back on sale or written off.' },
          { type: 'doc', doc: 'Refund confirmation', text: 'Catch a Refund confirmation going back to the customer.', learn: 'Fast refunds bring customers back. Slow ones create the next care contact.' }
        ]
      },
      {
        id: 'register_to_bank',
        title: 'Follow the money from the register to the bank',
        intro: 'A shopper pays for a basket in the flagship store. See how that sale is counted, checked and turned into cash and profit.',
        xp: 110,
        steps: [
          { type: 'stakeholder', stakeholder: 'sh_shopper', text: 'Find a Shopper browsing in the Flagship Store.', learn: 'Every sale in a store starts with someone walking in and finding what they came for.' },
          { type: 'role', role: 'store_cashier', text: 'Find a Cashier and Service Desk Associate at the checkout.', learn: 'The register is where inventory turns into money and where most errors and fraud show up.' },
          { type: 'doc', doc: 'End-of-day register report', text: 'Catch an End-of-day register report on its way to Finance.', learn: 'Every register is closed and counted daily so differences are caught while they are fresh.' },
          { type: 'stakeholder', stakeholder: 'sh_payment', text: 'Find the Payment Provider that settles the card sales.', learn: 'Card money arrives a day or two later, minus fees, and must be matched to the sales.' },
          { type: 'workflow', workflow: 'sales_recon', text: 'Open Daily sales and cash reconciliation and compare manual with AI.', learn: 'Matching is machine work. Explaining a missing deposit still takes a person and a phone.' },
          { type: 'workflow', workflow: 'business_review', text: 'Open the Weekly business review pack workflow in the Executive Office.', learn: 'Retail is run week by week: the Monday meeting turns the numbers into actions.' }
        ]
      }
    ],

    quiz: [
      { q: 'Where is most of the profit of a retailer decided?', options: ['At the checkout', 'In the buying decision', 'In the marketing campaign', 'On the delivery truck'], answer: 1, why: 'Cost price, quantity and assortment are fixed when the order is placed. Everything later can only protect that margin.' },
      { q: 'What is the open-to-buy?', options: ['The opening hours of a store', 'The budget still free to spend on inventory this season', 'A list of approved suppliers', 'The inventory set aside for promotions'], answer: 1, why: 'It is planned sales and target inventory minus what is already owned or on order, and it stops buyers from overbuying.' },
      { q: 'Which three documents must agree before a supplier invoice is paid?', options: ['Purchase order, goods received note and invoice', 'Quote, contract and invoice', 'Invoice, bank statement and receipt', 'Assortment plan, purchase order and bill of lading'], answer: 0, why: 'The three-way match checks that what was billed was both ordered and actually received.' },
      { q: 'Why does a retailer mark prices down at the end of a season?', options: ['To punish slow suppliers', 'To free the cash and space held by slow inventory', 'Because the law requires a sale', 'To raise the average selling price'], answer: 1, why: 'Old inventory blocks cash and shelf space for the new assortment, so it is cleared at the price that still earns the most.' },
      { q: 'What does shrink mean in retail?', options: ['Smaller pack sizes at the same price', 'Inventory lost to theft, damage and errors', 'A fall in the number of store visitors', 'A cut in staff hours'], answer: 1, why: 'Shrink is the gap between the inventory the books say exists and what is really there.' },
      { q: 'Who decides how much of each product a store receives each week?', options: ['The store manager alone', 'The supplier', 'Replenishment planning, working from the forecast', 'The parcel carrier'], answer: 2, why: 'Replenishment turns the demand forecast, shelf space and inventory on hand into an order for each store.' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
