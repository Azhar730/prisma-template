import { DeliveryPrice } from "@prisma/client";
import prisma from "../../../shared/prisma";
import ApiError from "../../../errors/ApiErrors";
import httpStatus from "http-status";

const createOneOrUpdate = async (
  data: DeliveryPrice
): Promise<DeliveryPrice> => {
  const existingRecord = await prisma.deliveryPrice.findFirst();

  if (existingRecord) {
    return await prisma.deliveryPrice.update({
      where: { id: existingRecord.id },
      data,
    });
  }

  return await prisma.deliveryPrice.create({
    data,
  });
};

const getOne = async (id: string): Promise<DeliveryPrice | null> => {
  const result = await prisma.deliveryPrice.findFirst({ where: { id } });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "DeliveryPrice not found");
  }

  return result;
};

export const DeliveryPriceService = {
  createOneOrUpdate,
  getOne,
};
