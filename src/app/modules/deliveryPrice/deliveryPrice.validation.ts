import { z } from "zod";

const create = z.object({
  pricePer40km: z.number().positive("Price per 40km must be a positive number"),
  emergencyPrice: z
    .number()
    .positive("Emergency price must be a positive number"),
  regularLongDistance: z
    .number()
    .positive("Regular long distance price must be a positive number"),
  normal: z.number().positive("Normal price must be a positive number"),
  todayAfter5PM: z
    .number()
    .positive("Today after 5 PM price must be a positive number"),
  tomorrowBefore5PM: z
    .number()
    .positive("Tomorrow before 5 PM price must be a positive number"),
  tomorrowAfter5PM: z
    .number()
    .positive("Tomorrow after 5 PM price must be a positive number"),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

const update = z.object({
  name: z.string().optional(),
  updatedAt: z
    .date()
    .default(() => new Date())
    .optional(),
});

export const CategoryValidator = { create, update };
