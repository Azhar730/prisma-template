import { Customer } from "@prisma/client";
import { IGenericResponse } from "../../../interfaces/common";
import QueryBuilder from "../../../helpars/queryBuilder";
import prisma from "../../../shared/prisma";
import { CustomerSearchableFields } from "./customer.constant";
import ApiError from "../../../errors/ApiErrors";
import httpStatus from "http-status";

const getAll = async (
  query: Record<string, any>
): Promise<IGenericResponse<Customer[]>> => {
  const queryBuilder = new QueryBuilder(prisma.customer, query);
  const customers = await queryBuilder
    .range()
    .search(CustomerSearchableFields)
    .filter()
    .sort()
    .paginate()
    .fields()
    .execute();

  const meta = await queryBuilder.countTotal();
  return { meta, data: customers };
};

const getOne = async (id: string): Promise<Customer | null> => {
  const result = await prisma.customer.findUnique({
    where: { id },
  });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "customer not found");
  }

  return result;
};

const updateOne = async (
  id: string,
  payload: Partial<Customer>
): Promise<Customer> => {
  const isExists = await getOne(id);

  const result = await prisma.customer.update({
    where: { id: isExists?.id },
    data: payload,
  });
  return result;
};

const deleteOne = async (id: string): Promise<Customer> => {
  const isExists = await getOne(id);

  const result = await prisma.$transaction(async (tx) => {
    const customerDeletion = await prisma.customer.delete({
      where: { id: isExists?.id },
      include: { user: true },
    });

    const userDeletion = await prisma.user.delete({
      where: { id: customerDeletion?.userId },
    });

    return customerDeletion;
  });
  return result;
};

export const CustomerService = {
  updateOne,
  deleteOne,
  getAll,
  getOne,
};
