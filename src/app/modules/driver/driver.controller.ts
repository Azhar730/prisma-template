import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { DriverService } from "./driver.service";

const getAll = catchAsync(async (req: Request, res: Response) => {
  const result = await DriverService.getAll(req?.query);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Driver fetched successfully!",
    meta: result.meta,
    data: result.data,
  });
});

const getOne = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await DriverService.getOne(id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Driver fetched successfully",
    data: result,
  });
});

const updateOne = catchAsync(async (req: Request, res: Response) => {
  const result = await DriverService.updateOne(req);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Driver updated successfully",
    data: result,
  });
});

const deleteOne = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await DriverService.deleteOne(id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Driver deleted successfully",
    data: result,
  });
});

export const DriverController = {
  updateOne,
  deleteOne,
  getAll,
  getOne,
};
