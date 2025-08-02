import { z } from "zod";

const create = {
  body: z.object({
    bookingRef: z.string({ required_error: "BookingRef is required" }),
    origin: z.string({ required_error: "Origin is required" }),
    duration: z.string({ required_error: "Duration is required" }),
    price: z.number({ required_error: "Price is required" }),
    destination: z.string({ required_error: "Destination is required" }),
    vehicleTypeId: z.string({ required_error: "VehicleTypeId is required" }),
    bookingDate: z.date({ required_error: "BookingDate is required" }),
    customerId: z.string({ required_error: "CustomerId is required" }),
    driverId: z.string().optional(),
    partnerId: z.string().optional(),
    status: z.string({ required_error: "Status is required" }),
    createdAt: z.date().default(() => new Date()),
    flightTrainNum: z.string({ required_error: "FlightTrainNum is required" }),
    notes: z.string({ required_error: "Notes is required" }),
    firstname: z.string({ required_error: "Firstname is required" }),
    lastName: z.string({ required_error: "LastName is required" }),
    contactNo: z.string({ required_error: "ContactNo is required" }),
    namePlate: z.string({ required_error: "NamePlate is required" }),
    paymentId: z.string().optional(),
    reviews: z.string({ required_error: "Reviews is required" }),
    acceptedOfferId: z.string().optional(),
  }),
};

const update = {
  body: z.object({
    id: z.string().optional(),
    bookingRef: z.string().optional(),
    origin: z.string().optional(),
    distanceByKM: z.number().int().optional(),
    duration: z.string().optional(),
    passengers: z.number().int().optional(),
    luggage: z.number().int().optional(),
    currency: z.string().optional(),
    price: z.number().optional(),
    destination: z.string().optional(),
    vehicleTypeId: z.string().optional(),
    bookingDate: z.date().optional(),
    customerId: z.string().optional(),
    driverId: z.string().optional(),
    partnerId: z.string().optional(),
    status: z.string().optional(),
    updatedAt: z
      .date()
      .default(() => new Date())
      .optional(),
    flightTrainNum: z.string().optional(),
    isChildSeat: z.boolean().optional(),
    notes: z.string().optional(),
    firstname: z.string().optional(),
    lastName: z.string().optional(),
    contactNo: z.string().optional(),
    namePlate: z.string().optional(),
    paymentId: z.string().optional(),
    reviews: z.string().optional(),
    acceptedOfferId: z.string().optional(),
  }),
};

export const BookingValidator = { create, update };
