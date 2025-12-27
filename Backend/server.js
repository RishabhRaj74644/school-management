const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// ================= MIDDLEWARE =================
app.use(express.json());
app.use(cors());

// ================= ENV SAFETY =================
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

// ================= MONGODB CONNECT =================
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => {
    console.log("❌ MongoDB error:", err.message);
    process.exit(1);
  });

// ================= STUDENT MODEL =================
// Sub-schema for subject marks
const marksSchema = new mongoose.Schema({
  subject: {
    type: String,
    required: true,
  },
  marks: {
    type: Number,
    required: true,
  },
});

// Sub-schema for routine
const routineSchema = new mongoose.Schema({
  day: {
    type: String,
    required: true,
  },
  time: {
    type: String,
    required: true,
  },
  subject: {
    type: String,
    required: true,
  },
  teacher: {
    type: String,
    required: true,
  },
});

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    fatherName: {
      type: String,
      required: true,
    },
    motherName: {
      type: String,
      required: true,
    },
    className: {
      type: String,
      required: true,
    },
    section: {
      type: String,
      required: true,
    },
    rollNo: {
      type: Number,
      required: true,
    },
    attendance: {
      type: Number,
      min: 0,
      max: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    sid: {
      type: String,
      required: true,
      unique: true,
    },
    address: {
      type: String,
    },
    dob: {
      type: String,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other"],
    },
    sMarks: {
      marks: [marksSchema],
      total: Number,
      maxMarks: Number,
    },
    sRoutine: {
      routine: [routineSchema],
    },
  },
  {
    timestamps: true,
  }
);

const Student = mongoose.model("students", studentSchema);

// ================= TEACHER MODEL =================
const teacherSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    subject: {
      type: String,
      required: true,
    },
    experience: {
      type: Number,
      required: true,
      min: 0,
    },
    qualification: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
      match: [/^[0-9]{10}$/, "Please enter a valid phone number"],
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    Tid: {
      type: String,
      required: true,
      minlength: 4,
    },
  },
  {
    timestamps: true,
  }
);

const Teacher = mongoose.model("Teacher", teacherSchema);

// ================= PARENT MODEL =================
const parentsSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  phone: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    unique: true,
  },
  sid: {
    type: String,
    required: true,
  },
  pid: {
    type: String,
    required: true,
  },
}, {
  timestamps: true,
});

const Parents = mongoose.model("Parents", parentsSchema);

// ================= TEST ROUTE =================
app.get("/", (req, res) => {
  console.log("ROOT HIT");
  res.send("API is running");
});

// ================= STUDENT ROUTES =================
app.get("/students/:sid", async (req, res) => {
  try {
    const student = await Student.findOne({ sid: req.params.sid });
    res.status(200).json(student);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/students", async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json(student);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/students/:id", async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Student deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================= TEACHER ROUTES =================
app.get("/teachers/:tid", async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ Tid: req.params.tid });  // Capital T
    res.status(200).json(teacher);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/teachers", async (req, res) => {
  try {
    const teacher = await Teacher.create(req.body);
    res.status(201).json(teacher);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/teachers/:id", async (req, res) => {
  try {
    await Teacher.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Teacher deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================= PARENT ROUTES =================
app.get("/parents/:pid", async (req, res) => {
  try {
    const parent = await Parents.findOne({ pid: req.params.pid });
    res.status(200).json(parent);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================= GET ALL (for lists) =================
app.get("/api/students", async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.status(200).json(students);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/teachers", async (req, res) => {
  try {
    const teachers = await Teacher.find().sort({ createdAt: -1 });
    res.status(200).json(teachers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================= NOTIFICATIONS =================
const notificationSchema = new mongoose.Schema({
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});
const Notification = mongoose.model('Notification', notificationSchema);

app.post("/api/notifications", async (req, res) => {
  try {
    const { message } = req.body;
    const notification = new Notification({ message });
    await notification.save();
    res.status(201).json(notification);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/notifications", async (req, res) => {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const notifications = await Notification.find({ createdAt: { $gte: sevenDaysAgo } }).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================= SERVER START =================
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});