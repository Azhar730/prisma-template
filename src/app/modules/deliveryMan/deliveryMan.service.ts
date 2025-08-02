import { IGenericResponse } from "../../../interfaces/common";
import QueryBuilder from "../../../helpars/queryBuilder";
import prisma from "../../../shared/prisma";
import ApiError from "../../../errors/ApiErrors";
import httpStatus from "http-status";
import { DeliveryMan } from "@prisma/client";
import { DeliveryManSearchableFields } from "./deliveryMan.constant";
import { FileHelper } from "../../../helpars/file-helper";
import { IDigitalOcean } from "../../../interfaces/file";
import { Request } from "express";

const getAll = async (
  query: Record<string, any>
): Promise<IGenericResponse<DeliveryMan[]>> => {
  const queryBuilder = new QueryBuilder(prisma.deliveryMan, query);
  const deliveryMans = await queryBuilder
    .range()
    .search(DeliveryManSearchableFields)
    .filter()
    .sort()
    .paginate()
    .fields()
    .execute();

  const meta = await queryBuilder.countTotal();
  return { meta, data: deliveryMans };
};

const getOne = async (id: string): Promise<DeliveryMan | null> => {
  const result = await prisma.deliveryMan.findUnique({
    where: { id },
  });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "deliveryMan not found");
  }

  return result;
};

const updateOne = async (req: Request): Promise<DeliveryMan> => {
  const isExists = await getOne(req?.params?.id);
  const data = req?.body;

  const files = req.files as Partial<Record<string, Express.Multer.File[]>>;
  const passport = files?.passport as Express.Multer.File[];
  const license = files?.license as Express.Multer.File[];
  const company = files?.company as Express.Multer.File[];

  let uploadedPassportFile: IDigitalOcean | null = null,
    uploadedlicenseFile: IDigitalOcean | null = null,
    uploadedCompanyFile: IDigitalOcean | null = null;

  if (passport && passport?.length > 0) {
    uploadedPassportFile = await FileHelper.uploadToDigitalOceanAWS(
      passport[0]!
    );
    if (uploadedPassportFile && isExists?.passportImg) {
      await FileHelper.deleteFromDigitalOceanAWS(isExists?.passportImg!);
    }
  }

  if (license && license?.length > 0) {
    uploadedlicenseFile = await FileHelper.uploadToDigitalOceanAWS(license[0]!);
    if (uploadedlicenseFile && isExists?.drivingLicense) {
      await FileHelper.deleteFromDigitalOceanAWS(isExists?.drivingLicense!);
    }
  }

  if (company && company?.length > 0) {
    uploadedCompanyFile = await FileHelper.uploadToDigitalOceanAWS(company[0]!);
    if (uploadedCompanyFile && isExists?.companyLicense) {
      await FileHelper.deleteFromDigitalOceanAWS(isExists?.companyLicense!);
    }
  }

  const result = await prisma.deliveryMan.update({
    where: { id: isExists?.id },
    data: {
      ...data,
      passportImg: uploadedPassportFile?.location,
      drivingLicense: uploadedlicenseFile?.location,
      companyLicense: uploadedCompanyFile?.location,
    },
  });
  return result;
};

const deleteOne = async (id: string): Promise<DeliveryMan> => {
  const isExists = await getOne(id);

  const result = await prisma.$transaction(async (tx) => {
    const deliveryManDeletion = await tx.deliveryMan.delete({
      where: { id: isExists?.id },
    });

    const userDeletion = await tx.user.delete({
      where: { id: deliveryManDeletion?.userId! },
    });

    return deliveryManDeletion;
  });

  return result;
};

export const DeliveryManService = {
  updateOne,
  deleteOne,
  getAll,
  getOne,
};
