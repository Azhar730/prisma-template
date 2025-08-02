import { z } from "zod";

const create = {
  body: z.object({
    bookingId: z.string({ required_error: "BookingId is required" }),
    customerId: z.string({ required_error: "CustomerId is required" }),
    rating: z.number({ required_error: "Rating is required" }),
    comment: z.string().optional(),
  }),
};

const update = {
  body: z.object({
    id: z.string().optional(),
    bookingId: z.string().optional(),
    customerId: z.string().optional(),
    rating: z.number().int().optional(),
    comment: z.string().optional(),
  }),
};

export const ReviewValidator = { create, update };
