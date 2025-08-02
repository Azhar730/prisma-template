import { BookingStatus, Review } from "@prisma/client";
import { IGenericResponse } from "../../../interfaces/common";
import QueryBuilder from "../../../helpars/queryBuilder";
import prisma from "../../../shared/prisma";
import { ReviewSearchableFields } from "./review.constant";
import ApiError from "../../../errors/ApiErrors";
import httpStatus from "http-status";

const createOne = async (data: Review, user: any): Promise<Review> => {
  const customer = await prisma.customer.findUnique({
    where: { userId: user?.id },
  });

  const isBookingExists = await prisma.booking.findUnique({
    where: {
      id: data?.bookingId,
      status: BookingStatus.COMPLETED,
      customerId: customer?.id,
    },
  });

  if (!isBookingExists) {
    throw new ApiError(httpStatus.NOT_FOUND, "booking not found");
  }

  if (isBookingExists?.status !== BookingStatus?.COMPLETED) {
    throw new ApiError(httpStatus.CONFLICT, "booking is not completed");
  }

  const result = await prisma.review.create({
    data: { ...data, customerId: isBookingExists?.customerId! },
  });

  return result;
};

const getAll = async (
  query: Record<string, any>
): Promise<IGenericResponse<Review[]>> => {
  const queryBuilder = new QueryBuilder(prisma.review, query);
  const reviews = await queryBuilder
    .range()
    .search(ReviewSearchableFields)
    .filter()
    .sort()
    .paginate()
    .fields()
    .execute();

  const meta = await queryBuilder.countTotal();
  return { meta, data: reviews };
};

const getOne = async (id: string): Promise<Review | null> => {
  const result = await prisma.review.findUnique({
    where: { id },
  });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "review not found");
  }

  return result;
};

const updateOne = async (
  id: string,
  payload: Partial<Review>,
  user: any
): Promise<Review | null> => {
  const existingReview = await prisma.review.findUnique({
    where: { id },
    include: { booking: true, customer: true },
  });

  if (!existingReview) {
    throw new ApiError(httpStatus.NOT_FOUND, "Review not found");
  }

  if (
    !existingReview.booking ||
    existingReview.booking.status !== BookingStatus.COMPLETED
  ) {
    throw new ApiError(httpStatus.CONFLICT, "Booking is not completed");
  }

  const customer = await prisma.customer.findUnique({
    where: { userId: user?.id },
  });

  if (!customer || existingReview.customerId !== customer.id) {
    throw new ApiError(
      httpStatus.UNAUTHORIZED,
      "You are not authorized to update this review"
    );
  }

  return await prisma.review.update({
    where: { id },
    data: { ...payload },
  });
};

const deleteOne = async (id: string): Promise<Review> => {
  const isExists = await getOne(id);

  const result = await prisma.review.delete({
    where: { id: isExists?.id },
  });
  return result;
};

export const ReviewService = {
  createOne,
  updateOne,
  deleteOne,
  getAll,
  getOne,
};
