import { Admin } from "@prisma/client";
import { IGenericResponse } from "../../../interfaces/common";
import QueryBuilder from "../../../helpars/queryBuilder";
import prisma from "../../../shared/prisma";
import { AdminSearchableFields } from "./admin.constant";
import ApiError from "../../../errors/ApiErrors";
import httpStatus from "http-status";
import { Request } from "express";
import { IDigitalOcean } from "../../../interfaces/file";
import { FileHelper } from "../../../helpars/file-helper";

const getAll = async (
  query: Record<string, any>
): Promise<IGenericResponse<Admin[]>> => {
  const queryBuilder = new QueryBuilder(prisma.admin, query);
  const admins = await queryBuilder
    .range()
    .search(AdminSearchableFields)
    .filter()
    .sort()
    .paginate()
    .fields()
    .execute();

  const meta = await queryBuilder.countTotal();
  return { meta, data: admins };
};

const getOne = async (id: string): Promise<Admin | null> => {
  const result = await prisma.admin.findUnique({
    where: { id },
  });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "admin not found");
  }

  return result;
};

const updateOne = async (req: Request): Promise<Admin | any> => {
  const isExists = await getOne(req?.params?.id);
  const data = req?.body;
  const files = req.files as Partial<Record<string, Express.Multer.File[]>>;
  const avatar = files?.avatar as Express.Multer.File[];

  let uploadedAvatarFile: IDigitalOcean | null = null;

  if (avatar && avatar?.length > 0) {
    uploadedAvatarFile = await FileHelper.uploadToDigitalOceanAWS(avatar[0]!);
  }

  const result = await prisma.admin.update({
    where: { id: isExists?.id },
    data: { ...data },
  });

  let isUserExists = await prisma.user.findUnique({
    where: { id: isExists?.userId },
  });

  if (uploadedAvatarFile) {
    isUserExists = await prisma.user.update({
      where: { id: isExists?.userId },
      data: {
        avatar: uploadedAvatarFile?.location!,
      },
    });
  }

  return {
    ...result,
    name: isUserExists?.username!,
    email: isUserExists?.email,
    role: isUserExists?.role,
    avatar: isUserExists?.avatar,
  };
};

const deleteOne = async (id: string): Promise<Admin> => {
  const isExists = await getOne(id);

  const result = await prisma.$transaction(async (tx) => {
    const adminDeletion = await tx.admin.delete({
      where: { id: isExists?.id },
      include: { user: true },
    });

    const userDeletion = await tx.user.delete({
      where: { id: adminDeletion?.userId },
    });
    return adminDeletion;
  });

  return result;
};

export const AdminService = {
  updateOne,
  deleteOne,
  getAll,
  getOne,
};
