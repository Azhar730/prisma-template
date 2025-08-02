import { z } from "zod";

const create = z.object({
  name: z.string({ required_error: "Name is required" }),
  createdAt: z.date().default(() => new Date()),
});

const update = z.object({
  name: z.string().optional(),
  updatedAt: z
    .date()
    .default(() => new Date())
    .optional(),
});

export const CategoryValidator = { create, update };
