import express from "express";
import mongoose from "mongoose";
import userRouter from "./routes/user";
import adminRouter from "./routes/admin";
import issueRouter from "./routes/issue";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(express.json());

app.use("/user", userRouter);
app.use("/admin", adminRouter);
app.use("/issue", issueRouter);

const connectDB = async () => {
  try {
    await mongoose.connect(
      "mongodb+srv://tejasdiwane13:Tejas2004@cluster0.cimni6m.mongodb.net/civicconnect"
    );
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
};

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

connectDB();