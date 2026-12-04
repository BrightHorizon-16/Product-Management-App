// Creates the "products" collection in PocketBase and adds the 10 laptops.
// Run with:  npm run seed   (PocketBase must be running)
import PocketBase from "pocketbase";

const pb = new PocketBase(process.env.POCKETBASE_URL);
await pb
  .collection("_superusers")
  .authWithPassword(process.env.POCKETBASE_SUPERUSER_EMAIL, process.env.POCKETBASE_SUPERUSER_PASSWORD);

const exists = (await pb.collections.getFullList()).some((c) => c.name === "products");
if (!exists) {
  await pb.collections.create({
    name: "products",
    type: "base",
    fields: [
      { name: "brand", type: "text", required: true, max: 50 },
      { name: "model", type: "text", required: true, max: 100 },
      { name: "price", type: "number", required: true, min: 0 },
      { name: "description", type: "text", max: 1000 },
    ],
  });
  console.log('Created the "products" collection');
}

if ((await pb.collection("products").getFullList()).length === 0) {
  const laptops = [
    ["Dell", "XPS 13", 1299.99, "Compact 13-inch ultrabook for travel and study."],
    ["Dell", "XPS 15", 1799.99, "15-inch laptop for design and video work."],
    ["Dell", "Inspiron 15", 699.99, "Everyday 15-inch laptop at a friendly price."],
    ["Dell", "Latitude 5440", 1099.99, "Business laptop with a durable build."],
    ["Lenovo", "ThinkPad X1 Carbon", 1699.99, "Light premium business ultrabook."],
    ["Lenovo", "ThinkPad T14", 1199.99, "Reliable 14-inch work laptop."],
    ["Lenovo", "IdeaPad Slim 5", 749.99, "Slim all-rounder for students."],
    ["Lenovo", "Legion 5", 1299.99, "Gaming laptop with a fast display."],
    ["Acer", "Aspire 5", 599.99, "Budget laptop for everyday tasks."],
    ["Acer", "Swift Go 14", 899.99, "Thin and light 14-inch laptop."],
  ];
  for (const [brand, model, price, description] of laptops) {
    await pb.collection("products").create({ brand, model, price, description });
  }
  console.log("Added 10 laptops");
}

console.log("Products in the database:", (await pb.collection("products").getFullList()).length);
