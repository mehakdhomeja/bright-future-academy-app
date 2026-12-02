import mongoose from "mongoose";

const toClientJSON = {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  },
};

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true },
    role: { type: String, enum: ["student", "admin"], default: "student" },
    phone: { type: String, default: "" },
    bio: { type: String, default: "" },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" }, toJSON: toClientJSON }
);

const teacherSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    qualification: { type: String, default: "" },
    experience: { type: String, default: "" },
    bio: { type: String, default: "" },
    avatar_color: { type: String, default: "#1e3a8a" },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" }, toJSON: toClientJSON }
);

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    fee: { type: Number, default: 0 },
    duration: { type: String, default: "" },
    schedule: { type: String, default: "Mon - Wed - Fri" },
    teacher: { type: String, default: "" },
    level: { type: String, default: "Beginner" },
    seats: { type: Number, default: 30 },
    syllabus: { type: [String], default: [] },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" }, toJSON: toClientJSON }
);

const enrollmentSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    student_name: { type: String, required: true },
    student_email: { type: String, required: true },
    phone: { type: String, default: "" },
    course_id: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    message: { type: String, default: "" },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    completed_lessons: { type: [Number], default: [] },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" }, toJSON: toClientJSON }
);

const bookmarkSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    course_id: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);
bookmarkSchema.index({ user_id: 1, course_id: 1 }, { unique: true });

const reviewSchema = new mongoose.Schema(
  {
    course_id: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    user_name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: "" },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" }, toJSON: toClientJSON }
);
reviewSchema.index({ course_id: 1, user_id: 1 }, { unique: true });

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    subject: { type: String, default: "General Inquiry" },
    message: { type: String, required: true },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" }, toJSON: toClientJSON }
);

export const User = mongoose.model("User", userSchema);
export const Teacher = mongoose.model("Teacher", teacherSchema);
export const Course = mongoose.model("Course", courseSchema);
export const Enrollment = mongoose.model("Enrollment", enrollmentSchema);
export const Bookmark = mongoose.model("Bookmark", bookmarkSchema);
export const Review = mongoose.model("Review", reviewSchema);
export const Contact = mongoose.model("Contact", contactSchema);
