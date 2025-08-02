import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { UserService } from "./user.service";
import { Request, Response } from "express";

const createAdmin = catchAsync(async (req, res) => {
  const { admin, ...userData } = req.body;

  const result = await UserService.createAdmin(admin, userData);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: `admin created`,
    data: result,
  });
});

const createDeliveryMan = catchAsync(async (req, res) => {
  const result = await UserService.createDeliveryMan(req);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: `deliveryman created`,
    data: result,
  });
});

const createDriver = catchAsync(async (req, res) => {
  const result = await UserService.createDriver(req);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: `driver created`,
    data: result,
  });
});

const createCustomer = catchAsync(async (req, res) => {
  const { customer, ...customerData } = req.body;

  const result = await UserService.createCustomer(customer, customerData);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: `customer created`,
    data: result,
  });
});

const getOne = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await UserService.getOne(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: `user fetched`,
    data: result,
  });
});

const getMe = catchAsync(async (req, res) => {
  const user = req?.user;

  const result = await UserService.getMe(user!);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: `found me`,
    data: result,
  });
});

const getAll = catchAsync(async (req: Request, res: Response) => {
  const result = await UserService.getAll(req?.query);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Users fetched successfully!",
    meta: result.meta,
    data: result.data,
  });
});

export const UserController = {
  createAdmin,
  createDeliveryMan,
  createDriver,
  createCustomer,
  getOne,
  getMe,
  getAll,
};
