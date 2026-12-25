import mongoose, { Schema, type Model, type Types } from "mongoose";

export interface IEmailVerificationToken {
  userId: Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
}

const emailVerificationTokenSchema = new Schema<IEmailVerificationToken>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    usedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: "emailVerificationTokens",
  }
);

// Automatically delete expired verification tokens from MongoDB.
emailVerificationTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const EmailVerificationToken: Model<IEmailVerificationToken> =
  (mongoose.models.EmailVerificationToken as
    | Model<IEmailVerificationToken>
    | undefined) ??
  mongoose.model<IEmailVerificationToken>(
    "EmailVerificationToken",
    emailVerificationTokenSchema
  );

export default EmailVerificationToken;
