import { z } from "zod";

const create = {
  body: z.object({
    userId: z.string({ required_error: "UserId is required" }),
    fullName: z.string({ required_error: "FullName is required" }),
    location: z.string().optional(),
    contactNo: z.string().optional(),
    createdAt: z.date().default(() => new Date()),
  })
};

const update = {
  body: z.object({
    id: z.string().optional(),
    userId: z.string().optional(),
    fullName: z.string().optional(),
    location: z.string().optional(),
    contactNo: z.string().optional(),
    updatedAt: z.date().default(() => new Date()).optional(),
  })
};

export const DeliveryManValidator = { create, update };
