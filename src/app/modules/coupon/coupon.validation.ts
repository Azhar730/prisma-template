import { z } from "zod";

const create = {
  body: z.object({
    code: z.string({ required_error: "Code is required" }),
    discount: z.number({ required_error: "Discount is required" }),
    expiryDate: z.date({ required_error: "ExpiryDate is required" }),
    isActive: z.boolean().default(true),
    createdAt: z.date().default(() => new Date()),
  }),
};

const update = {
  body: z.object({
    id: z.string().optional(),
    name: z.string().optional(),
    description: z.string().optional(),
    updatedAt: z
      .date()
      .default(() => new Date())
      .optional(),
  }),
};

export const CouponValidator = { create, update };
