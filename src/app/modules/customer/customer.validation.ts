import { z } from "zod";

const create = {
  body: z.object({
    userId: z.string({ required_error: "UserId is required" }),
    fullName: z.string().optional(),
    location: z.string().optional(),
    stripeCustomerId: z.string({ required_error: "StripeCustomerId is required" }),
    createdAt: z.date().default(() => new Date()),
    bookings: z.string({ required_error: "Bookings is required" }),
    reviews: z.string({ required_error: "Reviews is required" }),
  })
};

const update = {
  body: z.object({
    id: z.string().optional(),
    userId: z.string().optional(),
    fullName: z.string().optional(),
    location: z.string().optional(),
    stripeCustomerId: z.string().optional(),
    updatedAt: z.date().default(() => new Date()).optional(),
    bookings: z.string().optional(),
    reviews: z.string().optional(),
  })
};

export const CustomerValidator = { create, update };
