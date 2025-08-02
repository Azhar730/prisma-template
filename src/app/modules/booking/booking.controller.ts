import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { BookingService } from "./booking.service";
import ApiError from "../../../errors/ApiErrors";

const createOne = catchAsync(async (req: Request, res: Response) => {
  const { booking, pickupLocation, shippingAddress } = req?.body;
  const user = req?.user;
  const result = await BookingService.createOne(
    booking,
    pickupLocation,
    shippingAddress,
    user
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Booking created successfully!",
    data: result,
  });
});

const getAll = catchAsync(async (req: Request, res: Response) => {
  const result = await BookingService.getAll(req?.query);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Booking fetched successfully!",
    meta: result.meta,
    data: result.data,
  });
});

const getAllForCustomer = catchAsync(async (req: Request, res: Response) => {
  const user = req?.user;
  const result = await BookingService.getAllForCustomer(req?.query, user);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Booking fetched successfully!",
    meta: result.meta,
    data: result.data,
  });
});

const getAllForDriver = catchAsync(async (req: Request, res: Response) => {
  const user = req?.user;
  const result = await BookingService.getAllForDriver(req?.query, user);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Booking fetched successfully!",
    meta: result.meta,
    data: result.data,
  });
});

const getAllForDeliveryMan = catchAsync(async (req: Request, res: Response) => {
  const user = req?.user;
  const result = await BookingService.getAllForDeliveryMan(req?.query, user);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Booking fetched successfully!",
    meta: result.meta,
    data: result.data,
  });
});

const getOne = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await BookingService.getOne(id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Booking fetched successfully",
    data: result,
  });
});

const updateOne = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await BookingService.updateOne(id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Booking updated successfully",
    data: result,
  });
});

const deleteOne = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await BookingService.deleteOne(id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Booking deleted successfully",
    data: result,
  });
});

const bookingCompleteWithPayment = catchAsync(
  async (req: Request, res: Response) => {
    const user = req?.user;
    const result = await BookingService.bookingCompleteWithPayment(
      user,
      req?.params?.id
    );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Booking Completed successfully",
      data: result,
    });
  }
);

const takeBookingByDriver = catchAsync(async (req: Request, res: Response) => {
  const result = await BookingService.takeBookingByDriver(
    req?.params?.id,
    req?.user
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Booking taken successfully by driver / deliveryman",
    data: result,
  });
});

const findNearbyDeliveryman = catchAsync(
  async (req: Request, res: Response) => {
    const { pickupLat, pickupLng, dropoffLat, dropoffLng } = req.query;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const sortBy = (req.query.sortBy as "price" | "distance") || "distance";
    const sortOrder = (req.query.sortOrder as "asc" | "desc") || "asc";
    if (!pickupLat || !pickupLng || !dropoffLat || !dropoffLng) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Pickup and dropoff coordinates are required"
      );
    }

    const result = await BookingService.findNearbyDeliveryman(
      Number(pickupLat),
      Number(pickupLng),
      Number(pickupLat),
      Number(pickupLng),
      Number(dropoffLat),
      Number(dropoffLng),
      {
        page,
        limit,
        sortBy,
        sortOrder,
      }
    );

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Nearby couriers within 25km retrieved successfully",
      meta: result.meta,
      data: result.data,
    });
  }
);

export const BookingController = {
  createOne,
  updateOne,
  deleteOne,
  getAll,
  getOne,
  getAllForCustomer,
  getAllForDriver,
  getAllForDeliveryMan,
  bookingCompleteWithPayment,
  takeBookingByDriver,
  findNearbyDeliveryman,
};
