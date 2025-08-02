import { z } from "zod";

const create = z.object({
  body: z.object({
    title: z.string({ required_error: "Title is required" }),
    description: z.string({ required_error: "Description is required" }),
    bookingId: z.string({ required_error: "BookingId is required" }),
    complaintType: z.string({ required_error: "ComplaintType is required" }),
    status: z.string().optional(),
    createdAt: z.date().default(() => new Date()),
  }),
});

const update = z.object({
  body: z.object({
    name: z.string().optional(),
    description: z.string().optional(),
    bookingId: z.string().optional(),
    complaintType: z.string().optional(),
    status: z.string().optional(),
    updatedAt: z
      .date()
      .default(() => new Date())
      .optional(),
  }),
});

export const ComplaintValidator = { create, update };
