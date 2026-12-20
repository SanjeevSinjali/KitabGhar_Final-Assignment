import "dotenv/config";
import mongoose from "mongoose";
import { UserModel } from "../models/user.model";

// Usage: npm run make-admin -- someone@gmail.com
async function main() {
  const email = process.argv[2]?.toLowerCase();
  if (!email) {
    console.log("Usage: npm run make-admin -- someone@gmail.com");
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI as string);
  const user = await UserModel.findOneAndUpdate({ email }, { role: "admin" }, { returnDocument: "after" });
  console.log(user ? `${user.name} (${user.email}) is now an admin.` : `No account found for ${email}.`);
  await mongoose.disconnect();
}
main();
