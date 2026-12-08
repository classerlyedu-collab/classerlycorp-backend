const mongoose = require("mongoose");
const { Schema } = require("mongoose");

// ######################## Subject Schema #####################
const subjectSchema = new Schema(
  {
    name: { type: String },
    image: String,
    order: { type: Number, default: 0 },

    topics: [
      {
        type: Schema.Types.ObjectId,
        ref: "Topic",
      },
    ],
    createdByAdmin: { type: mongoose.Schema.Types.ObjectId, ref: "auth", default: null },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "HR-Admin",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const subjectModel = mongoose.model("subject", subjectSchema, "corp_subjects");
module.exports = subjectModel;
