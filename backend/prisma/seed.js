/*
 * Seed script — populates the database with demo data for Blink.
 * Usage: npm run seed (or npx prisma db seed)
 * Re-runs whenever changes are committed in environments that auto-seed.
 */
"use strict";

const { PrismaClient } = require("@prisma/client");
const encodePassword = require("../src/helpers/encodePassword");
const writeSampleCredential = require("./sample-pdf");
const {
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
} = require("./seed-data");
const prisma = new PrismaClient();

const PASSWORD = "123123";

// Toronto-area optometry clinic names and coordinates
const BUSINESS_DATA = [
  {
    name: "Bahen Vision Clinic",
    owner: "Sarah Chen",
    lon: -79.3957,
    lat: 43.6596,
    address: "40 St George St, Toronto",
    phone: "416-555-0101",
  },
  {
    name: "Spadina Vision Centre",
    owner: "Michael Park",
    lon: -79.3985,
    lat: 43.6554,
    address: "200 Spadina Ave, Toronto",
    phone: "416-555-0102",
  },
  {
    name: "Bloor Eye Care",
    owner: "Emily Watson",
    lon: -79.399,
    lat: 43.6677,
    address: "700 Bloor St W, Toronto",
    phone: "416-555-0103",
  },
  {
    name: "King West Optometry",
    owner: "David Kim",
    lon: -79.394,
    lat: 43.6445,
    address: "500 King St W, Toronto",
    phone: "416-555-0104",
  },
  {
    name: "Danforth Vision Studio",
    owner: "Priya Sharma",
    lon: -79.352,
    lat: 43.6784,
    address: "300 Danforth Ave, Toronto",
    phone: "416-555-0105",
  },
  {
    name: "Queen Street Eyecare",
    owner: "James Liu",
    lon: -79.382,
    lat: 43.6485,
    address: "100 Queen St W, Toronto",
    phone: "416-555-0106",
  },
  {
    name: "Yorkville Optometry Group",
    owner: "Anna Martinez",
    lon: -79.392,
    lat: 43.6715,
    address: "55 Yorkville Ave, Toronto",
    phone: "416-555-0107",
  },
  {
    name: "College Vision Clinic",
    owner: "Robert Nguyen",
    lon: -79.3965,
    lat: 43.658,
    address: "400 College St, Toronto",
    phone: "416-555-0108",
  },
  {
    name: "Harbourfront Eye Care",
    owner: "Lisa Thompson",
    lon: -79.381,
    lat: 43.639,
    address: "10 Queens Quay W, Toronto",
    phone: "416-555-0109",
  },
  {
    name: "CSSU Eyecare",
    owner: "Kevin Brown",
    lon: -79.395,
    lat: 43.66,
    address: "6 Hoskin Ave, Toronto",
    phone: "416-555-0110",
  },
  {
    name: "Annex Vision Studio",
    owner: "Stephanie Ross",
    lon: -79.405,
    lat: 43.669,
    address: "388 Bloor St W, Toronto",
    phone: "416-555-0111",
  },
  {
    name: "Rosedale Optometry",
    owner: "Patrick O'Brien",
    lon: -79.378,
    lat: 43.677,
    address: "1030 Yonge St, Toronto",
    phone: "416-555-0112",
  },
  {
    name: "Liberty Village Eye Centre",
    owner: "Michelle Tran",
    lon: -79.42,
    lat: 43.638,
    address: "171 E Liberty St, Toronto",
    phone: "416-555-0113",
  },
  {
    name: "Leslieville Vision Care",
    owner: "Andrew Campbell",
    lon: -79.329,
    lat: 43.665,
    address: "1100 Queen St E, Toronto",
    phone: "416-555-0114",
  },
  {
    name: "Midtown Eye Centre",
    owner: "Laura Singh",
    lon: -79.393,
    lat: 43.687,
    address: "2300 Yonge St, Toronto",
    phone: "416-555-0115",
  },
];

const REGULAR_FIRST_NAMES = [
  "Alice",
  "Wayne",
  "Sofia",
  "Marcus",
  "Priya",
  "Jason",
  "Emma",
  "Carlos",
  "Yuki",
  "Daniel",
  "Olivia",
  "Hassan",
  "Rachel",
  "Tyler",
  "Mei",
  "Jordan",
  "Fatima",
  "Liam",
  "Grace",
  "Noah",
];

const REGULAR_LAST_NAMES = [
  "Lin",
  "Gretzky",
  "Rodriguez",
  "Johnson",
  "Patel",
  "Chung",
  "Wilson",
  "Garcia",
  "Tanaka",
  "Lee",
  "Brown",
  "Ahmed",
  "Green",
  "Scott",
  "Wang",
  "Taylor",
  "Hassan",
  "Murphy",
  "Kim",
  "Davis",
];

async function main() {
  // Clear existing data in dependency order
  await prisma.negotiationMessage.deleteMany();
  await prisma.negotiation.deleteMany();
  await prisma.interest.deleteMany();
  await prisma.qualification.deleteMany();
  await prisma.job.deleteMany();
  await prisma.resetToken.deleteMany();
  await prisma.administrator.deleteMany();
  await prisma.business.deleteMany();
  await prisma.regularUser.deleteMany();
  await prisma.positionType.deleteMany();
  await prisma.account.deleteMany();

  const hashedPassword = await encodePassword(PASSWORD);

  // --- Admin ---
  const adminAccount = await prisma.account.create({
    data: {
      email: "admin1@blink.dev",
      password: hashedPassword,
      role: "admin",
      activated: true,
      administrator: { create: {} },
    },
  });
  console.log(`Created admin: admin1@blink.dev (id: ${adminAccount.id})`);

  // --- Businesses ---
  const businessIds = [];
  for (let i = 0; i < 15; i++) {
    const b = BUSINESS_DATA[i];
    const account = await prisma.account.create({
      data: {
        email: `business${i + 1}@blink.dev`,
        password: hashedPassword,
        role: "business",
        activated: true,
        business: {
          create: {
            business_name: b.name,
            owner_name: b.owner,
            phone_number: b.phone,
            postal_address: b.address,
            lon: b.lon,
            lat: b.lat,
            verified: i < 8, // first 8 verified, rest unverified
            biography: CLINIC_BIOGRAPHIES[i],
          },
        },
      },
    });
    businessIds.push(account.id);
    console.log(`Created business: business${i + 1}@blink.dev (id: ${account.id})`);
  }

  // --- Regular Users ---
  const regularIds = [];
  for (let i = 0; i < 20; i++) {
    const account = await prisma.account.create({
      data: {
        email: `regular${i + 1}@blink.dev`,
        password: hashedPassword,
        role: "regular",
        activated: true,
        user: {
          create: {
            first_name: REGULAR_FIRST_NAMES[i],
            last_name: REGULAR_LAST_NAMES[i],
            phone_number: `416-555-${String(1000 + i)}`,
            postal_address: `${100 + i * 10} University Ave, Toronto`,
            biography: BIOGRAPHIES[i],
            available: i < 15, // first 15 are available
            suspended: i === 19, // user 20 is suspended
            lastActiveAt: new Date(), // everyone recently active
          },
        },
      },
    });
    regularIds.push(account.id);
    console.log(`Created regular: regular${i + 1}@blink.dev (id: ${account.id})`);
  }

  // --- Position Types ---
  const positionTypeIds = [];
  for (const pt of POSITION_TYPES) {
    const created = await prisma.positionType.create({
      data: {
        name: pt.name,
        description: pt.description,
        hidden: false,
      },
    });
    positionTypeIds.push(created.id);
  }
  console.log(`Created ${positionTypeIds.length} position types`);

  // --- Qualifications ---
  let qualCount = 0;
  for (let i = 0; i < QUALIFICATIONS.length; i++) {
    for (const [type, status, note] of QUALIFICATIONS[i]) {
      const qual = await prisma.qualification.create({
        data: {
          userId: regularIds[i],
          positionTypeId: positionTypeIds[type],
          status,
          note,
        },
      });
      // everything past the draft stage has a file behind it
      if (status !== "created") {
        const person = `${REGULAR_FIRST_NAMES[i]} ${REGULAR_LAST_NAMES[i]}`;
        await prisma.qualification.update({
          where: { id: qual.id },
          data: { document: writeSampleCredential(qual.id, person, POSITION_TYPES[type].name) },
        });
      }
      qualCount++;
    }
  }
  console.log(`Created ${qualCount} qualifications`);

  // --- Jobs ---
  const now = new Date();

  // midnight on the nth clinic day from tomorrow; clinics are closed on sundays
  function clinicDay(n) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    for (let found = -1; found < n; ) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0) found++;
    }
    return d;
  }

  function daysAgo(n) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - n);
    if (d.getDay() === 0) d.setDate(d.getDate() - 1);
    return d;
  }

  // 9.5 becomes 9:30 on that day
  function atHour(day, hour) {
    const d = new Date(day);
    d.setHours(Math.floor(hour), (hour % 1) * 60, 0, 0);
    return d;
  }

  function createShift(shift, day, status) {
    return prisma.job.create({
      data: {
        businessId: businessIds[shift.clinic],
        positionTypeId: positionTypeIds[shift.type],
        salary_min: shift.rate[0],
        salary_max: shift.rate[1],
        start_time: atHour(day, shift.hours[0]),
        end_time: atHour(day, shift.hours[1]),
        status,
        workerId: shift.worker === undefined ? undefined : regularIds[shift.worker],
        note: shift.note ?? "",
      },
    });
  }

  const openJobs = {};
  for (const shift of OPEN_SHIFTS) {
    openJobs[shift.key] = await createShift(shift, clinicDay(shift.day), "open");
  }

  const agreedJobs = [];
  for (const shift of FILLED_SHIFTS) {
    agreedJobs.push(await createShift(shift, clinicDay(shift.day), "filled"));
  }
  for (const shift of COMPLETED_SHIFTS) {
    agreedJobs.push(await createShift(shift, daysAgo(shift.ago), "completed"));
  }
  for (const shift of EXPIRED_SHIFTS) await createShift(shift, daysAgo(shift.ago), "expired");
  for (const shift of CANCELLED_SHIFTS) await createShift(shift, clinicDay(shift.day), "cancelled");

  // one filled shift is under way right now, so the clinic can report a no-show
  const startedAt = new Date(now);
  startedAt.setHours(startedAt.getHours() - 2, 0, 0, 0);
  const shiftUnderWay = await prisma.job.create({
    data: {
      businessId: businessIds[0],
      positionTypeId: positionTypeIds[2],
      salary_min: 33,
      salary_max: 37,
      start_time: startedAt,
      end_time: new Date(startedAt.getTime() + 8 * 60 * 60 * 1000),
      status: "filled",
      workerId: regularIds[2],
      note: "Pickups and adjustments while our optician is at a course.",
    },
  });
  agreedJobs.push(shiftUnderWay);
  console.log(`Created ${await prisma.job.count()} jobs`);

  // --- Interests ---
  function createInterest(userId, jobId, userInterested, businessInterested) {
    return prisma.interest.create({
      data: { userId, jobId, userInterested, businessInterested },
    });
  }

  for (const [user, key] of INVITATIONS) {
    await createInterest(regularIds[user], openJobs[key].id, null, true);
  }
  for (const [user, key] of APPLICATIONS) {
    await createInterest(regularIds[user], openJobs[key].id, true, null);
  }
  for (const [user, key] of MUTUAL) {
    await createInterest(regularIds[user], openJobs[key].id, true, true);
  }

  // --- Negotiations ---
  // every agreed shift came out of a negotiation that both sides accepted
  for (const job of agreedJobs) {
    const interest = await createInterest(job.workerId, job.id, true, true);
    const openedAt = new Date(Math.min(now.getTime(), job.start_time.getTime()) - 2 * 86400000);
    const negotiation = await prisma.negotiation.create({
      data: {
        jobId: job.id,
        userId: job.workerId,
        businessId: job.businessId,
        interestId: interest.id,
        status: "success",
        candidateDecision: "accept",
        businessDecision: "accept",
        createdAt: openedAt,
        expiresAt: new Date(openedAt.getTime() + 15 * 60000),
      },
    });
    for (let m = 0; m < AGREED_CHAT.length; m++) {
      await prisma.negotiationMessage.create({
        data: {
          negotiationId: negotiation.id,
          senderAccountId: m % 2 === 0 ? job.workerId : job.businessId,
          text: AGREED_CHAT[m],
          createdAt: new Date(openedAt.getTime() + (m + 1) * 60000),
        },
      });
    }
  }
  console.log(`Created ${await prisma.interest.count()} interests`);
  console.log(`Created ${agreedJobs.length} negotiations`);
  console.log("\nSeed complete!");
  console.log(`Password for all accounts: ${PASSWORD}`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
