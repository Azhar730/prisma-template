import { Driver } from "@prisma/client";
import { IGenericResponse } from "../../../interfaces/common";
import QueryBuilder from "../../../helpars/queryBuilder";
import prisma from "../../../shared/prisma";
import { DriverSearchableFields } from "./driver.constant";
import ApiError from "../../../errors/ApiErrors";
import httpStatus from "http-status";
import { Request } from "express";
import { IDigitalOcean } from "../../../interfaces/file";
import { FileHelper } from "../../../helpars/file-helper";

const getAll = async (
  query: Record<string, any>
): Promise<IGenericResponse<Driver[]>> => {
  const queryBuilder = new QueryBuilder(prisma.driver, query);
  const drivers = await queryBuilder
    .range()
    .search(DriverSearchableFields)
    .filter()
    .sort()
    .paginate()
    .fields()
    .execute();

  const meta = await queryBuilder.countTotal();
  return { meta, data: drivers };
};

const getOne = async (id: string): Promise<Driver | null> => {
  const result = await prisma.driver.findUnique({
    where: { id },
  });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "driver not found");
  }

  return result;
};

const updateOne = async (req: Request): Promise<Driver> => {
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

  const result = await prisma.driver.update({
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

const deleteOne = async (id: string): Promise<Driver> => {
  await getOne(id);

  const result = await prisma.$transaction(async (tx) => {
    const driverDeletion = await tx.driver.delete({
      where: { id },
      include: { user: true },
    });

    const userDeletion = await tx.user.delete({
      where: { id: driverDeletion?.userId },
    });

    return driverDeletion;
  });

  return result;
};

export const DriverService = {
  updateOne,
  deleteOne,
  getAll,
  getOne,
};
