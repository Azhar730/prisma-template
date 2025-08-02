import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { DeliveryManService } from "./deliveryMan.service";

const getAll = catchAsync(async (req: Request, res: Response) => {
  const result = await DeliveryManService.getAll(req?.query);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "DeliveryMan fetched successfully!",
    meta: result.meta,
    data: result.data,
  });
});

const getOne = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await DeliveryManService.getOne(id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "DeliveryMan fetched successfully",
    data: result,
  });
});

const updateOne = catchAsync(async (req: Request, res: Response) => {
  const result = await DeliveryManService.updateOne(req);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "DeliveryMan updated successfully",
    data: result,
  });
});

const deleteOne = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await DeliveryManService.deleteOne(id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "DeliveryMan deleted successfully",
    data: result,
  });
});

export const DeliveryManController = {
  updateOne,
  deleteOne,
  getAll,
  getOne,
};
