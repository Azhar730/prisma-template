import { z } from "zod";

const create = {
  body: z.object({
    username: z.string({ required_error: "Username is required" }),
    email: z.string({ required_error: "Email is required" }),
    password: z.string({ required_error: "Password is required" }),
    role: z.string({ required_error: "Role is required" }),
    createdAt: z.date().default(() => new Date()),
    admin: z.string().optional(),
    Partner: z.string().optional(),
    driver: z.string().optional(),
    customer: z.string().optional(),
    verifications: z.string({ required_error: "Verifications is required" }),
    billingAddresses: z.string({
      required_error: "BillingAddresses is required",
    }),
    Chat: z.string().optional(),
    messages: z.string({ required_error: "Messages is required" }),
    ChatParticipant: z.string({
      required_error: "ChatParticipant is required",
    }),
  }),
};

const update = {
  body: z.object({
    id: z.string().optional(),
    username: z.string().optional(),
    email: z.string().optional(),
    password: z.string().optional(),
    role: z.string().optional(),
    updatedAt: z
      .date()
      .default(() => new Date())
      .optional(),
    admin: z.string().optional(),
    Partner: z.string().optional(),
    driver: z.string().optional(),
    customer: z.string().optional(),
    verifications: z.string().optional(),
    billingAddresses: z.string().optional(),
    userStatus: z.string().optional(),
    Chat: z.string().optional(),
    messages: z.string().optional(),
    ChatParticipant: z.string().optional(),
  }),
};

// Enum for driver status (extend as needed)
const DriverStatusEnum = z.enum(["ONLINE", "OFFLINE", "BUSY"]);

// Schema for the driver object
const DriverSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  bio: z.string().optional(), // Optional field
  passportExpDate: z.string().datetime(),
  drivingLicenseExpDate: z.string().datetime(),
  companyLicenseExpDate: z.string().datetime(),
  driverStatus: DriverStatusEnum,
});

// Main schema
export const DriverRegistrationSchema = z.object({
  driver: DriverSchema,
  username: z.string().min(1, "Username is required"),
  email: z.string().email("Invalid email address"),
  contactNo: z.string().regex(/^\d{11}$/, "Contact number must be 11 digits"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

// Type inference (optional)
export type DriverRegistration = z.infer<typeof DriverRegistrationSchema>;

export const UserValidator = { create, update, DriverRegistrationSchema };
