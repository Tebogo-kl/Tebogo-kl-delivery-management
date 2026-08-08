import { PrismaClient } from "@prisma/client";
import { generateTrackingNumber } from "../src/lib/deliveries";

const prisma = new PrismaClient();

async function main() {
  await prisma.deliveryEvent.deleteMany();
  await prisma.delivery.deleteMany();
  await prisma.driver.deleteMany();
  await prisma.customer.deleteMany();

  const customers = await Promise.all(
    [
      {
        name: "Thabo Molefe",
        email: "thabo@example.com",
        phone: "+27 71 555 0101",
        address: "12 Long Street, Cape Town",
      },
      {
        name: "Naledi Khumalo",
        email: "naledi@example.com",
        phone: "+27 82 555 0144",
        address: "88 Jan Smuts Ave, Johannesburg",
      },
      {
        name: "Sipho Dlamini",
        email: "sipho@example.com",
        phone: "+27 76 555 0199",
        address: "5 Florida Road, Durban",
      },
    ].map((data) => prisma.customer.create({ data })),
  );

  const drivers = await Promise.all(
    [
      {
        name: "Lerato Nkosi",
        email: "lerato@fleet.example.com",
        phone: "+27 60 555 0122",
        vehicleType: "VAN" as const,
        licensePlate: "CA 123-456",
      },
      {
        name: "Johan Pretorius",
        email: "johan@fleet.example.com",
        phone: "+27 61 555 0133",
        vehicleType: "BIKE" as const,
        licensePlate: "GP 987-654",
      },
      {
        name: "Aisha Patel",
        email: "aisha@fleet.example.com",
        phone: "+27 62 555 0177",
        vehicleType: "TRUCK" as const,
        licensePlate: "ND 456-789",
      },
    ].map((data) => prisma.driver.create({ data })),
  );

  await prisma.delivery.create({
    data: {
      trackingNumber: generateTrackingNumber(),
      customerId: customers[0].id,
      pickupAddress: "Warehouse A, Epping Industrial",
      dropoffAddress: customers[0].address,
      packageDetails: "2 x office chairs",
      weightKg: 18.5,
      status: "PENDING",
      events: { create: { status: "PENDING", note: "Delivery created" } },
    },
  });

  const assigned = await prisma.delivery.create({
    data: {
      trackingNumber: generateTrackingNumber(),
      customerId: customers[1].id,
      driverId: drivers[0].id,
      pickupAddress: "Hub B, Midrand",
      dropoffAddress: customers[1].address,
      packageDetails: "Laptop and accessories",
      weightKg: 3.2,
      status: "IN_TRANSIT",
      events: {
        create: [
          { status: "PENDING", note: "Delivery created" },
          { status: "ASSIGNED", note: `Assigned to ${drivers[0].name}` },
          { status: "PICKED_UP" },
          { status: "IN_TRANSIT" },
        ],
      },
    },
  });

  await prisma.driver.update({
    where: { id: drivers[0].id },
    data: { status: "ON_DELIVERY" },
  });

  await prisma.delivery.create({
    data: {
      trackingNumber: generateTrackingNumber(),
      customerId: customers[2].id,
      driverId: drivers[2].id,
      pickupAddress: "Depot C, Pinetown",
      dropoffAddress: customers[2].address,
      packageDetails: "Pallet of bottled water",
      weightKg: 240,
      status: "DELIVERED",
      deliveredAt: new Date(),
      events: {
        create: [
          { status: "PENDING", note: "Delivery created" },
          { status: "ASSIGNED", note: `Assigned to ${drivers[2].name}` },
          { status: "PICKED_UP" },
          { status: "IN_TRANSIT" },
          { status: "DELIVERED", note: "Signed for at reception" },
        ],
      },
    },
  });

  console.log(`Seeded ${customers.length} customers, ${drivers.length} drivers.`);
  console.log(`In-transit tracking number: ${assigned.trackingNumber}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
