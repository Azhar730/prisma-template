import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { DeliveryPriceService } from "./deliveryPrice.service";

const createOneOrUpdate = catchAsync(async (req: Request, res: Response) => {
  const result = await DeliveryPriceService.createOneOrUpdate(req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "DeliveryPrice created successfully!",
    data: result,
  });
});

const getOne = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await DeliveryPriceService.getOne(id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "DeliveryPrice fetched successfully",
    data: result,
  });
});

export const DeliveryPriceController = {
  createOneOrUpdate,
  getOne,
};
