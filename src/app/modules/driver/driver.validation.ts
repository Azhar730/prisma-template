import { z } from "zod";

const create = {
  body: z.object({
    userId: z.string({ required_error: "UserId is required" }),
    fullName: z.string().optional(),
    bio: z.string().optional(),
    createdAt: z.date().default(() => new Date()),
    vehicles: z.string({ required_error: "Vehicles is required" }),
    Booking: z.string({ required_error: "Booking is required" }),
  }),
};

const update = {
  body: z.object({
    id: z.string().optional(),
    userId: z.string().optional(),
    fullName: z.string().optional(),
    bio: z.string().optional(),
    updatedAt: z
      .date()
      .default(() => new Date())
      .optional(),
    vehicles: z.string().optional(),
    driverStatus: z.string().optional(),
    Booking: z.string().optional(),
  }),
};

export const DriverValidator = { create, update };
