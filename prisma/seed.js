import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("password123", 10);

  // --- Users -----------------------------------------------------------
  const vendor = await prisma.user.upsert({
    where: { email: "vendor@test.com" },
    update: {},
    create: {
      name: "Mama Chichi Kitchen",
      email: "vendor@test.com",
      password,
      phone: "+265991000001",
      role: "vendor",
    },
  });

  const rider = await prisma.user.upsert({
    where: { email: "rider@test.com" },
    update: {},
    create: {
      name: "Chisomo Banda",
      email: "rider@test.com",
      password,
      phone: "+265991000002",
      role: "rider",
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "customer@test.com" },
    update: {},
    create: {
      name: "Grace Phiri",
      email: "customer@test.com",
      password,
      phone: "+265991000003",
      role: "customer",
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: "admin@test.com" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@test.com",
      password,
      phone: "+265991000004",
      role: "admin",
    },
  });

  console.log("Users ready:", { vendor: vendor.email, rider: rider.email, customer: customer.email, admin: admin.email });

  // --- Products ----------------------------------------------------------
  const productData = [
    {
      name: "Chicken Wrap",
      description: "Grilled chicken wrap with fries and coleslaw",
      category: "Food",
      price: 3500,
      image: "",
      vendorId: vendor.id,
    },
    {
      name: "Beef Nsima Combo",
      description: "Nsima, beef stew, and greens",
      category: "Food",
      price: 4200,
      image: "",
      vendorId: vendor.id,
    },
    {
      name: "Fresh Juice (1L)",
      description: "Mixed fruit juice, no added sugar",
      category: "Drinks",
      price: 2500,
      image: "",
      vendorId: vendor.id,
    },
    {
      name: "Small Parcel Delivery",
      description: "Same-day delivery for small parcels within the city",
      category: "Parcel",
      price: 1500,
      image: "",
      vendorId: vendor.id,
    },
  ];

  const products = [];
  for (const data of productData) {
    const existing = await prisma.product.findFirst({
      where: { name: data.name, vendorId: vendor.id },
    });
    const product = existing ?? (await prisma.product.create({ data }));
    products.push(product);
  }

  console.log(`Products ready: ${products.length}`);

  // --- A sample order ------------------------------------------------
  const existingOrder = await prisma.order.findFirst({
    where: { customerId: customer.id },
  });

  if (!existingOrder) {
    const items = [
      { product: products[0].id, name: products[0].name, price: products[0].price, qty: 2 },
      { product: products[2].id, name: products[2].name, price: products[2].price, qty: 1 },
    ];
    const totalAmount = items.reduce((sum, i) => sum + i.price * i.qty, 0);

    const order = await prisma.order.create({
      data: {
        customerId: customer.id,
        riderId: rider.id,
        items,
        totalAmount,
        deliveryAddress: "Area 25, Lilongwe",
        paymentMethod: "cash",
        status: "on_the_way",
      },
    });

    console.log("Sample order created:", order.id);
  } else {
    console.log("Sample order already exists, skipping.");
  }

  console.log("\nSeed complete. Test logins (all use password: password123):");
  console.log("  vendor@test.com");
  console.log("  rider@test.com");
  console.log("  customer@test.com");
  console.log("  admin@test.com");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
