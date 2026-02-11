import mongoose, { Schema, Types } from "mongoose";

export interface JobAuditLogDocument {
  jobId: Types.ObjectId;
  userId: Types.ObjectId;
  action: "CREATED" | "UPDATED" | "MOVED" | "DELETED";
  meta?: Record<string, any>;
  createdAt: Date;
}

const JobAuditLogSchema = new Schema<JobAuditLogDocument>(
  {
    jobId: {
      type: Schema.Types.ObjectId,
      ref: "JobApplication",
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    action: {
      type: String,
      enum: ["CREATED", "UPDATED", "MOVED", "DELETED"],
      required: true,
    },
    meta: {
      type: Schema.Types.Mixed,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

const JobAuditLog =
  mongoose.models.JobAuditLog ||
  mongoose.model("JobAuditLog", JobAuditLogSchema);

export default JobAuditLog;
