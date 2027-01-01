/*
 * Demo content for the seed script: who the clinics and professionals are,
 * and the shifts on the board. Indexes refer to positions in these arrays.
 */
"use strict";

const POSITION_TYPES = [
  {
    name: "Optometric Assistant (Level 1)",
    description: "Pre-tests, room turnover and walking patients from the waiting area to the exam.",
  },
  {
    name: "Optometric Assistant (Level 2)",
    description: "Level 1 duties plus OCT, visual fields and dilation prep without supervision.",
  },
  {
    name: "Licensed Optician",
    description:
      "Measures, fits and dispenses glasses and contact lenses. Provincial licence required.",
  },
  {
    name: "Front Desk Coordinator",
    description: "Books and confirms exams, answers phones and submits insurance claims.",
  },
  {
    name: "Contact Lens Specialist",
    description: "Lens fittings, insertion and removal teaching, and follow-up visits.",
  },
  {
    name: "Pediatric Vision Assistant",
    description: "Pre-tests for patients under 12 and help during children's exams.",
  },
  {
    name: "Optical Lab Technician",
    description: "Edges and mounts lenses, checks them against the prescription, and does repairs.",
  },
  {
    name: "Pre-test Technician",
    description: "Autorefraction, eye pressure, fundus photos and history before the exam.",
  },
  {
    name: "Practice Manager",
    description: "Runs the floor for the day: schedule, staff, cash-out and patient complaints.",
  },
  {
    name: "Vision Therapist",
    description: "Leads in-office therapy for amblyopia and binocular vision under an optometrist.",
  },
  {
    name: "Optometrist",
    description: "Full exams and prescribing. Active provincial registration required.",
  },
  {
    name: "Retail Optical Associate",
    description: "Helps patients choose frames, explains lens options and rings up sales.",
  },
];

// one per clinic, in the order of BUSINESS_DATA
const CLINIC_BIOGRAPHIES = [
  "Two exam lanes and a small dispensary near campus. Most patients are students and staff, so the schedule fills up between classes.",
  "Family practice on the second floor, above the pharmacy. Three optometrists, and reception speaks Cantonese and Mandarin.",
  "Open since 1998. We do a lot of contact lens work and keep an evening clinic twice a week.",
  "Walk-in exams for the King West office crowd. Mornings before 10 and lunch hours are the busy stretch.",
  "Neighbourhood clinic with a frame studio at the front. Greek-speaking staff most days.",
  "Steps from the subway. High volume, short appointments and a full dispensary with two opticians on the floor.",
  "Six exam rooms, an in-house lab and a vision therapy suite. Appointment only.",
  "Student-friendly clinic with a busy frame floor. September and January are our rush.",
  "Exams and eyewear by the water. Quiet on weekdays and packed on summer weekends.",
  "Small teaching-friendly clinic. One optometrist, one assistant and a lot of first-time patients.",
  "Frames from independent makers, with exams by appointment in the back.",
  "Long-time patients, longer appointments. We see many people with glaucoma and macular degeneration.",
  "Ground floor of a condo block. Evening and Saturday appointments.",
  "Kids, parents and grandparents. We run a free school screening day every spring.",
  "Close to the Yonge and Eglinton offices. Dry eye and myopia control clinics on alternating days.",
];

// one per professional, in the order of REGULAR_FIRST_NAMES
const BIOGRAPHIES = [
  "Pre-tester for two years at a three-doctor practice in North York. Comfortable on the OCT, fields and fundus camera. Free most weekdays except Thursday.",
  "Assistant and optician. I have covered vacations at four downtown clinics this year and can close on my own.",
  "Licensed optician since 2019. I also cover reception, and I speak Spanish.",
  "Front desk first, frames second. I know the insurance portals well and I pick up quickly on new booking systems.",
  "Contact lens fitting for five years, mostly soft torics and multifocals. Starting to work with younger patients.",
  "I work well with nervous kids. Three years assisting at a children's vision clinic.",
  "Lab tech by training: edging, tinting, drill mounts and repairs. I also pre-test when a clinic is short.",
  "Recent assistant program graduate with two placements done. Looking for regular Saturday shifts.",
  "Managed a five-person clinic in Mississauga for six years. Now I fill in for managers on leave.",
  "Vision therapist. Most of my work is amblyopia and convergence insufficiency in school-age patients.",
  "Optometrist, registered in Ontario. Available for day-long locums and happy to see walk-ins.",
  "Frame stylist for eight years. I also do basic adjustments and nose pad replacements.",
  "Assistant at a retina practice, so lots of OCT and dilation. I want more general clinic experience.",
  "Level 2 assistant. Early mornings are best, and I can travel anywhere on the subway.",
  "Optician with a soft spot for difficult prescriptions. I speak Mandarin.",
  "Receptionist moving over from a dental office.",
  "Optometrist, newly moved from Montreal. English and French.",
  "Retail optical on weekends while I finish my lab certificate.",
  "Technician with a high-volume background, around forty patients a day.",
  "Sales associate at an eyewear store.",
];

// [position type, status, note]
const QUALIFICATIONS = [
  [
    [0, "approved", "Assistant certificate attached."],
    [1, "approved", "Certificate plus an OCT training letter from my current clinic."],
    [7, "approved", "Same certificate. My manager can confirm my pre-test hours."],
    [2, "rejected", "This is a course transcript. Please upload your optician licence."],
  ],
  [
    [1, "approved", "Certificate attached."],
    [2, "approved", "Licence is current until next December."],
  ],
  [
    [2, "approved", "Optician licence, front and back."],
    [3, "approved", "Reference letter from my last clinic."],
    [4, "approved", "Contact lens fitting certificate."],
  ],
  [
    [3, "approved", "Two reference letters in one file."],
    [11, "approved", "Employment letter attached."],
    [0, "approved", "Assistant certificate."],
  ],
  [
    [4, "approved", "Fitting certificate attached."],
    [5, "revised", "Added the page that was missing last time."],
  ],
  [
    [5, "approved", "Letter from the children's clinic."],
    [0, "submitted", "Assistant certificate, finished in November."],
  ],
  [
    [6, "approved", "Lab technician diploma."],
    [7, "approved", "Training record from my current employer."],
  ],
  [
    [7, "approved", "Program certificate."],
    [0, "approved", "Program certificate."],
    [1, "submitted", "OCT and visual field sign-off sheet from my second placement."],
  ],
  [
    [8, "approved", "Employment letter covering six years as manager."],
    [3, "approved", "Same letter. It lists front desk duties."],
  ],
  [
    [9, "approved", "Therapy certification."],
    [5, "approved", "Therapy certification. It covers pediatric assisting."],
  ],
  [[10, "approved", "Registration certificate."]],
  [
    [11, "approved", "Employment letter attached."],
    [3, "revised", "Uploaded a clearer scan."],
  ],
  [
    [0, "approved", "Certificate attached."],
    [1, "approved", "Certificate and a letter from the retina clinic."],
    [7, "submitted", "Letter from the retina clinic listing pre-test equipment."],
  ],
  [[1, "approved", "Certificate attached."]],
  [
    [2, "approved", "Licence attached."],
    [4, "submitted", "Fitting hours, signed by my supervisor."],
  ],
  [[3, "submitted", "Reference from the dental office."]],
  [[10, "submitted", "Ontario registration. It came through last week."]],
  [
    [11, "approved", "Employment letter."],
    [6, "created", ""],
  ],
  [
    [7, "approved", "Training record attached."],
    [1, "rejected", "The certificate has expired. Please send the renewed one."],
  ],
  [[11, "rejected", "The name on this document does not match the account."]],
];

// open shifts: day counts clinic days from tomorrow, hours are on a 24-hour clock
const OPEN_SHIFTS = [
  {
    key: "bahen-l1",
    clinic: 0,
    type: 0,
    day: 0,
    hours: [9, 17],
    rate: [21, 25],
    note: "Our assistant is away for the day. Autorefractor, pressures and fundus photos for two optometrists. Scrubs are fine.",
  },
  {
    key: "kingwest-desk",
    clinic: 3,
    type: 3,
    day: 0,
    hours: [8.5, 16.5],
    rate: [20, 23],
    note: "Phones and check-in, plus direct billing for about 25 patients. We will show you the booking system at 8:15.",
  },
  {
    key: "bloor-pretest",
    clinic: 2,
    type: 7,
    day: 0,
    hours: [12, 20],
    rate: [23, 27],
    note: "Evening clinic. Busy from 5 to 7:30, quieter before that. Dinner break at 4:30.",
  },
  {
    key: "spadina-l2",
    clinic: 1,
    type: 1,
    day: 1,
    hours: [9, 17.5],
    rate: [25, 29],
    note: "OCT and visual fields all day. Cantonese or Mandarin is a plus but not required.",
  },
  {
    key: "bahen-l1-tue",
    clinic: 0,
    type: 0,
    day: 1,
    hours: [9, 17],
    rate: [22, 26],
    note: "Full exam day with one optometrist. You will have your own pre-test room. Parking is behind the building.",
  },
  {
    key: "queen-optician",
    clinic: 5,
    type: 2,
    day: 1,
    hours: [10, 18],
    rate: [32, 38],
    note: "Second optician on the floor. Mostly pickups and adjustments, with a few progressive fittings in the afternoon.",
  },
  {
    key: "yorkville-od",
    clinic: 6,
    type: 10,
    day: 1,
    hours: [9, 15],
    rate: [80, 95],
    note: "Locum cover for a doctor at a conference. 14 booked exams, 25 minutes each. An assistant does all pre-testing.",
  },
  {
    key: "bloor-cl",
    clinic: 2,
    type: 4,
    day: 2,
    hours: [9, 13],
    rate: [27, 31],
    note: "Six fittings booked, two of them first-time wearers. Trial lenses are in the drawer by lane 2.",
  },
  {
    key: "bahen-l2",
    clinic: 0,
    type: 1,
    day: 2,
    hours: [10, 18],
    rate: [26, 30],
    note: "Glaucoma follow-up day, so expect a lot of visual fields. Patience matters more than speed.",
  },
  {
    key: "college-retail",
    clinic: 7,
    type: 11,
    day: 2,
    hours: [11, 19],
    rate: [18, 21],
    note: "Frame floor and till. Student discount runs this week, so it will be steady.",
  },
  {
    key: "danforth-l1",
    clinic: 4,
    type: 0,
    day: 2,
    hours: [13, 19],
    rate: [20, 24],
    note: "Afternoon and early evening. You will be the only assistant, so please be confident on the autorefractor.",
  },
  {
    key: "kingwest-pretest",
    clinic: 3,
    type: 7,
    day: 3,
    hours: [8, 14],
    rate: [23, 26],
    note: "Early start for the before-work crowd. Coffee is on us.",
  },
  {
    key: "yorkville-optician",
    clinic: 6,
    type: 2,
    day: 3,
    hours: [9.5, 17.5],
    rate: [34, 40],
    note: "High-end frames and demanding prescriptions. Our lab is on site, so you can sort out problems the same day.",
  },
  {
    key: "spadina-peds",
    clinic: 1,
    type: 5,
    day: 3,
    hours: [14, 19],
    rate: [24, 28],
    note: "After-school block, ages 4 to 11. Nine kids booked.",
  },
  {
    key: "college-desk",
    clinic: 7,
    type: 3,
    day: 4,
    hours: [8, 16],
    rate: [20, 22],
    note: "Cover for our receptionist. Recall calls in the morning if it is quiet.",
  },
  {
    key: "danforth-lab",
    clinic: 4,
    type: 6,
    day: 4,
    hours: [8, 15],
    rate: [22, 27],
    note: "Backlog of about 30 jobs to edge. Mostly single vision, a few high-index.",
  },
  {
    key: "queen-l2",
    clinic: 5,
    type: 1,
    day: 4,
    hours: [9, 17],
    rate: [25, 30],
    note: "Three doctors, two assistants. Fast pace. Lunch is a full hour and we mean it.",
  },
  {
    key: "bahen-manager",
    clinic: 0,
    type: 8,
    day: 5,
    hours: [8.5, 17],
    rate: [34, 41],
    note: "Our manager is off. Open, close and keep the schedule moving. Staff of four.",
  },
  {
    key: "bloor-l1",
    clinic: 2,
    type: 0,
    day: 5,
    hours: [10, 16],
    rate: [21, 24],
    note: "Short day with one optometrist. Good first shift if you have not worked with us before.",
  },
  {
    key: "yorkville-vt",
    clinic: 6,
    type: 9,
    day: 5,
    hours: [12, 18],
    rate: [29, 35],
    note: "Seven therapy sessions, 45 minutes each. Notes for every patient are ready in the file.",
  },
];

// shifts that are already agreed and coming up
const FILLED_SHIFTS = [
  { clinic: 1, type: 7, worker: 0, day: 4, hours: [8, 13], rate: [24, 26] },
  { clinic: 5, type: 2, worker: 1, day: 4, hours: [10, 18], rate: [33, 37] },
  { clinic: 2, type: 4, worker: 2, day: 3, hours: [9, 15], rate: [28, 32] },
  { clinic: 3, type: 3, worker: 3, day: 1, hours: [8, 16], rate: [20, 23] },
  { clinic: 4, type: 4, worker: 4, day: 2, hours: [9, 14], rate: [27, 30] },
];

// days ago instead of days ahead
const COMPLETED_SHIFTS = [
  { clinic: 2, type: 0, worker: 0, ago: 8, hours: [9, 17], rate: [20, 23] },
  { clinic: 0, type: 0, worker: 0, ago: 15, hours: [10, 16], rate: [21, 24] },
  { clinic: 0, type: 5, worker: 5, ago: 6, hours: [13, 18], rate: [23, 26] },
  { clinic: 6, type: 6, worker: 6, ago: 11, hours: [8, 15], rate: [24, 28] },
  { clinic: 3, type: 7, worker: 7, ago: 13, hours: [8, 14], rate: [22, 25] },
  { clinic: 0, type: 3, worker: 8, ago: 19, hours: [8.5, 16.5], rate: [21, 23] },
  { clinic: 7, type: 9, worker: 9, ago: 22, hours: [12, 18], rate: [29, 33] },
];

const EXPIRED_SHIFTS = [
  { clinic: 0, type: 7, ago: 5, hours: [9, 13], rate: [22, 24] },
  { clinic: 4, type: 8, ago: 6, hours: [9, 17], rate: [32, 36] },
  { clinic: 5, type: 9, ago: 9, hours: [12, 17], rate: [28, 32] },
  { clinic: 6, type: 10, ago: 12, hours: [9, 16], rate: [78, 90] },
  { clinic: 7, type: 11, ago: 16, hours: [11, 19], rate: [18, 20] },
];

const CANCELLED_SHIFTS = [
  { clinic: 0, type: 11, day: 3, hours: [11, 17], rate: [18, 20] },
  { clinic: 7, type: 1, day: 2, hours: [9, 17], rate: [25, 28] },
  { clinic: 1, type: 2, day: 5, hours: [10, 18], rate: [32, 36] },
  { clinic: 2, type: 3, day: 1, hours: [8, 16], rate: [20, 22] },
  { clinic: 3, type: 4, day: 4, hours: [9, 13], rate: [26, 30] },
];

// [professional, shift key]
const INVITATIONS = [
  [0, "kingwest-pretest"],
  [0, "queen-l2"],
  [7, "danforth-l1"],
  [13, "spadina-l2"],
  [14, "queen-optician"],
  [11, "college-retail"],
  [9, "spadina-peds"],
  [6, "danforth-lab"],
  [3, "college-desk"],
  [8, "bahen-manager"],
  [10, "yorkville-od"],
];

const APPLICATIONS = [
  [0, "bloor-pretest"],
  [0, "bloor-l1"],
  [7, "bahen-l1"],
  [12, "bahen-l1"],
  [12, "bahen-l2"],
  [13, "queen-l2"],
  [2, "kingwest-desk"],
  [3, "college-retail"],
  [14, "yorkville-optician"],
  [4, "bloor-cl"],
  [7, "kingwest-pretest"],
];

// both sides are interested, so either can open a negotiation
const MUTUAL = [
  [0, "bahen-l1-tue"],
  [1, "bahen-l2"],
  [0, "danforth-l1"],
  [3, "bahen-l1"],
  [6, "bloor-pretest"],
  [2, "bloor-cl"],
  [9, "yorkville-vt"],
  [8, "kingwest-desk"],
];

// sent in turn by the professional, then the clinic
const AGREED_CHAT = [
  "Hi, I can do this one. Is the start time firm?",
  "Yes, first patient is on the hour. Could you be here ten minutes before?",
  "No problem. Anything I should bring?",
  "Just your certificate the first time. We can do the top of the range.",
  "Works for me. Accepting now.",
];

module.exports = {
  POSITION_TYPES,
  CLINIC_BIOGRAPHIES,
  BIOGRAPHIES,
  QUALIFICATIONS,
  OPEN_SHIFTS,
  FILLED_SHIFTS,
  COMPLETED_SHIFTS,
  EXPIRED_SHIFTS,
  CANCELLED_SHIFTS,
  INVITATIONS,
  APPLICATIONS,
  MUTUAL,
  AGREED_CHAT,
};
