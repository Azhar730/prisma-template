import { BookingStatus, Complaint } from "@prisma/client";
import { IGenericResponse } from "../../../interfaces/common";
import QueryBuilder from "../../../helpars/queryBuilder";
import prisma from "../../../shared/prisma";
import ApiError from "../../../errors/ApiErrors";
import httpStatus from "http-status";
import { ComplaintSearchableFields } from "./complaint.constant";

const createOne = async (user: any, data: Complaint): Promise<Complaint> => {
  console.log(`see data`, data, user)
  const isCustomerExists = await prisma.customer.findFirst({
    where: { userId: user?.id },
  });

  if (!isCustomerExists) {
    throw new ApiError(httpStatus.NOT_FOUND, "Customer Not Found");
  }

  const isBookingExists = await prisma.booking.findUnique({
    where: {
      id: data?.bookingId,
      status: { not: BookingStatus.COMPLETED },
      customerId: isCustomerExists?.id,
    },
  });

  if (!isBookingExists)
    throw new ApiError(httpStatus.NOT_FOUND, "booking not found");

  const result = await prisma.complaint.create({
    data: { ...data, customerId: isBookingExists?.customerId! },
  });

  return result;
};

const getAll = async (
  query: Record<string, any>
): Promise<IGenericResponse<Complaint[]>> => {
  const queryBuilder = new QueryBuilder(prisma.complaint, query);
  const Complaints = await queryBuilder
    .range()
    .search(ComplaintSearchableFields)
    .filter()
    .sort()
    .paginate()
    .fields()
    .execute();

  const meta = await queryBuilder.countTotal();
  return { meta, data: Complaints };
};

const getOne = async (id: string): Promise<Complaint | null> => {
  const result = await prisma.complaint.findUnique({
    where: { id },
  });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "Complaint not found");
  }

  return result;
};

const updateOne = async (
  id: string,
  payload: Partial<Complaint>
): Promise<Complaint> => {
  const isExists = await prisma.complaint.findUnique({ where: { id } });

  if (!isExists) {
    throw new ApiError(httpStatus.NOT_FOUND, "Complaint not found");
  }

  const result = await prisma.complaint.update({
    where: { id: isExists?.id },
    data: { ...payload },
  });

  return result;
};

const deleteOne = async (id: string): Promise<Complaint> => {
  const isExists = await getOne(id);

  const result = await prisma.complaint.delete({
    where: { id: isExists?.id },
  });
  return result;
};

export const ComplaintService = {
  createOne,
  updateOne,
  deleteOne,
  getAll,
  getOne,
};
