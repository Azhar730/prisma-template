import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { ComplaintService } from "./complaint.service";

const createOne = catchAsync(async (req: Request, res: Response) => {
    
    const result = await ComplaintService.createOne(req?.user, req.body);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Complaint created successfully!",
        data: result
    });
});

const getAll = catchAsync(async (req: Request, res: Response) => {
    const result = await ComplaintService.getAll(req?.query);

    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Complaint fetched successfully!",
        meta: result.meta,
        data: result.data
    });
});

const getOne = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await ComplaintService.getOne(id);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Complaint fetched successfully",
        data: result
    });
});

const updateOne = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await ComplaintService.updateOne(id, req.body);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Complaint updated successfully",
        data: result
    });
});

const deleteOne = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await ComplaintService.deleteOne(id);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Complaint deleted successfully",
        data: result
    });
});

export const ComplaintController = {
    createOne,
    updateOne,
    deleteOne,
    getAll,
    getOne
};
