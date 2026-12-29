/* Per-role extras for the retailer (Marlow & Finch): what each person says when the player shadows them,
   what is on their screen, what the position earns in Portugal and how many hours a week current AI could
   take off them. Format and rules: docs/DATA_EXTRA.md. */
(function (root) {
  root.ORGSIM_EXTRA = root.ORGSIM_EXTRA || {};
  root.ORGSIM_EXTRA['retailer'] = {
    roles: {
      ceo: {
        salary: [140000, 220000],
        about: 'I answer to the owners and the lenders for the whole company: which stores we open, remodel or close, and where the cash goes.',
        day: [
          'On Monday I read comparable store sales against last year before the business review starts.',
          'Later I walk the flagship store with the Director of Stores and talk to whoever is on the floor.',
          'The afternoon brings the calls only I can take: the bank about our seasonal credit line, a landlord, an owner.',
          'I end with the weekly complaint summary and the lease and remodel decisions waiting for my signature.'
        ],
        pain: 'The review pack reaches me minutes before the Monday meeting, so we spend the hour arguing about numbers instead of deciding.',
        tools: ['Weekly business review pack', 'Store sales dashboard', 'Outlook', 'Teams'],
        ai: { hours: 4, first: 'A review pack that lands on Sunday night with every variance already explained' }
      },
      cmo: {
        salary: [110000, 165000],
        about: 'I decide what goes on our shelves: the assortment, the suppliers we commit to and the margin we plan to make on them.',
        day: [
          'I read sell-through and markdown spend by category before I speak to anyone.',
          'Late morning I walk the sample room with the buying team and handle next season\'s product myself.',
          'Suppliers fill the afternoon: annual terms, cost prices, who earns more of our business.',
          'My day ends in sign-offs: the season buy summary, or an open-to-buy increase for patio furniture.'
        ],
        pain: 'To question one number in a season buy summary I have to ask for a new spreadsheet, so I sign off more on trust than I like.',
        tools: ['Season buy summary', 'Sell-through and markdown report', 'Excel', 'Outlook'],
        ai: { hours: 5, first: 'Sell-through, markdown and supplier margin briefings before each sign-off' }
      },
      coo: {
        salary: [110000, 170000],
        about: 'I run the stores, the distribution center and the supply chain: everything between a purchase order and a customer holding the product.',
        day: [
          'First I check orders shipped on time and store labor cost as a percent of sales.',
          'Then come one-to-ones with the Directors of Stores, Distribution and Supply Chain, back to back.',
          'Carriers take the early afternoon: parcel rates, pickup cutoffs and who let us down last week.',
          'Before I go home I approve warehouse overtime for the sale weekend and read any incident report from IT.'
        ],
        pain: 'Stores, warehouse and planning each report in their own format, so I hear about a late container when the shelf is already empty.',
        tools: ['Operations dashboard', 'Labor cost report', 'Carrier scorecards in Excel', 'Teams'],
        ai: { hours: 6, first: 'One daily brief across stores, warehouse and inbound, with late orders flagged' }
      },
      cco: {
        salary: [100000, 150000],
        about: 'I own how customers find us and how we treat them: the online store, customer care, marketing and the loyalty program.',
        day: [
          'I start with online conversion, average order value and loyalty sign-ups per store.',
          'Then I read satisfaction scores by contact reason, and a few real conversations behind the worst one.',
          'Midday is money: the Director of Marketing brings a campaign budget request and I push on the return.',
          'Late in the day I work on how our catalog appears in AI shopping assistants, which is new to all of us.'
        ],
        pain: 'Web analytics, care contacts and loyalty data sit in three tools, so tying a drop in conversion to its cause takes my team a week.',
        tools: ['Shopify analytics', 'Gorgias satisfaction report', 'Klaviyo', 'Outlook'],
        ai: { hours: 5, first: 'A weekly customer brief linking conversion, contact reasons and reviews' }
      },
      cfo: {
        salary: [115000, 175000],
        about: 'I look after cash and margin: how much inventory we can afford, what we owe suppliers and what the lenders see every quarter.',
        day: [
          'I check the cash position and inventory levels against our headroom before anything else.',
          'Mid-morning the Controller walks me through gross margin after markdowns and the supplier payment run.',
          'Afternoons are for cases: a lease review memo, or a new store whose payback I am paid to doubt.',
          'Near quarter end the lender covenant report takes over my evenings.'
        ],
        pain: 'The covenant report is rebuilt by hand from ledger exports each quarter, and I recheck every figure because one error costs us the bank\'s trust.',
        tools: ['NetSuite', 'Cash forecast in Excel', 'Lender covenant report', 'Outlook'],
        ai: { hours: 7, first: 'Covenant report and margin commentary drafted from the ledger for my review' }
      },
      cio: {
        salary: [105000, 160000],
        about: 'I decide what technology we run and when we dare to change it: registers, the online store, the warehouse system and now AI agents.',
        day: [
          'I read overnight uptime for the online store and the registers before my first coffee.',
          'Mornings go to the roadmap for the order management system with the Director of IT.',
          'Vendors get the afternoon, and right now that means the e-commerce platform renewal.',
          'I end on risk: payment security audit findings, the holiday change freeze and which AI pilot I can defend.'
        ],
        pain: 'Every team wants an AI pilot before the holiday freeze, and I weigh vendor claims against each other with no numbers of our own.',
        tools: ['Uptime dashboard', 'Order management roadmap', 'ServiceNow', 'Teams'],
        ai: { hours: 4, first: 'Vendor proposals and audit findings summarized against our own roadmap' }
      },
      store_head: {
        salary: [70000, 105000],
        about: 'I am responsible for every store we run: sales, labor budgets, shrink and the managers who lead them.',
        day: [
          'I compare sales per labor hour across the stores before the managers start calling.',
          'Then I set next week\'s labor budget for each store from the sales plan and send it out.',
          'Around midday I am on a sales floor somewhere, lately planning the layout change for the winter sale.',
          'I finish with approvals for seasonal headcount, the shrink reports and my store sales notes for Monday.'
        ],
        pain: 'I compare stores by pasting each manager\'s weekly numbers into one sheet, so a problem shows up a week after it started.',
        tools: ['Store performance dashboard', 'Labor budget workbook in Excel', 'Outlook', 'Teams'],
        ai: { hours: 7, first: 'Store-by-store sales notes and labor comparisons written from the week\'s data' }
      },
      store_manager: {
        salary: [32000, 46000],
        about: 'I run the flagship store: the team, the schedule, the cash and how the floor looks when the doors open.',
        day: [
          'I open with the morning huddle: what we sold yesterday and which promotions start today.',
          'Then I walk the floor with the display guide and fix whatever does not match it.',
          'Early afternoon I am in the back office building next week\'s schedule around the Saturday peak.',
          'I close by signing off the cash count with the cashier and approving shift swaps.'
        ],
        pain: 'I lose most of a day each week fitting availability from texts and paper notes into a spreadsheet, and Saturday still comes up short.',
        tools: ['Schedule spreadsheet in Excel', 'Store sales dashboard', 'Register back office', 'Outlook'],
        ai: { hours: 6, first: 'A draft weekly schedule built from forecast traffic, availability and labor rules' }
      },
      store_supervisor: {
        salary: [20000, 26000],
        about: 'I lead the associates on the floor: who covers bedding, kitchen and lighting, and whether prices and displays are right.',
        day: [
          'Before opening I assign zones and check the posted schedule against who actually showed up.',
          'On Thursdays I take the approved price change list and check that every shelf label was changed.',
          'During the day I coach on the floor, cover breaks at the service desk and build tables from the display guide.',
          'If the handheld flags an inventory variance, I count that shelf myself before we close.'
        ],
        pain: 'Price changes arrive as one long list, and I walk every aisle with it to find the labels that were not changed.',
        tools: ['Store handheld app', 'Approved price change list', 'Posted schedule', 'Store display guide'],
        ai: { hours: 5, first: 'Shelf label checks against the price change list and a zone plan for each shift' }
      },
      store_associate: {
        salary: [13000, 16500],
        about: 'I help shoppers find what fits their home, keep my zone full and tidy, and pick the store pickup orders.',
        day: [
          'I check my zone on the posted schedule, then refill the towel wall from the stockroom cart.',
          'Most of the day is shoppers: comparing mattress toppers, measuring, explaining what delivery costs.',
          'When someone buys a sofa, I book the home delivery on the booking screen while they wait.',
          'Between shoppers I pick store pickup orders and rebuild whatever the lunch rush took apart.'
        ],
        pain: 'When a shopper asks if we have an item, I leave to check the handheld and the stockroom, and some are gone when I come back.',
        tools: ['Store handheld app', 'Furniture delivery booking screen', 'Store pickup order list'],
        ai: { hours: 2, first: 'Inventory and delivery date answers on the handheld while I am with the shopper' }
      },
      store_cashier: {
        salary: [13000, 16000],
        about: 'I take payments, handle returns and pickups at the service desk, and my drawer has to balance when the day ends.',
        day: [
          'I count the cash drawer before opening and sign on to my register.',
          'Then it is baskets, card payments and loyalty sign-ups, with a self-checkout to rescue every so often.',
          'At the service desk I refund returns to the original card and hand over store pickup orders.',
          'After closing I count again and send the end-of-day register report to sales audit.'
        ],
        pain: 'A refund without a receipt means searching old transactions by date and amount while the line behind the shopper grows.',
        tools: ['Register', 'Self-checkout monitor', 'Loyalty sign-up screen'],
        ai: { hours: 4, first: 'Finding the original purchase for a return and filling in the end-of-day report' }
      },
      store_stock: {
        salary: [13000, 15500],
        about: 'I receive the overnight delivery, get it to the right aisle and keep the stockroom in an order where things can be found.',
        day: [
          'The truck from the distribution center comes first: I unload the roll cages and tick them off the manifest.',
          'Before opening I move the heavy pallets, such as boxed cookware, out to their aisles.',
          'Later I put overstock on the top racking and print shelf labels for new lines.',
          'Last thing I walk the aisles and report shelves that are empty although the system shows inventory.'
        ],
        pain: 'I check every cage against a paper manifest, and when a count is off nobody can say if it is the truck, the stockroom or the system.',
        tools: ['Handheld scanner', 'Store delivery manifest', 'Shelf label printer'],
        ai: { hours: 3, first: 'Manifest checks by scan, with shelf gaps sent straight to replenishment' }
      },
      store_lp: {
        salary: [20000, 27000],
        about: 'I investigate theft and refund fraud in the store and work out whether an incident is a crime, a mistake or a training gap.',
        day: [
          'I brief the morning huddle on anyone we should watch for, then tag high-value small appliances.',
          'When a self-checkout alert comes in, I pull the video and the register log for that minute.',
          'Once the lunch rush is over I go through the refund exception report from sales audit, register by register.',
          'I end by writing incident reports and asking replenishment to correct the count after a confirmed theft.'
        ],
        pain: 'Finding the right two minutes of footage takes hours, so I only open the cases with the biggest losses.',
        tools: ['Camera video system', 'Register transaction log', 'Incident report template', 'Outlook'],
        ai: { hours: 8, first: 'Video matched to the register transaction and the case file started for me' }
      },
      dc_head: {
        salary: [58000, 82000],
        about: 'I run the distribution center: what it costs to ship an order, how fast goods go from dock to shelf and how many people it takes.',
        day: [
          'I read the share of orders shipped on time and the dock-to-stock report from the night shift.',
          'Mid-morning is the dock schedule review with the shift managers and inbound logistics.',
          'In the afternoon I compare carriers on cost per parcel and go through furniture damage claims.',
          'Before I leave I plan labor: extra shifts for the sale weekend, and whether picking robots deserve a trial.'
        ],
        pain: 'Comparing two carriers means lining up invoices, claims and scan data by hand, so I do it twice a year when it should be monthly.',
        tools: ['Manhattan Active Warehouse Management', 'Carrier cost workbook in Excel', 'Outlook', 'Teams'],
        ai: { hours: 8, first: 'Carrier cost, damage and on-time comparisons refreshed every week' }
      },
      dc_shift_mgr: {
        salary: [26000, 36000],
        about: 'I run a shift on the warehouse floor: I decide what gets picked next and move people to wherever the work is piling up.',
        day: [
          'I take the handover briefing, then release the first wave of online orders to the pickers.',
          'Through the shift I watch pick rates per hour and move packers to returns when that bench backs up.',
          'When a picker reports an empty location, I chase the short pick and tell customer care what is missing.',
          'Before handover I get tonight\'s store replenishment order picked and write up dock-to-stock times.'
        ],
        pain: 'I build each wave by eye from the order list and the carrier cutoffs, and one bad guess leaves pickers idle while a truck waits.',
        tools: ['Manhattan Active Warehouse Management', 'Shift dashboard', 'Handheld scanner'],
        ai: { hours: 5, first: 'Pick waves batched by due time, zone and carrier cutoff without my sorting' }
      },
      dc_shipping: {
        salary: [20000, 27000],
        about: 'I get every parcel and pallet out of the building on the right truck, and I find the ones that go missing afterward.',
        day: [
          'I book the evening pickups with the carriers once I can see how many parcels are staged.',
          'Late morning I plan the truck load for tonight\'s store delivery and print its manifest.',
          'Afternoons go to trace requests from customer care: parcels with no scan, or delivered but not received.',
          'At pickup I hand the driver the carrier manifest, then file damage claims until the day ends.'
        ],
        pain: 'Every trace means logging in to a different carrier site or waiting on hold, while customer care asks again about the same parcel.',
        tools: ['Carrier booking portals', 'Manhattan Active Warehouse Management', 'Outlook', 'Excel'],
        ai: { hours: 10, first: 'Parcel traces and proof of delivery pulled from every carrier automatically' }
      },
      dc_receiver: {
        salary: [14000, 18000],
        about: 'I check in every supplier delivery: I count it, note what is short or damaged and sign only for what really arrived.',
        day: [
          'I look at the inbound delivery schedule to see which trucks are booked on which dock door.',
          'When a truck backs in, I take the bill of lading, find the purchase order and count the pallets.',
          'I open sample cartons, photograph any damage and write it on the delivery receipt before I sign.',
          'Then I key the receipt into the warehouse system, label the pallets and report anything short.'
        ],
        pain: 'I count by hand against a paper packing list and key it in afterward, so a delivery can sit on the dock a day before it is sellable.',
        tools: ['Manhattan Active Warehouse Management', 'Handheld scanner', 'Dock appointment sheet'],
        ai: { hours: 6, first: 'Matching each delivery to its purchase order and drafting the discrepancy report' }
      },
      dc_picker: {
        salary: [13500, 16500],
        about: 'I pick what customers and stores ordered, scan every item and get the totes to packing before the carrier cutoff.',
        day: [
          'I pick up my scanner and the first pick list of online orders from the shift manager.',
          'Most of the shift I walk the aisles, scanning each item into its tote and taking full totes to packing.',
          'Something bulky, like a boxed floor lamp, means a separate trip to the bulk aisle.',
          'Later I build the roll cages for the flagship store and put away pallets between waves.'
        ],
        pain: 'I walk the same aisles again and again because orders are not grouped, and an empty location means stopping to find the shift manager.',
        tools: ['Handheld scanner', 'Printed pick list', 'Putaway task list'],
        ai: { hours: 3, first: 'Pick lists grouped into one walking route, with empty locations reported by scan' }
      },
      dc_packer: {
        salary: [13000, 16000],
        about: 'I pack each order so it arrives in one piece: the right carton, enough protection and the right label on the outside.',
        day: [
          'Totes arrive from the pickers and I check each item against the packing slip.',
          'I choose a carton, wrap the fragile pieces in paper fill and close the parcel.',
          'Then I weigh it, print the carrier label and put the parcel in the staging lane for that carrier.',
          'Mirrors and other white-glove pieces take longer, so I wrap those after the main wave.'
        ],
        pain: 'I pick cartons by eye and look up the carrier on a rate card, so too often I ship a box that is half air.',
        tools: ['Packing station screen', 'Carrier label printer', 'Parcel scale'],
        ai: { hours: 4, first: 'Carton size, carrier and label chosen for each order before it reaches my bench' }
      },
      dc_returns: {
        salary: [13500, 17000],
        about: 'I open every returned parcel, decide whether the item can be sold again and release the customer\'s refund.',
        day: [
          'The carrier drops the returned parcels and I match each one to its return authorization.',
          'I inspect the item and grade it: back to stock, outlet or waste.',
          'Before lunch I key in the morning\'s inspection results and release those refunds to the card.',
          'Afternoons I relabel what can be resold and photograph repeated defects for the sourcing team.'
        ],
        pain: 'Many parcels arrive without their return number, so I search for the order by name or postal code before I can inspect anything.',
        tools: ['Returns bench terminal', 'Order lookup screen', 'Label printer'],
        ai: { hours: 7, first: 'A parcel scan that opens the order, the return reason and a proposed grade' }
      },
      ecom_head: {
        salary: [70000, 105000],
        about: 'I run the online store and customer care, and I decide how much of the work we hand to AI agents and how much stays with people.',
        day: [
          'I open with online sales, conversion and return rate, then contacts per order against our target.',
          'On Tuesdays I chair the weekly online sales meeting with site merchandising and marketing.',
          'With the care manager I go through the contact reason report and what the AI agent may settle alone.',
          'Later I plan care staffing for the next sale weekend and write my online sales notes for the Monday pack.'
        ],
        pain: 'I staff care for a sale weekend from last year\'s volumes and a guess, and I find out on Saturday whether I was right.',
        tools: ['Shopify analytics', 'Gorgias dashboards', 'Excel', 'Teams'],
        ai: { hours: 7, first: 'Contact volume forecasts for sale weekends and the weekly online sales notes' }
      },
      ecom_care_mgr: {
        salary: [32000, 46000],
        about: 'I lead the customer care team: service levels, quality, what a representative may refund and what the help articles say.',
        day: [
          'I run the contact queue stand-up and move people between chat, email and phone.',
          'Mid-morning I approve the goodwill refunds my senior representatives sent up.',
          'In the afternoon I listen to calls for the quality review and coach one representative on what I heard.',
          'I end on upkeep: help articles after a policy change, new offer codes, the weekly contact reason report.'
        ],
        pain: 'I can listen to maybe twenty contacts a week out of thousands, so my quality scores rest on a sample too small to trust.',
        tools: ['Gorgias helpdesk', 'Queue and service level dashboard', 'Help center editor', 'Teams'],
        ai: { hours: 9, first: 'Every conversation scored for quality, not only the twenty I can listen to' }
      },
      ecom_care_sr: {
        salary: [18000, 24000],
        about: 'I take the contacts nobody else can settle: damaged furniture, double charges and online orders held as possible fraud.',
        day: [
          'I clear the held orders first, comparing billing, delivery and card details before the next pick wave.',
          'Then the escalations: a sofa delivered damaged, a dinnerware set that arrived in pieces.',
          'Later I review the conversations the AI agent handed over as unclear and note what confused it.',
          'I finish with write-ups: chargeback evidence for sales audit, recurring product faults for the buyers.'
        ],
        pain: 'For each held order I search the customer\'s history, address and email by hand, then wait a day for them to answer the phone.',
        tools: ['Gorgias helpdesk', 'Shopify order admin', 'Held order queue', 'Outlook'],
        ai: { hours: 11, first: 'Held orders scored on arrival, leaving only the gray zone for me to call' }
      },
      ecom_care_rep: {
        salary: [14000, 18000],
        about: 'I answer customers by chat, email and phone: where the order is, how to send it back and when the refund will arrive.',
        day: [
          'I log in to the chat queue, and the first question is almost always where an order is.',
          'For each one I find the order, open the carrier site in another tab and read the tracking.',
          'Around midday I work email: return requests, address changes, parcels marked delivered that never came.',
          'The phone fills the afternoon, mostly delivery options for furniture and refunds I can issue myself.'
        ],
        pain: 'About half my contacts ask where an order is, and each answer takes four screens and a carrier website to put together.',
        tools: ['Gorgias helpdesk', 'Shopify order admin', 'Carrier tracking sites', 'Softphone'],
        ai: { hours: 16, first: 'Order status, address change and simple refund contacts answered end to end' }
      },
      ecom_site_merch: {
        salary: [26000, 38000],
        about: 'I decide what the online store shows first: the homepage, the order of every category page and what a search brings up.',
        day: [
          'I check that yesterday\'s price updates and sale badges went live the way pricing sent them.',
          'Then I reorder category pages by sell-through and inventory, starting with bedding.',
          'Midday I approve draft listings from the content team and schedule banners for the next launch.',
          'On Fridays I read the searches that returned nothing and send the featured product list to CRM.'
        ],
        pain: 'I rank category pages by hand from a sell-through export, and the order is stale the moment a bestseller sells out.',
        tools: ['Shopify admin', 'Site search report', 'Sell-through export in Excel', 'Akeneo Product Cloud'],
        ai: { hours: 10, first: 'Category pages ranked by sell-through and inventory, and no-result searches fixed' }
      },
      ecom_content: {
        salary: [19000, 27000],
        about: 'I turn a supplier\'s spreadsheet and photos into a product page a customer can trust: title, description, sizes, images.',
        day: [
          'I pick up the new item setup forms from the assistant buyers and sort them by launch date.',
          'For each product I copy sizes, materials and care details from the supplier sheet and write the copy.',
          'Photos come next: I crop and color-correct them, write alt text and map products to marketplace categories.',
          'I send draft listings to the site merchandiser and fix the pages customer care says are wrong.'
        ],
        pain: 'Each product has 30 or more attributes that I copy by hand from supplier sheets, and no two sheets are laid out the same.',
        tools: ['Akeneo Product Cloud', 'Supplier data sheets in Excel', 'Adobe Photoshop', 'Shopify admin'],
        ai: { hours: 15, first: 'Supplier sheets read into complete draft listings: copy, attributes and alt text' }
      },
      ecom_intern: {
        salary: [13000, 15500],
        about: 'I am learning how an online store is run, and I do the checks that keep product pages clean while I learn.',
        day: [
          'I open yesterday\'s new product pages and check each one for broken images.',
          'Then I write alt text for product photos, a few hundred on a normal day.',
          'Twice a week I sit with a customer care representative on live chat and listen.',
          'On Fridays I compile the list of products with no reviews for the site merchandiser.'
        ],
        pain: 'Writing alt text means describing the same white duvet cover from five angles, hundreds of times a week.',
        tools: ['Shopify admin', 'Akeneo Product Cloud', 'Excel'],
        ai: { hours: 12, first: 'Alt text for every product photo and automatic checks for broken images' }
      },
      merch_head: {
        salary: [75000, 110000],
        about: 'I lead buying, planning and pricing, and I sign every assortment plan, markdown list and new supplier agreement.',
        day: [
          'Monday begins with the sales meeting, where each buyer explains last week in their category.',
          'I spend late mornings on assortment plans, usually telling a buyer there are too many options.',
          'Tuesday is the markdown meeting: I approve the proposal against the budget I agreed with Finance.',
          'In between I sign supply agreements and write the category commentary for the business review.'
        ],
        pain: 'I approve markdowns and assortments from lists of hundreds of lines, and nothing shows me which twenty deserve an argument.',
        tools: ['Assortment plan workbooks', 'Markdown proposal in Excel', 'Outlook', 'Teams'],
        ai: { hours: 6, first: 'Plans and markdown lists that arrive with the outliers and their margin effect marked' }
      },
      merch_dmm: {
        salary: [50000, 72000],
        about: 'I manage the buyers of one division, bedding and cookware among them, and I own its margin and its price ladder.',
        day: [
          'I check last week\'s sales for my division and work out which buyer needs help.',
          'Most mornings I am in the sample room judging quality, this month on the new bedding line.',
          'Afternoons I negotiate: a supplier wants a cost increase after freight went up, and I want it back.',
          'Late in the day I approve purchase orders above the buyer limit and prepare an assistant buyer for a meeting.'
        ],
        pain: 'Before each negotiation I rebuild the supplier\'s record from old emails and three reports: costs, late deliveries, quality claims.',
        tools: ['NetSuite purchase orders', 'Division sales report', 'Excel', 'Outlook'],
        ai: { hours: 5, first: 'A supplier brief before each negotiation: cost history, delivery record and claims' }
      },
      merch_buyer: {
        salary: [32000, 48000],
        about: 'I choose the products for my category, pick the suppliers and negotiate the cost. If it does not sell, that is on me.',
        day: [
          'I read the sell-through report from the planner to see what sold and what is stuck.',
          'Mornings are for product: samples, supplier quotes side by side, the lighting line for spring.',
          'In the afternoon I meet suppliers, or agree items and funding for a promotion with marketing.',
          'Last come the queries: a cost change from the purchase order coordinator, a price difference from payables.'
        ],
        pain: 'In planning season I spend weeks in spreadsheets working out quantities, which leaves too little time to look at product.',
        tools: ['Assortment plan in Excel', 'Supplier quotes', 'Outlook', 'Competitor websites'],
        ai: { hours: 7, first: 'Sales analysis by attribute and price point, with buy quantities proposed' }
      },
      merch_asst_buyer: {
        salary: [20000, 28000],
        about: 'I do the groundwork behind my buyer: I set up every new product, log samples and chase suppliers for what is missing.',
        day: [
          'I open the product data sheets suppliers sent overnight and start setting up the new items.',
          'Each one needs cost, barcode and dimensions keyed in before the setup form goes to the content team.',
          'I log the samples that arrived and update the launch calendar for the patio furniture line.',
          'When receiving reports a short delivery, I raise the claim with the supplier and keep chasing it.'
        ],
        pain: 'Every supplier sends product data in its own layout, so I retype costs, barcodes and dimensions line by line for each new item.',
        tools: ['NetSuite item setup', 'Supplier data sheets in Excel', 'Outlook', 'Launch calendar'],
        ai: { hours: 12, first: 'New items set up straight from supplier data sheets, with missing fields flagged' }
      },
      merch_planner: {
        salary: [30000, 44000],
        about: 'I keep the money side of the assortment honest: how much each category may buy, and how many of each item by store cluster.',
        day: [
          'On Monday I prepare the sales and inventory pack before the sales meeting starts.',
          'Then I update the open-to-buy: a strong week in home textiles frees budget, a weak one takes it back.',
          'Afternoons I calculate buy quantities by store cluster for new lines and reforecast the season.',
          'I close the week with the slow seller report for pricing and the sell-through report for the buyers.'
        ],
        pain: 'I rebuild the same exports into the same spreadsheets every Monday, and any question they cannot answer waits a week in the data queue.',
        tools: ['Open-to-buy workbook in Excel', 'NetSuite sales and inventory reports', 'PowerPoint', 'Outlook'],
        ai: { hours: 10, first: 'The Monday sales and inventory pack and a first cut of buy quantities by cluster' }
      },
      merch_pricing: {
        salary: [24000, 34000],
        about: 'I work out which prices to cut, by how much and when, and I make sure every sale price we advertise is legal.',
        day: [
          'I start from the planner\'s slow seller report and pull inventory and weeks of supply by item.',
          'I pick the items to mark down, model the margin cost and build the proposal for the markdown meeting.',
          'Once it is approved, I key the new prices for registers and online so they take effect Thursday.',
          'In quieter hours I check competitor prices on key kitchen items and the compare-at prices on sale pages.'
        ],
        pain: 'I choose 20, 30 or 50 percent off by rule of thumb for hundreds of items, because there is no time to model each one.',
        tools: ['Markdown workbook in Excel', 'NetSuite price lists', 'Competitor websites', 'Outlook'],
        ai: { hours: 11, first: 'Markdown depth and timing recommended per item and store group' }
      },
      merch_sourcing: {
        salary: [28000, 40000],
        about: 'I decide whether a factory and a product are safe to buy from: audits, test certificates and the file we show the authorities.',
        day: [
          'I check which supplier documents came in overnight and which ones I have to chase again.',
          'Mornings I read factory audits and test reports, such as flammability for an upholstered chair.',
          'When a file is complete, I approve the supplier and send the vendor setup request to accounts payable.',
          'If the consumer agency asks about a product, I drop the rest and assemble its compliance file.'
        ],
        pain: 'Onboarding one supplier takes six to eight weeks of chasing documents, and I track certificate expiry dates by hand in a spreadsheet.',
        tools: ['Supplier compliance folders', 'Certificate tracker in Excel', 'Outlook', 'Sanctions screening site'],
        ai: { hours: 9, first: 'Audit and test reports checked for scope and expiry, with supplier reminders sent' }
      },
      mkt_head: {
        salary: [60000, 85000],
        about: 'I decide where the marketing money goes and what the brand looks like in campaigns, in stores and in the inbox.',
        day: [
          'I look at return on ad spend by channel and the results of yesterday\'s email.',
          'Mid-morning is creative review: I approve or send back the proofs from design and CRM.',
          'Afternoons I agree the promotions calendar with Merchandising, or brief the agency on a store opening.',
          'I end on the budget, splitting media between paid social, search and print for next month.'
        ],
        pain: 'I split the media budget from last month\'s channel reports, and none of them shows what a promotion earned after cannibalized sales.',
        tools: ['Marketing performance dashboard', 'Promotions calendar', 'PowerPoint', 'Outlook'],
        ai: { hours: 5, first: 'Channel and promotion results explained in one readout each month' }
      },
      mkt_campaign_mgr: {
        salary: [35000, 50000],
        about: 'I plan each promotion and campaign from idea to launch: the offer, the items, the timeline and what the stores are told.',
        day: [
          'I check how last week\'s promotion sold against its forecast.',
          'Mornings I agree items and discount depth with the buyers and write the campaign brief.',
          'Once assets come back, I check each one against the promotion list: price, end date, legal line.',
          'Before a launch I send the promotions calendar to supply planning and the promotion brief to the stores.'
        ],
        pain: 'To plan an offer I dig through old spreadsheets for what ran last year, and I still end up guessing the uplift.',
        tools: ['Promotions calendar in Excel', 'Campaign timeline board', 'Outlook', 'Teams'],
        ai: { hours: 7, first: 'Past promotions scored for true uplift and each new offer simulated before I commit' }
      },
      mkt_crm: {
        salary: [27000, 39000],
        about: 'I run the email and text messages of the loyalty program: who gets what, when, and whether they agreed to hear from us.',
        day: [
          'Early in the week I export customer lists and cut the segments for Thursday\'s loyalty email.',
          'I build the email around the featured product list and write three subject lines to test.',
          'Wednesday I send the proof for approval, check consent flags and pass the offer codes to customer care.',
          'After the send I report opens, clicks and revenue per email, then tune the win-back flow.'
        ],
        pain: 'I only have time to build two segments, so someone who just bought a sofa gets the same sofa email as everyone else.',
        tools: ['Klaviyo', 'Customer list exports in Excel', 'Outlook'],
        ai: { hours: 8, first: 'Segments, product picks and subject lines proposed for each weekly send' }
      },
      mkt_designer: {
        salary: [19000, 28000],
        about: 'I design how a campaign looks, from the key visual to the shelf sign, and I make every file that carries it.',
        day: [
          'I read the campaign brief and the copy deck, then sketch the key visual.',
          'Once the proof is approved, I adapt it into 40 or more banner, email and social formats.',
          'Afternoons I lay out store pieces: the window poster, shelf signs for a three-for-two offer.',
          'Before the deadline I send the web banner pack to the site team and the artwork to the printer.'
        ],
        pain: 'I spend days resizing one approved visual into dozens of formats, and one wrong price on a poster means a reprint.',
        tools: ['Adobe Photoshop', 'Adobe InDesign', 'Canva', 'Outlook'],
        ai: { hours: 9, first: 'Format variants of the approved key visual, with prices checked against the list' }
      },
      mkt_content: {
        salary: [18500, 26500],
        about: 'I write and film what we post: social captions, blog posts, short videos and the copy deck for each campaign.',
        day: [
          'I answer the comments that came in overnight, complaints before compliments.',
          'Mornings I write: a week of captions on small-space living, or the blog post for the patio line.',
          'Afternoons I film in the store, lately a short video on how to layer bedding.',
          'Then I schedule the posts and finish the copy deck the designer is waiting for.'
        ],
        pain: 'Each campaign needs the same message rewritten for email, web, ads, social and store signs, and I write every version myself.',
        tools: ['Social media scheduler', 'Copy deck in Word', 'Canva', 'Instagram and TikTok'],
        ai: { hours: 11, first: 'Copy variants per channel from one brief, and first drafts of comment replies' }
      },
      mkt_perf: {
        salary: [28000, 42000],
        about: 'I spend the paid media budget on search, shopping and social ads, and I am judged on what each new customer costs us.',
        day: [
          'I check overnight spend and pause ads for products that went out of stock.',
          'Then the product feed: which items the ad platforms disapproved, and why.',
          'Around midday I review cost per new customer by campaign and move budget toward what works.',
          'Afternoons I set up creative tests, this month for the bedding category.'
        ],
        pain: 'Inventory changes faster than my bids, so most mornings I find yesterday\'s budget spent on products we could not ship.',
        tools: ['Google Ads', 'Meta Ads Manager', 'Product feed manager', 'Excel'],
        ai: { hours: 10, first: 'Bids and budgets that follow inventory, and feed disapprovals fixed overnight' }
      },
      mkt_vm: {
        salary: [23000, 33000],
        about: 'I decide how product is shown in every store: the windows, the promotion tables and the guide the stores build from.',
        day: [
          'I start with my hands: choosing props and building a model bedroom or the fall table setting.',
          'When it looks right, I photograph it and draw the layout for the front-of-store tables.',
          'Then I write the display guide for the next window and send it to the store supervisors.',
          'I end by going through the photos stores send back and marking what does not match the guide.'
        ],
        pain: 'Every store sends back photos of every display, and I compare each one with the guide by eye, long after the promotion started.',
        tools: ['Store display guide in InDesign', 'Store photo folder', 'Floor plan drawings', 'Teams'],
        ai: { hours: 6, first: 'Store photos compared with the display guide, with only the mismatches sent to me' }
      },
      supply_head: {
        salary: [65000, 95000],
        about: 'I am accountable for product being on the shelf without drowning the company in inventory, from supplier order to store delivery.',
        day: [
          'I check on-shelf availability against the 96% target and yesterday\'s inbound delays.',
          'Mid-morning I review on-time delivery for our top suppliers with the purchase order team.',
          'Afternoons bring trade-offs with Finance: inventory targets for the holiday peak, air freight or not.',
          'Once a month I chair the sales and operations planning meeting.'
        ],
        pain: 'I learn a holiday container is late from an email chain, days after we could still have chosen air freight at a fair price.',
        tools: ['Availability dashboard', 'Supplier scorecards in Excel', 'Outlook', 'Teams'],
        ai: { hours: 6, first: 'Late-order alerts with the options and their cost laid out for a decision' }
      },
      supply_planning_mgr: {
        salary: [42000, 60000],
        about: 'I lead the planners and replenishment analysts: I set the service levels and approve the orders above their limit.',
        day: [
          'I review forecast accuracy by category and pick the misses worth a conversation.',
          'Then approvals: order proposals above the planner limit, checked against the inventory budget.',
          'Later I sit with a planner on a promotion forecast that missed and what to change next time.',
          'I end by setting safety stock rules for new stores and rebalancing the categories each planner covers.'
        ],
        pain: 'An order proposal reaches me as a number with no reasoning, so I rebuild the planner\'s logic before I can approve it.',
        tools: ['Forecast accuracy report', 'Order proposals in NetSuite', 'Excel', 'Teams'],
        ai: { hours: 7, first: 'Order proposals that arrive with the forecast, the reasoning and the risk spelled out' }
      },
      supply_planner: {
        salary: [28000, 40000],
        about: 'I forecast what we will sell, item by item and week by week, and I flag where we will run out or sit on too much.',
        day: [
          'After the weekly forecast run I open the exceptions list and work the biggest misses first.',
          'I add promotion uplift from the promotions calendar and adjust for the holiday weekend.',
          'For new items I build a launch forecast from similar products in the approved assortment plan.',
          'I send the demand forecast to replenishment and the availability report to the merchandise planner.'
        ],
        pain: 'I can only look at the top sellers by hand, so the long tail of items runs out or piles up without anyone noticing.',
        tools: ['Forecast workbook in Excel', 'NetSuite sales and inventory reports', 'Promotions calendar', 'Teams'],
        ai: { hours: 10, first: 'A baseline forecast for every item and store, leaving me only the exceptions' }
      },
      supply_replen: {
        salary: [20000, 28000],
        about: 'I decide what each store gets on its next delivery and what we need to buy so the warehouse can keep supplying it.',
        day: [
          'I review the store order proposals for my categories, kitchen first.',
          'I work through the shelf gap reports from the stores and correct the minimums that caused them.',
          'By early afternoon the store replenishment order goes to the warehouse to be picked tonight.',
          'Then I send supplier order proposals to the purchase order desk and rebalance stock with the online store.'
        ],
        pain: 'I work out store orders from minimums, pack sizes and delivery days in a spreadsheet, then key every line into the inventory system.',
        tools: ['Store order workbook in Excel', 'NetSuite inventory', 'Shelf gap reports', 'Outlook'],
        ai: { hours: 11, first: 'Store and supplier orders calculated and released inside limits I set' }
      },
      supply_po: {
        salary: [18500, 25500],
        about: 'I turn approved order proposals into purchase orders and follow each one until the goods are received in full.',
        day: [
          'I raise the purchase orders approved yesterday and email them to the suppliers.',
          'Then I chase overdue confirmations and compare each one with the order, line by line.',
          'When a supplier changes a cost, I send the buyer a cost change request and hold the order.',
          'I end by updating arrival dates and closing the orders the dock received in full.'
        ],
        pain: 'I live in my inbox, comparing supplier confirmations with orders line by line and retyping arrival dates every time one moves.',
        tools: ['NetSuite purchase orders', 'Outlook', 'Open order tracker in Excel'],
        ai: { hours: 13, first: 'Supplier confirmations read and compared, with only the changed lines shown to me' }
      },
      supply_logistics: {
        salary: [21000, 29500],
        about: 'I bring the goods from the port or the supplier to our dock: containers, customs papers, forwarders and dock appointments.',
        day: [
          'I check where every vessel and container is and which ones slipped overnight.',
          'For anything late I send a delay alert to the demand planner with the new date.',
          'Midday I book containers from the port and dock appointments for next week\'s supplier deliveries.',
          'Afternoons I check customs paperwork and compare freight quotes from the forwarders.'
        ],
        pain: 'I track each vessel on a different carrier site and learn about a delay from a forwarder\'s email, usually days after it happened.',
        tools: ['Carrier and forwarder tracking sites', 'Inbound delivery schedule in Excel', 'Outlook', 'Customs document folder'],
        ai: { hours: 9, first: 'Arrival dates updated from vessel tracking, with delay alerts sent for me' }
      },
      supply_intern: {
        salary: [13000, 16000],
        about: 'I support the planners with the upkeep nobody has time for: lead times, late orders and the weekly charts.',
        day: [
          'I go through the open purchase orders and list the ones past their ship date.',
          'Then I update the supplier lead time table from the latest deliveries.',
          'On forecast day I sit next to a demand planner in the review and ask why numbers changed.',
          'Before the weekend I build the chart of weeks of supply by category.'
        ],
        pain: 'I check hundreds of open orders one at a time against their ship dates, and the list is out of date by the time I send it.',
        tools: ['Excel', 'NetSuite purchase orders', 'PowerPoint'],
        ai: { hours: 12, first: 'Late order lists and the lead time table kept current without anyone typing' }
      },
      fin_head: {
        salary: [60000, 88000],
        about: 'I am responsible for the books: the month-end close, the inventory valuation, the tax filings and every payment that leaves.',
        day: [
          'I check gross margin by category against the plan and anything odd in yesterday\'s postings.',
          'Before the payment run goes to the bank, I review the proposal from accounts payable and approve it.',
          'Around month end I live in the close: inventory valuation, the shrink reserve, the accruals.',
          'I finish with the outside world: auditor questions on supplier rebates, the quarterly sales tax return.'
        ],
        pain: 'At month end I review the close line by line in spreadsheets, and on day five I find the errors that were made on day one.',
        tools: ['NetSuite', 'Close checklist in Excel', 'Payment run proposal', 'Outlook'],
        ai: { hours: 7, first: 'Close reviews that flag unusual entries and draft answers to auditor questions' }
      },
      fin_mgr: {
        salary: [40000, 58000],
        about: 'I run the daily machinery of finance: payables, sales audit and payroll, and the controls that keep money from leaking.',
        day: [
          'I clear the queue of invoices on hold for price differences, or push the buyers who are sitting on them.',
          'I look at last week\'s store cash differences with the sales audit analyst.',
          'Before approval I check the payment run file and new vendor records for duplicate bank accounts.',
          'Toward month end I rotate duties in the payables team so the close has cover.'
        ],
        pain: 'I check the payment run and new vendor records by eye, because a duplicate bank account is how a fraud would get through.',
        tools: ['NetSuite payables', 'Invoice hold queue', 'Excel', 'Teams'],
        ai: { hours: 8, first: 'Payment run and vendor record checks, with duplicates and anomalies flagged' }
      },
      fin_accountant: {
        salary: [27000, 38000],
        about: 'I keep the general ledger right: reconciliations, accruals, rebates and the journals that turn store activity into accounts.',
        day: [
          'I review the daily sales journal from sales audit and post it.',
          'Mid-morning I reconcile the main bank account, ticking off deposits and payment runs.',
          'Afternoons I work on accruals for goods received but not invoiced and on supplier rebates earned.',
          'After store counts I prepare the inventory journal, and monthly I reconcile gift card balances.'
        ],
        pain: 'I match bank lines to ledger entries one by one, and a single unexplained difference can hold up the close for a day.',
        tools: ['NetSuite general ledger', 'Bank portal', 'Reconciliation workbooks in Excel', 'Outlook'],
        ai: { hours: 11, first: 'Bank and gift card reconciliations matched automatically, leaving the breaks' }
      },
      fin_fpa: {
        salary: [36000, 52000],
        about: 'I explain where the margin went and what next season can afford: the forecast, the open-to-buy budget and the cash plan.',
        day: [
          'First thing Monday I build the weekly sales and margin report by category for the strategy analyst.',
          'Then come the why questions, such as why bedding margin fell after the sale.',
          'Afternoons I model: the profit of a store whose lease is up, or cash for the holiday buying season.',
          'After each reforecast I reset the open-to-buy budget and send it to the merchandise planners.'
        ],
        pain: 'I spend Monday morning pulling the same numbers from the ledger and the sales system before I can start explaining them.',
        tools: ['Excel', 'NetSuite', 'PowerPoint', 'Outlook'],
        ai: { hours: 10, first: 'The weekly sales and margin report with a first draft of the variance commentary' }
      },
      fin_ap: {
        salary: [18000, 25000],
        about: 'I make sure we pay suppliers what we owe and nothing more: every invoice matched to its order and its goods received note.',
        day: [
          'I open the invoice inbox and key in supplier, number, lines and amounts.',
          'For each invoice I find the purchase order and the goods received note and compare all three.',
          'When a price does not match, I send the buyer a price difference query and put the invoice on hold.',
          'Before the weekly payment run I prepare the proposal for the Controller and answer suppliers asking about their money.'
        ],
        pain: 'A third of invoices differ from the order on price or quantity, and each one sits in somebody\'s inbox for days while I chase.',
        tools: ['NetSuite payables', 'Invoice inbox in Outlook', 'Excel'],
        ai: { hours: 14, first: 'Invoices read and three-way matched, with clean ones posted untouched' }
      },
      fin_sales_audit: {
        salary: [19000, 26500],
        about: 'I prove that every sale became money in the bank: registers, card settlements, deposits and refunds, store by store.',
        day: [
          'I collect last night\'s end-of-day register reports and download the card settlement files.',
          'I match sales to settlements and bank deposits by store and payment type.',
          'When a register or a deposit is off, I send the store manager a cash difference query.',
          'In the afternoon I post the daily sales journal, then gather evidence for any chargeback notice.'
        ],
        pain: 'I find a cash difference days after the fact, when nobody at the store remembers what happened at that register.',
        tools: ['Settlement matching workbook in Excel', 'Payment provider portal', 'NetSuite', 'Outlook'],
        ai: { hours: 12, first: 'Every transaction matched to its settlement and bank line overnight' }
      },
      fin_payroll: {
        salary: [20000, 28500],
        about: 'I make sure everyone is paid correctly and on time, from store associates on changing shifts to seasonal warehouse hires.',
        day: [
          'I load the approved timesheets from the stores and look for hours that cannot be right.',
          'I check overtime and holiday premiums for the warehouse shifts line by line.',
          'New hire forms from HR come next: seasonal staff must be set up before the cutoff.',
          'On pay run day I reconcile payroll totals to the bank file, and I answer pay questions all week.'
        ],
        pain: 'Before every cutoff I chase late timesheets and retype new hire details from forms into the payroll system.',
        tools: ['Payroll system', 'Approved timesheets', 'Excel', 'Outlook'],
        ai: { hours: 9, first: 'Timesheet checks and new hire setup from the forms, with odd hours flagged' }
      },
      it_head: {
        salary: [75000, 110000],
        about: 'I keep the registers, the online store and the warehouse system running and secure, and I decide what the team builds next.',
        day: [
          'I check overnight incidents and the uptime of the online store and the registers.',
          'Mid-morning I prioritize the backlog with E-commerce and Supply Chain, who both want to be first.',
          'In the afternoon I approve release requests, hardware orders and admin access to finance and payment systems.',
          'I end on the calendar: payment security audit actions and the change freeze before the holiday peak.'
        ],
        pain: 'Every access request and release approval reaches me without context, so I ask the same three questions before each yes.',
        tools: ['ServiceNow', 'Uptime dashboard', 'GitHub', 'Teams'],
        ai: { hours: 5, first: 'Approval requests that arrive with the risk, the history and the audit rule attached' }
      },
      it_eng_mgr: {
        salary: [60000, 86000],
        about: 'I lead the engineers who build and connect our systems, and I decide what goes into each sprint and each release.',
        day: [
          'I run the daily stand-up and unblock whoever is stuck.',
          'Then I review yesterday\'s failed inventory sync between the online store and the warehouse.',
          'Afternoons I plan the sprint or estimate new work, such as connecting another parcel carrier.',
          'Release days end with my approval, and slow ones end with a retrospective.'
        ],
        pain: 'Requests arrive as one-line asks, and I spend hours turning each into a ticket an engineer can actually estimate.',
        tools: ['Sprint board', 'GitHub', 'Integration monitoring dashboard', 'Teams'],
        ai: { hours: 6, first: 'One-line requests turned into tickets with acceptance criteria and a first estimate' }
      },
      it_sr_dev: {
        salary: [52000, 76000],
        about: 'I own the design of our integrations and review every change that touches checkout, payments or inventory.',
        day: [
          'I start with pull requests, most carefully the ones that change the delivery promise logic.',
          'Late morning I design: this quarter, the integration between the online store and a new carrier.',
          'Then I trace problems, such as a batch of orders that never reached the warehouse system.',
          'Before a sale launch I load test checkout, then write the release note for customer care.'
        ],
        pain: 'Tracing one lost order means reading logs in three systems that share no order number.',
        tools: ['GitHub pull requests', 'Code editor', 'Log search console', 'Teams'],
        ai: { hours: 8, first: 'First-pass review of every pull request and lost orders traced across the logs' }
      },
      it_dev: {
        salary: [32000, 48000],
        about: 'I build and fix the software around the online store: checkout, the product feed, the import jobs and the store handheld app.',
        day: [
          'I pick the top ticket from the sprint board, today a bug that shows the wrong inventory on product pages.',
          'I read the existing code until I understand where the change belongs, then write it with its tests.',
          'By mid-afternoon I open a pull request and work through the senior engineer\'s comments.',
          'Late in the day I test with whoever asked for the change and deploy if we are outside the freeze.'
        ],
        pain: 'Half my time on a change goes to reading old code to find where it belongs, long before I write a line.',
        tools: ['Code editor', 'GitHub', 'Sprint board', 'Terminal'],
        ai: { hours: 11, first: 'Code and tests drafted from the ticket, ready for me to review and correct' }
      },
      it_support: {
        salary: [17000, 24000],
        about: 'I am the person stores and offices call when a register, a scanner, a printer or a login stops working.',
        day: [
          'I open the ticket queue and deal with password resets and locked accounts first.',
          'A frozen register at the flagship store jumps the line, because it costs sales by the minute.',
          'Late morning I set up laptops for new hires and swap faulty handheld scanners.',
          'For each fix I write up what worked and close the ticket, or order a replacement if it is hardware.'
        ],
        pain: 'A register that is down on Saturday waits in the same queue as a password reset until I read every ticket myself.',
        tools: ['ServiceNow ticket queue', 'Remote desktop tool', 'Device management console', 'Teams'],
        ai: { hours: 10, first: 'Password resets and known fixes handled in chat, and tickets ranked by sales impact' }
      },
      it_data: {
        salary: [32000, 48000],
        about: 'I answer the questions the standard reports cannot, and I own the definitions behind numbers such as net sales.',
        day: [
          'I read the new data requests and write back to ask what each person really means.',
          'Then I find the right tables, write the query and check the result against a report I trust.',
          'Answers go out in the afternoon, usually as a chart with a note on how I calculated it.',
          'What is left of the day goes to lasting work: a dashboard of delivery times by carrier, new data loads.'
        ],
        pain: 'My queue is a week long, so buyers decide on gut feel or build their own spreadsheets that disagree with mine.',
        tools: ['Databricks SQL editor', 'Weekly report dashboards', 'Excel', 'Teams'],
        ai: { hours: 12, first: 'Simple lookups answered in plain language from the metrics I have certified' }
      },
      it_intern: {
        salary: [13500, 16500],
        about: 'I help the support team with hardware: I prepare new devices, log what comes back and keep the asset list true.',
        day: [
          'I image the new handheld scanners in batches and label each one.',
          'Returned hardware gets logged and tagged before it goes on the shelf.',
          'When a technician goes out to replace a register, I come along and watch.',
          'After a store visit I update the asset list with what we installed and removed.'
        ],
        pain: 'The asset list is a spreadsheet I update from handwritten notes, and it never quite matches what is in the stores.',
        tools: ['Device imaging station', 'Asset list in Excel', 'ServiceNow'],
        ai: { hours: 7, first: 'The asset list updated from device scans and tickets, not from my notes' }
      },
      exec_cos: {
        salary: [65000, 95000],
        about: 'I make the executive team work as one: the agendas, the follow-up and the link between each department\'s plan and the store plan.',
        day: [
          'I check which actions from the Monday business review are still open and who owes them.',
          'I draft the agenda for the executive committee with the CEO.',
          'In the afternoon I line up department plans against the three-year store plan and note where they clash.',
          'Before a lender review I prepare the CEO: the numbers, the questions, the weak spots.'
        ],
        pain: 'I track open actions by rereading meeting notes and chasing people one message at a time.',
        tools: ['Action tracker in Excel', 'PowerPoint', 'Outlook', 'Teams'],
        ai: { hours: 8, first: 'Meeting actions captured and chased, with agendas drafted from what is still open' }
      },
      exec_realestate: {
        salary: [42000, 62000],
        about: 'I look after our leases and our buildings: what we pay in rent, when we can leave and what needs repair.',
        day: [
          'I check the lease register for notice dates coming up in the next twelve months.',
          'When a landlord sends a renewal proposal, I read the lease and every amendment for what we are bound to.',
          'I compare rent with the store\'s sales and write the review memo for the CFO.',
          'The rest is facilities: contractor quotes for the flagship roof, the build-out budget for a new store.'
        ],
        pain: 'Each lease is 80 pages plus amendments in a file cabinet, and one missed notice date can lock in a losing store for five years.',
        tools: ['Lease register in Excel', 'Scanned lease files', 'Store profitability report', 'Outlook'],
        ai: { hours: 5, first: 'Key terms and notice dates pulled from every lease into the register' }
      },
      exec_strategy: {
        salary: [34000, 50000],
        about: 'I build the weekly picture the executives decide from, and I take on the questions nobody else owns.',
        day: [
          'Sunday night into Monday I assemble the business review pack from five systems.',
          'I chase each department for commentary and settle the numbers Finance and Merchandising disagree on.',
          'Midweek I work on a question, lately how much a new store would take from the online store.',
          'Fridays I benchmark prices on key items against two competitors and update the store ranking.'
        ],
        pain: 'The pack takes twelve hours of copying numbers between systems, so it lands minutes before the meeting it is for.',
        tools: ['Excel', 'PowerPoint', 'NetSuite reports', 'Shopify analytics'],
        ai: { hours: 12, first: 'The weekly pack filled from source systems, with draft commentary on what changed' }
      },
      exec_hr: {
        salary: [32000, 46000],
        about: 'I handle the people side for the stores and the warehouse: hiring, contracts, pay ranges and the difficult conversations.',
        day: [
          'In hiring season I start with the inbox, screening applications for seasonal store jobs.',
          'I phone the candidates worth meeting and send the store manager a shortlist with interview times.',
          'Once interviews are done, I prepare offer letters and send the new hire forms to payroll.',
          'Later I advise managers, today on a repeated lateness case, and update pay ranges when the minimum wage moves.'
        ],
        pain: 'Good candidates take another job while I am still reading applications and trading messages to book an interview.',
        tools: ['Applications inbox', 'Workday', 'Offer letter templates in Word', 'Outlook'],
        ai: { hours: 10, first: 'Applicants screened and interviews booked within minutes of applying' }
      },
      exec_ea: {
        salary: [22000, 31000],
        about: 'I organize the executives\' time: calendars, travel, the board meeting and the slides everyone promises to send.',
        day: [
          'I rebuild the calendars around whatever changed overnight.',
          'Thursday and Friday I collect department slides for the Monday business review.',
          'I book travel, at the moment for the supplier trade show.',
          'Before a committee meets I set up the boardroom and check that the papers are in the right order.'
        ],
        pain: 'Finding one date for the board takes weeks of emails, and half the slides for Monday arrive after my reminder.',
        tools: ['Outlook calendar', 'Travel booking portal', 'PowerPoint', 'Teams'],
        ai: { hours: 11, first: 'Scheduling across calendars and chasing the slides that are late' }
      },
      exec_intern: {
        salary: [13500, 16500],
        about: 'I help the strategy analyst with the numbers behind the Monday pack and learn how the company reads its own week.',
        day: [
          'On Monday morning I pull weekly sales by store into the review pack template.',
          'Then I check competitor websites for new store openings and note what I find.',
          'Some afternoons I tidy the lease register spreadsheet for the real estate manager.',
          'Before a board meeting I draft charts and the analyst tells me what is wrong with them.'
        ],
        pain: 'I copy the same store sales numbers from the same export into the same template every Monday morning.',
        tools: ['Excel', 'PowerPoint', 'Competitor websites'],
        ai: { hours: 14, first: 'Weekly sales pulled into the pack template and competitor sites checked for me' }
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
