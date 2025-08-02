import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { TowTruckPriceService } from "./towTruckPrice.service";

const createOneOrUpdate = catchAsync(async (req: Request, res: Response) => {
  const result = await TowTruckPriceService.createOneOrUpdate(req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "TowTruckPrice created successfully!",
    data: result,
  });
});

const getOne = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await TowTruckPriceService.getOne(id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "TowTruckPrice fetched successfully",
    data: result,
  });
});

export const TowTruckPriceController = {
  createOneOrUpdate,
  getOne,
};
