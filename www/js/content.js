// Reference content. General education only — every family should follow their own doctor or midwife.
// Sources: ACOG, AAP (HealthyChildren.org), CDC (incl. "Hear Her" warning signs and milestone checklists), NIH/NICHD, March of Dimes.

// ---------- size of baby by week ----------
export const WEEKS = {
  4: ['poppy seed', 'The pregnancy is just implanting. A home test may now turn positive.'],
  5: ['sesame seed', 'The heart and brain are starting to form. Start a prenatal vitamin with folic acid if you haven’t.'],
  6: ['lentil', 'A heartbeat may show on an early ultrasound. Morning sickness often starts now.'],
  7: ['blueberry', 'Arm and leg buds are growing. Book the first prenatal visit if not done.'],
  8: ['raspberry', 'Fingers and toes begin to form. Many first prenatal visits happen around now.'],
  9: ['cherry', 'All major organs have started forming. Tiredness is very common — rest counts.'],
  10: ['strawberry', 'The embryo is now called a fetus. Ask about genetic screening options.'],
  11: ['fig', 'Bones are hardening. Nausea often eases over the next few weeks.'],
  12: ['lime', 'Reflexes are developing. End of the riskiest stretch for miscarriage.'],
  13: ['lemon', 'Last week of the first trimester. Energy often returns soon.'],
  14: ['peach', 'Second trimester begins. Baby can squint and frown.'],
  15: ['apple', 'Baby senses light through the eyelids.'],
  16: ['avocado', 'Some people feel first flutters between now and 20 weeks.'],
  17: ['pear', 'Baby is putting on fat. Sleeping on the side gets more comfortable from here on.'],
  18: ['bell pepper', 'Hearing is developing — talking and singing to baby starts to count.'],
  19: ['mango', 'A protective coating (vernix) covers the skin.'],
  20: ['banana', 'Halfway there. The anatomy ultrasound usually happens around now.'],
  21: ['carrot', 'Movements get stronger — partners may feel kicks soon.'],
  22: ['papaya', 'Baby has a grip and recognizable features.'],
  23: ['grapefruit', 'Good time to choose a pediatrician and sign up for classes.'],
  24: ['ear of corn', 'Glucose screening for gestational diabetes is usually between now and 28 weeks.'],
  25: ['cauliflower', 'Baby responds to familiar voices.'],
  26: ['lettuce head', 'Eyes begin to open.'],
  27: ['cabbage', 'Last week of the second trimester. Tdap vaccine window opens (27–36 weeks).'],
  28: ['eggplant', 'Third trimester. Visits usually become every two weeks. Start daily kick counts.'],
  29: ['butternut squash', 'Baby’s bones are fully formed but still soft.'],
  30: ['cucumber bunch', 'Pack the hospital bag over the next few weeks.'],
  31: ['coconut', 'Baby turns toward light and sound.'],
  32: ['jicama', 'Practice breathing movements. Install the car seat soon.'],
  33: ['pineapple', 'Immune system is getting antibodies from mom.'],
  34: ['cantaloupe', 'Lungs are maturing quickly.'],
  35: ['honeydew', 'Less room — movements feel more like rolls than kicks, but should not slow down.'],
  36: ['romaine lettuce', 'Weekly visits begin. Group B strep test around 36–37 weeks. Bag packed, car seat in.'],
  37: ['swiss chard', 'Early term. Know the signs of labor and the route to the hospital.'],
  38: ['leek', 'Baby is practicing sucking and grasping.'],
  39: ['small watermelon', 'Full term.'],
  40: ['pumpkin', 'Due date! Only a small share of babies arrive exactly on it.'],
  41: ['pumpkin', 'Late term. Your provider will talk about monitoring or induction.'],
  42: ['pumpkin', 'Post term. Stay in close contact with your provider.'],
};

// ---------- guide ----------
// Each topic: short points first, optional longer "more" text.
export const GUIDE = [
  {
    stage: 'Pregnancy',
    topics: [
      { id: 'start', title: 'First steps (do these now)', points: [
        'Book the first prenatal visit — many happen around 8–10 weeks, but call as soon as you know.',
        'Take a prenatal vitamin with at least 400 mcg folic acid every day.',
        'No alcohol, smoking, vaping or cannabis. Keep caffeine under 200 mg a day (about one 12 oz coffee).',
        'Check every medicine and supplement with the doctor or pharmacist before taking it.',
        'Skip hot tubs and saunas. Partner takes over the cat litter.',
      ], more: 'Foods to avoid: raw or undercooked meat, fish or eggs; unpasteurized milk, cheese and juice; deli meats and hot dogs unless heated until steaming; high-mercury fish (shark, swordfish, king mackerel, tilefish, bigeye tuna, marlin, orange roughy). Low-mercury fish like salmon, shrimp and canned light tuna are encouraged, 2–3 servings a week. Wash fruit and vegetables well.' },
      { id: 'trimesters', title: 'What happens when', points: [
        'Weeks 1–13 (first trimester): nausea, tiredness, sore breasts are common. Organs form.',
        'Weeks 14–27 (second): energy often returns, bump shows, first movements, anatomy scan.',
        'Weeks 28–40 (third): baby gains weight, more visits, back aches, trouble sleeping, practice contractions.',
      ] },
      { id: 'visits', title: 'Checkups and tests timeline', points: [
        'Visits are usually every 4 weeks until 28 weeks, every 2 weeks until 36, then weekly.',
        '10–13 weeks: genetic screening options (blood test and/or ultrasound) — optional.',
        '18–22 weeks: anatomy ultrasound.',
        '24–28 weeks: glucose test for gestational diabetes.',
        '27–36 weeks: Tdap (whooping cough) vaccine — protects the newborn. Ask about flu and RSV shots too.',
        '36–37 weeks: Group B strep swab.',
      ], more: 'The Visits tab can add all of these to your plan from the due date. Your provider may add more visits or tests based on health history. Rh-negative moms usually get a shot around 28 weeks.' },
      { id: 'warning', title: 'Warning signs — call now', urgent: true, points: [
        'Call 911 for chest pain, trouble breathing, seizures or thoughts of harming yourself or the baby.',
        'Call the doctor right away for: vaginal bleeding or leaking fluid; a headache that won’t go away or gets worse; vision changes; sudden swelling of face or hands; fever of 100.4°F or higher; severe belly pain; severe nausea or vomiting; dizziness or fainting.',
        'After about 28 weeks: if the baby is moving less than usual, call — don’t wait until tomorrow.',
        'Regular contractions before 37 weeks: call right away.',
      ] },
      { id: 'kicks', title: 'Kick counts (from 28 weeks)', points: [
        'Pick a time baby is usually active, lie on your side and count movements.',
        'Most babies reach 10 movements within 2 hours, often much sooner.',
        'Fewer than usual or no movements: call the doctor right away.',
      ], tool: 'kicks' },
      { id: 'partner-preg', title: 'For the partner (dad)', points: [
        'Go to the appointments you can — especially the anatomy ultrasound.',
        'Take over the heavy lifting, the cat litter and strong-smelling chores.',
        'Learn the warning signs above and save the doctor’s number in this app.',
        'Look into leave now: FMLA job protection and your state’s paid family leave (New York has paid family leave).',
        'Ask her what helps — nausea, back pain and sleep change week to week.',
      ] },
      { id: 'ready', title: 'Getting ready (third trimester)', points: [
        'Choose a pediatrician and save them in Places.',
        'Install the rear-facing car seat by ~36 weeks; have a certified tech check it (free at many fire stations and hospitals).',
        'Tour the hospital or birth center, pre-register, and drive the route.',
        'Pack the hospital bag (checklist in Tools).',
        'Set up a safe sleep space: crib or bassinet, firm flat mattress, fitted sheet only.',
        'Plan who will help the first two weeks, and stock easy meals.',
        'Add the baby to health insurance within your plan’s window after birth (often 30 days).',
      ], tool: 'bag' },
    ],
  },
  {
    stage: 'Birth',
    topics: [
      { id: 'labor', title: 'Signs of labor & when to go', points: [
        'First baby: go or call when contractions are about 5 minutes apart, last 1 minute, for 1 hour (the 5-1-1 rule) — unless your provider said otherwise.',
        'Water breaks: note the time and color and call. Green, brown or bad-smelling fluid — call right away.',
        'Bright red bleeding, constant severe pain or baby moving less — go now.',
        'Use the contraction timer in Tools; it shows when you hit 5-1-1.',
      ], tool: 'contractions' },
      { id: 'hospital', title: 'At the hospital', points: [
        'Skin-to-skin right after birth helps baby stay warm, calm and start feeding — dads can do it too.',
        'Routine newborn care usually includes a vitamin K shot, eye ointment, a hepatitis B vaccine offer, a heel-prick screening test, a hearing test and a heart oxygen check.',
        'Fill out the birth certificate and Social Security forms before you leave.',
        'You cannot leave without a car seat — the staff may check it.',
      ] },
    ],
  },
  {
    stage: 'Newborn',
    topics: [
      { id: 'diapers', title: 'Changing diapers', points: [
        'Set up: clean diaper, wipes, cream, and a hand always on baby — never step away from a changing table.',
        'Open the dirty diaper, use the front to wipe the bulk of poop down, fold it under.',
        'Wipe front to back (especially for girls). Lift by the ankles gently, slide the old one out.',
        'Let skin air dry, add zinc-oxide cream if red, slide the new diaper under with tabs at the back.',
        'Fasten snug (two fingers fit at the waist); fold the top below the umbilical cord stump.',
        'Boys: point the penis down before closing, or you will both get wet.',
      ], more: 'How many: about 1 wet diaper per day of life for the first few days, then 6 or more wet diapers a day by day 5–6. First poops are black and sticky (meconium), then green, then yellow and seedy for breastfed babies. Call the doctor for fewer wet diapers, white or chalky poop, or blood. Cord care: keep the stump clean and dry; it falls off in 1–3 weeks. Circumcision: a dab of petroleum jelly at each change until healed.' },
      { id: 'feeding', title: 'Feeding', points: [
        'Newborns eat 8–12 times in 24 hours — every 2–3 hours, including nights.',
        'Hunger cues: rooting, hands to mouth, lip smacking. Crying is a late cue.',
        'Formula: follow the label exactly. Never add extra water, never microwave bottles, toss leftovers after the feed.',
        'Burp halfway and at the end. Spit-up is normal; forceful or green vomit is not — call.',
        'No water, juice or honey before 1 year (honey can cause infant botulism).',
        'Breastfed babies usually need a vitamin D drop (400 IU daily) — ask the pediatrician.',
      ], more: 'Formula amounts grow fast: around 1–2 oz per feed in the first days, around 2–3 oz by two weeks, and roughly 4–5 oz by two months. Follow baby’s cues and the pediatrician’s advice rather than forcing a finish. Paced bottle feeding (holding the bottle more level and pausing) helps babies not overeat. Partners: you can do bottle feeds, burping and night changes so mom can sleep a full stretch.' },
      { id: 'sleep', title: 'Safe sleep (every sleep)', urgent: true, points: [
        'Alone, on the Back, in a Crib or bassinet — the ABCs.',
        'Firm, flat mattress with a fitted sheet only. No pillows, blankets, bumpers or toys.',
        'Room-share (baby’s own bed in your room), ideally for the first 6 months. Don’t bed-share.',
        'Never sleep with the baby on a couch or armchair — the most dangerous place.',
        'No inclined sleepers. Car seats and swings are not for sleep once you’re home.',
        'Stop swaddling once baby shows signs of trying to roll. A pacifier at sleep time lowers SIDS risk.',
      ] },
      { id: 'bath', title: 'Bathing', points: [
        'Sponge baths until the cord stump falls off. After that, 2–3 baths a week is plenty.',
        'Water warm, not hot — test with your wrist or elbow. Set the water heater to 120°F or lower.',
        'Never leave baby alone in water, not even for a second.',
        'Wash face first with plain water, then body, then hair; diaper area last.',
      ] },
      { id: 'crying', title: 'Crying & soothing', points: [
        'Check the basics: hungry, wet, tired, too hot or cold, needs a burp.',
        'Try the 5 S’s: swaddle, hold on side, shush loudly, gentle swing, suck (pacifier).',
        'Crying often peaks around 6–8 weeks and gets better by 3–4 months.',
        'If you feel overwhelmed: put baby safely in the crib, close the door, breathe, call someone.',
        'Never shake a baby.',
      ] },
      { id: 'sick', title: 'When to call the doctor', urgent: true, points: [
        'Under 3 months: rectal temperature of 100.4°F (38°C) or higher — call right away, even at night.',
        'Call 911: trouble breathing, blue or gray lips, won’t wake up, seizure.',
        'Call now: fewer wet diapers, not feeding, very sleepy or floppy, forceful or green vomit, blood in poop.',
        'Yellow skin or eyes spreading to the belly or legs, or getting worse.',
        'Red, smelly or oozing cord stump.',
        'Any time you are worried — that is reason enough.',
      ] },
      { id: 'carseat', title: 'Car seat basics', points: [
        'Rear-facing, in the back seat, as long as the seat allows by height and weight.',
        'Harness at or below the shoulders, snug — you can’t pinch extra strap at the collarbone.',
        'Chest clip at armpit level. No bulky coats under straps — blanket over them instead.',
        'Never in front of an active airbag.',
      ] },
      { id: 'mom', title: 'Mom’s recovery', points: [
        'Bleeding (lochia) can last 4–6 weeks, getting lighter.',
        'Call 911 for chest pain, trouble breathing, seizures or thoughts of harming yourself or the baby.',
        'Call the doctor for: soaking a pad in an hour, clots bigger than an egg, fever of 100.4°F or more, a red or swollen leg, a headache that won’t go away or vision changes, an incision that is red or opening.',
        '“Baby blues” for up to 2 weeks are common. Sadness, anxiety or not feeling like yourself after that — tell the doctor. Partners get postpartum depression too.',
        'Plan a check-in with her provider within 3 weeks, and a full postpartum visit by 12 weeks.',
      ], more: 'National Maternal Mental Health Hotline: call or text 1-833-852-6262 (1-833-TLC-MAMA), free, 24/7. Crisis: call or text 988.' },
      { id: 'partner-new', title: 'For the partner (dad)', points: [
        'Own specific jobs: diapers, baths, burping, a night shift.',
        'Do skin-to-skin — it calms baby and builds your bond.',
        'Guard her rest: handle visitors, meals, laundry, the dishes.',
        'Watch for warning signs in both of you, and say something early.',
      ] },
    ],
  },
  {
    stage: 'Growing',
    topics: [
      { id: 'tummy', title: 'Tummy time', points: [
        'Start from the first days: a few minutes at a time, awake and watched, a few times a day.',
        'Build up to a total of about 15–30 minutes a day by 2 months.',
        'Get down on the floor face to face — you are the best toy.',
      ] },
      { id: 'milestones', title: 'Milestones', tool: 'milestones', points: [
        'Every baby has their own pace. The pediatrician checks development at each well visit.',
        'Tell the doctor if your baby loses skills they had, or if anything worries you.',
      ] },
      { id: 'solids', title: 'Starting solids', points: [
        'Around 6 months, when baby sits with support, holds head steady and shows interest.',
        'Iron-rich foods early (meats, iron-fortified cereal, beans).',
        'Introduce common allergens like peanut (thinned, never whole) early — ask the pediatrician first if baby has bad eczema.',
        'Choking hazards: whole grapes, nuts, popcorn, hot dog coins, hard raw vegetables.',
        'Breast milk or formula stays the main food until 1 year.',
      ] },
      { id: 'proof', title: 'Babyproofing (before crawling)', points: [
        'Anchor dressers and TVs to the wall.',
        'Gates at the top and bottom of stairs, outlet covers, cabinet locks.',
        'Medicines, cleaners, button batteries and magnets up high and locked.',
        'Cords from blinds out of reach. Poison Control: 1-800-222-1222.',
      ] },
      { id: 'teeth', title: 'Teeth', points: [
        'First teeth usually come between 6 and 12 months.',
        'Brush twice a day with a rice-grain smear of fluoride toothpaste once the first tooth shows.',
        'First dentist visit by the first birthday. Cold teething rings help; no teething gels with benzocaine.',
      ] },
    ],
  },
];

// ---------- milestones (CDC "Learn the Signs. Act Early.") ----------
export const MILESTONES = [
  [2, '2 months', ['Calms down when spoken to or picked up', 'Smiles when you talk to or smile at them', 'Holds head up during tummy time', 'Makes sounds other than crying']],
  [4, '4 months', ['Smiles on their own to get your attention', 'Holds head steady without support when held', 'Brings hands to mouth', 'Makes cooing sounds; turns head toward your voice']],
  [6, '6 months', ['Laughs', 'Rolls from tummy to back', 'Pushes up with straight arms on tummy', 'Knows familiar people']],
  [9, '9 months', ['Sits without support', 'Looks when you call their name', 'Makes sounds like “mamamama” and “babababa”', 'Moves things from one hand to the other']],
  [12, '12 months', ['Pulls up to stand', 'Walks holding on to furniture', 'Waves “bye-bye”', 'Calls a parent “mama” or “dada” or another special name']],
  [15, '15 months', ['Takes a few steps on their own', 'Tries to say one or two words besides “mama” or “dada”', 'Points to ask for something', 'Copies other children while playing']],
  [18, '18 months', ['Walks without holding on', 'Tries to say three or more words besides “mama” or “dada”', 'Follows one-step directions without gestures', 'Tries to use a spoon']],
  [24, '2 years', ['Kicks a ball', 'Says at least two words together, like “more milk”', 'Points to things in a book when asked', 'Eats with a spoon']],
];

// ---------- schedules ----------
// Prenatal: [week to place it on, title, window text, kind]
export const PRENATAL_PLAN = [
  [9, 'First prenatal visit', 'Usually 8–10 weeks'],
  [12, 'Prenatal visit + genetic screening options', '10–13 weeks (screening is optional)'],
  [16, 'Prenatal visit', 'Every 4 weeks until 28'],
  [20, 'Anatomy ultrasound', '18–22 weeks'],
  [24, 'Prenatal visit', 'Every 4 weeks until 28'],
  [26, 'Glucose screening (gestational diabetes)', '24–28 weeks'],
  [28, 'Prenatal visit + Tdap vaccine', 'Tdap 27–36 weeks; Rh shot if Rh-negative'],
  [30, 'Prenatal visit', 'Every 2 weeks, 28–36'],
  [32, 'Prenatal visit', 'Every 2 weeks, 28–36'],
  [34, 'Prenatal visit', 'Every 2 weeks, 28–36'],
  [36, 'Prenatal visit + Group B strep test', '36–37 weeks'],
  [37, 'Prenatal visit', 'Weekly from 36'],
  [38, 'Prenatal visit', 'Weekly from 36'],
  [39, 'Prenatal visit', 'Weekly from 36'],
  [40, 'Prenatal visit (due week)', 'Weekly from 36'],
];
// Well-baby: [days after birth, title]
export const WELL_BABY = [
  [4, 'First newborn checkup (3–5 days)'],
  [30, '1-month checkup'],
  [61, '2-month checkup'],
  [122, '4-month checkup'],
  [183, '6-month checkup'],
  [274, '9-month checkup'],
  [365, '12-month checkup'],
  [457, '15-month checkup'],
  [548, '18-month checkup'],
  [730, '2-year checkup'],
  [913, '2½-year checkup'],
  [1095, '3-year checkup'],
];
export const POSTPARTUM = [
  [14, 'Mom: postpartum check-in', 'Within 3 weeks of birth'],
  [42, 'Mom: full postpartum visit', 'By 12 weeks (often around 6)'],
];

// ---------- checklists ----------
// Checklist items: a string, or [text, amazon search] for things you can buy — those get a Shop link
// automatically (see shop.js). Keep the order: checked items are remembered by position.
export const CHECKLISTS = {
  bag: { title: 'Hospital bag', groups: [
    ['For mom', ['Photo ID, insurance card, hospital papers', ['Phone + long charging cable', '10 ft phone charging cable'], ['Robe and slippers', 'maternity hospital robe'], 'Comfy going-home outfit (still maternity size)', ['Nursing bras or soft bras', 'nursing bra'], 'Toiletries, lip balm, hair ties', ['High-waisted underwear', 'postpartum high waisted underwear'], 'Glasses / contacts', 'Snacks and a water bottle']],
    ['For baby', [['Installed rear-facing car seat', 'infant car seat'], ['Going-home outfit (newborn and 0–3 month sizes)', 'newborn going home outfit'], ['Hat and socks', 'newborn hat and socks'], ['Swaddle or blanket for the ride (over the straps)', 'newborn swaddle blanket']]],
    ['For partner', ['Change of clothes', 'Toiletries', 'Snacks and drinks', ['Pillow', 'travel pillow'], 'List of people to call or text']],
  ] },
  before: { title: 'Before baby arrives', groups: [
    ['Health', ['First prenatal visit booked', 'Choose a pediatrician', 'Pre-register at the hospital', 'Take a childbirth / newborn class', 'Tdap vaccine (27–36 weeks)']],
    ['Home', [['Crib or bassinet with firm mattress', 'bassinet firm mattress'], ['Car seat installed and checked', 'infant car seat'], ['Diapers (newborn + size 1), wipes, diaper cream', 'newborn diapers'], ['Bottles, burp cloths, formula or pump supplies', 'newborn baby bottles'], ['Rectal thermometer', 'baby rectal thermometer'], ['Smoke and CO alarms tested', 'smoke and carbon monoxide detector']]],
    ['Paperwork', ['Plan work leave (both parents)', 'Know how to add baby to insurance', 'Freezer meals and help lined up']],
  ] },
  proof: { title: 'Babyproofing', groups: [
    ['Before crawling (about 6 months)', [['Anchor dressers, bookcases and TVs to the wall', 'furniture anti tip kit'], ['Outlet covers', 'outlet covers baby proofing'], ['Cabinet and drawer locks', 'baby cabinet locks'], ['Gates at the top and bottom of stairs', 'baby gate stairs'], ['Blind cords out of reach (or cordless blinds)', 'cord wraps for blinds child safety'], ['Corner guards on sharp tables', 'corner guards baby']]],
    ['Safe storage', [['Medicines locked up high', 'medicine lock box'], 'Cleaners and chemicals up high or locked', 'Button batteries and magnets out of reach', 'Poison Control saved: 1-800-222-1222']],
    ['Water & heat', [['Toilet locks', 'toilet lock baby'], 'Water heater set to 120°F or lower', ['Stove knob covers', 'stove knob covers'], 'Never leave baby alone near water']],
  ] },
};

// Baby essentials by age — every item has a Shop link.
export const ESSENTIALS = {
  e0: { title: 'Newborn (0–3 months)', groups: [
    ['Sleep', [['Bassinet or crib with a firm, flat mattress', 'bassinet firm mattress'], ['Fitted sheets (2–3)', 'fitted crib sheets'], ['Swaddles or sleep sacks', 'newborn swaddle sleep sack'], ['White noise machine', 'baby white noise machine'], ['Baby monitor', 'baby monitor']]],
    ['Diapering', [['Newborn and size 1 diapers', 'newborn diapers'], ['Sensitive wipes', 'sensitive baby wipes'], ['Zinc-oxide diaper cream', 'zinc oxide diaper cream'], ['Changing pad', 'changing pad']]],
    ['Feeding', [['Bottles and slow-flow nipples', 'newborn baby bottles slow flow'], ['Bottle brush and drying rack', 'bottle drying rack brush'], ['Burp cloths', 'burp cloths'], ['Nursing pillow', 'nursing pillow'], ['Breast pump', 'breast pump'], ['Nipple cream', 'nipple cream'], ['Milk storage bags', 'breast milk storage bags']]],
    ['Clothes & bath', [['Zip-up sleepers and onesies', 'newborn zip sleepers'], ['Infant bathtub', 'infant bathtub'], ['Gentle baby wash', 'baby wash gentle'], ['Hooded towels', 'baby hooded towel'], ['Nail file or clippers', 'baby nail file']]],
    ['Health & going out', [['Rectal thermometer', 'baby rectal thermometer'], ['Nasal aspirator and saline drops', 'baby nasal aspirator'], ['Pacifiers (0–3 months)', 'newborn pacifier'], ['Baby carrier', 'baby carrier newborn'], ['Stroller', 'stroller'], ['Diaper bag', 'diaper bag backpack']]],
  ] },
  e3: { title: '3–6 months', groups: [
    ['Play & growing', [['Play mat / activity gym', 'baby play gym mat'], ['Teething toys', 'teething toys'], ['Board books', 'baby board books'], ['Size 2 diapers', 'size 2 diapers']]],
    ['Sleep', [['Sleep sack (after swaddling stops)', 'baby sleep sack wearable blanket']]],
    ['Getting ready for solids', [['High chair', 'high chair'], ['Silicone bibs', 'silicone baby bibs'], ['Sun hat (no sunscreen under 6 months — use shade)', 'baby sun hat']]],
  ] },
  e6: { title: '6–12 months', groups: [
    ['Eating', [['Baby spoons and suction bowls', 'baby spoons suction bowls'], ['Open cup or straw cup', 'baby open cup straw cup'], ['Food storage containers', 'baby food storage containers']]],
    ['Safety', [['Baby gates', 'baby gate stairs'], ['Convertible car seat (when baby outgrows the infant seat)', 'convertible car seat'], ['Mineral baby sunscreen', 'mineral baby sunscreen']]],
    ['Care & play', [['Infant toothbrush', 'infant toothbrush'], ['Stacking cups and blocks', 'stacking cups baby'], ['Activity table', 'baby activity table']]],
  ] },
  e12: { title: '12 months +', groups: [
    ['Toddler', [['First walking shoes', 'toddler first walking shoes'], ['Push toy (not a sit-in walker)', 'baby push walker toy'], ['Toddler toothpaste with fluoride', 'toddler fluoride toothpaste'], ['Toddler plates and utensils', 'toddler plates utensils']]],
    ['Later on', [['Toddler bed or rail', 'toddler bed rail'], ['Potty chair (often 18 months +)', 'potty training chair'], ['Picture books', 'toddler picture books']]],
  ] },
};

// After-birth paperwork: [text, days after birth it is due (or null), note]
export const PAPERWORK = [
  ['Birth certificate worksheet and Social Security number request', 1, 'Usually filled out at the hospital before you go home.'],
  ['First pediatrician visit', 5, 'Usually 3–5 days after birth.'],
  ['Add baby to health insurance', 30, 'Employer plans usually allow 30 days after birth; Marketplace plans 60. Check your plan.'],
  ['Order certified copies of the birth certificate', 30, 'From your state or city vital records office. Needed for passports and benefits.'],
  ['Paid family leave and FMLA paperwork (both parents)', null, 'File by your employer’s and state’s deadlines — New York has Paid Family Leave.'],
  ['Social Security card arrived', null, 'If it hasn’t come after several weeks, contact Social Security.'],
  ['Add baby to a dependent care FSA or benefits', 30, 'Birth is a qualifying life event; most employers give 30 days.'],
  ['Update life insurance and beneficiaries', 60, null],
  ['Write or update a will and name a guardian', 90, null],
  ['Passport (only if you will travel)', null, null],
];

// Birth plan: [section, [[question, options (multi-select)]...]]
export const BIRTH_PLAN = [
  ['Labor', [
    ['Environment', ['Dim lights', 'My own music', 'Limited visitors', 'Quiet room']],
    ['Moving & comfort', ['Move and walk freely', 'Birth ball', 'Shower or tub', 'Massage', 'Eat or drink if allowed']],
    ['Monitoring', ['Intermittent monitoring if safe', 'Wireless monitor if available', 'Whatever my team recommends']],
    ['Pain relief', ['Epidural as soon as possible', 'Try without medication first', 'Nitrous oxide', 'IV pain medicine', 'Undecided — ask me']],
  ]],
  ['Birth', [
    ['Pushing', ['Push when I feel the urge', 'Try different positions', 'Mirror to see', 'Coached pushing is fine']],
    ['Cord & photos', ['Delayed cord clamping', 'Partner cuts the cord', 'Photos allowed', 'Video allowed']],
  ]],
  ['After birth', [
    ['First hour', ['Immediate skin-to-skin', 'Delay weighing and bath', 'Partner skin-to-skin if mom can’t']],
    ['Feeding', ['Breastfeeding', 'Formula', 'Both', 'Lactation consultant visit', 'No pacifier at first', 'Pacifier is fine']],
    ['Baby care', ['Baby rooms in with us', 'Explain every procedure first', 'Partner stays with baby at all times']],
  ]],
  ['If a C-section is needed', [
    ['', ['Partner in the room', 'Clear drape to see baby', 'Skin-to-skin in the OR if possible', 'Explain what is happening']],
  ]],
];

export const SHOT_NAMES = ['Hepatitis B', 'RSV antibody (nirsevimab)', 'Rotavirus', 'DTaP', 'Hib', 'Pneumococcal (PCV)', 'Polio (IPV)', 'Flu', 'COVID-19', 'MMR', 'Chickenpox (varicella)', 'Hepatitis A', 'Vitamin K (at birth)'];
export const ALLERGENS = ['Peanut', 'Egg', 'Milk (dairy)', 'Wheat', 'Soy', 'Fish', 'Shellfish', 'Tree nuts', 'Sesame'];
export const FIRSTS = ['First smile', 'First laugh', 'Rolled over', 'Sat up', 'First tooth', 'First solid food', 'Crawled', 'Pulled to stand', 'First word', 'First steps', 'First haircut', 'First holiday', 'First trip'];
export const MOM_SYMPTOMS = ['Headache that won’t go away', 'Vision changes', 'Swelling of face or hands', 'Pain under the ribs (right side)', 'Trouble breathing', 'Chest pain', 'Bleeding', 'Leaking fluid', 'Baby moving less', 'Fever', 'Nausea', 'Back pain', 'Trouble sleeping', 'Heartburn', 'Contractions'];
export const MOM_URGENT = new Set(['Headache that won’t go away', 'Vision changes', 'Swelling of face or hands', 'Pain under the ribs (right side)', 'Trouble breathing', 'Chest pain', 'Bleeding', 'Leaking fluid', 'Baby moving less', 'Fever']);

export const EMERGENCY = [
  ['Emergency', '911'],
  ['Poison Control', '1-800-222-1222'],
  ['Maternal Mental Health Hotline (call or text)', '1-833-852-6262'],
  ['Suicide & Crisis Lifeline (call or text)', '988'],
];

export const PLACE_TYPES = ['OB / Midwife', 'Pediatrician', 'Hospital', 'Pharmacy', 'Lab / Ultrasound', 'Urgent care', 'Daycare', 'Other'];
export const PERSON_TYPES = ['Family', 'Friend', 'Babysitter', 'Doula / Lactation', 'Doctor’s office', 'Work', 'Other'];
