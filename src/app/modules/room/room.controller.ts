import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import ApiError from "../../../errors/ApiErrors";
import sendResponse from "../../../shared/sendResponse";
import { RoomService } from "./room.service";
import { IDigitalOcean } from "../../../interfaces/file";
import { FileHelper } from "../../../helpars/file-helper";

const createOne = catchAsync(async (req, res) => {
  const result = await RoomService.createOne(req);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Room created successfully",
    data: result,
  });
});

const getAll = catchAsync(async (req, res) => {
  const user = req.user as any;
  const result = await RoomService.getAll();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Room list retrieved successfully",
    data: result,
  });
});

const getOne = catchAsync(async (req, res) => {
  const user = req.user as any;
  const result = await RoomService.getOne(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Room details retrieved successfully",
    data: result,
  });
});

const updateOne = catchAsync(async (req, res) => {
  const result = await RoomService.updateOne(req);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Room updated successfully",
    data: result,
  });
});

const deleteOne = catchAsync(async (req, res) => {
  const user = req.user as any;
  const result = await RoomService.deleteOne(user.id, req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Room deleted successfully",
    data: result,
  });
});

const imageToLink = catchAsync(async (req, res) => {
  const files = req.files as Partial<Record<string, Express.Multer.File[]>>;
  const images = files?.img as Express.Multer.File[];

  let uploadedFile: IDigitalOcean | null = null;

  if (images && images?.length > 0) {
    uploadedFile = await FileHelper.uploadToDigitalOceanAWS(images[0]!);
  }

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Image Link Created successfully",
    data: uploadedFile,
  });
});

export const RoomController = {
  createOne,
  getAll,
  getOne,
  updateOne,
  deleteOne,
  imageToLink,
};
