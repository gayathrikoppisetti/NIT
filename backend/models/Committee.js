// models/Committee.js
const mongoose = require("mongoose");

// Role schema for each role (Chief Patron, Patron, etc.)
const RoleSchema = new mongoose.Schema({
  memberRole: { type: String },        // Optional heading like Chief Patron
  bullets: [{ type: String }]          // List of names
});

// Committee section schema
const CommitteeSchema = new mongoose.Schema(
  {
    sectionTitle: { type: String, required: false },   // e.g. Organizing Committee
    sectionDescription: { type: String },             // optional
    cardTitle: { type: String, required: true },      // e.g. Committee Members
    roles: [RoleSchema]                               // array of roles
  },
  { timestamps: true }
);

module.exports = mongoose.model("Committee", CommitteeSchema);
