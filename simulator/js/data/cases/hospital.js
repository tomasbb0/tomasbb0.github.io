/* The workflows of Alder Point General Hospital (hospital) in depth: what happens in each step, one invented case from start
   to finish, what goes wrong, the words, and documented cases of real organizations.
   js/ui/workflows.js loads this file when the first workflow of the company is opened.
   Format and rules: handoff/cases/WRITING.md. Sources of the real cases: handoff/cases/SOURCES-hospital.md.
   Check: node tools/test-cases.js hospital */
(function (root) {
  root.ORGSIM_CASES = root.ORGSIM_CASES || {};
  root.ORGSIM_CASES['hospital'] = {
    triage: {
      about: [
        'People come through one door with chest pain, cut fingers, fevers and worse, in no useful order. A triage nurse has a few minutes with each to choose a level from 1 to 5. Level 1 needs saving now, level 2 cannot safely wait, and the rest are sorted largely by how much testing and treatment they will need.',
        'The level decides who waits. A sick person ranked too low sits in a plastic chair while nobody is looking at them. A well person ranked too high takes a bay that somebody else needed.'
      ],
      hand: [
        'Complaint in the patient\'s words, pulse, blood pressure, temperature, breathing and oxygen level, then pain from 0 to 10. A second patient at the window often cuts this short.',
        'Old visits sit behind several screens. The drug list matters most, because some heart pills hold the pulse down and make a sick person look calm.',
        'No calculator. The nurse first asks whether this person is at high risk and cannot safely wait, and only then counts the tests and treatments ahead.',
        'Typed while the next person stands waiting, so "weak, family worried" is what survives. Whatever the relative actually said is often lost.',
        'The patient moves to another desk for name, date of birth, insurance card and consent. Somebody who worsens in that line is seen only if a relative speaks up.',
        'Told in passing, often across a busy room. With no free bay, the charge nurse has to decide who already inside can move.'
      ],
      ai: [
        'Medicines, allergies and the blood pressure of earlier visits are on screen at once. A home list that nobody has updated shows up just as neatly, so the nurse still asks.',
        'A level with its reasons: these vitals, this complaint, these old diagnoses. It knows nothing that was never typed in, such as how a patient behaved over breakfast.',
        'A flag means look now. No flag means little: older people and people on certain drugs can have sepsis without fever or a racing pulse.',
        'The nurse looks, listens and asks the family what is different today. Overruling the suggestion takes one click and one typed reason.',
        'The software can list the queue by level, but not tell that the person in bay 4 is about to go for a scan. That knowledge is the charge nurse\'s.'
      ],
      example: {
        title: 'A calm pulse that proved nothing',
        start: 'On Thursday, December 3, at 19:05, Agathe Penrose, 81, walks in with a daughter, Elin. Agathe calls it only tiredness. Temperature 37.2, pulse 78, blood pressure 112/64. The waiting room is full, and nothing on the screen looks alarming.',
        hand: [
          { at: 'Thu Dec 3, 19:05', who: 'ed_triage', spent: 3, text: 'Takes the complaint, vital signs and pain score. Everything sits near normal.' },
          { at: '19:08', who: 'ed_triage', spent: 2, text: 'Digs out the record: a beta blocker for the heart, and 148/80 in March.' },
          { at: '19:10', who: 'ed_triage', spent: 1, text: 'Picks level 3: stable, but blood tests and more will be needed.' },
          { at: '19:11', who: 'ed_triage', spent: 2, text: 'Types "tired, normal vitals" while the next patient waits.', doc: 'Triage note' },
          { at: '19:13', who: 'sh_patient', text: 'Queues at registration, then sits down in the waiting room.', doc: 'Registration form' },
          { at: '19:48', who: 'sh_family', text: 'Elin returns to the window: this morning Agathe could not find the kitchen.' },
          { at: '19:49', who: 'ed_triage', spent: 2, text: 'Asks what is usual, compares today with the March pressure and changes the level to 2.' },
          { at: '19:51', who: 'ed_triage', spent: 1, text: 'Tells the charge nurse that Agathe needs the next bay.' }
        ],
        ai: [
          { at: 'Thu Dec 3, 19:05', who: 'ai', text: 'Puts the beta blocker and the March blood pressure on the triage screen.' },
          { at: '19:06', who: 'ed_triage', spent: 3, text: 'Takes the complaint, vital signs and pain score.' },
          { at: '19:09', who: 'ai', text: 'Suggests level 3: normal vitals, weakness, several tests likely. No sepsis flag.' },
          { at: '19:09', who: 'ed_triage', spent: 4, text: 'Sees the low pressure for Agathe, asks Elin what changed, hears about the kitchen and sets level 2.', doc: 'Triage note' },
          { at: '19:13', who: 'ed_charge', spent: 1, text: 'Moves a patient who is waiting for a ride and gives Agathe bay 7.', doc: 'Bay assignment' }
        ],
        decision: 'Level 2, against the suggestion of level 3. New confusion in an older person is high risk on its own, and the beta blocker means a pulse of 78 reassures nobody. Blood tests later that evening point to sepsis from a urine infection.',
        result: [
          ['Level 2 set', 'at 19:49', 'at 19:13'],
          ['Confusion comes out', 'when Elin returns', 'because the nurse asks']
        ]
      },
      wrong: [
        { what: 'A patient gets worse in the waiting room after a fair first level.', seen: 'A relative comes to the window, or a second set of vitals looks different.', then: 'The nurse re-rates the patient. Departments set how often each level is checked again.' },
        { what: 'Nurses start to accept the suggested level without examining.', seen: 'A review of charts finds almost no overrides, even in unusual cases.', then: 'The charge nurse goes through a sample each week, starting with patients who were admitted from level 3 or lower.' }
      ],
      words: [
        ['Triage', 'Sorting patients by how urgently they need care, not by arrival time.'],
        ['Acuity level', 'A number from 1 to 5 for urgency, with 1 the most urgent.'],
        ['Sepsis', 'A dangerous reaction of the whole body to an infection.'],
        ['Beta blocker', 'A heart and blood pressure medicine that also slows the pulse.'],
        ['Vital signs', 'Pulse, blood pressure, temperature, breathing rate and oxygen level.']
      ],
      real: [
        {
          who: 'Three emergency departments studied by Johns Hopkins and Yale researchers',
          year: '2021 to 2023',
          went: 'well',
          did: 'The departments replaced the usual five-level scale with TriageGO, software that suggests a level while nurses keep the final choice, and compared 12,147 chest pain visits before and after.',
          result: 'For patients admitted to hospital, the median stay in the department fell from 657.5 to 502.0 minutes. Deaths within 30 days did not change.',
          by: 'A study in JAMA Internal Medicine, 2024. Some authors earn royalties or grants from the maker',
          kind: 'study',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11264065'
        },
        {
          who: 'Hull Royal Infirmary',
          year: '2024',
          went: 'badly',
          did: 'This English hospital received a patient, 36, already found elsewhere to have warning signs of sepsis. Amid confusion over an expected emergency, the patient and 15 others were effectively told to leave.',
          result: 'Treatment started about 24 hours late, which the coroner found contributed to the death. The coroner also criticized two triage systems running at once.',
          by: 'A coroner\'s report of May 2026',
          kind: 'court',
          url: 'https://www.judiciary.uk/prevention-of-future-death-reports/garth-pretorius-prevention-of-future-deaths-report/'
        }
      ]
    },

    ed_charting: {
      about: [
        'A physician sees a patient, decides what is going on and what to do, and has to leave a record of it. The note says what the patient told, what the examination found, which dangers were considered and why the patient went home or stayed. The next doctor reads it, and the bill is coded from it.',
        'In an emergency room the next patient does not wait for the typing. Notes pile up until after the shift, when six ankles and three chest pains blur into each other, and a detail nobody wrote down is as good as never examined.'
      ],
      hand: [
        'Questions, then hands: where it hurts, what moves, what feels numb. The findings land as scribbles on a folded sheet in a pocket.',
        'Typed in pieces between patients. The reasoning, meaning what was ruled out and why, takes longest and is what a court or a colleague later looks for.',
        'Each order is a separate screen. A result arrives twenty minutes later, and the physician has to remember to go back and add what it changed.',
        'A stock leaflet for the diagnosis, then edits by hand: which warning signs, which follow-up, which medicine. Under pressure the stock text goes out unchanged.',
        'Unsigned notes wait in a list. At eleven at night the physician rebuilds a visit from the orders and whatever the pocket sheet still says.'
      ],
      ai: [
        'The patient is asked first and may say no. The draft holds what was said aloud, so a finding the physician only felt or saw is missing or guessed.',
        '"Let us get a picture of that wrist" becomes a waiting order. Nothing goes out until the physician picks the side and the reason and confirms it.',
        'Written for a reader without medical training, from the draft note. If the note is wrong, the instructions are wrong in friendlier words.',
        'The physician reads it as if a student had written it: was this examined, was this said, is this my diagnosis. The signature makes it theirs.'
      ],
      example: {
        title: 'The finding that was never spoken',
        start: 'On Saturday, December 5, at 16:20, Emil Pardo, 24, arrives holding a wrist after flying over the handlebars of a bicycle. The X-ray will show no break. The one thing that says otherwise is where it hurts when pressed.',
        hand: [
          { at: 'Sat Dec 5, 16:20', who: 'ed_attending', spent: 5, text: 'Examines the wrist and jots: sharp pain in the hollow at the base of the thumb.' },
          { at: '16:25', who: 'ed_attending', spent: 2, text: 'Orders wrist X-rays with views of the scaphoid bone.', doc: 'Imaging order' },
          { at: '17:00', who: 'ed_attending', spent: 3, text: 'Sees no break, keeps the suspicion and types a short plan.' },
          { at: '17:03', who: 'ed_attending', spent: 2, text: 'Writes instructions: splint, no weight on the hand, return for a second look.' },
          { at: '17:10', who: 'ed_rn', text: 'Fits the splint and goes through the sheet with Emil.', doc: 'Discharge instructions' },
          { at: '23:05', who: 'ed_attending', spent: 2, text: 'Finishes the note from the pocket sheet and signs it.', doc: 'Emergency visit note' }
        ],
        ai: [
          { at: 'Sat Dec 5, 16:20', who: 'ai', text: 'Records, after Emil agrees, and hears "does that hurt" and "yes, there".' },
          { at: '16:20', who: 'ed_attending', spent: 4, text: 'Examines the wrist, pressing into the hollow at the base of the thumb.' },
          { at: '16:25', who: 'ed_attending', spent: 1, text: 'Confirms the queued X-ray order and adds the scaphoid views.', doc: 'Imaging order' },
          { at: '17:00', who: 'ai', text: 'Drafts "wrist sprain, X-ray normal" and a leaflet: move the wrist as pain allows.' },
          { at: '17:01', who: 'ed_attending', spent: 4, text: 'Adds the tender spot, changes the diagnosis to possible scaphoid fracture, rewrites the plan and signs.', doc: 'Emergency visit note' },
          { at: '17:06', who: 'ed_attending', spent: 1, text: 'Checks that the new leaflet says splint and second look, and releases it.' }
        ],
        decision: 'Splint the wrist and see Emil again in 10 to 14 days. A broken scaphoid can hide on the first X-ray, and left loose it may not heal. "Yes, there" told the software nothing about where "there" was.',
        result: [
          ['Note signed', 'at 23:05, after the shift', 'at 17:01'],
          ['Tender spot recorded', 'on paper, then typed', 'only after the correction']
        ]
      },
      wrong: [
        { what: 'The draft says something that was never said or done.', seen: 'A line such as "no masses found" after no one checked for one.', then: 'The physician deletes it before signing. Departments sample signed notes against the recording while it still exists.' },
        { what: 'A drug name is heard wrong.', seen: 'The pharmacist queries a medicine that does not fit the patient.', then: 'The physician corrects note and order, and the error is reported to the vendor.' },
        { what: 'Signing becomes a reflex.', seen: 'Long notes signed seconds after they appear.', then: 'The chief looks at the time between draft and signature and talks to the physician.' }
      ],
      words: [
        ['Ambient scribe', 'Software that listens to a visit and drafts the note from the conversation.'],
        ['Scaphoid', 'A small wrist bone near the thumb that is easy to break and hard to see.'],
        ['Medical decision making', 'The part of a note that says what was considered, ruled out and chosen.'],
        ['Order', 'A formal instruction for a test, a drug or a treatment, entered in the record.']
      ],
      real: [
        {
          who: 'Memorial Hermann',
          year: '2026',
          went: 'mixed',
          did: 'This health system in Houston put an AI scribe into all its emergency departments. A physician leader says many doctors came to prefer it to a human scribe, while some still dictate.',
          result: 'Doctors see a few more patients per shift, but the leader says they are often not the bottleneck: admitted patients waiting for beds are.',
          by: 'Christopher Langan of the health system, interviewed by Healthcare Innovation in November 2026',
          kind: 'press',
          url: 'https://www.hcinnovationgroup.com/analytics-ai/generative-ai/article/55421410/ambient-scribes-making-inroads-in-the-emergency-department'
        },
        {
          who: 'Supply Ontario',
          year: '2026',
          went: 'badly',
          did: 'This purchasing agency of a Canadian province approved 20 AI scribe vendors after testing them on two recorded mock visits. The province\'s Auditor General then read the evaluators\' comments.',
          result: 'Nine of the 20 systems made things up, such as blood tests nobody mentioned, and 12 wrote down a different drug from the one prescribed.',
          by: 'Office of the Auditor General of Ontario, special report of May 2026',
          kind: 'audit',
          url: 'https://www.auditor.on.ca/en/content/specialreports/specialreports/en26/2026_AI_EN.pdf'
        }
      ]
    },

    nurse_charting: {
      about: [
        'A ward nurse looks after several patients for twelve hours and writes down what happens to each: vital signs, pain, skin, drips, what went in and what came out, who was taught what. At the end of the shift it is all boiled down for the nurse who takes over.',
        'The record is how one shift warns the next. Charted three hours late, a blood pressure carries the wrong time. Spread over twenty rows that nobody reads side by side, a slow slide looks like twenty ordinary numbers.'
      ],
      hand: [
        'Head to toe: breathing, heart, belly, skin, lines, mind. Findings go onto a paper "brain", a folded sheet with a box for each patient.',
        'Dozens of rows with dropdowns, filled at a computer in the hallway. A call light interrupts, and half an assessment waits until lunch.',
        'Fall risk and pressure injury risk are scored from short checklists. Teaching is the easiest thing to do and then forget to write.',
        'Orders, results, notes and flowsheets are opened in turn. The nurse hunts for what changed, which no single screen says.',
        'At the bedside, with the patient listening: what happened, what to watch, what is due. Drips and dressings are looked at together.'
      ],
      ai: [
        'The nurse says it while doing it: "left heel is red, skin not broken". Each value lands in its row as a proposal. A silent look produces nothing.',
        'It gathers orders, results and charted values into a few lines. It is good at what happened and weak at what it means that two things moved together.',
        'Nothing is filed until the nurse accepts it. A value heard from the television or a visitor has to be caught here.',
        'Whether this patient looks worse than at seven is judged in the room. So is the call to the doctor and what gets said in it.'
      ],
      example: {
        title: 'Ninety-four percent all afternoon',
        start: 'On Tuesday, December 8, Alton Pickering, 74, is on day two of treatment for pneumonia. Alton\'s oxygen level reads 95 percent in the morning and 94 at three in the afternoon. The order says to keep it at 92 or higher. It is being kept.',
        hand: [
          { at: 'Tue Dec 8, 07:30', who: 'ward_rn', spent: 12, text: 'Assesses Alton: 95 percent on 1 liter of oxygen, talking in full sentences.' },
          { at: '07:45', who: 'ward_rn', spent: 10, text: 'Fills the flowsheet rows for the morning.' },
          { at: '11:00', who: 'ward_cna', text: 'Reports 94 percent. The flow went to 2 liters an hour earlier.', doc: 'Vital signs round' },
          { at: '13:00', who: 'ward_rn', spent: 6, text: 'Charts fall and skin scores and what Alton was taught about breathing exercises.' },
          { at: '15:00', who: 'ward_cna', text: 'Reports 94 percent again, now on 4 liters.', doc: 'Vital signs round' },
          { at: '18:20', who: 'ward_rn', spent: 7, text: 'Reads back for handoff and only now sees 1, 2 and 4 liters in a row.' },
          { at: '18:27', who: 'ward_rn', text: 'Calls the hospitalist: the same level now takes four times the oxygen.', doc: 'Change of condition call' },
          { at: '19:00', who: 'ward_rn', spent: 5, text: 'Gives bedside report and flags the rising oxygen need.', doc: 'Shift handoff report' }
        ],
        ai: [
          { at: 'Tue Dec 8, 07:30', who: 'ward_rn', spent: 12, text: 'Assesses Alton, saying each finding aloud.' },
          { at: '07:42', who: 'ai', text: 'Proposes flowsheet values from what was said, including 95 percent on 1 liter.' },
          { at: '07:42', who: 'ward_rn', spent: 6, text: 'Checks and files the proposed values, here and after later rounds.' },
          { at: '13:00', who: 'ward_rn', spent: 6, text: 'Charts fall and skin scores and the teaching.' },
          { at: '15:05', who: 'ai', text: 'Drafts the summary: "oxygen saturation stable, 94 to 95 percent".' },
          { at: '15:06', who: 'ward_rn', spent: 3, text: 'Reads the flow column next to the draft: 1, 2, 4 liters. Deletes "stable".' },
          { at: '15:10', who: 'ward_rn', text: 'Calls the hospitalist, who comes and orders a new chest X-ray.', doc: 'Change of condition call' },
          { at: '19:00', who: 'ward_rn', spent: 5, text: 'Hands over at the bedside, with the time of each change in flow.', doc: 'Shift handoff report' }
        ],
        decision: 'The nurse calls, although no value crossed the line in the order. The level held only because the oxygen went up, step by step, by different hands. Each step was allowed. Together they said the lungs were getting worse.',
        result: [
          ['Doctor hears of it', 'at 18:27', 'at 15:10'],
          ['Rising oxygen need seen', 'until handoff', 'until the nurse deletes it']
        ]
      },
      wrong: [
        { what: 'A value is charted for the wrong patient.', seen: 'A sudden jump that the patient in the bed does not show.', then: 'The nurse strikes it through with a reason and takes a new reading. Scanning the wristband first prevents most of these.' },
        { what: 'Yesterday\'s text is copied forward.', seen: 'A dressing is described days after it was removed.', then: 'The charge nurse spot checks charts against the patient and takes it up with the writer.' },
        { what: 'Proposed values are accepted in a block.', seen: 'A number in the chart that nobody said or measured.', then: 'The unit sets a rule to accept row by row and audits a few shifts.' }
      ],
      words: [
        ['Flowsheet', 'The grid in the record where repeated measurements are entered by time.'],
        ['Handoff', 'Passing responsibility for a patient to the next nurse, with what they need to know.'],
        ['Oxygen saturation', 'The share of the blood\'s oxygen carrying capacity in use, in percent.'],
        ['Pressure injury', 'Damage to the skin from lying or sitting on one spot too long.']
      ],
      real: [
        {
          who: 'Scripps Health',
          year: '2026',
          went: 'well',
          did: 'This health system in San Diego began testing an ambient tool with eight nurses and three nursing assistants at one hospital, who say their care aloud and then check what it wrote.',
          result: 'After more than 1,400 recordings, the time to file patient information was 31% lower. It is a small pilot, measured by the system itself.',
          by: 'Scripps Health, news release, December 2026',
          kind: 'company',
          url: 'https://www.scripps.org/news_items/8273-scripps-health-first-in-san-diego-to-pilot-ai-listening-tool-for-nurses'
        },
        {
          who: 'Dorset HealthCare',
          year: '2024',
          went: 'badly',
          did: 'At a mental health ward of this English trust, a verbal handover put untrue choking and diet notes into the record of a patient, 89. A later daily handover sheet lacked relevant information.',
          result: 'The death two weeks after the ward move had natural causes, worsened by food in the airway. The coroner warned that agency staff rely on these handovers.',
          by: 'A coroner\'s report of February 2026',
          kind: 'court',
          url: 'https://www.judiciary.uk/prevention-of-future-death-reports/james-fitzpatrick-prevention-of-future-deaths-report/'
        }
      ]
    },

    discharge: {
      about: [
        'The hospitalist decides that someone can go home. Before the patient leaves, the stay has to be turned into three things: a summary for the family doctor, a list of medicines to continue, stop and start, and instructions the patient can follow at the kitchen table.',
        'From the door onward, the hospital no longer watches. Whatever is unclear on paper gets worked out at home by a tired person with a bag of old and new boxes, and the family doctor may hear nothing for days.'
      ],
      hand: [
        'A week of notes from several doctors, plus scans, lab values and consultant letters. The reason something was stopped on day three is often in one line of one note.',
        'Told by problem, not by day. Results still pending need a name beside them, or nobody will ever look at them.',
        'Admission list against hospital orders, drug by drug. The admission list itself may be wrong, built from a tired patient\'s memory at night.',
        'Warning signs, diet, wounds, who to call. Appointments are phoned in, and a Friday afternoon gets no answer.',
        'Signed when the writer finds a quiet hour. The family doctor may see the patient before the letter arrives.'
      ],
      ai: [
        'Drafted from the whole stay, so little is forgotten and much is too long. It can carry an early wrong guess forward as if it were settled.',
        'Lists what the orders say changed and which results are open. A medicine nobody wrote down at admission does not appear at all.',
        'Short sentences and plain words, from the signed facts. It cannot know who at home sorts the pills.',
        'Every line is checked against the chart, above all the diagnoses and the drugs. The hospitalist answers for the signed text.',
        'The nurse asks the patient to say back what they will do tomorrow morning. This teach-back is where gaps come out.'
      ],
      example: {
        title: 'The pills already in the box',
        start: 'On Friday, December 11, Augustin Eller, 79, is ready to go home. The hospital has swapped one blood thinner, warfarin, for another, apixaban. The daughter, Paula, fills Augustin\'s weekly pill box on Sundays. It already holds warfarin until Sunday.',
        hand: [
          { at: 'Fri Dec 11, 10:00', who: 'ward_hospitalist', spent: 8, text: 'Decides on discharge and reads back through six days of notes.', doc: 'Discharge order' },
          { at: '14:00', who: 'ward_hospitalist', spent: 7, text: 'Writes the hospital course and the diagnoses.' },
          { at: '14:07', who: 'ward_hospitalist', spent: 5, text: 'Lists the medicines: stop warfarin, start apixaban.', doc: 'Discharge medication list' },
          { at: '14:12', who: 'ward_hospitalist', spent: 4, text: 'Writes instructions and books a clinic visit.' },
          { at: '16:00', who: 'ward_rn', spent: 5, text: 'Reads the sheet to Augustin, who nods and has no questions.', doc: 'After-visit summary' },
          { at: 'Sat Dec 12, 09:40', who: 'sh_family', text: 'Paula phones: does the new pill go into the box with the others?' },
          { at: 'Tue Dec 15, 18:00', who: 'ward_hospitalist', spent: 1, text: 'Signs and sends the summary to the family doctor.', doc: 'Discharge summary' }
        ],
        ai: [
          { at: 'Fri Dec 11, 10:00', who: 'ai', text: 'Drafts the hospital course and lists the change from warfarin to apixaban.' },
          { at: '10:01', who: 'ai', text: 'Drafts instructions: "Stop warfarin. Start apixaban today."' },
          { at: '11:00', who: 'ward_hospitalist', spent: 13, text: 'Checks every statement, removes an old diagnosis and signs.', doc: 'Discharge summary' },
          { at: '14:00', who: 'ward_rn', spent: 9, text: 'Asks Augustin to explain tomorrow morning. Answer: "I take what Paula put in the box."', doc: 'After-visit summary' },
          { at: '17:30', who: 'sh_family', text: 'Paula brings the box. The nurse and Paula take the warfarin out together.' }
        ],
        decision: 'The warfarin has to leave the box before anyone takes another dose from it. Two blood thinners at once raise the risk of serious bleeding. The paper was correct all along. The box does not read paper.',
        result: [
          ['Warfarin leaves the box', 'after a Saturday phone call', 'before Augustin leaves'],
          ['Summary reaches the doctor', 'four days later', 'the same day']
        ]
      },
      wrong: [
        { what: 'A stopped medicine keeps being taken or dispensed.', seen: 'A bleed, a fall or a question from the neighborhood pharmacy.', then: 'The ward calls home, the pharmacy is told to cancel old repeats, and an incident report is filed.' },
        { what: 'A pending result comes back and belongs to nobody.', seen: 'Weeks later, when the family doctor finds it by chance.', then: 'The summary names who follows up each open test. The hospital searches for unread results.' },
        { what: 'The draft states a suspicion as a diagnosis.', seen: 'A coder or the family doctor asks where it was confirmed.', then: 'The hospitalist amends the signed summary and sends the new version.' }
      ],
      words: [
        ['Hospital course', 'The part of the summary that tells what happened during the stay, problem by problem.'],
        ['Blood thinner', 'A medicine against blood clots. Doctors call it an anticoagulant.'],
        ['Pending result', 'A test sent off during the stay whose answer has not yet arrived.'],
        ['Teach-back', 'Asking patients to explain the plan in their own words to see what landed.']
      ],
      real: [
        {
          who: 'Stanford Health Care',
          year: '2025',
          went: 'mixed',
          did: 'This California health system gave 11 hospitalists on one unit AI drafts of discharge summaries each morning for ten weeks, which they were free to ignore.',
          result: 'Doctors believed they saved over ten minutes per summary, but time logs showed about three at best. Burnout scores fell. Of 100 rated drafts, 25% had omissions.',
          by: 'Stanford Medicine, on its study in JAMA Network Open, June 2026',
          kind: 'study',
          url: 'https://med.stanford.edu/news/all-news/2026/06/ai-discharge-summary.html'
        },
        {
          who: 'Ann Midson\'s discharge',
          year: '2018',
          went: 'badly',
          did: 'An English hospital stopped an injected blood thinner in its electronic system and started a tablet. At home a repeat prescription for the injection, ordered before, was still dispensed, and Midson, 75, took both.',
          result: 'A hospice nurse noticed 15 days later, after four other contacts had missed it. Midson, already seriously ill with cancer, died three days after both were stopped.',
          by: 'The Healthcare Safety Investigation Branch, England, naming Midson at the family\'s request',
          kind: 'regulator',
          url: 'https://www.hssib.org.uk/patient-safety-investigations/electronic-prescribing-and-medicines-administration-systems-and-safe-discharge/investigation-report/'
        }
      ]
    },

    stay_review: {
      about: [
        'When a patient is admitted, the hospital has to show the insurer why a bed is needed. The big question is status. An inpatient has been formally admitted. A patient under observation counts as an outpatient, even after a night upstairs, and both the hospital\'s payment and the patient\'s share can differ.',
        'Nurses who do this read whole charts and retype them for people who were not there. Miss a deadline or leave out the reason, and a stay that was plainly needed is refused after the care has already been given.'
      ],
      hand: [
        'The admission note says what the doctor feared and expected that night. Lab values and orders show whether the treatment matched.',
        'Published criteria list what usually justifies an inpatient bed. They are a screen: a patient who fails them may still qualify on a doctor\'s judgment.',
        'A page or two sent through the insurer\'s portal or by fax. Too thin, and it is refused. Too long, and the decisive line drowns.',
        'Every few days the insurer wants to know why the patient is still here. Waiting for a scan or a nursing home place rarely counts.',
        'The two doctors need to talk, often within a narrow window. Phone tag alone can use it up.'
      ],
      ai: [
        'The score moves with each new result. It shows how the patient looks now, which is not the same question as what was reasonable at admission.',
        'Vital signs, labs and treatments are pulled into the insurer\'s format. The nurse adds the reasoning that is only in a doctor\'s note.',
        'Stays where score and order agree wait for a quick signature. A score that drops is put on top for a person to read.',
        'The case manager reads the chart, not the number, and can keep or question the status, or ask a physician to change it. The score never changes it.',
        'A physician argues clinical judgment with another physician. The software can prepare the facts, not have the argument.'
      ],
      example: {
        title: 'A recovery that counted against the patient',
        start: 'At 02:10 on Monday, December 14, Aurelio Paz, 68, is admitted with pneumonia, breathing fast, oxygen level 86 percent. By Tuesday morning Aurelio is far better. Pellworth Health Plan must now agree that this was an inpatient stay at all.',
        hand: [
          { at: 'Mon Dec 14, 02:10', who: 'ward_hospitalist', text: 'Admits Aurelio as an inpatient, expecting at least two midnights.', doc: 'Admission order' },
          { at: '08:30', who: 'ward_case_mgr', spent: 7, text: 'Reads the admission note, the labs and the orders.' },
          { at: '08:37', who: 'ward_case_mgr', spent: 4, text: 'Checks the criteria: inpatient.' },
          { at: '08:41', who: 'ward_case_mgr', spent: 5, text: 'Writes the summary and uploads it.', doc: 'Clinical review' },
          { at: 'Tue Dec 15, 10:00', who: 'ward_case_mgr', spent: 3, text: 'Reviews again: oxygen 95 percent on a little support.' },
          { at: '15:00', who: 'sh_insurer', text: 'Approves observation only, pointing to the quick recovery.', doc: 'Stay authorization' },
          { at: '15:30', who: 'ward_case_mgr', spent: 2, text: 'Asks the chief of hospital medicine to call.', doc: 'Peer-to-peer request' },
          { at: 'Wed Dec 16, 11:00', who: 'ward_chief', spent: 5, text: 'Argues from the 02:10 note. The medical director agrees to inpatient.' },
          { at: '13:00', who: 'ward_case_mgr', text: 'Passes the approval number to billing.', doc: 'Authorization number' }
        ],
        ai: [
          { at: 'Mon Dec 14, 02:10', who: 'ward_hospitalist', text: 'Admits Aurelio as an inpatient, expecting at least two midnights.', doc: 'Admission order' },
          { at: '06:00', who: 'ai', text: 'Scores the stay high for inpatient and prefills the review.' },
          { at: '08:30', who: 'ward_case_mgr', spent: 2, text: 'Confirms the status and releases the review to the insurer.', doc: 'Clinical review' },
          { at: 'Tue Dec 15, 09:00', who: 'ai', text: 'The score has fallen into observation range. Moves the case to the top.' },
          { at: '09:30', who: 'ward_case_mgr', spent: 3, text: 'Reads the 02:10 note and keeps inpatient: the recovery was not foreseeable.' },
          { at: '15:00', who: 'sh_insurer', text: 'Offers observation, citing the latest values.', doc: 'Stay authorization' },
          { at: '15:05', who: 'ward_case_mgr', spent: 2, text: 'Requests a physician call, with the night\'s findings on top.', doc: 'Peer-to-peer request' },
          { at: 'Wed Dec 16, 11:00', who: 'ward_chief', spent: 5, text: 'Argues what was known at 02:10. The medical director agrees.' }
        ],
        decision: 'Inpatient. Under Pellworth\'s contract the question is what a doctor could reasonably expect at admission, not how fast the patient then improved. At 02:10, with 86 percent on room air, two nights in hospital was a sound expectation. The falling score measured something else.',
        result: [
          ['Physician call requested', 'Tue 15:30', 'Tue 15:05'],
          ['Stay agreed as inpatient', 'Wednesday', 'Wednesday']
        ]
      },
      wrong: [
        { what: 'The review reaches the insurer too late.', seen: 'A refusal that names the deadline and says nothing about medicine.', then: 'The hospital appeals with the timestamps, and often loses that day\'s payment anyway.' },
        { what: 'The status is left to the score.', seen: 'Patients slide into observation on their second day, and complaints about bills follow.', then: 'A change needs the case manager\'s review and a physician\'s order, and a physician adviser samples the changes.' },
        { what: 'The approval number never reaches the claim.', seen: 'The claim is denied although the stay was approved.', then: 'Billing gets the number from the case manager and sends the claim again.' }
      ],
      words: [
        ['Observation status', 'Hospital care as an outpatient while the doctor decides whether to admit.'],
        ['Inpatient', 'A patient formally admitted to a hospital bed by a doctor\'s order.'],
        ['Peer-to-peer', 'A phone call in which a hospital doctor and an insurer\'s doctor discuss one case.'],
        ['Authorization number', 'The insurer\'s proof of approval, which has to appear on the claim.']
      ],
      real: [
        {
          who: 'Beacon Health System',
          year: '2025',
          went: 'well',
          did: 'This US health system uses Dragonfly, software that scores each stay, so that its one physician adviser for 11 hospitals picks which refusals to argue. The vendor\'s doctors help with calls.',
          result: 'It reports that 78% of peer-to-peer calls overturned the refusal, with 5,118 reviews completed in 2025. No figure from before is given.',
          by: 'Xsolis, the maker of the software, in its case study on Beacon',
          kind: 'vendor',
          url: 'https://www.xsolis.com/blog/beacon-health-system-ai-driven-um-pa-success/'
        },
        {
          who: 'Medicare Advantage insurers',
          year: '2024',
          went: 'badly',
          did: 'US auditors looked at how 19 Medicare Advantage insurers answered requests to move patients to long-term care hospitals and inpatient rehabilitation in June 2024.',
          result: 'On appeal the insurers reversed 36% of long-term care hospital refusals and 43% of rehabilitation refusals, a sign that some needed care was first denied.',
          by: 'Office of Inspector General of the US health department, June 2026',
          kind: 'audit',
          url: 'https://oig.hhs.gov/reports/all/2026/the-three-largest-medicare-advantage-organizations-denied-requests-for-long-term-acute-care-and-inpatient-rehabilitation-at-some-of-the-highest-rates/'
        }
      ]
    },

    or_schedule: {
      about: [
        'A surgeon says a patient needs an operation, and somebody has to find a room, a time, a team and the hardware. The scheduler works with blocks: fixed hours that each surgeon or service holds in advance. A case is booked into a block, with a guess at how long it will take.',
        'Operating time is among the most expensive hours in the building. A block that nobody releases stays empty, a guess that is too short sends the last patient home, and a missing tray cancels a case after someone has fasted all night.'
      ],
      hand: [
        'Requests arrive on paper and by phone, with the procedure in the surgeon\'s own shorthand. The side of the body and the implant maker are easy to lose.',
        'The block calendar shows who owns each hour, not whether they will use it. Rules say unused time is released a few days ahead, and often it is not.',
        'The surgeon\'s estimate usually covers the cutting. Putting the patient to sleep, positioning and cleaning the room take time, too.',
        'Calls to surgeons\' offices asking who can give up an afternoon. Nobody likes to, because time handed back can be held against them later.',
        'Approval from the insurer, implants in the building, special tables free. Each is checked with a different person.',
        'One emergency or cancellation moves everything after it. Staff, instruments and patients all have to be told.'
      ],
      ai: [
        'It looks at how long this surgeon really took for this operation. With a rare procedure or a first-time surgeon there is little to learn from.',
        'Every gap that is long enough, in all rooms. An open room is not the same as a possible one.',
        'A block that usually goes half empty is spotted weeks ahead. The nudge asks; only the surgeon or the release rule gives time away.',
        'The scheduler reads the whole request and checks with the office, the supplier and the patient before anything is promised.',
        'Who gets more hours is a fight about money, waiting lists and careers. Figures inform it, and a committee of people decides.'
      ],
      example: {
        title: 'An open room and no instruments',
        start: 'On Wednesday, December 16, a surgeon books a shoulder replacement for Ellis Ashdown, 71. The implants and instruments are a loan set from Arkwell Implants. A colleague has just released Friday morning, and the calendar shows it free.',
        hand: [
          { at: 'Wed Dec 16, 09:10', who: 'surg_scheduler', spent: 4, text: 'Retypes the faxed request.', doc: 'Surgery booking request' },
          { at: '09:14', who: 'surg_scheduler', spent: 5, text: 'Finds Tuesday next week, then hears of a possible gap on Friday.' },
          { at: '09:19', who: 'surg_scheduler', spent: 2, text: 'Takes the surgeon\'s two hours as the case length.' },
          { at: '09:21', who: 'surg_scheduler', spent: 8, text: 'Phones around, gets Friday 07:30 and tells Ellis.', doc: 'Surgery date confirmation' },
          { at: 'Thu Dec 17, 14:00', who: 'surg_scheduler', spent: 4, text: 'Checks implants: the set only arrived at noon and cannot be sterilized in time.' },
          { at: '14:04', who: 'surg_scheduler', spent: 2, text: 'Moves Ellis from Friday to Tuesday, December 22. The morning stays half empty.' }
        ],
        ai: [
          { at: 'Wed Dec 16, 09:10', who: 'ai', text: 'Predicts two and a half hours from the surgeon\'s past shoulder cases.' },
          { at: '09:10', who: 'ai', text: 'Offers Friday 07:30 first, then Tuesday, December 22.' },
          { at: '09:15', who: 'surg_scheduler', spent: 8, text: 'Reads "loan set", learns it lands Thursday noon, picks Tuesday and phones Ellis.', doc: 'Surgery date confirmation' },
          { at: '10:00', who: 'surg_nurse_mgr', spent: 4, text: 'Gives Friday to two hernia repairs that need nothing on loan.' },
          { at: 'Mon Dec 21, 15:00', who: 'surg_nurse_mgr', text: 'Sends the list with Ellis first at 07:30.', doc: 'Next-day OR schedule' }
        ],
        decision: 'Tuesday. The hospital\'s decontamination team needs 48 hours with a loan set before it can be used, so instruments landing Thursday noon are no use on Friday morning. The software saw a free room. It did not know where the instruments were.',
        result: [
          ['Dates given to Ellis', 'two, one withdrawn', 'one'],
          ['Friday morning', 'half empty', 'two other cases']
        ]
      },
      wrong: [
        { what: 'A case runs far past its booked time.', seen: 'The last patient of the day is still waiting at four in the afternoon.', then: 'The nurse manager moves a case to another room or cancels it, and the estimate is corrected for next time.' },
        { what: 'The wrong side or implant is booked.', seen: 'At the safety check before anesthesia, when the consent and the list disagree.', then: 'Everything stops until the surgeon confirms from the record. The booking form is changed to force the side.' },
        { what: 'Surgeons hide time they will not use.', seen: 'Blocks released the evening before, too late to fill.', then: 'The block committee reviews the figures and moves hours.' }
      ],
      words: [
        ['Block time', 'Operating room hours reserved in advance for one surgeon or service.'],
        ['Release', 'Giving back unused block time so that others can book it.'],
        ['Loan set', 'Instruments and implants a supplier lends to a hospital for particular operations.'],
        ['Preference card', 'A surgeon\'s list of instruments and supplies for one kind of operation.']
      ],
      real: [
        {
          who: 'Banner Health',
          year: '2024',
          went: 'well',
          did: 'This health system based in Arizona tried Qventus software at four of its largest hospitals, to show open operating time to surgeons\' offices and prompt early release of blocks.',
          result: 'After six months it reported 2.1 additional cases per operating room per month and more than 359 hours of block time released early each month.',
          by: 'Banner Health, reported by Fierce Healthcare in May 2024',
          kind: 'press',
          url: 'https://www.fiercehealthcare.com/ai-and-machine-learning/banner-health-doubles-down-ai-powered-automation-tech-modernize-its-or'
        },
        {
          who: 'US veterans\' hospitals',
          year: '2014 to 2018',
          went: 'badly',
          did: 'Auditors studied operating room efficiency at 135 medical facilities of the Veterans Health Administration and at the support behind them, such as sterilization and supply.',
          result: 'Some 61 facilities scored poorly in 10 or more of 15 quarters, and three of the weaker ones reported closed rooms or canceled surgery from support problems.',
          by: 'Office of Inspector General of the Department of Veterans Affairs, September 2020',
          kind: 'audit',
          url: 'https://www.vaoig.gov/sites/default/files/reports/2020-09/VAOIG-18-06039-229.pdf'
        }
      ]
    },

    preop: {
      about: [
        'Between booking and operation, somebody has to find out whether this patient can safely be put to sleep. That means a health history, a list of medicines, sometimes a letter from a heart doctor, fresh blood tests, and clear orders about food and drugs before the day.',
        'The pieces sit in other people\'s offices and in the patient\'s memory. When one is missing on the morning of surgery, a fasting patient goes home, a team stands around, and the operation joins the back of the line.'
      ],
      hand: [
        'Unknown numbers go unanswered, so it takes several tries. The history is taken from memory, and drug names come out as "the little white one".',
        'Faxes and phone calls to other practices. A clearance letter that was promised "today" is the classic reason for a call at four in the afternoon.',
        'The protocol ties tests to age, illness and size of operation. Ordering everything for everyone wastes blood and money.',
        'When to stop eating, which medicines to take that morning, who drives home. The patient writes it on the back of an envelope.',
        'Trouble with an earlier anesthetic, a bad heart, breathing that stops in sleep. These go to the anesthesiologist early, while there is still time.'
      ],
      ai: [
        'Requests go out on the day of booking and are chased without anyone remembering to. What arrives is filed, but filed is not read.',
        'A message offers times and a form to fill in at home. Patients who do not use phones this way still need a call.',
        'The list follows the protocol line by line. Whether an odd result matters is not on the list.',
        'The nurse goes through the form aloud and asks what forms miss: injections, things bought online, herbs, what happened last time.',
        'Fit, not fit, or fit after something is done. That judgment weighs the whole person and has a name under it.'
      ],
      example: {
        title: 'The medicine that was not a medicine',
        start: 'On Monday, December 7, Ariel Penfield, 58, is booked for a knee replacement on Monday, December 21. The record shows one blood pressure tablet. Ariel also uses a weekly weight loss injection, bought from a private online clinic.',
        hand: [
          { at: 'Mon Dec 7, 14:00', who: 'surg_or_nurse', spent: 12, text: 'Calls three times before Ariel answers, then takes the history.' },
          { at: 'Tue Dec 8, 09:00', who: 'surg_or_nurse', spent: 15, text: 'Chases the family doctor, Dr. Ellery, for records and a heart tracing.' },
          { at: '11:00', who: 'surg_or_nurse', spent: 4, text: 'Orders blood count and kidney tests.' },
          { at: 'Thu Dec 10, 16:00', who: 'surg_or_nurse', spent: 6, text: 'Asks about injections. "Oh, my weekly pen. That is just for weight."' },
          { at: '16:06', who: 'surg_or_nurse', spent: 4, text: 'Flags the case with drug and date of last injection.', doc: 'Pre-anesthesia assessment' },
          { at: 'Fri Dec 11, 12:00', who: 'surg_anesth', spent: 4, text: 'Sets what Ariel does about the pen and food, and clears the case.' }
        ],
        ai: [
          { at: 'Mon Dec 7, 14:00', who: 'ai', text: 'Requests outside records and sends Ariel a form and times for a call.' },
          { at: 'Tue Dec 8, 07:00', who: 'sh_patient', text: 'Fills in the form: medicines, "blood pressure tablet".', doc: 'Health history form' },
          { at: 'Wed Dec 9, 06:00', who: 'ai', text: 'Shows the chart complete: tests in date, no missing letters.' },
          { at: 'Thu Dec 10, 10:00', who: 'surg_or_nurse', spent: 18, text: 'Reviews by phone, asks about anything injected, hears of the pen and gives instructions.' },
          { at: '10:18', who: 'surg_or_nurse', text: 'Sends the findings on, with the pen at the top.', doc: 'Pre-anesthesia assessment' },
          { at: 'Fri Dec 11, 12:00', who: 'surg_anesth', spent: 7, text: 'Calls Ariel, asks about nausea, sets a plan for the pen and fasting, and clears the case.' }
        ],
        decision: 'Fit for surgery, with a changed plan for food and for the injection. These drugs slow the stomach, so food can still be there after a normal fast and reach the lungs during anesthesia, which is called aspiration. The chart was complete in every box that anyone had thought to make.',
        result: [
          ['Pen discovered', 'Thursday, by a question', 'Thursday, by a question'],
          ['Outside records requested', 'Tuesday', 'Monday, at booking']
        ]
      },
      wrong: [
        { what: 'A case is canceled on the morning.', seen: 'A missing letter, an old blood test, or breakfast.', then: 'The slot is offered to whoever can come at short notice, and the reason is logged and counted.' },
        { what: 'The patient did not take in the instructions.', seen: 'At admission, a coffee with milk or a skipped heart tablet.', then: 'The anesthesiologist delays or cancels. Instructions then go out in writing and are read back.' },
        { what: 'A green checklist is taken for a cleared patient.', seen: 'A problem found only at the bedside on the day.', then: 'The department adds the question to the form and keeps the nurse call for anyone with risk factors.' }
      ],
      words: [
        ['Anesthesia', 'Drugs that put a patient to sleep or numb a part for an operation.'],
        ['Fasting', 'Not eating or drinking for set hours before anesthesia.'],
        ['Aspiration', 'Stomach contents getting into the lungs, a danger when a patient is asleep.'],
        ['Clearance letter', 'A doctor\'s statement that a patient\'s condition allows the planned operation.']
      ],
      real: [
        {
          who: 'Chelsea and Westminster Hospital',
          year: 'undated',
          went: 'well',
          did: 'This London hospital trust texts a health questionnaire to adults waiting for surgery, and its pre-operative team uses the answers to decide who needs an appointment.',
          result: 'It reports that same-day cancellations linked to pre-operative assessment fell to 1.2%, a 57% improvement, and that 180 patients a month need no appointment.',
          by: 'The trust, on the case study that NHS England published',
          kind: 'company',
          url: 'https://www.chelwest.nhs.uk/about-us/news/digital-preoperative-assessment-triage-at-chelsea-and-westminster-hospital-nhs-foundation-trust-published-as-exemplary-case-study-by-nhs-england'
        },
        {
          who: 'Surrey and Sussex Healthcare',
          year: '2024',
          went: 'badly',
          did: 'This English trust assessed a patient by phone before day surgery. Its system did not require a direct question about blood disorders in the family, and a significant family history of clotting went unrecorded, though the family believes it was mentioned.',
          result: 'The patient died at home three days after the operation of a clot in the lung. The coroner warned that the system neither asks that question nor records negative answers.',
          by: 'A coroner\'s report of July 2025',
          kind: 'court',
          url: 'https://www.judiciary.uk/prevention-of-future-death-reports/shaun-marriott-prevention-of-future-deaths-report/'
        }
      ]
    },

    rad_report: {
      about: [
        'A scan arrives on the reading list with an order and a short question, such as "stone?". A radiologist looks through hundreds of slices, answers the question, and writes down anything else they see. The report goes to the doctor who ordered the scan, and that doctor acts on it.',
        'Trouble starts with order and with ownership. A list read by arrival time puts a head bleed behind a sprained ankle. And a finding nobody asked about can be typed, signed, sent and still belong to no one.'
      ],
      hand: [
        'The list sorts by arrival, with a priority the ordering doctor picked. When most orders say urgent, the word no longer sorts anything, and the sickest patient may sit twentieth.',
        'The order often gives three words of history. Earlier scans from another hospital may not be in the system, and without them an old, harmless spot looks new.',
        'Every slice is read, including the edges that nobody asked about: the lung bases on a belly scan, the kidneys on a spine scan. Each phone interruption means finding the place again.',
        'The impression is the part other doctors read. A follow-up advised here names an interval, but it orders nothing and books nothing.',
        'Ten minutes can pass between paging the doctor and speaking to them. The radiologist notes the name and the time, because an unrecorded call later counts as no call.',
        'Speech recognition drops small words. A missing "no" turns a clear scan into an alarming one, so the signature waits for one last reading.'
      ],
      ai: [
        'It can move a study up, never down. A missed clot or bleed stays in its old place, so unflagged studies are still read in turn.',
        'It drafts only from what this radiologist dictated. Anything they did not say is not in the impression, and they delete what does not fit the patient.',
        'Each advised follow-up becomes an open item with a due date. The item closes when the scan is done or a doctor records why not, and a reminder cannot force either.',
        'A flag says where to look first. It says nothing about the rest of the body, so the reading takes nearly as long as before.',
        'A critical finding still goes from one doctor to another by voice, so the listener can ask what it means for the patient in front of them.'
      ],
      example: {
        title: 'A nodule with nobody to receive it',
        start: 'On Tuesday, October 6, Lorenzo Ibarra, 61, comes to the emergency department with pain in the side. A CT scan is ordered to look for a kidney stone. There is one, 4 millimeters. At the top edge of the images there is also a 7 millimeter nodule in a lung.',
        hand: [
          { at: 'Tue Oct 6, 14:10', who: 'dx_rad_tech', text: 'Finishes the CT. It joins the list behind earlier studies.', doc: 'Completed imaging study' },
          { at: '15:05', who: 'dx_radiologist', spent: 2, text: 'Reads the order. No earlier scan of the chest is on file.' },
          { at: '15:07', who: 'dx_radiologist', spent: 6, text: 'Dictates the stone, then the lung nodule seen on the first images.' },
          { at: '15:13', who: 'dx_radiologist', spent: 2, text: 'Writes the impression: stone first, then another CT for the nodule in six to 12 months.' },
          { at: '15:15', who: 'dx_radiologist', spent: 2, text: 'Proofreads and signs. Nothing is urgent, so there is no call.', doc: 'Radiology report' },
          { at: '15:40', who: 'ed_attending', text: 'Reads about the stone, treats the pain and sends Lorenzo home.' },
          { at: 'Mon Nov 16', who: 'sh_patient', text: 'Has heard nothing about a lung. No follow-up is on any list.' }
        ],
        ai: [
          { at: 'Tue Oct 6, 14:10', who: 'dx_rad_tech', text: 'Finishes the CT. No bleed or clot is flagged, so it keeps its place.', doc: 'Completed imaging study' },
          { at: '15:05', who: 'dx_radiologist', spent: 6, text: 'Reads every image and dictates the stone and the nodule.' },
          { at: '15:11', who: 'ai', text: 'Drafts the impression and opens a follow-up item for the nodule.' },
          { at: '15:12', who: 'dx_radiologist', spent: 2, text: 'Edits the draft and signs.', doc: 'Radiology report' },
          { at: 'Mon Oct 19, 09:00', who: 'ai', text: 'Shows the item still open: no order, and no family doctor in the record.' },
          { at: '09:20', who: 'dx_radiologist', spent: 1, text: 'Calls the emergency physician, who agrees to phone Lorenzo and name a doctor.' },
          { at: 'Wed Oct 21', who: 'ed_attending', text: 'Reaches Lorenzo, who picks a clinic. The report goes to its doctor, who accepts the follow-up.' }
        ],
        decision: 'The radiologist keeps the item open until a named doctor accepts it. A signed report proves that the finding was written down, not that anybody will act. The software can show that no order exists, but it cannot make a doctor responsible for a patient who has gone home.',
        result: [
          ['Who follows up the nodule', 'nobody named', 'a clinic doctor'],
          ['Second CT', 'not ordered', 'due April to October 2027']
        ]
      },
      wrong: [
        { what: 'The software flags a bleed that is only an old patch of calcium.', seen: 'At once, when the radiologist opens the images.', then: 'The flag is dismissed with a reason. Someone counts false alarms monthly, because a list full of them stops meaning anything.' },
        { what: 'A follow-up is advised and never ordered.', seen: 'Often years later, when a new scan shows the same spot, grown.', then: 'The hospital reviews the case and tells the patient what happened. Each advised follow-up then gets a named owner.' }
      ],
      words: [
        ['Worklist', 'The queue of scans waiting to be read by a radiologist.'],
        ['Impression', 'The short conclusion at the end of a radiology report.'],
        ['Incidental finding', 'Something seen on a scan that nobody was looking for.'],
        ['Nodule', 'A small round spot in the lung, very often harmless.']
      ],
      real: [
        {
          who: 'Netherlands Cancer Institute',
          year: '2025',
          went: 'well',
          did: 'A radiologist of this Dutch institute and colleagues tested software that looks for unsuspected lung clots on the scans of cancer patients and marks those scans as high priority.',
          result: 'It caught clots with a sensitivity of 91.6%. In a backlog of unread scans, the time to diagnosis fell from days to about one hour.',
          by: 'RSNA News, the news site of a radiology society, June 2025, quoting the lead researcher',
          kind: 'study',
          url: 'https://www.rsna.org/news/2025/june/ai-helps-identify-incidental-findings'
        },
        {
          who: 'Nottingham University Hospitals',
          year: '2026',
          went: 'badly',
          did: 'A scan after a fall at one of this British trust\'s hospitals in 2024 showed a 14 mm lung nodule, and the report said it could be a tumor. The discharge summary mentioned it, but nobody was asked to follow it up.',
          result: 'The nodule was never investigated, and the cancer was diagnosed about a year late. A coroner found no clear rule on which clinician had to act.',
          by: 'The coroner\'s report of August 2026',
          kind: 'court',
          url: 'https://www.judiciary.uk/prevention-of-future-death-reports/gloria-monte-prevention-of-future-deaths-report/'
        }
      ]
    },

    lab_results: {
      about: [
        'Tubes of blood arrive from the wards and the emergency department, analyzers measure them, and a laboratory scientist decides which numbers may go into the chart. Most results are ordinary. A few are dangerous and must reach a nurse by phone. Some are dangerous on the screen and harmless in the patient.',
        'Doctors treat what the chart says. A wrong potassium can get a healthy heart treated, and a right one that sits in a queue can leave a sick heart untreated. Without fast, careful checking, both happen in the same hour.'
      ],
      hand: [
        'Each value is compared with its range and with this patient\'s last result. A normal potassium can still be alarming if yesterday\'s was very different. After a few hundred lines the eye starts to slide.',
        'A second run shows whether the analyzer misread. It cannot show that the tube was wrong: a spoiled sample gives the same wrong number again.',
        'Counting 100 white cells by eye takes several minutes a slide, and two good scientists can disagree about an odd cell.',
        'One click per patient, hundreds of times a shift. A ward waiting on a discharge decision calls to ask where the result is, and answering costs another minute.',
        'The nurse repeats the number back, and the call log records who and when. On a busy ward the phone can ring for minutes before anybody can take it.'
      ],
      ai: [
        'Only results that pass every rule are released: in range, quality control passed, no analyzer warning, no surprising change. The laboratory writes and validates the rules, and answers for them.',
        'The hold says which rule fired, for example a jump from the last value. It cannot tell a real change in the patient from a bad draw.',
        'The screen shows the cells already sorted by type. Unusual cells are the ones it sorts worst, and the scientist moves them by hand.',
        'This is where the time now goes: is the number true? The answer may need the ward, the drip chart or a new sample.',
        'A machine cannot hear whether the read-back was understood. A person calls, and stays on until somebody has the number and the name.'
      ],
      example: {
        title: 'The same wrong number, twice',
        start: 'On Wednesday, October 14, at 6:10 a run of 100 samples finishes. One belongs to Irene Vasko, admitted with pneumonia. Irene\'s potassium reads 8.1, a level that can stop a heart. Yesterday it was 4.2, and a doctor is due on the ward at 7:00.',
        hand: [
          { at: 'Wed Oct 14, 06:10', who: 'dx_mls', spent: 40, text: 'Checks 100 samples against ranges and earlier values.', doc: 'Blood sample' },
          { at: '06:50', who: 'dx_mls', spent: 12, text: 'Reruns the odd ones. Irene\'s potassium comes out 8.1 again.' },
          { at: '07:02', who: 'dx_mls', spent: 2, text: 'Sees calcium of 2.1 on the same tube, far too low to be believable.' },
          { at: '07:04', who: 'dx_mls', spent: 2, text: 'Phones the ward, reports a spoiled sample and asks for a new draw.' },
          { at: '07:06', who: 'dx_mls', spent: 3, text: 'Phones a true critical sodium on another patient. The nurse reads it back.', doc: 'Critical value call' },
          { at: '07:09', who: 'dx_mls', spent: 25, text: 'Makes smears for the flagged counts and counts cells at the microscope.' },
          { at: '07:34', who: 'dx_mls', spent: 6, text: 'Releases the remaining results one by one, Irene\'s new ones included: potassium 4.3.', doc: 'Lab result' }
        ],
        ai: [
          { at: 'Wed Oct 14, 06:10', who: 'ai', text: 'Releases 88 samples that pass every rule and holds 12, each with its reason.', doc: 'Lab result' },
          { at: '06:12', who: 'dx_mls', spent: 10, text: 'Works through the held list, starting with the critical values.', doc: 'Blood sample' },
          { at: '06:22', who: 'dx_mls', spent: 2, text: 'Reads potassium 8.1 beside calcium 2.1 and calls the ward for a new draw.' },
          { at: '06:24', who: 'dx_mls', spent: 3, text: 'Phones the critical sodium. The nurse reads it back.', doc: 'Critical value call' },
          { at: '06:27', who: 'dx_mls', spent: 22, text: 'Confirms the pre-sorted blood cells on screen.' },
          { at: '06:55', who: 'dx_mls', spent: 3, text: 'Checks the new tube, potassium 4.3, and releases it before the round.', doc: 'Lab result' }
        ],
        decision: 'The 8.1 is never released. Very high potassium with very low calcium is a typical sign of blood that touched the additive in the purple-topped tube, which holds potassium and binds calcium. The rerun matched because it measured the same spoiled blood. Only a new sample could answer.',
        result: [
          ['Irene\'s true result in the chart', 'about 7:40', 'by 6:58'],
          ['Treatment started on 8.1', 'none', 'none']
        ]
      },
      wrong: [
        { what: 'A tube carries the label of the patient in the next bed.', seen: 'A sudden jump from the last result, or a blood group that has changed.', then: 'Both patients are drawn again, the results are withdrawn, and the ward files an incident report.' },
        { what: 'An analyzer drifts and reads slightly high all morning.', seen: 'A control sample fails, or many patients are a little above normal at once.', then: 'Release stops, the machine is recalibrated, and every result since the last good control is rerun and corrected.' }
      ],
      words: [
        ['Reference range', 'The values most healthy people fall between for a given test.'],
        ['Delta check', 'A comparison with the same patient\'s last result, to catch sudden jumps.'],
        ['Read-back', 'The listener repeats a phoned result so that errors surface.'],
        ['Smear', 'A drop of blood spread thin on glass, to look at the cells.'],
        ['Critical value', 'A result so abnormal that somebody must be told by phone at once.']
      ],
      real: [
        {
          who: 'Bedfordshire Hospitals',
          year: '2024',
          went: 'badly',
          did: 'This British hospital trust found an intermittent fault in a machine that measures HbA1c, a blood sugar test used to diagnose diabetes. Some results from dates in April and July may have been higher than the true value.',
          result: 'About 11,000 patients were being contacted for a new blood test, some of them possibly wrongly told that they had diabetes.',
          by: 'ITV News, September 2024, quoting the trust',
          kind: 'press',
          url: 'https://itv.com/news/anglia/2024-09-11/faulty-hospital-equipment-may-have-misdiagnosed-patients-with-diabetes'
        }
      ]
    },

    med_rec: {
      about: [
        'When a patient is admitted, the hospital needs one list: every medicine they take at home, how much, and when they last took it. It comes from the patient, the family, the bottles and pharmacy records. A pharmacist and a physician then decide what continues in the hospital and what stops.',
        'The sources rarely agree. A patient with a fever forgets, a record shows what was sold and not what was swallowed, and an old discharge paper lists a drug stopped long ago. Whatever goes wrong on the list is then ordered, given and signed for.'
      ],
      hand: [
        'Open questions find more than a list read aloud: what do you take for sleep, for pain, once a week? Inhalers, patches, eye drops and vitamins are forgotten first.',
        'The pharmacy can say what it dispensed, if somebody answers, and only for its own customers. Bottles show a date and a count, which tells more than a printout.',
        'Records from other hospitals arrive as scans, often without a date of change. Two lists can disagree and both look official.',
        'Each drug is typed with strength, frequency and last dose. A tired slip between two similar names is easy, and the next shift will trust the typing.',
        'A home drug missing from the orders may be a mistake or a choice. Nothing says which, so somebody has to reach the physician between patients.'
      ],
      ai: [
        'Fill data arrives in seconds, but shows purchases only. Cash payments, samples and drugs given at a clinic may be missing, and a filled bottle may sit unopened.',
        'It reads scans and discharge letters and quotes the line it took each drug from. A handwritten "stop" in a margin can still be missed.',
        'A difference is only a question. The machine cannot know whether the physician left a drug out on purpose.',
        'The technician opens with the draft in hand, and has to resist reading it out. A patient will agree to almost any list.',
        'Stopping or restarting a drug depends on why the patient is here today. That judgment, and the order, carry a pharmacist\'s and a physician\'s names.'
      ],
      example: {
        title: 'Filled every month, never opened',
        start: 'On Monday, October 19, Leonard Ivers, 79, is admitted with pneumonia and a low blood pressure. The pharmacy record shows a blood pressure pill filled every 30 days, the latest ten days ago. Restarting it on the ward looks like the safe choice.',
        hand: [
          { at: 'Mon Oct 19, 15:00', who: 'rx_medhx', spent: 10, text: 'Interviews Leonard, who is feverish and says yes to the small white pill.', doc: 'Home medication history' },
          { at: '15:10', who: 'rx_medhx', spent: 8, text: 'Phones the pharmacy: filled monthly by mail. Asks a relative to bring the bottles.' },
          { at: '15:18', who: 'rx_medhx', spent: 5, text: 'Finds a discharge paper from spring that lists the same pill.' },
          { at: '16:30', who: 'sh_family', text: 'Brings a shoe box. It holds four bottles of that pill, still sealed.', doc: 'Pill bottles and pharmacy list' },
          { at: '16:35', who: 'rx_medhx', spent: 4, text: 'Asks again and types the list: stopped in July after a fainting spell.', doc: 'Home medication list' },
          { at: '16:39', who: 'rx_medhx', spent: 3, text: 'Compares it with the orders and calls: take that pill off today.' }
        ],
        ai: [
          { at: 'Mon Oct 19, 14:40', who: 'ai', text: 'Drafts the list from a year of fills and marks the pill as current.' },
          { at: '14:41', who: 'ai', text: 'Flags that the admission orders include it while the blood pressure is low.' },
          { at: '15:00', who: 'rx_medhx', spent: 10, text: 'Asks Leonard and a relative what is really swallowed, then has the bottles brought in.', doc: 'Pill bottles and pharmacy list' },
          { at: '16:40', who: 'rx_clinical', spent: 5, text: 'Sees the sealed bottles and the July fainting, and advises holding the pill.', doc: 'Medication discrepancy note' },
          { at: '16:55', who: 'ward_hospitalist', spent: 3, text: 'Stops the order and adds the reason for the family doctor.', doc: 'Reconciled medication orders' }
        ],
        decision: 'The pill comes off the orders. Fill data were correct: the bottles were paid for and delivered. They could not show that Leonard had stopped after fainting and never canceled the automatic refill. Given again during an infection, the pill could have pushed a low pressure lower.',
        result: [
          ['Question about the pill raised', 'at 16:39', 'at 14:41'],
          ['Doses given on the ward', 'none', 'none']
        ]
      },
      wrong: [
        { what: 'A weekly drug is typed as daily.', seen: 'When the pharmacist checks the order, or too late, when the patient falls ill from it.', then: 'The order is stopped, the physician and family are told, and weekly drugs get a required day of the week.' },
        { what: 'A home drug is left out and nobody restarts it.', seen: 'Days later, as seizures, high sugar or withdrawal, or at discharge.', then: 'The list is rechecked against the bottles, and the discharge letter says plainly what to resume.' }
      ],
      words: [
        ['Reconciliation', 'Comparing what a patient takes with what is now ordered.'],
        ['Fill data', 'Records of what pharmacies dispensed, collected through insurers and pharmacy networks.'],
        ['Automatic refill', 'A standing arrangement that sends a new supply without anybody asking.'],
        ['Discharge paper', 'The summary a patient gets on leaving a hospital, with their drugs.']
      ],
      real: [
        {
          who: 'Cedars-Sinai',
          year: '2017',
          went: 'well',
          did: 'This Los Angeles health system studied 306 patients on many drugs and had pharmacists or pharmacy technicians take their medication histories in the emergency department instead of doctors and nurses.',
          result: 'Errors in the histories and in the drug orders fell by more than 80%. Cedars-Sinai then gave the task to pharmacy staff for certain high-risk patients.',
          by: 'Cedars-Sinai, December 2017, announcing the results of its own trial',
          kind: 'company',
          url: 'https://www.eurekalert.org/news-releases/659927'
        }
      ]
    },

    med_prior_auth: {
      about: [
        'A physician prescribes a drug, and the insurer says it will pay only after it has approved the case. Somebody has to find that insurer\'s form and rules, prove from the chart that the patient meets them, and send it. Back comes a yes, a no or a request for more.',
        'The patient waits meanwhile, often in a bed or at home without the drug. Every insurer asks different questions, and the proof sits in clinic notes, lab reports and old prescriptions. A wrong answer delays care, and a false one is far worse.'
      ],
      hand: [
        'Rules differ between insurers and plans, and they move during the year. Last month\'s saved form may already be the wrong one, and the insurer returns it unread.',
        'Many insurers want cheaper drugs tried first. Proof may sit at a clinic across town, and "tried" means taken, not merely prescribed.',
        'By portal it takes minutes, by fax nobody knows whether the pages arrived. One missing lab value brings the whole request back.',
        'Most of the time is waiting music. The person who answers may only be able to read out a status, and the reviewer calls back later.',
        'A denial letter gives a reason and a deadline for appeal. The patient hears it last and asks the same question each day: can I start?'
      ],
      ai: [
        'The check runs when the order is signed, so the request can start hours before anybody would have noticed the rejection at the pharmacy.',
        'Each answer links to its place in the chart. A plan or an order in a note can look like a treatment that happened, so every "yes" is opened.',
        'Only clean cases go through by themselves: the insurer\'s questions have clear answers and all are met. Exceptions and appeals never do.',
        'The specialist\'s name goes on the form as the sender. A statement the chart does not support is removed, even if it would have won approval.',
        'Changing the drug or arguing that a rule should not apply is a medical judgment. The pharmacist writes the reason, and the prescriber signs it.'
      ],
      example: {
        title: 'Tried and failed, or never taken',
        start: 'On Thursday, October 22, Lorna Vidmar is due to go home the next day after a flare of rheumatoid arthritis. The new injection needs approval from Vellmont Health Plan, which pays only if methotrexate, a cheaper drug, was tried first. The chart shows a methotrexate plan from March.',
        hand: [
          { at: 'Thu Oct 22, 09:00', who: 'rx_access', spent: 4, text: 'Finds the Vellmont form and reads the step rule.', doc: 'Specialty drug prescription' },
          { at: '09:10', who: 'rx_access', spent: 9, text: 'Searches the chart and finds no methotrexate dispensed, only a plan and a later lab note about the liver.' },
          { at: '10:00', who: 'rx_clinical', text: 'Explains that the drug was ruled out in April for liver disease and writes it up.', doc: 'Clinical justification' },
          { at: '10:30', who: 'rx_access', spent: 4, text: 'Fills in: not tried, must not be taken. Attaches the liver tests and sends.', doc: 'Prior authorization request' },
          { at: '14:00', who: 'rx_access', spent: 5, text: 'Calls Vellmont, waits and confirms that the pages arrived.' },
          { at: 'Fri Oct 23, 11:00', who: 'sh_insurer', text: 'Approves the drug as an exception to the step rule.', doc: 'Authorization decision' },
          { at: '11:20', who: 'rx_access', spent: 2, text: 'Tells the prescriber, Lorna and the pharmacy.', doc: 'Coverage approval' }
        ],
        ai: [
          { at: 'Thu Oct 22, 08:05', who: 'ai', text: 'Sees at signing that approval is needed and drafts the answers.' },
          { at: '08:06', who: 'ai', text: 'Answers "methotrexate tried and failed: yes", citing the March plan.' },
          { at: '09:00', who: 'rx_access', spent: 8, text: 'Opens that source, finds a plan but no fill, and strikes the answer.' },
          { at: '09:20', who: 'rx_clinical', spent: 4, text: 'Writes why methotrexate is ruled out: liver disease found in April.', doc: 'Clinical justification' },
          { at: '09:40', who: 'ai', text: 'Attaches the liver tests; the specialist\'s reviewed request is sent.', doc: 'Prior authorization request' },
          { at: 'Fri Oct 23, 09:30', who: 'sh_insurer', text: 'Approves the drug as an exception.', doc: 'Authorization decision' },
          { at: '09:45', who: 'rx_access', spent: 2, text: 'Tells the prescriber, Lorna and the pharmacy before discharge.', doc: 'Coverage approval' }
        ],
        decision: 'The request says methotrexate was never taken and why it should not be. The drafted "yes" would probably have passed the step rule, but it was false: a plan in March is not a treatment. The true answer also had a way through, the exception for patients who must not take the cheaper drug.',
        result: [
          ['Approval arrives', 'Friday 11:00', 'Friday 9:30'],
          ['Statement to the insurer', 'true', 'true, after one strike']
        ]
      },
      wrong: [
        { what: 'The request goes out on the wrong form or to the wrong reviewer.', seen: 'Days later, when a status call finds no case on file.', then: 'It is sent again with the reference of the first try, and the insurer is asked to count from the first date.' },
        { what: 'The drug is approved, but the approval runs out.', seen: 'At a refill months later, when the pharmacy claim is rejected.', then: 'A new request with proof that the drug works. End dates go on a list with a warning weeks ahead.' }
      ],
      words: [
        ['Prior authorization', 'The insurer\'s approval that must exist before it pays for a drug.'],
        ['Step rule', 'A condition that a cheaper drug must be tried first.'],
        ['Exception', 'Permission to skip a rule for a documented medical reason.'],
        ['Appeal', 'A formal request to have a denial looked at again.']
      ],
      real: [
        {
          who: 'Solera Specialty Pharmacy',
          year: '2022',
          went: 'badly',
          did: 'This Florida pharmacy filled in insurers\' approval forms for a costly overdose drug in place of the prescribing physicians, at times signing without permission, and sent requests with false clinical information.',
          result: 'According to the Justice Department, the pharmacy admitted this conduct. It entered a deferred prosecution agreement, and it and its CEO agreed to pay $1.31 million.',
          by: 'U.S. Department of Justice, July 2022',
          kind: 'court',
          url: 'https://media.defense.gov/2022/Jul/14/2003035159/-1/-1/1/220713_SOLERA%20SPECIALTY%20PHARMACY%20AGREES%20TO%20PROSECUTION%20AGREEMENT.PDF'
        }
      ]
    },

    drug_shortage: {
      about: [
        'A wholesaler writes that a drug will not come, often without a firm date. The pharmacy counts what it has, works out how many days that lasts, and picks what to use instead. Then everything that names the old drug has to change: order screens, cabinets, preparation sheets and habits on the wards.',
        'The substitute is rarely a simple swap. It may come in another strength, be mixed differently or carry other risks. Under time pressure the drug gets replaced, while some list or machine that still expects the old one stays as it was.'
      ],
      hand: [
        'Stock sits in the main room, the clean room, ward cabinets and emergency carts. A count of the shelves alone can be days off.',
        'A national list says a drug is short, not when this hospital will get some. The wholesaler\'s date slips, and each slip is another call.',
        'Guidelines name alternatives but not what this hospital stocks. The pharmacist compares strength, side effects and price, and notes where each claim comes from.',
        'Supply may be kept for those with no good alternative, such as children or certain heart patients. Drawing that line means saying who gets the second choice.',
        'Order screens and cabinets belong to different teams. An email goes to the wards, and the night shift reads it after the first surprise.',
        'Use jumps when a flu wave hits or other hospitals buy up the substitute. Yesterday\'s days of stock can be wrong by tonight.'
      ],
      ai: [
        'It forecasts from orders, deliveries and public lists. It cannot see vials a ward has put aside, so low stock is still counted by hand.',
        'Every statement carries its source. A dose or a risk without one is struck, however well the sentence reads.',
        'Which patients can safely switch is a clinical choice with a name under it. The draft has not seen the patients.',
        'The list of screens to change comes from where the drug name appears. Devices and paper charts outside the record system are easily missing.',
        'A wrong default in an order screen repeats itself for every patient, so the change is tried in a test system first.'
      ],
      example: {
        title: 'Which line on the pump?',
        start: 'On Monday, November 2, the wholesaler writes that ready-made bags of norepinephrine, a drug that holds up blood pressure in intensive care, will not arrive for five weeks. The shelves hold six days. The pharmacy can mix bags at twice the usual strength from vials.',
        hand: [
          { at: 'Mon Nov 2, 08:30', who: 'rx_supervisor', spent: 1.5, text: 'Counts shelves and cabinets: six days at the current rate.', doc: 'Shortage assessment' },
          { at: '10:00', who: 'rx_supervisor', spent: 1, text: 'Checks the shortage list and gets no earlier date from the wholesaler.' },
          { at: '11:00', who: 'rx_clinical', spent: 3, text: 'Reads guidelines and proposes mixing double strength bags from vials.', doc: 'Substitution proposal' },
          { at: 'Tue Nov 3, 09:00', who: 'rx_head', spent: 1.5, text: 'Approves the substitute with intensive care, to start Thursday.' },
          { at: '11:00', who: 'rx_head', spent: 1, text: 'Writes to the wards and asks for new order screens.', doc: 'Order screen change request' },
          { at: '15:00', who: 'rx_tech', text: 'Gets the preparation sheet and asks which line nurses will pick on the pump.', doc: 'Substitute preparation sheet' },
          { at: 'Wed Nov 4, 08:00', who: 'rx_supervisor', spent: 1, text: 'Recounts, then has the pump list updated before any new bag leaves.' }
        ],
        ai: [
          { at: 'Mon Nov 2, 07:00', who: 'ai', text: 'Forecasts six days of stock and drafts a note proposing double strength bags.' },
          { at: '09:00', who: 'rx_clinical', spent: 1.5, text: 'Opens the sources and narrows which patients can switch.', doc: 'Substitution proposal' },
          { at: '11:00', who: 'rx_head', spent: 0.5, text: 'Approves the substitute, to start Thursday.' },
          { at: '11:05', who: 'ai', text: 'Prepares ward notices and a list of order screens. The pumps are not on it.' },
          { at: 'Tue Nov 3, 09:00', who: 'it_apps_mgr', spent: 1.5, text: 'Tests the new order screen. It passes.', doc: 'Order screen change request' },
          { at: '14:00', who: 'rx_tech', text: 'Asks which line on the infusion pump holds the new strength. None does.', doc: 'Substitute preparation sheet' },
          { at: 'Wed Nov 4, 09:00', who: 'rx_supervisor', spent: 1, text: 'Holds the new bags until the pump library is updated and checked.' },
          { at: 'Thu Nov 5, 07:00', who: 'rx_supervisor', spent: 0.5, text: 'Recounts stock and releases the switch.' }
        ],
        decision: 'The switch starts Thursday only after every intensive care pump offers the new strength. The order screen was right, but a pump works from its own list of drugs and strengths. A nurse who picked the old line for a double strength bag would have given twice what the screen showed.',
        result: [
          ['Pumps know the new strength', 'Wednesday', 'Wednesday'],
          ['Substitute approved', 'Tuesday 9:00', 'Monday 11:00']
        ]
      },
      wrong: [
        { what: 'The substitute runs short too.', seen: 'The wholesaler caps orders within days, because every hospital bought the same thing.', then: 'A second choice is approved ahead of time, and supply is kept for the patients who need it most.' },
        { what: 'Normal supply returns and the old settings stay changed.', seen: 'Months later, when a ward orders the original drug and finds it hidden.', then: 'Every change is written down with a date to undo it, including cabinets and pumps.' }
      ],
      words: [
        ['Days of stock', 'How long the supply lasts at the current rate of use.'],
        ['Pump library', 'The list of drugs, strengths and limits stored inside infusion pumps.'],
        ['Clean room', 'The sealed pharmacy room where sterile drugs are mixed.'],
        ['Wholesaler', 'The company that delivers drugs from manufacturers to the hospital.']
      ],
      real: [
        {
          who: 'Island Health',
          year: '2020',
          went: 'mixed',
          did: 'This health authority on Vancouver Island, Canada, saw frequent incidents in which the strength of a norepinephrine bag did not match the strength chosen on the pump. In June 2020 it standardized the strengths.',
          result: 'It removed the 4 mg in 250 mL strength from its pump libraries, and asked staff to check every bag against the pump.',
          by: 'Island Health\'s pharmacy managers, in a memo of June 2020',
          kind: 'company',
          url: 'https://medicalstaff.islandhealth.ca/sites/default/files/news/memo-norepinephrine-regional-standardization-4jun20-islandhealth.pdf'
        }
      ]
    },

    scheduling: {
      about: [
        'Patients call to book, move or cancel, and community doctors fax referrals. A representative finds the order, matches it to a slot on the right machine or clinic, records who is paying and tells the patient how to prepare. Out goes a date that the patient, the department and the insurer all rely on.',
        'The work looks clerical, and its mistakes surface later: a patient who ate before a fasting scan, a claim refused for a mistyped member number, an empty scanner hour. And now and then a caller mentions something that is not about booking at all.'
      ],
      hand: [
        'Name and date of birth, then one more detail. Callers have waited, start with the whole story, and the representative has to stop them politely to check identity.',
        'The fax may sit under another spelling or have half a page missing. No order, no booking, and the doctor\'s office is closed for lunch.',
        'A scan with contrast needs a longer slot. Some scans need one particular scanner, and a very heavy patient needs a table rated for the weight.',
        'One wrong digit in a member number passes unnoticed today and returns as a denied claim in six weeks.',
        'The portal says whether the person is covered. It does not always say whether this particular scan also needs approval.',
        'Preparation is read aloud: nothing to eat, or which medicines to ask the doctor about. People nod and remember half.'
      ],
      ai: [
        'It offers only slots that fit the visit type. When the caller says anything outside the script, it stops and hands over with what it has heard.',
        'It reads the referral and opens a work item. A blurred reason or two patients with one name go to a person, not into a guess.',
        'The check runs days before the visit, so a lapsed plan is found while there is still time to call.',
        'Callers reach a person with the identity check and the request already on screen, and nobody has to start over.',
        'The agent does not weigh whether breathlessness can wait. It has no license to, and the caller cannot be examined by phone.'
      ],
      example: {
        title: 'A request to move a scan',
        start: 'On Tuesday, November 10, Isidro Valente, 68, calls to move a follow-up CT from Thursday to December. Asked nothing further, Isidro adds: "I can\'t lie flat since the weekend." For the calendar this is a simple change. For Isidro it is not.',
        hand: [
          { at: 'Tue Nov 10, 09:12', who: 'sh_patient', text: 'Calls after an 11 minute wait and asks for a December date.', doc: 'Appointment request' },
          { at: '09:23', who: 'rev_registrar', spent: 2, text: 'Verifies name and date of birth.' },
          { at: '09:25', who: 'rev_registrar', spent: 2, text: 'Finds the referral and the Thursday booking.', doc: 'Referral' },
          { at: '09:27', who: 'rev_registrar', spent: 3, text: 'Starts searching December, hears "lie flat" again and stops.' },
          { at: '09:30', who: 'rev_registrar', spent: 3, text: 'Keeps Isidro on the line and connects the clinic nurse, who says to come in today.' },
          { at: '09:40', who: 'rev_registrar', spent: 2, text: 'Cancels Thursday, records why and offers the slot to the waiting list.' }
        ],
        ai: [
          { at: 'Tue Nov 10, 09:12', who: 'ai', text: 'Answers at once, verifies Isidro and finds the Thursday scan.' },
          { at: '09:13', who: 'ai', text: 'Hears "I can\'t lie flat", stops booking and transfers the call.' },
          { at: '09:14', who: 'rev_registrar', spent: 3, text: 'Reads the note and connects the clinic nurse, staying until the nurse answers.' },
          { at: '09:25', who: 'rev_registrar', spent: 2, text: 'Cancels Thursday after the nurse sends Isidro in today.' },
          { at: '09:30', who: 'rev_registrar', spent: 2, text: 'Offers the freed scanner slot to the next patient on the waiting list.', doc: 'Appointment confirmation' }
        ],
        decision: 'No December date is booked. The nurse sends Isidro to the emergency department the same day, because new trouble breathing when lying down cannot wait a month. The representative did not judge how serious it was. The rule only says who must.',
        result: [
          ['Caller reaches a voice', 'after 11 minutes', 'at once'],
          ['Caller reaches a nurse', 'about 9:30', 'about 9:15'],
          ['December booking made', 'no', 'no']
        ]
      },
      wrong: [
        { what: 'Two patients share a name and the scan is booked on the wrong record.', seen: 'At check-in, when the date of birth does not match, or when a report lands in the wrong chart.', then: 'The records are corrected by health records staff, and two identifiers are read back on every call.' },
        { what: 'The referral arrives and nobody turns it into a booking.', seen: 'The patient calls weeks later asking for a date that was never made.', then: 'Unbooked referrals are listed by age every morning, and the oldest are called first.' }
      ],
      words: [
        ['Referral', 'A community doctor\'s request for a test or a specialist visit.'],
        ['Eligibility', 'Whether the patient\'s insurance is active on the day of the visit.'],
        ['Slot', 'A block of time on one scanner or one clinician\'s calendar.'],
        ['Waiting list', 'Patients who would take an earlier time if one opens.']
      ],
      real: [
        {
          who: 'Mid and South Essex NHS Foundation Trust',
          year: '2024',
          went: 'well',
          did: 'This British hospital trust piloted AI that predicts who is likely to miss an appointment, then offers more convenient times and books backups.',
          result: 'Over six months missed appointments fell by 30%. The pilot prevented 377 of them, and 1,910 more patients were seen.',
          by: 'Computer Weekly, March 2024, on the NHS England announcement',
          kind: 'press',
          url: 'https://www.computerweekly.com/news/366573834/NHS-to-extend-use-of-AI-to-cut-waiting-times-and-missed-appointments'
        },
        {
          who: 'Phoenix VA Health Care System',
          year: '2014',
          went: 'badly',
          did: 'At this health system for American military veterans, the inspector general found veterans who were on no waiting list for appointments.',
          result: 'The inspector general counted 1,700 such veterans. The department later reported that 1,035 of them asked for and were given appointments.',
          by: 'U.S. Department of Veterans Affairs, in its statement to Congress, 2014',
          kind: 'audit',
          url: 'https://www.va.gov/opa/pressrel/pressrelease.cfm?id=2589'
        }
      ]
    },

    coding: {
      about: [
        'After discharge, a coder turns the chart into codes: the main reason for the stay, the other illnesses that mattered and the procedures done. The codes place the stay in a payment group, and the group decides most of what the insurer pays. Then the account goes to billing.',
        'The coder may only code what a treating physician wrote. A lab value, a dietitian\'s note or a hunch is not a diagnosis. Code too little and the hospital is underpaid; code too much and it has billed for an illness nobody diagnosed.'
      ],
      hand: [
        'A long stay runs to hundreds of pages, much of it copied forward from day to day. The one new fact may sit in the middle of an old paragraph.',
        '"Likely sepsis" counts as a diagnosis at discharge for an inpatient; a low sodium with no comment does not. Official guidelines, not instinct, say which.',
        'The principal diagnosis is the condition found, after study, to have caused the admission. Which illness is listed as principal can change the group.',
        'The query must not suggest the answer or mention money. It offers choices, including "cannot tell", and the account waits until the physician replies.',
        'Edits reject a code that does not fit the sex, age or another code. Each one is fixed by hand before the bill can leave.'
      ],
      ai: [
        'Each proposed code points to its sentence. A sentence can be a copy of an old problem that no longer exists.',
        'Routine stays with clear notes go straight to billing. Nobody reads these unless the audit picks them.',
        'A chart is routed when notes disagree or confidence is low, so the coder starts with the hard part already marked.',
        'The coder decides the codes and writes the query. The software may not ask a physician to add a diagnosis that pays more.',
        'The audit is the only look at what went through alone, so the sample must include those charts, not only the routed ones.'
      ],
      example: {
        title: 'The $3,200 that one word would have added',
        start: 'Ida Lomax, 74, goes home on Friday, November 13, after five days with pneumonia. A dietitian wrote "severe malnutrition" on day two. The physician wrote only "thin, eating poorly". With a severe code, the stay pays $9,600. Without any second illness, it pays much less.',
        hand: [
          { at: 'Mon Nov 16, 10:00', who: 'rev_coder', spent: 12, text: 'Reads the whole chart and finds the dietitian\'s words on day two.' },
          { at: '10:12', who: 'rev_coder', spent: 4, text: 'Codes the pneumonia. Malnutrition cannot be coded from the dietitian alone.' },
          { at: '10:16', who: 'rev_coder', spent: 2, text: 'Checks the payment group in the encoder.' },
          { at: '10:18', who: 'rev_coder', spent: 4, text: 'Sends a query with the findings and several choices.', doc: 'Coding query' },
          { at: 'Tue Nov 17, 15:00', who: 'ward_hospitalist', text: 'Answers: moderate malnutrition, and adds it to the chart.', doc: 'Query response' },
          { at: 'Wed Nov 18, 09:00', who: 'rev_coder', spent: 2, text: 'Adds the moderate code and releases the account.', doc: 'Coded encounter' }
        ],
        ai: [
          { at: 'Mon Nov 16, 06:00', who: 'ai', text: 'Proposes the pneumonia and routes the chart: dietitian and physician notes do not match.' },
          { at: '10:00', who: 'rev_coder', spent: 6, text: 'Reads the marked passages: "severe" from the dietitian, "thin" from the physician.' },
          { at: '10:06', who: 'rev_coder', spent: 3, text: 'Sends a neutral query, without the payment amounts.', doc: 'Coding query' },
          { at: 'Tue Nov 17, 15:00', who: 'ward_hospitalist', text: 'Answers: moderate malnutrition, with the reasons.', doc: 'Query response' },
          { at: 'Wed Nov 18, 09:00', who: 'rev_coder', spent: 2, text: 'Confirms the codes and releases the account.', doc: 'Coded encounter' },
          { at: 'Wed Dec 2', who: 'rev_billing_mgr', text: 'Finds this chart in the monthly sample and agrees with the code.', doc: 'Coding audit result' }
        ],
        decision: 'The stay is billed with moderate malnutrition, which pays $6,400 instead of $9,600. Only the physician may diagnose, and the physician chose moderate. The extra $3,200 would have rested on a word that an auditor could not find in any doctor\'s note.',
        result: [
          ['Query to the physician', 'at 10:18', 'at 10:06'],
          ['Account released', 'Wednesday', 'Wednesday'],
          ['Payment expected', '$6,400', '$6,400']
        ]
      },
      wrong: [
        { what: 'A diagnosis is copied forward long after the illness ended.', seen: 'An auditor or insurer finds no treatment for it anywhere in the stay.', then: 'The claim is corrected, money is returned, and physicians are asked to prune their copied notes.' },
        { what: 'A query goes unanswered and the account ages.', seen: 'The unbilled report shows the same names week after week.', then: 'The billing manager takes it to the physician\'s lead, and reminders go out on a set day.' }
      ],
      words: [
        ['Payment group', 'A class of similar stays for which an insurer pays one amount.'],
        ['Principal diagnosis', 'The condition that, after study, caused the admission.'],
        ['Query', 'A written question asking a physician to clarify the chart.'],
        ['Encoder', 'Software that helps find codes and shows the resulting payment group.']
      ],
      real: [
        {
          who: 'Inspector General of the U.S. Health Department',
          year: '2020',
          went: 'badly',
          did: 'Its auditors checked a sample of 200 claims for hospital stays billed with a code for severe malnutrition to Medicare, the public insurer for older people.',
          result: 'Only 27 were billed correctly. In 164, a lesser malnutrition code or none belonged, for $914,128 in net overpayments. The auditors estimated $1 billion over two years.',
          by: 'Office of Inspector General, report A-03-17-00010, July 2020',
          kind: 'audit',
          url: 'https://oig.hhs.gov/reports/all/2020/hospitals-overbilled-medicare-1-billion-by-incorrectly-assigning-severe-malnutrition-diagnosis-codes-to-inpatient-hospital-claims'
        }
      ]
    },

    denials: {
      about: [
        'An insurer answers a bill with less money than asked and a short reason code. A specialist finds out what the code means here, compares it with the chart, the authorization and the contract, and then corrects the bill, appeals or gives the money up. Every route has its own deadline.',
        'Single denials are small puzzles. The trouble is volume: the same mistake, the hospital\'s or the insurer\'s, returns on claim after claim, and whoever handles them one at a time sees each as bad luck.'
      ],
      hand: [
        'A code such as 197 means approval was missing. It does not say whose record of the approval is wrong, or whether one was needed at all.',
        'The policy has to be the version in force on the day of service. Today\'s web page may show a later one.',
        'Correct, appeal or give up: the choice weighs the amount, the odds and the time left. Small claims lose this sum almost every time.',
        'The letter walks the reviewer through the chart: what was ordered, why, when. Pages that are not attached do not exist for the reviewer.',
        'Portals time out and faxes fail. Without proof of submission, the insurer can say the appeal arrived late.'
      ],
      ai: [
        'Claims are grouped by insurer, code and service. A group shows a likeness, not yet one cause, so its members are checked for dates and facts.',
        'The policy text comes with its version and date. A retired version can read just as convincingly as the current one.',
        'The draft cites what it found. It may argue for care that the chart does not actually show, and only a reader notices.',
        'The specialist sends it under their name, after removing every sentence they cannot prove from the file.',
        'Giving up money needs a manager\'s signature, and a physician argues medical need with the insurer\'s doctor. Neither is the machine\'s to do.'
      ],
      example: {
        title: 'The $420 claim that was 63 claims',
        start: 'On Tuesday, November 24, Vellmont Health Plan refuses $420 for a heart ultrasound, code 197: no prior approval. The specialist has a queue of larger denials. Vellmont stopped requiring approval for this test on July 1, but its payment system apparently did not.',
        hand: [
          { at: 'Tue Nov 24, 09:00', who: 'rev_biller', text: 'Posts the payment and passes on the refused line.', doc: 'Denied claim' },
          { at: '10:00', who: 'rev_denials', spent: 5, text: 'Reads code 197 and looks up what Vellmont means by it.' },
          { at: '10:05', who: 'rev_denials', spent: 14, text: 'Pulls claim, order and policy, and finds the July change in a bulletin.' },
          { at: '10:19', who: 'rev_denials', spent: 5, text: 'Appeals, although $420 is often written off.' },
          { at: '10:24', who: 'rev_denials', spent: 10, text: 'Writes the letter and attaches the bulletin and order.', doc: 'Appeal letter' },
          { at: '10:34', who: 'rev_denials', spent: 6, text: 'Submits by portal and notes the deadline.' },
          { at: 'Fri Dec 18', who: 'sh_insurer', text: 'Pays the $420. Nobody has linked it to other refusals.' }
        ],
        ai: [
          { at: 'Tue Nov 24, 07:00', who: 'ai', text: 'Groups 63 refusals: same insurer, same test, same code. Together $26,460.' },
          { at: '07:01', who: 'ai', text: 'Pulls the July policy and drafts an appeal citing it.' },
          { at: '10:00', who: 'rev_denials', spent: 12, text: 'Checks the dates and finds nine tests done before July, when approval was required.' },
          { at: '10:12', who: 'rev_denials', spent: 4, text: 'Takes the nine out, edits the letter and submits this claim.', doc: 'Appeal letter' },
          { at: '10:20', who: 'rev_billing_mgr', spent: 2, text: 'Approves giving up the nine, $3,780, and asks why approval was never obtained.', doc: 'Write-off request' },
          { at: 'Fri Dec 18', who: 'sh_insurer', text: 'Pays the $420. The same argument now goes out for 53 more, each checked separately.' }
        ],
        decision: 'The specialist appeals 54 claims, $22,680, and gives up nine. The policy change helps only tests done from July 1 on; for the earlier ones Vellmont was right. A single letter for all 63 would have been wrong for nine and invited doubt about the rest.',
        result: [
          ['Claims seen to share a cause', '1', '63'],
          ['Money under appeal', '$420', '$22,680']
        ]
      },
      wrong: [
        { what: 'The appeal deadline passes while the claim sits in a queue.', seen: 'The insurer answers that the request came too late.', then: 'The loss is written off, and the queue is sorted by days left as well as by dollars.' },
        { what: 'A patient is billed for what the hospital failed to get approved.', seen: 'The patient calls, holding a statement and an insurer letter that says they owe nothing.', then: 'The statement is withdrawn with an apology, and the contract decides who carries the loss.' }
      ],
      words: [
        ['Remittance advice', 'The insurer\'s statement of what it paid and why not the rest.'],
        ['Denial', 'An insurer\'s refusal to pay all or part of a claim.'],
        ['Appeal', 'A written request that the insurer look at the refusal again.'],
        ['Write-off', 'Money the hospital decides it will no longer try to collect.']
      ],
      real: [
        {
          who: 'Medicare Advantage insurers',
          year: '2018',
          went: 'mixed',
          did: 'The inspector general of the U.S. Health Department studied appeals from 2014 to 2016 against refusals by private insurers that run Medicare plans.',
          result: 'The insurers overturned 75% of their own refusals on appeal, about 216,000 a year. Yet only 1% of refusals were appealed at the first level.',
          by: 'Office of Inspector General, report OEI-09-16-00410, September 2018',
          kind: 'audit',
          url: 'https://oig.hhs.gov/reports/all/2018/medicare-advantage-appeal-outcomes-and-audit-findings-raise-concerns-about-service-and-payment-denials/'
        }
      ]
    },

    cdi_review: {
      about: [
        'A patient has been in a bed for a day, and the chart lands on a list. A documentation specialist reads the notes, lab values and medication orders and asks one thing: does the physician\'s wording say what is being treated? Where it does not, the specialist writes a question. Only the physician can name a diagnosis.',
        'Coders may code only what a physician has written. A vague word can make a very sick patient look healthy, so the payment and the expected risk of death come out wrong. A question that pushes too hard does the opposite damage: it bills an illness nobody had.'
      ],
      hand: [
        'A low lab value may be in one system and the drug given for it in another. A scanned clinic note from last year is a picture that no search finds.',
        'The clue is often treatment without a name: oxygen is running or potassium is being replaced, and no note says why. "Hypoxia" describes a reading, not an illness.',
        'The question shows the clinical facts and offers choices, including "other" and "cannot be determined". It may not suggest the better paying answer or mention money.',
        'Physicians answer between patients, often a day or more later. The specialist opens the chart again each morning, and after discharge a late answer holds up the bill.',
        'Specialist and coder can read one chart and reach two payment groups. They settle it from what the physician wrote, never from what the specialist believes is true.'
      ],
      ai: [
        'Notes, results and orders are read again each day. A chart that was fine on Monday can have a gap on Tuesday, after one new lab value.',
        'The ranking weighs how strong the evidence is. A likely gap is only a likely one: an abnormal number can be normal for this patient.',
        'Each statement links to the note or result it came from. The draft may not lead the physician, and the software cannot send it.',
        'The specialist opens the sources and looks for what argues against the question, such as an older baseline. A draft can be changed or thrown away.',
        'The physician writes the diagnosis, or declines. Neither the specialist nor the software may write one into the record.'
      ],
      example: {
        title: 'Low for others, usual for Wendell',
        start: 'Wendell Carver, 71, was admitted on Monday, March 9, with pneumonia. Without oxygen the reading is 89 percent, and Wendell gets two liters through the nose. The progress note says "hypoxia". Is this acute respiratory failure that nobody has named?',
        hand: [
          { at: 'Thu Mar 12, 09:00', who: 'it_cdi', spent: 10, text: 'Reads notes, results and orders. The oxygen has run since Monday.' },
          { at: '09:10', who: 'it_cdi', spent: 4, text: 'Finds a scanned lung clinic letter: two liters at home for three years, about 89 percent without.' },
          { at: '09:14', who: 'it_cdi', spent: 4, text: 'Asks what "hypoxia" means here: chronic, acute on chronic, acute, or something else.', doc: 'Documentation query' },
          { at: 'Fri Mar 13, 09:00', who: 'it_cdi', spent: 3, text: 'Rereads the chart. No answer yet.' },
          { at: 'Mon Mar 16, 09:00', who: 'it_cdi', spent: 3, text: 'Rereads it again and reminds the hospitalist.' },
          { at: '11:00', who: 'ward_hospitalist', text: 'Writes chronic respiratory failure, not acute.', doc: 'Updated progress note' },
          { at: 'Tue Mar 17, 10:00', who: 'it_cdi', spent: 4, text: 'Agrees the final diagnoses and payment group with the coder.', doc: 'DRG reconciliation' }
        ],
        ai: [
          { at: 'Tue Mar 10, 06:00', who: 'ai', text: 'Ranks the chart near the top: 89 percent, oxygen running, only "hypoxia" written.' },
          { at: '06:01', who: 'ai', text: 'Drafts a query about acute respiratory failure and links the readings.' },
          { at: '09:00', who: 'it_cdi', spent: 5, text: 'Checks the sources, then finds the lung clinic letter: usually about 89 percent without oxygen.' },
          { at: '09:05', who: 'it_cdi', spent: 4, text: 'Discards the draft. Sends an open question with chronic among the choices.', doc: 'Documentation query' },
          { at: '14:00', who: 'ward_hospitalist', text: 'Writes chronic respiratory failure, not acute.', doc: 'Updated progress note' },
          { at: 'Wed Mar 11, 09:00', who: 'it_cdi', spent: 3, text: 'Reads the answer and checks that the daily notes carry it.' },
          { at: 'Tue Mar 17, 10:00', who: 'it_cdi', spent: 2, text: 'Confirms the codes with the coder.', doc: 'DRG reconciliation' }
        ],
        decision: 'No query for acute failure goes out on the number alone, because 89 percent is close to Wendell\'s usual reading and two liters is the home setting. The chronic condition was real and unnamed, so it is asked about openly. The physician names it. Acute failure, which no physician wrote, is never billed.',
        result: [
          ['Diagnosis in the record', 'one week after admission', 'the day after admission'],
          ['Wording of the first question', 'open', 'open, after a narrow draft']
        ]
      },
      wrong: [
        { what: 'A question steers the physician toward the better paying diagnosis.', seen: 'An insurer or auditor finds the diagnosis in the answer and nowhere in the treatment.', then: 'The claim is corrected and the money returned. Query wording is reviewed against the compliance policy.' },
        { what: 'A gap is found after the bill has gone out.', seen: 'The coder or a later audit sees a treatment with no diagnosis behind it.', then: 'A late query is sent if policy allows it, and the claim is corrected and sent again.' }
      ],
      words: [
        ['Query', 'A written question that asks a physician to clarify what the record means.'],
        ['Acute and chronic', 'Acute is new or suddenly worse. Chronic is long-standing.'],
        ['Baseline', 'The value that is usual for this patient when not newly ill.'],
        ['Payment group', 'The class of a hospital stay, called DRG, that largely fixes what the insurer pays.']
      ],
      real: [
        {
          who: 'Kaiser Permanente affiliates',
          year: '2026',
          went: 'badly',
          did: 'The US government alleged that this health care group mined past histories and sent doctors queries urging them to add diagnoses by addenda, often months after visits, to raise Medicare Advantage payments.',
          result: 'The affiliates agreed to pay $556 million to resolve the allegations. There has been no determination of liability.',
          by: 'US Department of Justice, January 2026',
          kind: 'regulator',
          url: 'https://www.justice.gov/opa/pr/kaiser-permanente-affiliates-pay-556m-resolve-false-claims-act-allegations'
        }
      ]
    },

    record_release: {
      about: [
        'Someone wants a copy of a medical record: an insurer checking a claim, a lawyer, another hospital, or the patients themselves. A release of information specialist decides whether this requester may have it, which dates and which kinds of page, then sends exactly that and notes what went out.',
        'A page sent cannot be called back. Too much, or one page about another patient, is a privacy breach that has to be reported and explained. Too little or too slow also breaks the law: patients have a right to their own records, with a deadline.'
      ],
      hand: [
        'A missing date, an expired permission or an unsigned line sends the request back. Insurers asking for payment reasons may need no signed form, but still only get what they need.',
        'A fax on letterhead proves little. The number is checked against what is on file, and a relative must show the right to act for the patient.',
        'One patient can have dozens of visits and several kinds of chart. Printing everything is fastest, which is why it tempts.',
        'Scanned and faxed pages land in the wrong chart now and then. Some content, such as substance use treatment or therapy notes, has stricter rules of its own.',
        'The log says who got which pages, when and why. Fees are limited, above all when patients ask for their own records.'
      ],
      ai: [
        'It reads faxes and portal requests and sorts them by requester and purpose. A patient asking for their own record gets a deadline date at once.',
        'It checks signature, dates and scope. A complete form says that the requester signed correctly, not that everything listed should be sent.',
        'It gathers the pages and marks those with another name or protected content. A misfiled page with no name on it can slip through.',
        'The specialist opens the flagged pages and looks through the rest. Nothing leaves without a person\'s approval.',
        'The manager decides what the law allows when the request and the rules pull apart, and answers lawyers.'
      ],
      example: {
        title: 'They asked for the whole chart',
        start: 'On Monday, April 6, Wrenfield Mutual Health asks for the "complete medical record" of Nadia Castell to review one claim: a gallbladder operation with one night in a bed, in February. The chart goes back eight years, 612 pages, including visits to a counselor.',
        hand: [
          { at: 'Mon Apr 6, 10:00', who: 'it_roi', spent: 3, text: 'Logs the request and checks member number, purpose and dates.', doc: 'Records request' },
          { at: '10:03', who: 'it_roi', spent: 3, text: 'Calls back on the insurer\'s number on file to confirm the reviewer.' },
          { at: '10:06', who: 'it_roi', spent: 3, text: 'Asks the health information manager whether "complete" can be honored.', doc: 'Privacy review request' },
          { at: '11:00', who: 'it_him_mgr', spent: 2, text: 'Says no: send the stay, and ask what else the review needs.' },
          { at: '11:05', who: 'it_roi', spent: 4, text: 'Picks the pages of the February stay out of the chart.' },
          { at: '11:09', who: 'it_roi', spent: 3, text: 'Checks the 46 pages one by one.' },
          { at: '11:12', who: 'it_roi', spent: 2, text: 'Sends them with a short letter and logs the disclosure.', doc: 'Released records' }
        ],
        ai: [
          { at: 'Mon Apr 6, 10:00', who: 'ai', text: 'Reads the request, checks the form of it and assembles all 612 pages, as asked.' },
          { at: '10:01', who: 'ai', text: 'Flags 19 pages of counseling visits and sets them apart.' },
          { at: '10:30', who: 'it_roi', spent: 3, text: 'Sees one claim and a request for eight years, and stops the release.', doc: 'Privacy review request' },
          { at: '11:00', who: 'it_him_mgr', spent: 2, text: 'Limits the release to the February stay.' },
          { at: '11:05', who: 'it_roi', spent: 4, text: 'Reviews the 46 pages of the stay, approves them and sends them with a letter.', doc: 'Released records' }
        ],
        decision: 'Only the 46 pages of the February stay go out. A request for payment purposes gets the minimum needed, and nobody showed why a claim for one operation needs eight years. Removing the flagged counseling pages would not have been enough: 593 pages would still have left.',
        result: [
          ['Pages sent', '46', '46'],
          ['Answer on its way', 'in 74 minutes', 'in 69 minutes']
        ]
      },
      wrong: [
        { what: 'A page about another patient goes out with the file.', seen: 'The recipient calls, or the other patient hears of it.', then: 'The page is retrieved or destroyed, the privacy officer assesses the breach, and the patient concerned is told if the law requires it.' },
        { what: 'A patient waits months for their own record.', seen: 'A second request, a lawyer\'s letter or a complaint to the federal civil rights office.', then: 'The file is sent at once, and open requests are listed by age every week.' }
      ],
      words: [
        ['Authorization', 'A signed permission saying who may get which records, for which dates.'],
        ['Minimum necessary', 'The rule to share only as much as the purpose needs. Treatment and patients\' own requests are exempt.'],
        ['Disclosure log', 'The list of what was sent out, to whom and why.'],
        ['Right of access', 'A patient\'s legal right to get a copy of their own record in time.']
      ],
      real: [
        {
          who: 'Bayfront Health St. Petersburg',
          year: '2019',
          went: 'badly',
          did: 'A mother asked this Florida hospital for the prenatal health records about a child. The federal privacy rules generally allow 30 days.',
          result: 'The records came more than nine months after the first request. The hospital paid $85,000 to the federal civil rights office and adopted a plan to correct its practice.',
          by: 'American Hospital Association, September 2019',
          kind: 'press',
          url: 'https://www.aha.org/news/headline/2019-09-09-hhs-announces-first-hipaa-settlement-involving-right-access-provision'
        }
      ]
    },

    service_desk: {
      about: [
        'Tickets come in by phone and screen: a locked account, a dead scanner, a new nurse who starts Monday and has no login. A technician finds out what is wrong, proves who is asking, fixes it or passes it on, and writes it down. For patient records, a manager says who may see what.',
        'A clinician who cannot get in cannot chart or check an allergy. But the desk also holds the keys. One new password given to an impostor opens the record system, and rights that nobody removes stay open long after somebody has left.'
      ],
      hand: [
        'The first description is rarely the fault. "The system is down" may be one mouse, and "only cosmetic" may hide something that reaches a patient.',
        'The caller says who they are, often from a shared ward phone. The check is a call back to a number on file or a confirmation on a registered phone.',
        'Record system, email and drug cabinet each have their own account. Fix one, forget the next, and there is a second call ten minutes later.',
        'Templates are built per job role, but a charge nurse who also precepts fits none exactly. Copying a colleague\'s rights is quick and copies their extras too.',
        'The analyst gets the steps already tried. A ticket that says only "not working" comes back with questions.'
      ],
      ai: [
        'A new password needs a tap on the phone already enrolled for that person. The chat that resets cannot also enroll a different phone.',
        'Name, job role, unit and start date come from the HR record. The request is complete but grants nothing yet.',
        'It reads the words of the ticket and takes over the urgency the reporter chose. What a label or a screen is used for, it often cannot tell.',
        'Each right is listed in everyday language, and the manager ticks only what the job needs. The software may suggest but never grant.',
        'The technician goes to the device or calls the ward, and decides what is urgent. During downtime the desk hands out the paper procedure.'
      ],
      example: {
        title: 'Labels from the night shift',
        start: 'On Thursday, May 14, at 06:50, an emergency nurse reports that the label printer at the nurses\' station "prints late". The labels from the night are coming out only now. The nurse sets the urgency to low and writes "only cosmetic". The labels are for blood sample tubes.',
        hand: [
          { at: 'Thu May 14, 06:50', who: 'ed_rn', text: 'Sends the ticket: the label printer prints hours late, urgency low.', doc: 'Service desk ticket' },
          { at: '06:55', who: 'it_support', spent: 4, text: 'Calls and asks what is printed on the labels. Patient names, for blood tubes.' },
          { at: '06:59', who: 'it_support', spent: 3, text: 'Raises it to urgent. Asks the nurse to throw away every label in the tray and print at the bedside printer.' },
          { at: '07:02', who: 'it_support', spent: 5, text: 'Clears the waiting print jobs on the server so no more old labels come out.' },
          { at: '07:07', who: 'it_support', spent: 3, text: 'Passes the fault to the analyst: jobs are held for hours, then released at once.', doc: 'Escalated incident' }
        ],
        ai: [
          { at: 'Thu May 14, 06:50', who: 'ed_rn', text: 'Sends the same ticket through the chat.', doc: 'Service desk ticket' },
          { at: '06:51', who: 'ai', text: 'Files it as a printer fault, low, as the nurse wrote, and sends it to hardware.' },
          { at: '06:55', who: 'it_support', spent: 3, text: 'Reads the summary, sees "label printer, emergency" and calls. The labels are for blood tubes.' },
          { at: '06:58', who: 'it_support', spent: 2, text: 'Raises it to urgent, has the old labels destroyed and clears the queue.' },
          { at: '07:00', who: 'it_support', spent: 2, text: 'Corrects the drafted incident and forwards it to the analyst.', doc: 'Escalated incident' }
        ],
        decision: 'The ticket becomes urgent although the person who sent it called it low. A late label is not slow paper: it carries the name of whoever was in that bay hours ago. Stuck on a tube from the next patient, it would put one person\'s results in another\'s chart.',
        result: [
          ['Old labels stopped', '07:07', '07:00'],
          ['Urgency raised', 'at 06:59', 'at 06:58, by a person']
        ]
      },
      wrong: [
        { what: 'A caller posing as an employee gets a password reset.', seen: 'The real employee is locked out, or pay goes to a new bank account.', then: 'IT locks the login, sign-in devices are removed, and the desk calls back on numbers from the staff record only.' },
        { what: 'Access stays after someone changes job or leaves.', seen: 'An access review, or a record opened by a person with no reason to.', then: 'The right is removed, the log of what was opened is read, and the privacy officer decides what must be reported.' }
      ],
      words: [
        ['Ticket', 'One written case at the service desk, from report to fix.'],
        ['Access template', 'The set of rights that goes with a job role.'],
        ['Print queue', 'The jobs a server still holds, waiting to be sent to a printer.'],
        ['Downtime procedure', 'The paper way of working while a computer system is unavailable.']
      ],
      real: [
        {
          who: 'Pagosa Springs Medical Center',
          year: '2018',
          went: 'badly',
          did: 'This small Colorado hospital let a former employee keep access to a web-based scheduling calendar that held patient information.',
          result: 'It agreed to pay $111,400 to settle. The federal office for civil rights said that providers without procedures to end access when staff leave risk enforcement.',
          by: 'American Hospital Association, December 2018',
          kind: 'press',
          url: 'https://www.aha.org/news/headline/2018-12-13-hipaa-settlement-highlights-need-protect-phi-access-when-staff-leave'
        }
      ]
    },

    bed_flow: {
      about: [
        'The emergency physician decides that someone stays. A patient flow coordinator has to turn that into a bed: the right unit, with isolation or a heart monitor if needed, clean, and with a nurse who can take one more. Then both units are told and the patient is moved.',
        'A free bed on the board is not yet a usable bed. It may be uncleaned, or promised to surgery, or the nurse beside it may be full. Meanwhile the admitted patient waits on a stretcher downstairs, and the next ambulance finds no room.'
      ],
      hand: [
        'The page gives a name, a diagnosis and a few needs. How the patient behaves on the stretcher is usually not part of it.',
        'Units answer when they can, and may hold back a bed they are not ready to fill. A discharge "this morning" often happens mid afternoon.',
        'Isolation, monitoring, sex of a roommate and workload all narrow the choice. The one bed that fits everything may be the worst one for this person.',
        'Housekeeping has its own queue and transport has another. An assigned bed stays empty while each waits for the other.',
        'The board is only as true as its last update. Both units must hear the same time, or the report from nurse to nurse happens twice.'
      ],
      ai: [
        'The forecast comes from orders, lab trends and past stays. It is a likelihood, and no bed is empty until the patient has gone.',
        'It can match only what is recorded as data. A remark made on the phone is not in the match.',
        'When a bed empties, the cleaning task goes out at once and transport is timed to follow. No phone call is needed to start it.',
        'They see the proposals with reasons. They know which nurse is tied up and which room can be watched from the desk.',
        'A forecast never discharges anyone. Physicians and case managers write when a patient may go.'
      ],
      example: {
        title: 'The quiet room at the far end',
        start: 'On Monday, January 19, at 16:40, Clifton Naylor, 82, is admitted with a urinary infection and needs a heart monitor. On 4 West, room 18 is free, clean and has one. It is also the room farthest from the nurses\' station.',
        hand: [
          { at: 'Mon Jan 19, 16:40', who: 'ed_charge', text: 'Pages the bed request: infection, heart monitor.', doc: 'Bed request' },
          { at: '16:41', who: 'nsg_flow', spent: 15, text: 'Takes it and phones the units. Room 18 is the one monitored bed.' },
          { at: '16:56', who: 'ed_rn', text: 'Mentions on the phone that Clifton has twice tried to climb off the stretcher.' },
          { at: '16:57', who: 'ward_charge', spent: 9, text: 'Moves a stable patient from room 3, beside the desk, to room 18.' },
          { at: '17:06', who: 'nsg_flow', spent: 10, text: 'Gets room 3 cleaned and books a transporter.', doc: 'Transport request' },
          { at: '17:16', who: 'nsg_flow', spent: 6, text: 'Updates the board and tells both units.', doc: 'Bed assignment' }
        ],
        ai: [
          { at: 'Mon Jan 19, 16:40', who: 'ed_charge', text: 'Enters the same request: infection, heart monitor.', doc: 'Bed request' },
          { at: '16:41', who: 'ai', text: 'Proposes room 18, clean and monitored, and drafts the transport task.' },
          { at: '16:43', who: 'nsg_supervisor', spent: 4, text: 'Calls the emergency nurse before confirming and hears about the climbing.' },
          { at: '16:47', who: 'ward_charge', spent: 9, text: 'Trades rooms: the stable patient goes to 18, Clifton will get room 3.' },
          { at: '16:56', who: 'nsg_flow', spent: 7, text: 'Changes the bed board, reorders cleaning and transport, tells both units.', doc: 'Bed assignment' }
        ],
        decision: 'Clifton gets room 3, although the software proposed 18 and 18 met every recorded need. An older patient with an infection who keeps trying to get up could fall where nobody can see. The price is one extra move for a stable patient, who agreed, and one extra cleaning.',
        result: [
          ['Room decided', '16:57', '16:47'],
          ['Extra patient moves', '1', '1']
        ]
      },
      wrong: [
        { what: 'The board shows a bed that is not free.', seen: 'The transporter arrives and someone is still in it.', then: 'The patient waits in the hall or goes back. The board is corrected from the unit, and discharge times are entered when they happen.' },
        { what: 'A patient goes to a unit that cannot care for them.', seen: 'A rapid response call or a transfer within hours of arriving.', then: 'The patient is moved, and the bed request form gains the question that was missing.' }
      ],
      words: [
        ['Boarding', 'Waiting in the emergency department after the decision to admit.'],
        ['Discharge order', 'The written decision of a physician that a patient may leave.'],
        ['Bed board', 'The live list of every bed and whether it is taken, clean or blocked.'],
        ['House supervisor', 'The nursing manager in charge of the whole hospital for a shift.']
      ],
      real: [
        {
          who: 'Johns Hopkins Hospital',
          year: '2016 to 2021',
          went: 'well',
          did: 'This Baltimore hospital put bed assignment, admitting, transfers and transport into one command center with screens and forecasts from the record.',
          result: 'Bed use rose from 85% to about 94%, which the hospital likens to 16 more beds a day with no new wing. Patients still sometimes wait in emergency hallways.',
          by: 'Johns Hopkins Medicine, March 2021',
          kind: 'company',
          url: 'https://hopkinsmedicine.org/news/articles/capacity-command-center-celebrates-5-years-of-improving-patient-safety-access'
        }
      ]
    },

    nurse_roster: {
      about: [
        'Every six weeks each unit needs a grid: who works which day and night. Behind it lie time-off wishes, rest rules, weekends, skills and a guess at how full the beds will be. A staffing coordinator drafts, the charge nurse corrects, the Director of Nursing signs. Then someone calls in sick.',
        'A hole in the grid is filled by texting people on their day off, by overtime or by an agency. A grid that looks full can still be wrong: the right number of nurses, and nobody among them who has handled this kind of patient at night.'
      ],
      hand: [
        'Requests arrive on paper slips, by email and in the hallway. The one that was only said out loud is the one that gets lost.',
        'Every change breaks something else: a moved night shift leaves too little rest before a day shift, or gives someone a third weekend.',
        'Experience says Mondays fill up and holidays empty. Nobody can see in August what flu will do in October.',
        'The same few nurses answer every text. Each yes is overtime, and each no is one more message.',
        'At 05:30 a sick call arrives. The float pool is shared by all units, so filling one gap can open another.',
        'Two nurses swap by agreement and tell nobody. Pay comes out wrong until the timecard is fixed.'
      ],
      ai: [
        'It predicts how many patients and how sick, per shift. Months ahead, the range is wide.',
        'It applies rest rules, requests and the skills on file. What a skill field leaves out, it cannot weigh.',
        'Offers go to nurses whose record qualifies them and who want hours. It stops offering before a rest rule would break.',
        'They know who has just come from another specialty and who should not share a night. Changes are made by name.',
        'Overtime and agency nurses cost money, so a named manager approves each one, knowing why the staff nurses could not cover.'
      ],
      example: {
        title: 'Nine years a nurse, two months here',
        start: 'On Monday, August 3, the 4 West schedule for September 14 to October 25 opens. Every night needs three nurses, one of them experienced enough to take charge. The draft meets that on all 42 nights. On six weekend nights, one name carries it.',
        hand: [
          { at: 'Aug 3 to Aug 7', who: 'nsg_staffing', spent: 2, text: 'Collects slips and emails with time-off wishes.', doc: 'Time-off request' },
          { at: 'Aug 10 to Aug 12', who: 'nsg_staffing', spent: 7, text: 'Guesses how full the unit will be and builds the grid by hand.' },
          { at: 'Aug 13 to Aug 14', who: 'ward_charge', spent: 3, text: 'Checks the draft and sees six nights with nobody to take charge.', doc: 'Draft unit schedule' },
          { at: 'Aug 17 to Aug 19', who: 'nsg_staffing', spent: 3, text: 'Texts experienced nurses until the six nights are covered.' },
          { at: 'Thu Aug 20', who: 'nsg_head', spent: 0.5, text: 'Signs the schedule with four extra shifts.', doc: 'Schedule approval' },
          { at: 'Sep 28 to Oct 23', who: 'nsg_staffing', spent: 0.5, text: 'Corrects timecards after shift swaps.' }
        ],
        ai: [
          { at: 'Mon Aug 3', who: 'ai', text: 'Forecasts the census and drafts six weeks in which every rule shows green.' },
          { at: 'Aug 4 to Aug 5', who: 'ward_charge', spent: 3.5, text: 'Reads the nights by name. The nurse in charge on six of them came from pediatrics in June.', doc: 'Draft unit schedule' },
          { at: 'Thu Aug 6', who: 'ai', text: 'Offers the reworked nights to qualified nurses who asked for hours.' },
          { at: 'Aug 7 to Aug 10', who: 'nsg_staffing', spent: 2.5, text: 'Makes two swaps and fills four shifts from the offers.' },
          { at: 'Thu Aug 13', who: 'nsg_head', spent: 0.5, text: 'Approves the schedule and the four extra shifts.', doc: 'Schedule approval' },
          { at: 'Sep 14 to Oct 25', who: 'nsg_supervisor', spent: 1.5, text: 'Handles sick calls, moving floats and approving overtime.' }
        ],
        decision: 'The draft is not approved as it stands. The field it used counts years since licensing, so nine years looked like seniority. Nine years with children do not yet make someone the person to ask about an adult heart monitor at 03:00. Two swaps and four extra shifts fix it, and the rule now counts time on this unit.',
        result: [
          ['Schedule signed', 'August 20', 'August 13'],
          ['Extra shifts needed', '4', '4']
        ]
      },
      wrong: [
        { what: 'The forecast is low and the unit fills up.', seen: 'At the start of a shift, with each nurse over the usual number of patients.', then: 'The house supervisor moves a float, asks for overtime or holds admissions, and the miss is recorded.' },
        { what: 'The same people carry all the weekends and late changes.', seen: 'Sick calls rise, then resignations, and the exit interview names the schedule.', then: 'Weekends and short-notice shifts are counted per person, and the next grid evens them out.' }
      ],
      words: [
        ['Census', 'The number of patients in beds at a given time.'],
        ['Acuity', 'How much care patients need, not only how many there are.'],
        ['Float nurse', 'A nurse who works wherever the hospital is short that shift.'],
        ['Charge nurse', 'The nurse who runs the unit for the shift and helps the others.']
      ],
      real: [
        {
          who: 'New South Wales public health system',
          year: '2018',
          went: 'mixed',
          did: 'This Australian state bought one rostering system for its public hospitals and health districts, and its Auditor-General checked what it had delivered.',
          result: 'Rosters followed employment rules better. But overtime and leave gains were not measured, and the cost rose from 88.6 million to 125.6 million Australian dollars, with completion six years later than planned.',
          by: 'Audit Office of New South Wales, June 2018',
          kind: 'audit',
          url: 'https://www.audit.nsw.gov.au/our-work/reports/healthroster-benefits-realisation'
        }
      ]
    },

    nurse_hiring: {
      about: [
        'A unit has an approved vacancy. A nurse recruiter posts it, sorts the applications, finds a time when a busy charge nurse can interview, checks the license with the state board and writes the offer. The charge nurse says who fits. HR steps in on pay above the band or a license with conditions.',
        'Good nurses have other offers, so every slow week loses some. Speed has a trap of its own. A license can be genuine and active and still not allow the job: conditions, supervision, another name on the card.'
      ],
      hand: [
        'Forty applications, some from people with no license at all. Experience is described in words that do not match the posting.',
        'Ten minutes per call, if the candidate picks up. Night workers are asleep when recruiters work.',
        'The charge nurse answers between patients. Three emails can pass before one hour is agreed.',
        'The board\'s own register is the source, not the copy the applicant sends. The status line is short, and any conditions may sit on a second screen.',
        'The offer names unit, shift and pay. Orientation depends on what the person has done before, not only on the title.'
      ],
      ai: [
        'It sorts by license, years and shift wishes. Someone with an unusual path, such as a foreign degree, can be ranked too low.',
        'It answers questions about pay range and shifts at any hour. It may not promise the job or interpret a license.',
        'It queries the board and keeps asking until a result arrives. A green "active" is one field of several.',
        'They ask what the person did last week at work, not only where. They own the choice and can overrule the ranking.',
        'A restriction is read by a person, because someone has to answer for whether the planned shift is allowed.'
      ],
      example: {
        title: 'Active, under supervision',
        start: 'A night post is open in a six-bed observation bay, where one registered nurse works alone. On Monday, September 14, Noemi Castellan applies, with seven years of hospital nursing abroad. The state board shows the license as "active". Can Noemi take the post?',
        hand: [
          { at: 'Mon Sep 14', who: 'nsg_recruiter', spent: 2, text: 'Posts the job and reads the applications.', doc: 'Job requisition' },
          { at: 'Tue Sep 15', who: 'nsg_recruiter', spent: 1, text: 'Phones Noemi: experience, shifts, start date.' },
          { at: 'Thu Sep 17', who: 'nsg_recruiter', spent: 0.5, text: 'Finds an interview hour after several emails.' },
          { at: 'Tue Sep 22', who: 'nsg_recruiter', spent: 1.5, text: 'Checks the register and finds a temporary permit: practice only under direct supervision.', doc: 'License verification' },
          { at: 'Thu Sep 24', who: 'nsg_recruiter', spent: 2, text: 'Rewrites the offer for supervised shifts and prepares the orientation.', doc: 'Offer approval' }
        ],
        ai: [
          { at: 'Mon Sep 14', who: 'ai', text: 'Ranks Noemi first for the night post: license active, seven years.' },
          { at: 'Mon Sep 14', who: 'ai', text: 'Books the interview and requests the license check.' },
          { at: 'Wed Sep 16', who: 'nsg_recruiter', spent: 1.5, text: 'Reads the shortlist and interviews Noemi together with the charge nurse.', doc: 'Candidate shortlist' },
          { at: 'Thu Sep 17', who: 'nsg_hr_mgr', spent: 1, text: 'Reads the permit behind "active" and rules out the night post.' },
          { at: 'Fri Sep 18', who: 'nsg_recruiter', spent: 1, text: 'Changes the offer to supervised ward shifts until the full license.', doc: 'Offer approval' }
        ],
        decision: 'Noemi is hired for ward shifts with a registered nurse supervising, and may apply for the night post once fully licensed. The license is genuine and the experience real. But the permit requires direct supervision, and in the bay at night there is nobody to give it. The post is covered for now by moving an experienced nurse.',
        result: [
          ['Offer goes out', 'September 24', 'September 18'],
          ['Permit condition seen', 'September 22', 'September 17']
        ]
      },
      wrong: [
        { what: 'Someone works with a license that is not theirs or has lapsed.', seen: 'A renewal check, a colleague, or a name that does not match.', then: 'The person is taken off duty, affected care is reviewed, and the board and police are told as required.' },
        { what: 'The candidate accepts elsewhere while papers move.', seen: 'No reply to the offer, or a polite no.', then: 'Recruiters track the days between steps and give interviews and approvals a fixed time.' }
      ],
      words: [
        ['Temporary permit', 'A time-limited right to practice before full licensing, often with conditions.'],
        ['Direct supervision', 'A licensed nurse is present and able to step in.'],
        ['Primary source check', 'Confirming a license with the body that issued it, not with a copy.'],
        ['Orientation', 'The paid first weeks in which a new nurse works beside an experienced one.']
      ],
      real: [
        {
          who: 'AdventHealth Palm Coast Parkway',
          year: '2025',
          went: 'badly',
          did: 'According to the county sheriff, a person hired at this Florida hospital as a registered nurse had supplied the license number of another nurse with the same first name. The person was charged.',
          result: 'The sheriff says the person treated about 4,486 patients between June 2024 and January 2025. It came out when a colleague looked at the credentials for a promotion.',
          by: 'CBS News Miami on the sheriff\'s release, August 2025',
          kind: 'press',
          url: 'https://www.cbsnews.com/miami/news/florida-nurse-impersonator-autumn-bardisa-palm-coast-health'
        }
      ]
    },

    quality_reporting: {
      about: [
        'Regulators and registries require figures such as how often patients with sepsis got the right care in time. A clinical quality abstractor, usually a nurse, takes a sample of charts and answers a long list of questions about each: when the signs appeared, what was given, when. The results are scored, signed and sent in.',
        'The figures are published and used to judge the hospital. The answers sit in notes, drug records and time stamps that disagree. One wrong minute turns a pass into a fail, or worse, a miss into a pass that nobody looks at again.'
      ],
      hand: [
        'The sample follows the measure\'s rules by diagnosis code and date. Excluded cases, such as some transfers, have to be taken out with a reason.',
        'The same event has a time in the order, the drug record and a nurse\'s note. The measure says which counts, in pages of definitions.',
        'One answer early in the form, such as when severe sepsis began, moves every deadline after it.',
        'A second abstractor repeats some cases without seeing the first answers. Where the two differ, they go back to the definition, not to each other\'s opinion.',
        'Failed cases are sent to the service with the reason, often months after the night in question.'
      ],
      ai: [
        'All eligible cases are read. The sample still goes to the regulator where the rules ask for a sample.',
        'Every answer shows its source line. A source can be real and still be the wrong one for this question.',
        'It flags answers where sources disagree or are missing. Its own confidence says nothing about errors it did not notice.',
        'The abstractor opens the source, checks the other places a time could be written, and also tests some answers that were not flagged.',
        'Leaders sign for the figures and choose what to change. A signature cannot be delegated to the software.'
      ],
      example: {
        title: 'Hung at 10:55, given at 12:35',
        start: 'Willa Conrad, 64, met the signs of severe sepsis in the emergency department in May at 09:20. The measure wants an antibiotic within three hours, so by 12:20. A nursing note says "antibiotic started" at 10:55. On June 9 the case comes up for review.',
        hand: [
          { at: 'Tue Jun 9, 09:00', who: 'exec_abstractor', spent: 2, text: 'Pulls the case from the monthly sample.', doc: 'Measure case list' },
          { at: '09:02', who: 'exec_abstractor', spent: 20, text: 'Reads the chart and takes 10:55 from the nursing note.' },
          { at: '09:22', who: 'exec_abstractor', spent: 12, text: 'Fills in the data elements. The case passes.', doc: 'Abstracted case file' },
          { at: 'Thu Jun 11, 10:00', who: 'exec_abstractor', spent: 8, text: 'A second nurse finds the drug record: given at 12:35, after the line failed.' },
          { at: '10:08', who: 'exec_abstractor', spent: 3, text: 'Changes the case to a fail and writes the reason.', doc: 'Abstracted case file' }
        ],
        ai: [
          { at: 'Tue Jun 9, 06:00', who: 'ai', text: 'Answers each element, links 10:55, and flags the case because a second time exists.' },
          { at: '09:00', who: 'exec_abstractor', spent: 9, text: 'Opens both sources. At 12:20 a note says the drip was not in the vein and the bag was full.', doc: 'Abstracted case file' },
          { at: '14:00', who: 'exec_quality_mgr', spent: 4, text: 'Sends the emergency chief the case: the dose arrived 15 minutes late.', doc: 'Sepsis case feedback' },
          { at: 'Fri Jun 12, 11:00', who: 'exec_quality', spent: 2, text: 'Signs the data, the failed case included.', doc: 'Submission sign-off' }
        ],
        decision: 'The case fails. The measure counts when the antibiotic was given, and a bag hung on a line that had slipped out of the vein gave nothing. The 10:55 note recorded when the bag went up, not when any drug reached Willa. The emergency chief gets the finding about checking lines, not a complaint about slow ordering.',
        result: [
          ['Outcome recorded', 'fail, after a second read', 'fail, on first review'],
          ['Feedback to the department', 'after June 11', 'on June 9']
        ]
      },
      wrong: [
        { what: 'Two abstractors read one chart differently.', seen: 'The second review, or an outside validation that rejects cases.', then: 'They settle it from the written definition and add the example to their own guidance.' },
        { what: 'The documentation is shaped to pass the measure.', seen: 'Scores rise while deaths and complications stay as they were.', then: 'Cases are checked against drug and device records, and leaders look at outcomes beside the scores.' }
      ],
      words: [
        ['Abstraction', 'Reading a chart and turning it into the fixed answers a measure asks for.'],
        ['Sepsis', 'A dangerous reaction of the body to infection that can damage organs.'],
        ['Time zero', 'The moment from which the deadlines of a sepsis measure are counted.'],
        ['Data element', 'One defined question in a measure, with its allowed answers.']
      ],
      real: [
        {
          who: 'UC San Diego',
          year: '2024',
          went: 'well',
          did: 'Researchers at this California university tested a language model on the federal sepsis measure, which takes a 63-step review of each chart. The lead author holds equity in a related start-up.',
          result: 'In a pilot study the model agreed with manual reporting in 90% of cases.',
          by: 'UC San Diego, on its study in NEJM AI, October 2024',
          kind: 'study',
          url: 'https://today.ucsd.edu/story/study-ai-could-transform-how-hospitals-produce-quality-reports'
        },
        {
          who: 'Three US teaching hospitals',
          year: '2018',
          went: 'badly',
          did: 'Researchers had three people at each of three large hospitals abstract the same sepsis cases without seeing each other\'s answers.',
          result: 'They agreed on when sepsis began in only 29 of 80 cases, or 36%. The number counted as passed ranged from 9 to 19 of the 80.',
          by: 'Rhee and colleagues, Infection Control and Hospital Epidemiology, 2018',
          kind: 'study',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7977505'
        }
      ]
    },

    board_report: {
      about: [
        'Once a month the trustees, who are not hospital staff, get one report: patients treated, money, quality, safety, staffing. An analyst collects figures and comments from each department, puts them side by side and drafts a summary. The executives edit it, and the Chief Executive Officer approves what goes out.',
        'Trustees answer for the hospital but know mostly what this paper tells them. Every department measures in its own way and prefers its good news. A figure can be correct, improved and still hide that something got worse.'
      ],
      hand: [
        'The request lists what is due and by when. Comments arrive in all shapes, some a single line.',
        'Finance closes by month, the record system counts by day, and two systems may define a visit differently.',
        'Two departments report different bed days. Somebody has to phone both and find out which counting rule each used.',
        'Numbers are retyped or pasted, so a corrected figure must be fixed in the table, the chart and the text.',
        'Each executive edits their own section and sometimes their neighbor\'s. Versions multiply by email, and the analyst reconciles them by hand.'
      ],
      ai: [
        'Each figure carries its system and date. A figure with the wrong definition arrives just as neatly.',
        'The first text states each change against last month or budget. Why it moved is a guess until somebody who was there confirms it.',
        'It flags two sources that disagree. Two figures that agree with each other and mislead together need their own check.',
        'The analyst opens the sources. The executives decide what the trustees must hear first, bad news included.',
        'Whatever the trustees read, one person has vouched for it in advance. No tool can be asked about it at the meeting.'
      ],
      example: {
        title: 'The shorter wait',
        start: 'On Monday, October 5, the report for the October 20 board meeting is started. September looks like a success: the typical wait to see a provider in the emergency department fell from 48 to 34 minutes among 3,900 arrivals. Is that good news?',
        hand: [
          { at: 'Mon Oct 5', who: 'exec_ea', spent: 1, text: 'Emails every department for numbers and comments.', doc: 'Department report request' },
          { at: 'Oct 6 to Oct 7', who: 'exec_analyst', spent: 8, text: 'Pulls volumes, stays and margin from the systems.' },
          { at: 'Oct 8 to Oct 9', who: 'exec_analyst', spent: 7, text: 'Reads a patient comment, "we gave up and went home", and asks how many left unseen.', doc: 'Patient comment summary' },
          { at: 'Oct 12 to Oct 13', who: 'exec_analyst', spent: 9, text: 'Writes it up: left without being seen rose from 82 to 265 people.', doc: 'Draft board report' },
          { at: 'Oct 14 to Oct 15', who: 'exec_analyst', spent: 3, text: 'Merges the edits of the executives.' },
          { at: 'Fri Oct 16', who: 'exec_ea', spent: 2, text: 'Formats and sends the approved report.', doc: 'Final board report' }
        ],
        ai: [
          { at: 'Mon Oct 5', who: 'ai', text: 'Gathers the numbers for September and writes "waiting time improved by 14 minutes".' },
          { at: 'Mon Oct 5', who: 'ai', text: 'Flags that visits registered and visits with a provider differ by far more than usual.' },
          { at: 'Oct 6 to Oct 7', who: 'exec_analyst', spent: 6, text: 'Traces the gap: 6.8 percent left unseen, against 2.1 in August.', doc: 'Draft board report' },
          { at: 'Thu Oct 8', who: 'exec_quality', spent: 2, text: 'Rewrites the headline: more people left before anyone saw them.' },
          { at: 'Fri Oct 9', who: 'cfo', spent: 2, text: 'Checks the lost visits against the month\'s revenue.' },
          { at: 'Mon Oct 12', who: 'ceo', spent: 2, text: 'Approves both figures side by side on page one.', doc: 'Final board report' }
        ],
        decision: 'The report does not call it an improvement. The median counts only people who were seen, so whoever gave up waiting had dropped out of it. In September 265 of 3,900 went home unseen. The trustees get both numbers together and a question for emergency staffing on evenings.',
        result: [
          ['Report approved', 'by October 16', 'by October 12'],
          ['Gap in the figures noticed', 'October 8 at the earliest', 'October 5']
        ]
      },
      wrong: [
        { what: 'A figure changes its definition between months.', seen: 'A trustee asks why last month\'s number is different now.', then: 'Both versions are shown with the rule for each, and definitions are changed only with a note.' },
        { what: 'Bad news is softened draft by draft.', seen: 'The first draft names a failure and the final one speaks of opportunities.', then: 'The quality and safety lead keeps the right to have a finding stated as written, and earlier drafts stay on file.' }
      ],
      words: [
        ['Trustees', 'The board members who oversee the hospital and answer for it.'],
        ['Median', 'The middle value: half waited less, half waited longer.'],
        ['Left without being seen', 'Patients who registered and went home before a provider saw them.'],
        ['Length of stay', 'How many days an admitted patient spends in a bed.']
      ],
      real: [
        {
          who: 'Mid Staffordshire NHS Foundation Trust',
          year: '2005 to 2009',
          went: 'badly',
          did: 'The board of this English hospital group concentrated on finance, figures and government targets while patients suffered serious neglect.',
          result: 'A public inquiry into the years 2005 to 2009 held the trust board primarily responsible for hundreds of patients suffering. It also warned that managers across the health service looked for comfort in positive information.',
          by: 'The UK Prime Minister\'s statement on the Francis inquiry, February 2013',
          kind: 'audit',
          url: 'https://www.gov.uk/government/speeches/francis-report-pm-statement-on-mid-staffs-public-inquiry'
        }
      ]
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
