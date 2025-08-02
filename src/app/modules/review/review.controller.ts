import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { ReviewService } from "./review.service";

const createOne = catchAsync(async (req: Request, res: Response) => {
    const result = await ReviewService.createOne(req.body, req?.user);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Review created successfully!",
        data: result
    });
});

const getAll = catchAsync(async (req: Request, res: Response) => {
    const result = await ReviewService.getAll(req?.query);

    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Review fetched successfully!",
        meta: result.meta,
        data: result.data
    });
});

const getOne = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await ReviewService.getOne(id);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Review fetched successfully",
        data: result
    });
});

const updateOne = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const user = req?.user;
    const result = await ReviewService.updateOne(id, req.body, user);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Review updated successfully",
        data: result
    });
});

const deleteOne = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await ReviewService.deleteOne(id);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Review deleted successfully",
        data: result
    });
});

export const ReviewController = {
    createOne,
    updateOne,
    deleteOne,
    getAll,
    getOne
};
