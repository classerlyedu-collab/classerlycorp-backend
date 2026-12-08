const mongoose = require("mongoose");

const questionsSchema = new mongoose.Schema(
  {
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Quizes",
    },
    question: { type: String },
    options: [{ type: String }],
    answer: { type: String },
    score: {type:Number,defaut:0},
  },
  {
    timestamps: true,
  }
);

const QuestionsModel = mongoose.model("Questions", questionsSchema, "corp_questions");
module.exports = QuestionsModel;
