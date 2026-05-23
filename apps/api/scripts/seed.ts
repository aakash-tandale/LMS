import bcrypt from "bcrypt";
import { connectDatabase } from "../src/config/db.js";
import { Role } from "../src/constants/enums.js";
import { UserModel } from "../src/models/User.js";

const password = "Password@123";

const users = [
  { name: "Admin User", email: "admin@lms.test", role: Role.Admin },
  { name: "Sales Executive", email: "sales@lms.test", role: Role.Sales },
  { name: "Sanction Executive", email: "sanction@lms.test", role: Role.Sanction },
  { name: "Disbursement Executive", email: "disbursement@lms.test", role: Role.Disbursement },
  { name: "Collection Executive", email: "collection@lms.test", role: Role.Collection },
  { name: "Borrower Demo", email: "borrower@lms.test", role: Role.Borrower }
];

await connectDatabase();
const passwordHash = await bcrypt.hash(password, 12);

for (const user of users) {
  await UserModel.updateOne(
    { email: user.email },
    { $set: { ...user, passwordHash, isActive: true } },
    { upsert: true }
  );
}

console.log("Seeded demo users:");
for (const user of users) console.log(`${user.role}: ${user.email} / ${password}`);
process.exit(0);
