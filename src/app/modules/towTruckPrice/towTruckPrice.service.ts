import { TowTruckPrice } from "@prisma/client";
import prisma from "../../../shared/prisma";
import ApiError from "../../../errors/ApiErrors";
import httpStatus from "http-status";

const createOneOrUpdate = async (
  data: TowTruckPrice
): Promise<TowTruckPrice> => {
  const existingRecord = await prisma.towTruckPrice.findFirst();

  if (existingRecord) {
    return await prisma.towTruckPrice.update({
      where: { id: existingRecord.id },
      data,
    });
  }

  return await prisma.towTruckPrice.create({
    data,
  });
};

const getOne = async (id: string): Promise<TowTruckPrice | null> => {
  const result = await prisma.towTruckPrice.findFirst({ where: { id } });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "TowTruckPrice not found");
  }

  return result;
};

export const TowTruckPriceService = {
  createOneOrUpdate,
  getOne,
};
