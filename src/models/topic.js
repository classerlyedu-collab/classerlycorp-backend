const mongoose = require("mongoose");
const { Schema } = require("mongoose");

// ######################## Topic Schema #####################
const TopicSchema = new Schema(
  {
    name: { type: String, unique: true },
    image: String,
    order: { type: Number, default: 0 },

    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "subject",
    },
    createdByAdmin: { type: mongoose.Schema.Types.ObjectId, ref: "auth", default: null },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "HR-Admin",
      default: null,
    },
    difficulty: {
      enum: ["Beginner", "Medium", "Advanced"],
      type: String,
      default: "Beginner"
    },
    type: { type: String, enum: ["Standard", "Premium"], default: "Standard" },
    lessonHours: {
      type: String,
    },
    practiceHours: {
      type: String,
    },
    teacher: {
      type: Schema.Types.ObjectId,
      ref: "Teacher",
    },
    lessons: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Lessons",
      },
    ],
    quizes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Quizes",
      },
    ],
    practices: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Practice",
      },
    ],
  },
  {
    timestamps: true,
  }
);

const topicModel = mongoose.model("Topic", TopicSchema, "corp_topics");
module.exports = topicModel;
