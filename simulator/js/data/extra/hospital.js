/* Per-role extras for the hospital dataset (Alder Point General Hospital): what each person says when the
   player shadows them, what is on their screen, what the position earns in Portugal and how many hours a
   week current AI could take off them. Format and rules: docs/DATA_EXTRA.md. */
(function (root) {
  root.ORGSIM_EXTRA = root.ORGSIM_EXTRA || {};
  root.ORGSIM_EXTRA['hospital'] = {
    roles: {
      ceo: {
        salary: [110000, 180000],
        about: 'I answer to the board of trustees for everything here: the care, the money and what we build or replace next.',
        day: [
          'I read the overnight census first, and on a bad morning I walk the emergency department to see the surge myself.',
          'Then the Chief Financial Officer and I go through the monthly operating margin.',
          'Afternoons belong to people outside the building, like a regional insurer negotiating next year\'s contract rates.',
          'I finish with what needs my signature: the board report, a corrective action plan, the MRI replacement.'
        ],
        pain: 'The board report is still pasted together by hand every month, so I get the numbers only days before the trustees do.',
        tools: ['Hospital scorecard dashboard', 'Board report draft in Word', 'Outlook', 'Teams'],
        ai: { hours: 4, first: 'Board report first draft with every figure traced to its source system' }
      },
      cmo: {
        salary: [100000, 155000],
        about: 'I speak for the physicians in the executive team, and the standard of medical care on every service is on me.',
        day: [
          'Before anything else I open the quality scorecard and read the cases that failed a measure.',
          'Late morning the clinical chiefs and I review length of stay, service by service.',
          'After lunch I chair the medical executive committee or a peer review, lately on a delayed sepsis diagnosis.',
          'My last call is often to an insurer medical director about an inpatient stay they denied.'
        ],
        pain: 'Length of stay reports tell me which service is slow but not why, so each review ends with someone promising to pull charts.',
        tools: ['Quality scorecard', 'Length of stay dashboard', 'Epic chart review', 'Outlook'],
        ai: { hours: 4, first: 'Reasons behind long stays pulled from the charts before the review with the clinical chiefs' }
      },
      cno: {
        salary: [75000, 115000],
        about: 'I am accountable for nursing on every unit: how many nurses work each shift, how they practice and whether patients stay safe.',
        day: [
          'I compare last night\'s staffing with the census, then read the falls and pressure injuries reported this month.',
          'I round on the inpatient ward with the charge nurses, because the units tell me more than any report.',
          'Later the Director of Nursing and I go through turnover, vacancies and agency contracts for the winter surge.',
          'Some weeks end with my staffing slides for the board quality committee.'
        ],
        pain: 'I approve agency contracts on last month\'s vacancy numbers, because nobody can tell me what next month\'s census will need.',
        tools: ['Nurse staffing dashboard', 'Incident reporting system', 'PowerPoint', 'Outlook'],
        ai: { hours: 3, first: 'Census and staffing demand forecast per unit, months ahead, behind every agency decision' }
      },
      cfo: {
        salary: [90000, 140000],
        about: 'I look after the money: what we bill, what insurers really pay, what we write off and what the hospital can afford to buy.',
        day: [
          'First I check cash and days in accounts receivable against our 45-day target.',
          'The Director of Revenue Cycle then takes me through the denial rate by insurer and the write-offs awaiting my approval.',
          'Afternoons are for models, this week what a cut in Medicare payment rates would do to our margin.',
          'Near the board meeting I edit the draft board report and work on next year\'s budget for the finance committee.'
        ],
        pain: 'Every what-if, like a Medicare rate cut, is a spreadsheet rebuilt from scratch, so I can test two scenarios when I want ten.',
        tools: ['Workday Adaptive Planning', 'Epic Resolute revenue reports', 'Excel', 'Outlook'],
        ai: { hours: 6, first: 'Scenario models rebuilt on request, and variance commentary drafted before the monthly review' }
      },
      coo: {
        salary: [95000, 145000],
        about: 'I keep the place running day to day: beds, operating rooms, scanners, the lab, the pharmacy and the contracts behind them.',
        day: [
          'My day starts at the daily bed meeting, with boarding hours in the emergency department.',
          'Next I check whether the week\'s first operating room cases started on time, and ask why when they did not.',
          'Midday is suppliers and projects: a lab reagent contract, the downtime plan for replacing the CT scanner.',
          'I close with the Director of Pharmacy on which drugs are short and what we substitute.'
        ],
        pain: 'Boarding, late starts and scan backlogs sit in three separate reports, so I find the real bottleneck by phoning around.',
        tools: ['Epic Grand Central bed board', 'OR on-time start report', 'Excel', 'Teams'],
        ai: { hours: 5, first: 'One morning brief on boarding, late first cases and scan backlogs, with likely causes' }
      },
      cio: {
        salary: [85000, 130000],
        about: 'I own the systems every clinician works in, and I decide which AI tools are safe enough to touch a patient record.',
        day: [
          'I check overnight uptime of the electronic health record and the results of the monthly ransomware recovery drill.',
          'Mornings go to the record upgrade timeline with the Director of Health Information and IT.',
          'I chair the AI governance committee, where this month we are reviewing a new triage model.',
          'Late in the day I read contracts, such as a data processing agreement, and the ambient scribe usage numbers.'
        ],
        pain: 'Every AI vendor sends its own security and validation packet, and I read hundreds of pages to compare three tools.',
        tools: ['ServiceNow incident dashboard', 'Health record upgrade plan', 'Outlook', 'Teams'],
        ai: { hours: 5, first: 'Side-by-side summaries of vendor security, privacy and validation documents' }
      },
      ed_chief: {
        salary: [90000, 130000],
        about: 'I lead the emergency physicians and answer for our waiting times and for what we learn when a case goes wrong. I still work shifts.',
        day: [
          'I read the week\'s door-to-provider times and the boarding hours I present to the Chief Medical Officer.',
          'Then I audit charts of patients who came back within 72 hours, looking for what we missed the first time.',
          'With the charge nurses I go over triage accuracy and the sepsis case feedback from Quality.',
          'Evenings I build next month\'s physician shift schedule around leave requests and night coverage.'
        ],
        pain: 'Auditing a 72-hour return means opening both visits side by side and rereading every note to find what changed.',
        tools: ['Epic ASAP tracking board', 'Throughput dashboard', 'Physician schedule in Excel', 'Outlook'],
        ai: { hours: 6, first: 'Return-visit audits that compare both charts and point to what changed' }
      },
      ed_charge: {
        salary: [30000, 42000],
        about: 'I direct the floor during my shift: which patient gets the next bay, which nurse takes them and when we need more hands.',
        day: [
          'I take report at the shift change huddle and set the nurse assignments.',
          'From then on I watch the tracking board, move patients from the waiting room into bays and take ambulance pre-alerts.',
          'When admitted patients stack up I send bed requests to patient flow and call the house supervisor.',
          'Before nights I ask the staffing office for a float nurse if we are short.'
        ],
        pain: 'Nothing tells me a patient has waited too long or is getting sicker in the waiting room unless I spot it on the board myself.',
        tools: ['Epic ASAP tracking board', 'Epic Grand Central bed requests', 'Ambulance radio', 'Desk phone'],
        ai: { hours: 4, first: 'Alerts for patients waiting past their acuity target, and bed requests sent without a phone call' }
      },
      ed_attending: {
        salary: [58000, 95000],
        about: 'I see whoever is sickest next, work out what is wrong and decide whether they go home or get admitted.',
        day: [
          'I take over the board at the shift change huddle and pick up the patient the triage note ranks highest.',
          'Then it is examining, reading ECGs, ordering scans and taking the radiologist\'s calls about critical findings.',
          'When someone is too sick to go home I call the hospitalist with an admission request.',
          'After the shift I sit down and finish the visit notes that are still open.'
        ],
        pain: 'I type notes from memory between patients and for an hour after my shift, until the ambient scribe rollout reaches me.',
        tools: ['Epic ASAP tracking board', 'PACS image viewer', 'ECG viewer', 'Hospital phone'],
        ai: { hours: 4, first: 'Visit note and discharge instructions drafted from the conversation for me to edit and sign' }
      },
      ed_triage: {
        salary: [23500, 33000],
        about: 'I am the first clinician a patient meets. In a few minutes I decide how urgent they are, and that sets the order of care.',
        day: [
          'I take over the triage desk and the waiting room list from the night nurse.',
          'For each arrival I take the chief complaint, vital signs and pain score, then set an acuity level from 1 to 5.',
          'Ambulance crews hand over at the door, and I read their prehospital care report while they talk.',
          'In between I reassess anyone who has waited too long and tell the charge nurse who needs a bay first.'
        ],
        pain: 'I look up allergies and past visits by hand, then type the triage note while the next patient is already at my desk.',
        tools: ['Epic ASAP triage screen', 'Vital signs monitor', 'Waiting room list'],
        ai: { hours: 6, first: 'Past visits, allergies and medications shown on arrival, and the triage note drafted' }
      },
      ed_rn: {
        salary: [22000, 32000],
        about: 'I look after the patients in my bays: lines, blood draws, medications, monitoring and the teaching before they go home.',
        day: [
          'The charge nurse gives me my bays, and I check everyone on a cardiac monitor first.',
          'Most of the shift is hands-on: starting IV lines, drawing labs, giving the first dose of antibiotics.',
          'I chart vital signs every 15 minutes on monitored patients and go through discharge instructions with the rest.',
          'When a bed opens upstairs I call the ward nurse and give handoff report before the transfer.'
        ],
        pain: 'Every 15 minutes I retype vital signs the monitor already shows, at a computer that is never next to the patient.',
        tools: ['Epic ASAP', 'Epic Rover handheld', 'Bedside cardiac monitor', 'Barcode medication scanner'],
        ai: { hours: 3, first: 'Monitor readings and spoken updates filed as charting for me to confirm' }
      },
      ed_resident: {
        salary: [31500, 35500],
        about: 'I am a physician in training. I see patients first, form a plan and present it to the attending, who signs off on all of it.',
        day: [
          'I pick up new patients from the tracking board and take the history and exam myself.',
          'I present each one to the attending physician and we agree on tests and treatment.',
          'Procedures come in between: a wrist X-ray to read, a dislocated shoulder to reduce under supervision.',
          'In every gap I write up histories and call consults, like surgery for a suspected appendicitis.'
        ],
        pain: 'I enter orders one at a time and keep rereading results to update a note that is never quite finished.',
        tools: ['Epic ASAP', 'PACS image viewer', 'Clinical reference app', 'Hospital phone'],
        ai: { hours: 5, first: 'Notes that update as results arrive, and orders queued from what was said aloud' }
      },
      ed_transport: {
        salary: [13000, 16000],
        about: 'I move patients safely between the emergency department, the scanners and the ward, by stretcher or wheelchair.',
        day: [
          'I check the tracking board for transport requests and make sure stretchers and oxygen cylinders are ready.',
          'Mornings are mostly runs to the CT scanner and back.',
          'Once beds are assigned, the work shifts to taking admitted patients up to the inpatient ward.',
          'At the end I return empty stretchers to the ambulance bay and tell the charge nurse what is still pending.'
        ],
        pain: 'Requests reach me one at a time in no useful order, so I walk the same corridor empty several times a shift.',
        tools: ['Transport queue on the tracking board', 'Handheld phone', 'Two-way radio'],
        ai: { hours: 1, first: 'Transport requests grouped and ordered so each trip starts where the last one ended' }
      },
      ward_chief: {
        salary: [85000, 125000],
        about: 'I lead the hospitalists: I balance who covers which patients, unblock stuck discharges and defend disputed stays to insurers.',
        day: [
          'I balance the census across the hospitalist teams before the morning bed huddle.',
          'I lead multidisciplinary discharge rounds with the charge nurse, starting with patients past their expected date.',
          'Afternoons bring peer-to-peer calls with insurer medical directors about stays the case manager could not get approved.',
          'Monthly I review readmissions and the report on which physicians answer documentation queries late.'
        ],
        pain: 'Before each peer-to-peer call I reread days of notes on a patient I never treated, to argue the stay in five minutes.',
        tools: ['Epic patient lists', 'Length of stay dashboard', 'Hospital phone', 'Outlook'],
        ai: { hours: 7, first: 'One-page case brief before every insurer call, with the evidence for each disputed day' }
      },
      ward_charge: {
        salary: [29000, 40000],
        about: 'I am in charge of the ward for my shift: who nurses which patients, which beds open today and what we do when someone gets worse.',
        day: [
          'I read the shift handoff reports and make the nurse assignments by patient load and skill.',
          'Before the morning bed huddle I update the bed board with the discharges I expect today.',
          'Through the day I accept admissions from the emergency department and call a rapid response if a patient\'s oxygen level falls.',
          'Late in the shift I check the draft unit schedule and report any gap for the night to the staffing office.'
        ],
        pain: 'I keep assignments and expected discharges on paper and in my head, then retype both into two different screens.',
        tools: ['Epic Grand Central bed board', 'Nurse assignment sheet', 'Unit schedule', 'Desk phone'],
        ai: { hours: 5, first: 'Expected discharge list and draft nurse assignments ready before the shift starts' }
      },
      ward_hospitalist: {
        salary: [55000, 90000],
        about: 'I am the physician in charge of admitted patients: I set each plan of care and decide when someone is ready to go home.',
        day: [
          'I check the morning labs and overnight events, then round on my patients with the first-year resident.',
          'Around rounds I adjust orders such as insulin doses, call families and take nurses\' calls about changes.',
          'Afternoons bring new admissions from the emergency department and discharge summaries for those going home.',
          'Last I clear my inbox: coding queries, documentation queries and discrepancy notes from the pharmacist.'
        ],
        pain: 'For one discharge summary I reread every note, lab, scan and consult of the stay, usually at the end of a long day.',
        tools: ['Epic inpatient chart', 'Lab results review', 'PACS image viewer', 'Secure messaging'],
        ai: { hours: 6, first: 'Hospital course and patient instructions drafted from the chart for me to verify and sign' }
      },
      ward_case_mgr: {
        salary: [27000, 38000],
        about: 'I am a nurse who gets each stay approved by the insurer and makes sure every patient has somewhere safe to go afterwards.',
        day: [
          'I check yesterday\'s admissions against inpatient criteria and confirm inpatient or observation status.',
          'I write the clinical reviews, upload them to the insurers and pass each authorization number to billing.',
          'Before discharge rounds I list the barriers: no facility bed yet, no walker, no home oxygen.',
          'Afternoons are calls to skilled nursing facilities and suppliers, plus peer-to-peer requests for denied days.'
        ],
        pain: 'I reread whole charts to defend stays that are plainly justified, and the borderline ones get whatever time is left.',
        tools: ['Epic inpatient chart', 'Epic Payer Platform', 'Insurer web portals', 'Desk phone and fax'],
        ai: { hours: 10, first: 'Clinical reviews prefilled from the chart, with clear-cut stays queued for quick sign-off' }
      },
      ward_rn: {
        salary: [21000, 31000],
        about: 'I care for my patients through the whole shift: assessments, medications, dressings, teaching and noticing when something is off.',
        day: [
          'I take bedside handoff from the night nurse and do a head-to-toe assessment on each of my patients.',
          'Medication rounds follow, and I scan the wristband and every dose before I give it.',
          'In between I change dressings, teach patients for discharge and call the hospitalist when someone worsens.',
          'The last stretch is charting what I could not chart earlier and writing my handoff report for the charge nurse.'
        ],
        pain: 'I click through flowsheet rows for about a third of my shift, often hours after I actually saw the patient.',
        tools: ['Epic Rover handheld', 'Epic flowsheets', 'Barcode medication scanner', 'Automated dispensing cabinet'],
        ai: { hours: 2, first: 'Flowsheet entries proposed from what I say at the bedside, plus a drafted handoff summary' }
      },
      ward_cna: {
        salary: [13500, 17000],
        about: 'I help patients with what they cannot do alone, take their vital signs and tell the nurse when something looks wrong.',
        day: [
          'I start with the morning vital signs round and tell the nurse straight away about anything abnormal.',
          'Then it is washing, breakfast and helping people walk to the bathroom after surgery.',
          'Every two hours I turn patients who cannot move, and I record intake and output for those on fluid restriction.',
          'All day I answer call lights, which decide my route more than any plan does.'
        ],
        pain: 'I write vital signs on paper during the round and type them in afterwards, so the nurse sees them late.',
        tools: ['Vital signs machine', 'Epic Rover handheld', 'Call light panel'],
        ai: { hours: 2, first: 'Vital signs and intake and output recorded by voice at the bedside instead of typed later' }
      },
      ward_intern: {
        salary: [27000, 31500],
        about: 'I am in my first year as a physician. I know every detail of my patients and write most of what goes into their charts.',
        day: [
          'I come in before rounds to collect overnight events and the morning labs for each of my patients.',
          'On rounds I present to the hospitalist, then carry out the plan: orders, potassium replacement, consult calls.',
          'After lunch I write the daily progress notes, one for every patient.',
          'When someone is going home I draft the discharge summary for the hospitalist to correct and sign.'
        ],
        pain: 'Every afternoon I write a progress note per patient that mostly repeats yesterday\'s, to add the two lines that changed.',
        tools: ['Epic inpatient chart', 'Patient list printout', 'Clinical reference app', 'Pager'],
        ai: { hours: 8, first: 'Progress notes and discharge drafts prepared with what changed since yesterday, for me to correct' }
      },
      surg_chief: {
        salary: [100000, 140000],
        about: 'I head the surgical service and decide how operating time is shared among the surgeons. I still operate, mostly on emergencies.',
        day: [
          'I check today\'s list at the daily OR schedule huddle and the emergencies that came in overnight.',
          'Most mornings I operate, lately on a patient with a perforated bowel.',
          'In the afternoon I go through the block utilization report with the nurse manager before the block time committee.',
          'Evenings I prepare a complication case for the morbidity and mortality conference.'
        ],
        pain: 'Preparing one complication case means pulling the operative report, the anesthesia record and every note into a timeline by hand.',
        tools: ['Epic OpTime', 'Block utilization report', 'PowerPoint', 'Outlook'],
        ai: { hours: 4, first: 'Complication case timelines and infection reviews assembled from the record' }
      },
      surg_nurse_mgr: {
        salary: [37500, 52000],
        about: 'I manage the operating rooms: the daily schedule, the nurses and technologists, and whether every case has what it needs.',
        day: [
          'I lead the daily OR schedule huddle and find out why any first case started late.',
          'During the day I fit add-on cases, like an appendectomy, into the first free room.',
          'After lunch I check tomorrow: staff for every case, implant trays delivered, preference cards current.',
          'Then I release unused block time and send the final next-day schedule to anesthesia.'
        ],
        pain: 'Every added or cancelled case means rebuilding tomorrow\'s schedule by hand and phoning surgeons, staff and suppliers.',
        tools: ['Epic OpTime schedule', 'OR status board', 'Staff roster', 'Desk phone'],
        ai: { hours: 7, first: 'Next-day schedule rebuilt after each change, with unused block time flagged early' }
      },
      surg_surgeon: {
        salary: [65000, 110000],
        about: 'I decide who needs an operation and I perform it. From the consent to the recovery, the result is mine to answer for.',
        day: [
          'I see my first patient before the operation, mark the surgical site and confirm the consent.',
          'In the room I lead the time-out, then operate, for example removing a gallbladder through keyhole incisions.',
          'After each case I update the family in the waiting area and dictate the operative report.',
          'When the list is done I send booking requests for the patients who need operating time next week.'
        ],
        pain: 'I dictate each operative report from memory between cases, and coders come back days later asking what I left out.',
        tools: ['Epic OpTime', 'Dictation microphone', 'PACS image viewer'],
        ai: { hours: 3, first: 'Operative report drafted from the case record for me to correct and sign' }
      },
      surg_anesth: {
        salary: [62000, 105000],
        about: 'I decide whether a patient is fit for surgery, keep them asleep and stable through it and wake them up safely.',
        day: [
          'I read the pre-anesthesia assessments for today\'s list and check that labs and clearance letters are in.',
          'In the room I induce anesthesia or place a spinal block, secure the airway and stay for the whole case.',
          'Vital signs and drug doses go into the anesthesia record as I work.',
          'I hand each patient over to the recovery room nurse, then review tomorrow\'s high-risk patients.'
        ],
        pain: 'I read every pre-anesthesia assessment end to end to find the two or three patients on the list who are truly high risk.',
        tools: ['Anesthesia record', 'Epic OpTime', 'Patient monitor'],
        ai: { hours: 2, first: 'Pre-operative charts summarized, with missing tests and high-risk patients flagged days ahead' }
      },
      surg_or_nurse: {
        salary: [22500, 32500],
        about: 'I am the patient\'s nurse in the operating room, and the one who makes sure they are ready before they ever arrive.',
        day: [
          'Before the first case I check the patient\'s identity, allergies and consent.',
          'During surgery I keep the intraoperative record, count sponges and instruments and label specimens for pathology.',
          'Between cases I message the family that the operation has started or finished.',
          'On pre-operative days I phone next week\'s patients for their health history and send the assessment to anesthesia.'
        ],
        pain: 'I phone the same patient three or four times for a health history and hunt for clearance letters stuck in a fax tray.',
        tools: ['Epic OpTime intraoperative record', 'Pre-operative call list', 'Epic MyChart messages', 'Desk phone'],
        ai: { hours: 5, first: 'Outside records and clearance letters requested and filed, history forms sent to patients' }
      },
      surg_tech: {
        salary: [19500, 27500],
        about: 'I set up the sterile table and hand the surgeon each instrument, ideally before they ask for it.',
        day: [
          'I pull the surgeon\'s preference card for the first case and collect the trays and sutures it lists.',
          'I check the sterilization indicators, scrub in and set up the instrument table.',
          'During the case I pass instruments and keep count with the nurse.',
          'Afterwards I turn the room over for the next patient and start again.'
        ],
        pain: 'Preference cards are often out of date, so I open trays the surgeon no longer uses and run for what is missing.',
        tools: ['Preference cards in Epic OpTime', 'Instrument tray scanner', 'OR case list'],
        ai: { hours: 1, first: 'Preference cards updated from what was actually used in recent cases' }
      },
      surg_scheduler: {
        salary: [15500, 21500],
        about: 'I turn a surgeon\'s booking request into a date, a room and a patient who shows up ready.',
        day: [
          'I retype the booking requests that came in by fax, phone and form.',
          'For each one I search the surgeon\'s block time and the open rooms, and estimate case length from similar operations.',
          'Then I ask patient access for the insurer authorization and chase any clearance letter still missing.',
          'In the afternoon I call patients with their date, arrival time and fasting instructions.'
        ],
        pain: 'When the calendar is full I phone around for released block time, while rooms I cannot see sit empty.',
        tools: ['Epic OpTime scheduling', 'Fax inbox', 'Desk phone', 'Outlook'],
        ai: { hours: 11, first: 'Booking requests read in automatically, with open time that fits and a predicted case length' }
      },
      dx_head: {
        salary: [70000, 105000],
        about: 'I direct imaging and the lab: turnaround times, quality, equipment and the budget for both.',
        day: [
          'I start with turnaround for emergency CT reports and the critical call log from the lab.',
          'Mid-morning I meet the Imaging Manager and the Laboratory Supervisor about backlogs and staffing.',
          'Afternoons are projects I take to the Chief Operating Officer: MRI replacement downtime, a quote for a new chemistry analyzer.',
          'Monthly I review proficiency testing results and how often radiologists overrode the AI triage flags.'
        ],
        pain: 'To judge the AI triage flags I compare a month of overrides against the final reports by hand, one study at a time.',
        tools: ['Turnaround time dashboard', 'Aidoc aiOS override report', 'Excel', 'Outlook'],
        ai: { hours: 6, first: 'Override reviews that match each AI flag to the final report and separate misses from noise' }
      },
      dx_imaging_mgr: {
        salary: [36000, 52000],
        about: 'I look after the scanners and the technologists who run them: the schedule, how slots are used and whether doses stay safe.',
        day: [
          'I open the radiology worklist huddle with today\'s backlog by scanner.',
          'If inpatient scans are piling up, I move outpatient MRI slots to make room.',
          'I build the technologist schedule for CT, MRI and X-ray around leave and on-call nights.',
          'Toward month end I audit radiation dose records, contrast reaction notes and repeat scan rates.'
        ],
        pain: 'The dose audit is me scrolling through a month of studies one by one to find the few that went over the limit.',
        tools: ['Radiology worklist', 'Technologist schedule in Excel', 'Radiation dose log', 'Outlook'],
        ai: { hours: 8, first: 'Dose records and contrast reaction notes audited automatically, with outliers listed' }
      },
      dx_lab_sup: {
        salary: [33000, 47000],
        about: 'I supervise the lab benches. Nothing is released until quality control is in range, and the doubtful results come to me.',
        day: [
          'I review the quality control charts before the morning run is released.',
          'Held results reach me through the day for a second look before they go to the chart.',
          'I validate new reagent lots and investigate delays, like a troponin the emergency department waited too long for.',
          'At the end I check that critical results were called within 30 minutes, and I cover a bench during breaks.'
        ],
        pain: 'Tracing one delayed result means piecing together timestamps from the analyzer, the lab system and the phone log.',
        tools: ['Epic Beaker', 'Quality control charts', 'Chemistry analyzer console', 'Critical call log'],
        ai: { hours: 5, first: 'Delay investigations and the critical call log compiled from system timestamps' }
      },
      dx_radiologist: {
        salary: [62000, 108000],
        about: 'I read the scans and tell the treating physician what they show. Every report that leaves here carries my signature.',
        day: [
          'I open the worklist and start with whatever the AI has flagged as a possible bleed or clot.',
          'For each study I read the order, pull earlier scans for comparison and dictate findings and impression.',
          'Critical findings I phone to the physician myself, and I log the call.',
          'Between reads I choose protocols for MRI orders with contrast and proofread the reports waiting for my signature.'
        ],
        pain: 'Scan volume grows faster than we do, and I still dictate an impression that mostly restates my own findings.',
        tools: ['PACS image viewer', 'Microsoft PowerScribe One', 'Aidoc aiOS worklist flags', 'Hospital phone'],
        ai: { hours: 8, first: 'Impression drafted from my dictated findings, and follow-up recommendations tracked' }
      },
      dx_rad_tech: {
        salary: [19500, 28500],
        about: 'I take the images: I position the patient, run the scanner and make sure the study answers the doctor\'s question.',
        day: [
          'I check the day\'s imaging schedule and the orders waiting from the emergency department.',
          'For each patient I confirm the order, position them and run the X-ray or the CT.',
          'Before giving contrast dye I look up kidney function and ask about allergies.',
          'I send each finished study to the radiologist worklist and take the portable X-ray wherever it is called.'
        ],
        pain: 'Orders often arrive without a clear clinical question, so I call the floor before I can pick the right protocol.',
        tools: ['CT and X-ray console', 'Radiology worklist', 'Epic imaging orders'],
        ai: { hours: 2, first: 'Pre-scan checks on one screen: clinical question, kidney function and allergies' }
      },
      dx_mls: {
        salary: [19000, 28000],
        about: 'I run the analyzers and decide whether a result is believable enough to go into a patient\'s chart.',
        day: [
          'I run quality control, then load the first racks of morning samples onto the chemistry analyzer.',
          'As results come off I check each one against reference ranges and the patient\'s previous value.',
          'Flagged blood counts I review under the microscope, and samples that fail the delta check I rerun.',
          'Critical values I phone to the ward nurse and log the read-back, and I crossmatch blood for surgery.'
        ],
        pain: 'I eyeball thousands of normal results a day one by one, and the few abnormal ones wait in the same line.',
        tools: ['Epic Beaker', 'Chemistry analyzer console', 'CellaVision', 'Microscope'],
        ai: { hours: 10, first: 'Normal results released automatically, so I review only the ones that are held' }
      },
      dx_phleb: {
        salary: [14500, 20000],
        about: 'I draw the blood. A clean sample from the right patient, labeled at the bedside, is my whole job and it matters.',
        day: [
          'I start early with the morning draw list for the inpatient ward.',
          'At each bed I check the wristband, draw the tubes and label them before I leave the room.',
          'I carry the racks to the lab and pick up urgent draws, like blood cultures before a first antibiotic dose.',
          'Later rounds are redraws, for instance a sample that arrived hemolyzed.'
        ],
        pain: 'My draw list follows the order tests were requested, not where patients are, so I cross the ward again and again.',
        tools: ['Draw list on a handheld', 'Wristband scanner', 'Bedside label printer'],
        ai: { hours: 1, first: 'Draw list sorted by room and urgency, with add-on tests merged into one visit' }
      },
      rx_head: {
        salary: [60000, 90000],
        about: 'I am the pharmacist in charge of every drug in the building: which ones we stock, what they cost and how safely each dose is handled.',
        day: [
          'I open with the drug shortage list and approve substitutes, this week for an IV antibiotic.',
          'Then drug spending against budget, where cancer drugs run over most months.',
          'I prepare the formulary agenda for the pharmacy and therapeutics committee and read the evidence on each request.',
          'Before I leave I review controlled substance discrepancy reports and the wholesaler contract terms.'
        ],
        pain: 'Each formulary request needs an evidence and cost review that I write from scratch out of studies and purchasing data.',
        tools: ['Epic Willow Inpatient', 'Drug spending dashboard', 'Excel', 'Outlook'],
        ai: { hours: 7, first: 'Formulary reviews drafted from published evidence and our own purchasing data' }
      },
      rx_supervisor: {
        salary: [40000, 56000],
        about: 'I keep the pharmacy working hour to hour: the staffing, the clean room, the dispensing cabinets and every dose that goes missing.',
        day: [
          'I check who is in, cover the gaps and lead the medication safety huddle.',
          'Missing dose reports from the ward come next, and I trace each one from order to delivery.',
          'I audit compounded IV bags against the checklist and review overrides at the dispensing cabinets.',
          'Afternoons I train new technicians on sterile compounding and build the weekend schedule.'
        ],
        pain: 'One missing dose sends me through the order, the fill record and the cabinet log to find where it stopped.',
        tools: ['Epic Willow Inpatient', 'Dispensing cabinet reports', 'Staff schedule', 'Outlook'],
        ai: { hours: 6, first: 'Missing doses and cabinet overrides traced across the order, fill and cabinet logs' }
      },
      rx_clinical: {
        salary: [34000, 48000],
        about: 'I am the pharmacist on the ward team. I make sure each patient is on the right drugs at the right dose, admission to discharge.',
        day: [
          'I review the home medication lists the technician verified and send discrepancy notes to the hospitalist.',
          'I join rounds, adjust a vancomycin dose and suggest which antibiotics can switch from IV to oral.',
          'After rounds I screen kidney patients for drugs that need a lower dose.',
          'Before discharges I check the medication list, counsel patients on new blood thinners and write prior authorization justifications.'
        ],
        pain: 'I screen every patient\'s medication list by hand for kidney doses and interactions to find the handful that need me.',
        tools: ['Epic Willow Inpatient', 'Home medication lists', 'Drug reference database', 'Secure messaging'],
        ai: { hours: 5, first: 'Patients ranked each morning by dosing risk, and prior authorization justifications drafted' }
      },
      rx_pharmacist: {
        salary: [27500, 39000],
        about: 'I verify every medication order before a dose is prepared. If the dose, the allergy or the combination is wrong, it stops with me.',
        day: [
          'I work the verification queue from the first minute: dose, allergies and interactions on every order.',
          'Urgent first doses for the emergency department jump the line.',
          'I check compounded bags, chemotherapy most carefully, before they leave the clean room.',
          'In between I phone physicians about duplicate orders and answer nurses on which IV drugs can share a line.'
        ],
        pain: 'Routine and risky orders arrive in one queue, and alerts fire on so many of them that the real problems are easy to miss.',
        tools: ['Epic Willow Inpatient verification queue', 'Drug reference database', 'Desk phone'],
        ai: { hours: 4, first: 'Verification queue sorted by risk, with compatibility and interaction lookups answered inline' }
      },
      rx_tech: {
        salary: [17000, 24500],
        about: 'I prepare the doses: I compound IV bags in the clean room, fill the medication carts and keep the ward cabinets stocked.',
        day: [
          'I unpack the wholesaler delivery and check the expiry dates.',
          'In the clean room I compound the morning IV bags from orders the pharmacist has verified.',
          'I fill the medication cart, deliver first doses to the ward nurses and restock the automated dispensing cabinets.',
          'Before the shift ends a second technician and I count the controlled substances.'
        ],
        pain: 'I restock cabinets from a printed list and learn a drug has run out only when a nurse phones down for it.',
        tools: ['Dispensing cabinet console', 'Compounding worksheet', 'Barcode scanner'],
        ai: { hours: 2, first: 'Restock lists predicted from usage, so cabinets are filled before they run out' }
      },
      rx_medhx: {
        salary: [16500, 23000],
        about: 'I find out what a newly admitted patient really takes at home, which is rarely what the old list says.',
        day: [
          'I pick up the overnight admissions and go to each bedside to ask about every medication, dose and last time taken.',
          'Then I call community pharmacies to confirm doses and last fill dates.',
          'Families bring in pill bottles, and I check each label against what the patient told me.',
          'I enter the verified home medication list in the chart and flag anything worrying to the clinical pharmacist.'
        ],
        pain: 'I spend more time phoning pharmacies and digging through old discharge papers than talking to the patient.',
        tools: ['Epic home medication list', 'Surescripts Medication History', 'Laptop on a cart', 'Hospital phone'],
        ai: { hours: 8, first: 'Draft home medication list built from pharmacy fill data and outside records before I visit' }
      },
      rx_access: {
        salary: [17500, 25000],
        about: 'I get expensive drugs approved and paid for, so patients do not leave the hospital without their medication.',
        day: [
          'I check which prior authorization requests moved overnight and which have been pending for days.',
          'For new prescriptions I find the insurer\'s form and criteria, then pull the diagnosis, labs and failed drugs from the chart.',
          'I submit by web portal or fax and spend the late morning on hold checking status.',
          'After a denial I gather evidence for the appeal or look for a manufacturer copay program.'
        ],
        pain: 'I retype chart data into insurer forms that ask the same questions in different ways, then sit on hold for the answer.',
        tools: ['CoverMyMeds', 'Epic Willow Inpatient', 'Insurer web portals', 'Desk phone and fax'],
        ai: { hours: 9, first: 'Insurer questions answered from the chart, and routine requests submitted electronically' }
      },
      rev_head: {
        salary: [65000, 95000],
        about: 'I am responsible for turning care into cash: registration, coding, claims, denials and what we finally collect.',
        day: [
          'I read days in accounts receivable by insurer and the first-pass denial rate.',
          'At the denials huddle we go through the top denial reasons and who fixes each one.',
          'I escalate underpaid claims with insurer representatives and review the audit of autonomously coded charts.',
          'At month end I send the cash collections report to the Chief Financial Officer.'
        ],
        pain: 'By the time I can see why an insurer is denying claims, a month of them has already gone out the same way.',
        tools: ['Epic Resolute dashboards', 'Waystar denial reports', 'Excel', 'Outlook'],
        ai: { hours: 7, first: 'Denial patterns explained by root cause every week, with the claims at risk listed' }
      },
      rev_access_mgr: {
        salary: [34000, 50000],
        about: 'I am in charge of the front desks and the scheduling phones: staffing, service levels and registrations done right the first time.',
        day: [
          'I watch the wallboard as the lines open and move people to where callers are waiting.',
          'Escalated calls come to me: complaints, complex bookings and billing disputes.',
          'I review registration errors that caused claim denials and coach the representatives involved.',
          'Weekly I plan shifts for the emergency registration desk and check how many calls the voice agent handed over.'
        ],
        pain: 'I can listen to only a handful of calls a week, so most registration mistakes reach me later as denied claims.',
        tools: ['Call center wallboard', 'Epic registration work queues', 'Voice agent handover report', 'Excel'],
        ai: { hours: 6, first: 'Every call and registration reviewed automatically, with coaching points per representative' }
      },
      rev_billing_mgr: {
        salary: [38000, 55000],
        about: 'I supervise the coders, billers and appeals specialists: I keep the backlog down and the coding accurate, and I approve larger write-offs.',
        day: [
          'I check the coding backlog first, especially charts older than 4 days.',
          'I audit 20 coded charts for accuracy, including ones the engine coded by itself.',
          'After the denials huddle I review appeal win rates by denial reason and approve write-offs above the specialist limit.',
          'When the yearly diagnosis code update lands, I brief the coders on what changed.'
        ],
        pain: 'Each write-off request comes with a one-line reason, so I open the claim and the denial myself to see if we gave up too early.',
        tools: ['Solventum 360 Encompass', 'Epic Resolute work queues', 'Excel', 'Teams'],
        ai: { hours: 8, first: 'Write-off requests that arrive with the denial history and the odds of winning an appeal' }
      },
      rev_registrar: {
        salary: [13500, 18500],
        about: 'I am the first voice or face of the hospital: I book appointments, register patients and check that their insurance is active.',
        day: [
          'Calls start when the lines open, with people booking, moving or cancelling appointments.',
          'For each booking I find the referral, often a fax, pick a slot and type in the insurance details from the card.',
          'I check eligibility on the insurer portal and get approval for scheduled scans and operations.',
          'On desk shifts I register patients at the emergency front desk, print the face sheet and collect copays.'
        ],
        pain: 'I type names and insurance numbers from cards and faxes while callers wait in the queue, and one typo becomes a denied claim.',
        tools: ['Epic scheduling and registration', 'Softphone and headset', 'Insurer eligibility portals', 'Fax inbox'],
        ai: { hours: 10, first: 'Routine bookings by voice or chat agent, with referrals read and eligibility checked' }
      },
      rev_coder: {
        salary: [19500, 28500],
        about: 'I translate a finished chart into diagnosis and procedure codes. Those codes decide what the hospital is paid for the stay.',
        day: [
          'I open the coding queue, oldest discharges first.',
          'For each chart I read the admission note, progress notes, operative report and discharge summary.',
          'I assign the codes, choose the principal diagnosis and check the diagnosis-related group in the encoder.',
          'Unclear documentation means a query to the physician, and I also review codes the AI suggested for emergency visits.'
        ],
        pain: 'I reread a whole chart to find the few facts that change a code, and every chart I have not reached is a bill not sent.',
        tools: ['Solventum 360 Encompass', 'Epic chart review', 'ICD-10 code reference', 'Teams'],
        ai: { hours: 16, first: 'Routine charts coded straight to billing, with supporting text shown for the rest' }
      },
      rev_biller: {
        salary: [16500, 23500],
        about: 'I send the claims, post what insurers pay and chase what they have not, then bill the patient for what is left.',
        day: [
          'I clear the overnight rejections, such as a claim missing its authorization number.',
          'Mid-morning I submit the day\'s batch of claims to the clearinghouse.',
          'I post insurer payments from the remittance advice and pass denied claims to the appeals specialist.',
          'Afternoons I call insurers about claims unpaid after 45 days and send statements to patients.'
        ],
        pain: 'I fix the same rejection reasons by hand, claim after claim, and look up claim status on a different portal for every insurer.',
        tools: ['Epic Resolute', 'Waystar clearinghouse', 'Insurer web portals', 'Desk phone'],
        ai: { hours: 12, first: 'Rejected claims corrected and resubmitted, and claim status checked without a phone call' }
      },
      rev_denials: {
        salary: [22000, 32000],
        about: 'I take the claims insurers refuse to pay and decide which to fix, which to appeal and which are not worth the fight.',
        day: [
          'I sort the new denials by reason code and by the amount at stake.',
          'For each appeal I pull the claim and the insurer policy, and request the chart pages from health records.',
          'I write the appeal letter, attach the clinical evidence and submit it by portal or fax.',
          'I end by checking appeal deadlines and asking physicians to join peer-to-peer calls when a letter will not be enough.'
        ],
        pain: 'One denied claim takes me about 40 minutes, so smaller claims we would win on appeal get written off instead.',
        tools: ['Epic Resolute denial work queue', 'Waystar', 'Insurer policy portals', 'Word'],
        ai: { hours: 14, first: 'Appeal letters drafted with the chart evidence and the insurer policy already cited' }
      },
      it_head: {
        salary: [70000, 105000],
        about: 'I keep the patient record and the systems around it running, private and changing safely, and I rule on doubtful record requests.',
        day: [
          'I check uptime, overnight incidents and the backlog of open change requests.',
          'At the change advisory board we decide what goes live this week.',
          'Privacy reviews reach me after lunch: a doubtful records request, or an audit of who opened a well-known patient\'s chart.',
          'Evenings I plan the cutover weekend for the upgrade and prepare a new AI tool for the governance committee.'
        ],
        pain: 'An access audit is a raw log of thousands of chart opens, and someone decides by hand which of them had no reason.',
        tools: ['ServiceNow change calendar', 'Epic access audit log', 'Outlook', 'Teams'],
        ai: { hours: 5, first: 'Access audits that flag chart opens with no care relationship to the patient' }
      },
      it_apps_mgr: {
        salary: [48000, 68000],
        about: 'I decide which of the many system requests we build first, and I manage the analysts who build and fix them.',
        day: [
          'I read the after-hours pages to the on-call analyst and the incidents still open.',
          'I go through new build requests from nursing and pharmacy and rank them.',
          'Before the change advisory board I check test results and approve changes, such as an update to the sepsis alert.',
          'I end with rollout plans, lately assigning an analyst to the ambient scribe rollout in surgery.'
        ],
        pain: 'Build requests arrive as vague emails, and I spend the week finding out what people want and whether it already exists.',
        tools: ['ServiceNow request queue', 'Epic test environment', 'Teams', 'Excel'],
        ai: { hours: 7, first: 'Build requests summarized, matched to duplicates and sized before I rank them' }
      },
      it_him_mgr: {
        salary: [36000, 52000],
        about: 'I make sure every chart is complete, signed and released only to people who have a right to see it.',
        day: [
          'I start with the list of charts with unsigned notes and remind the physicians on it.',
          'At the documentation integrity huddle I look at open queries and response rates by physician.',
          'Privacy questions from the release of information desk come to me, and so do complaints like a misdirected fax.',
          'I track turnaround on record requests and now and then update the retention schedule.'
        ],
        pain: 'I chase the same physicians for unsigned notes every week, with reminder emails I write one at a time.',
        tools: ['Epic chart deficiency list', 'Verisma request tracker', 'Outlook', 'Excel'],
        ai: { hours: 8, first: 'Reminders for unsigned notes and unanswered queries sent and followed up automatically' }
      },
      it_analyst: {
        salary: [32000, 48000],
        about: 'I build and maintain what clinicians see on screen: order sets, alerts, interfaces, and the fix when something breaks.',
        day: [
          'I check the interface monitors and pick up incidents escalated by the service desk.',
          'Most of the morning is build work, such as a new order set for pneumonia admissions.',
          'I test each change in the training environment and write up the results for the change advisory board.',
          'Some afternoons go to audits, like comparing AI-suggested acuity levels with what the nurses decided.'
        ],
        pain: 'Every change needs test scripts and a downtime procedure written out by hand, which takes longer than the build itself.',
        tools: ['Epic build environment', 'ServiceNow incidents', 'Interface monitor', 'Excel'],
        ai: { hours: 8, first: 'Test scripts, change write-ups and downtime procedures drafted from the build' }
      },
      it_cdi: {
        salary: [28000, 40000],
        about: 'I read charts while the patient is still here and ask physicians to document what the labs and treatment already show.',
        day: [
          'I open my worklist of patients who have been in a bed for a day.',
          'For each chart I read notes, labs and orders, looking for conditions that are treated but never named.',
          'I write non-leading queries to the hospitalists and follow up the ones still unanswered.',
          'Before discharge I reconcile the diagnosis-related group with the coder.'
        ],
        pain: 'I can read only a fraction of the charts, so missing diagnoses surface after the bill has gone out.',
        tools: ['Epic chart review', 'Solventum 360 Encompass', 'Query worklist', 'Teams'],
        ai: { hours: 12, first: 'Every chart read daily and ranked by likely gaps, with the evidence and a draft query' }
      },
      it_roi: {
        salary: [14500, 20000],
        about: 'I send copies of medical records to insurers, lawyers, other hospitals and patients, and only what each may receive.',
        day: [
          'I log the new requests and check each authorization for a signature, dates and scope.',
          'I find the right patient, the dates asked for and the document types in the record.',
          'Then I go through every page and remove anything that belongs to another patient or is specially protected.',
          'I send through the secure portal, log the disclosure and pass doubtful requests up for a privacy review.'
        ],
        pain: 'I check every page of every release by eye, because one page from the wrong patient is a privacy breach.',
        tools: ['Verisma request queue', 'Epic chart review', 'Secure delivery portal', 'Fax inbox'],
        ai: { hours: 15, first: 'Authorization checks and page assembly, with misfiled or sensitive pages flagged for me' }
      },
      it_support: {
        salary: [15500, 22500],
        about: 'I am who clinicians call when they are locked out or a device dies. I get them working again or find the person who can.',
        day: [
          'Shift change is my rush hour, with nurses locked out just when they need to chart.',
          'I verify each caller, then reset passwords and unlock accounts system by system.',
          'Between calls I set up record access for new hires and swap broken barcode scanners on the ward.',
          'Application faults I cannot fix go to an analyst, with the steps I already tried written in the ticket.'
        ],
        pain: 'Most of my tickets are password resets and lockouts, each one a nurse who cannot chart or give medications until I pick up.',
        tools: ['ServiceNow', 'Account administration console', 'Remote desktop tool', 'Desk phone'],
        ai: { hours: 13, first: 'Password resets and lockouts handled by a chat or voice agent, other tickets summarized and routed' }
      },
      nsg_head: {
        salary: [52000, 75000],
        about: 'I oversee nursing operations across the units: the schedules, the overtime and agency budget, and the hiring that keeps shifts covered.',
        day: [
          'I begin at the staffing huddle, comparing tonight\'s grid with the patient census.',
          'I round with the charge nurses in the emergency department and on the ward.',
          'Desk time is approvals: the six-week schedule, pay and start dates for new hires, overtime and agency hours by unit.',
          'Weekly I review open positions with the recruiter and send the staffing report to the Chief Nursing Officer.'
        ],
        pain: 'I sign off a six-week schedule that took days to build and is out of date by the first sick call.',
        tools: ['symplr Time and Scheduling', 'Overtime and agency report', 'Workday Recruiting', 'Outlook'],
        ai: { hours: 6, first: 'Staffing report and overtime analysis prepared for each pay period' }
      },
      nsg_supervisor: {
        salary: [38000, 54000],
        about: 'I am the senior nurse for the whole building on my shift. I decide where patients and nurses go when we are short of both.',
        day: [
          'I take over at the daily bed meeting with the list of admitted patients still waiting in the emergency department.',
          'Then I walk the units and check staffing against the census with my own eyes.',
          'All shift I place patients, move float nurses and approve overtime or an agency nurse after a sick call.',
          'The hard calls come late: who gets the last monitored bed, or calling in the on-call operating room team.'
        ],
        pain: 'Covering one sick call can take a dozen calls and texts, while I should be deciding where the sickest patients go.',
        tools: ['Epic Grand Central bed board', 'Staffing grid', 'Hospital phone', 'Pager'],
        ai: { hours: 4, first: 'Open shifts offered to qualified nurses automatically, and bed matches proposed for my approval' }
      },
      nsg_hr_mgr: {
        salary: [42000, 62000],
        about: 'I handle the people side of nursing: pay offers, union questions, licenses and the reasons nurses leave us.',
        day: [
          'I check which nursing licenses expire this month and who has not renewed yet.',
          'I approve offers, sometimes above the pay band for a critical care nurse we badly need.',
          'Midday I draft our reply to a staffing grievance from the nurses union.',
          'With the Director of Nursing I review turnover and what the exit interviews keep telling us.'
        ],
        pain: 'Exit interviews sit in dozens of free-text files, and reading them all for themes is the job I never get to.',
        tools: ['Workday HR records', 'License tracking spreadsheet', 'Outlook', 'Word'],
        ai: { hours: 7, first: 'Exit interview themes summarized and license expiry dates tracked automatically' }
      },
      nsg_educator: {
        salary: [28000, 40000],
        about: 'I teach. New nurses get their orientation from me, and experienced ones learn each new device and procedure in my classes.',
        day: [
          'On orientation weeks I spend the morning with the newly hired nurses.',
          'I teach on the units too, this month the new infusion pumps and how to review AI-drafted flowsheet entries.',
          'I sign off competencies for graduate nurses at the bedside.',
          'Back at my desk I check who is overdue on life support certification and book them into a class.'
        ],
        pain: 'Tracking who is overdue on which certification is a spreadsheet I update by hand from paper sign-in sheets.',
        tools: ['Learning management system', 'Competency tracking spreadsheet', 'PowerPoint', 'Outlook'],
        ai: { hours: 4, first: 'Certification tracking with automatic reminders, and first drafts of class materials' }
      },
      nsg_flow: {
        salary: [21500, 30500],
        about: 'I match patients who need a bed with beds that are free, clean and staffed, as fast as the building allows.',
        day: [
          'Before the daily bed meeting I collect expected discharges from each charge nurse and update the bed board.',
          'Bed requests arrive from the emergency department, and I weigh isolation, monitoring and nurse workload.',
          'For each match I ask housekeeping to clean that bed first and send a transport request.',
          'I also arrange transfers in from smaller hospitals once the house supervisor accepts them.'
        ],
        pain: 'I phone every unit to ask which beds are free, so patients wait on stretchers for beds that are already empty.',
        tools: ['Epic Grand Central bed board', 'Housekeeping request screen', 'Desk phone', 'Pager'],
        ai: { hours: 10, first: 'Bed requests matched to suitable beds, with cleaning and transport tasks created in order' }
      },
      nsg_staffing: {
        salary: [17000, 24000],
        about: 'I build the nurse schedules and fill the holes in them, six weeks ahead and then again every single day.',
        day: [
          'I start with last night\'s sick calls and the staffing requests from the units.',
          'I text the float pool first, and book an agency nurse only if the house supervisor approves it.',
          'The rest of the morning I enter time-off requests and work on the next six-week schedule.',
          'I check the rules, like no more than 3 shifts in a row, and send the draft to each charge nurse.'
        ],
        pain: 'I build each grid by hand against a dozen rules, then text nurses one by one to fill every open shift.',
        tools: ['symplr Time and Scheduling', 'Float pool group text', 'Excel', 'Outlook'],
        ai: { hours: 8, first: 'Draft roster that respects the rules, with open shifts offered to qualified nurses' }
      },
      nsg_recruiter: {
        salary: [21000, 32000],
        about: 'I find nurses for our open positions and get them from application to first day before another hospital does.',
        day: [
          'I read the applications that came in overnight, today for an emergency nurse position.',
          'I phone candidates to check license, experience and which shifts they want.',
          'Scheduling interviews with the charge nurses takes the middle of my day.',
          'I verify licenses with the state board, call with offers and send new hires the onboarding checklist.'
        ],
        pain: 'Good nurses accept another offer while I am still trading emails to find an interview time with a charge nurse.',
        tools: ['Workday Recruiting', 'State board license lookup', 'Outlook calendar', 'LinkedIn'],
        ai: { hours: 9, first: 'Applicant screening and interview booking directly into the charge nurses\' calendars' }
      },
      exec_quality: {
        salary: [75000, 110000],
        about: 'I watch over patient safety and what we report to regulators. When something goes wrong, I lead the search for why.',
        day: [
          'I start at the patient safety huddle with whatever happened overnight.',
          'I review the hospital scorecard, where sepsis bundle compliance is below target this month.',
          'Afternoons I lead root cause analyses, most recently on a wrong-site surgery near miss.',
          'Each quarter I approve the quality data submission to Medicare, and I keep us ready for an unannounced survey.'
        ],
        pain: 'Our measures are abstracted from a sample months later, so I steer on old data from a fraction of our patients.',
        tools: ['Hospital quality scorecard', 'Incident reporting system', 'PowerPoint', 'Outlook'],
        ai: { hours: 6, first: 'Scorecards built from every eligible case within days, not a sample months later' }
      },
      exec_quality_mgr: {
        salary: [40000, 58000],
        about: 'I collect every fall, error and complaint in the hospital, investigate the serious ones and prepare each measure we submit.',
        day: [
          'I triage the new incident reports from the units and pick the ones that need an investigation.',
          'I interview staff after serious events, such as a patient fall with injury.',
          'I send the abstractor this month\'s measure case list and check a sample of what comes back.',
          'I answer complaint letters, send sepsis feedback to the emergency chief and build the scorecard for the Chief Medical Officer.'
        ],
        pain: 'Incident reports arrive as free text under whatever category the reporter picked, so I read and re-sort each one by hand.',
        tools: ['Incident reporting system', 'Carta Healthcare abstraction review', 'Excel', 'Word'],
        ai: { hours: 9, first: 'Incident reports classified and summarized on arrival, with similar events linked' }
      },
      exec_analyst: {
        salary: [32000, 46000],
        about: 'I turn the hospital\'s data into answers for the executives: volumes, length of stay, margin and why they moved.',
        day: [
          'I refresh the monthly dashboard of volumes, length of stay and margin.',
          'I pull the revenue cycle and nurse staffing reports into the draft board report and check that the figures agree.',
          'Most afternoons I work on one question, like why surgical cases came in under budget or whether a second CT scanner pays back.',
          'I send the draft board report to the Chief Financial Officer and fix what comes back.'
        ],
        pain: 'Finance and quality report different discharge counts, and I lose days finding which system is wrong before I write a word.',
        tools: ['Workday Adaptive Planning', 'Excel', 'SQL reporting database', 'PowerPoint'],
        ai: { hours: 11, first: 'Figures pulled with their sources, mismatches flagged and variance commentary drafted' }
      },
      exec_abstractor: {
        salary: [22000, 31000],
        about: 'I am a nurse who reads finished charts to answer the questions regulators ask, such as when the first antibiotic was given.',
        day: [
          'I take the next case from this month\'s measure list, usually sepsis or stroke.',
          'I read the chart for times, doses and results and answer dozens of data elements in the abstraction tool.',
          'On cases the AI has already read, I validate its answers against the chart.',
          'Near the deadline I enter stroke cases in the national registry and submit the quarterly measure file.'
        ],
        pain: 'I hunt through notes for single timestamps, about 45 minutes a case, so we only ever review a sample.',
        tools: ['Carta Healthcare abstraction tool', 'Epic chart review', 'National stroke registry portal', 'Excel'],
        ai: { hours: 15, first: 'Each data element answered from the chart with a link to the note it came from' }
      },
      exec_ea: {
        salary: [21000, 30000],
        about: 'I keep the executives\' calendars, meetings and paperwork in order, and I run the logistics of every board meeting.',
        day: [
          'I rebuild the calendars around whatever moved overnight.',
          'I send the department report requests for the board report and chase the ones that are late.',
          'I prepare the agenda for the medical executive committee and book the meetings the CEO has with outside delegations.',
          'Before the trustees meet I schedule the board meeting and get the final report to the Chief Executive Officer.'
        ],
        pain: 'Every month I chase the same department reports by email and paste them into one document from five different formats.',
        tools: ['Outlook calendar', 'Word', 'Teams', 'Board meeting folder'],
        ai: { hours: 10, first: 'Department reports collected and merged into the board report, and meetings scheduled' }
      },
      exec_fellow: {
        salary: [14000, 18000],
        about: 'I am spending a year learning how a hospital is run, shadowing the executives and doing the analysis they have no time for.',
        day: [
          'I shadow the Chief Operating Officer at the daily bed meeting and take notes.',
          'I take the minutes at the patient safety huddle and send them out.',
          'Project time is for the Decision Support Analyst: benchmarking emergency wait times, or a business case for an infusion center.',
          'I finish by summarizing patient survey comments for the executive team.'
        ],
        pain: 'I read hundreds of patient survey comments one by one and sort them into themes in a spreadsheet.',
        tools: ['Excel', 'PowerPoint', 'Patient survey portal', 'Teams'],
        ai: { hours: 12, first: 'Survey comments grouped into themes, plus first drafts of minutes and benchmarks' }
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
