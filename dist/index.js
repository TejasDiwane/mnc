"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const express_1 = __importDefault(require("express"));
const mongoose_1 = __importDefault(require("mongoose"));
const user_1 = __importDefault(require("./router/user"));
const admin_1 = __importDefault(require("./router/admin"));
const issue_1 = __importDefault(require("./router/issue"));
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use("/user", user_1.default);
app.use("/admin", admin_1.default);
app.use("/issue", issue_1.default);
const connectDB = async () => {
    try {
        await mongoose_1.default.connect("mongodb+srv://tejasdiwane13:Tejas2004@cluster0.cimni6m.mongodb.net/mnc");
        console.log("MongoDB connected");
    }
    catch (error) {
        console.error("MongoDB connection error:", error);
        process.exit(1);
    }
};
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
connectDB();
