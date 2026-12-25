import mongoose, { Schema, type Model, type HydratedDocument } from "mongoose";

export interface IUser {
  name: string;
  preferredName: string;
  email: string;
  passwordHash: string;
  emailVerifiedAt: Date | null;
  dateOfBirth: Date | null;
  timezone: string;
  preferences: {
    units: "metric" | "imperial";
    emailUpdates: boolean;
  };
  consent: {
    termsAccepted: boolean;
    termsAcceptedAt: Date | null;
    privacyAccepted: boolean;
    privacyAcceptedAt: Date | null;
    healthDataConsent: boolean;
    aiAssistantConsent: boolean;
  };
  profileCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type UserDocument = HydratedDocument<IUser>;

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Full name must be at least 2 characters"],
      maxlength: [100, "Full name cannot exceed 100 characters"],
    },
    preferredName: {
      type: String,
      trim: true,
      maxlength: [60, "Preferred name cannot exceed 60 characters"],
      default: "",
    },
    email: {
      type: String,
      required: [true, "Email address is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [254, "Email address is too long"],
      index: true,
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required"],
      select: false,
    },
    emailVerifiedAt: {
      type: Date,
      default: null,
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },
    timezone: {
      type: String,
      trim: true,
      default: "UTC",
      maxlength: [80, "Timezone identifier is too long"],
    },
    preferences: {
      units: {
        type: String,
        enum: ["metric", "imperial"],
        default: "metric",
      },
      emailUpdates: {
        type: Boolean,
        default: false,
      },
    },
    consent: {
      termsAccepted: { type: Boolean, default: false },
      termsAcceptedAt: { type: Date, default: null },
      privacyAccepted: { type: Boolean, default: false },
      privacyAcceptedAt: { type: Date, default: null },
      healthDataConsent: { type: Boolean, default: false },
      aiAssistantConsent: { type: Boolean, default: false },
    },
    profileCompleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: "users",
  }
);

const User: Model<IUser> =
  (mongoose.models.User as Model<IUser> | undefined) ??
  mongoose.model<IUser>("User", userSchema);

export default User;
