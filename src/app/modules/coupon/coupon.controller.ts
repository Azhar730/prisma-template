import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { CouponService } from "./coupon.service";

const createOne = catchAsync(async (req: Request, res: Response) => {
    const result = await CouponService.createOne(req.body);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Coupon created successfully!",
        data: result
    });
});

const getAll = catchAsync(async (req: Request, res: Response) => {
    const result = await CouponService.getAll(req?.query);

    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Coupon fetched successfully!",
        meta: result.meta,
        data: result.data
    });
});

const getOne = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await CouponService.getOne(id);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Coupon fetched successfully",
        data: result
    });
});

const updateOne = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await CouponService.updateOne(id, req.body);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Coupon updated successfully",
        data: result
    });
});

const deleteOne = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await CouponService.deleteOne(id);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Coupon deleted successfully",
        data: result
    });
});

export const CouponController = {
    createOne,
    updateOne,
    deleteOne,
    getAll,
    getOne
};
