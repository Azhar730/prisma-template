import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { AdminService } from "./admin.service";


const getAll = catchAsync(async (req: Request, res: Response) => {
    const result = await AdminService.getAll(req?.query);

    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Admin fetched successfully!",
        meta: result.meta,
        data: result.data
    });
});

const getOne = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await AdminService.getOne(id);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Admin fetched successfully",
        data: result
    });
});

const updateOne = catchAsync(async (req: Request, res: Response) => {
    const result = await AdminService.updateOne(req);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Admin updated successfully",
        data: result
    });
});

const deleteOne = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await AdminService.deleteOne(id);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Admin deleted successfully",
        data: result
    });
});

export const AdminController = {
    updateOne,
    deleteOne,
    getAll,
    getOne
};
