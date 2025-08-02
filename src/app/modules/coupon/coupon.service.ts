import { Coupon } from "@prisma/client";
import { IGenericResponse } from "../../../interfaces/common";
import QueryBuilder from "../../../helpars/queryBuilder";
import prisma from "../../../shared/prisma";
import { CouponSearchableFields } from "./coupon.constant";
import ApiError from "../../../errors/ApiErrors";
import httpStatus from "http-status";
import slugify from "slugify";

const createOne = async (data: Coupon): Promise<Coupon> => {
  
  const slug = slugify(data?.code, { lower: true, strict: true });
  
  const isCouponExists = await prisma.coupon.findUnique({where: {code: slug}});
  
  if (isCouponExists) {
    throw new ApiError(httpStatus.BAD_REQUEST, `Coupon ${data.code} already exists`);
  }

  const result = await prisma.coupon.create({
    data: {...data, code: slug},
  });

  return result;
};

const getAll = async (query: Record<string, any>): Promise<IGenericResponse<Coupon[]>> => {
    const queryBuilder = new QueryBuilder(prisma.coupon, query);
    const Coupons = await queryBuilder
        .range()
        .search(CouponSearchableFields)
        .filter()
        .sort()
        .paginate()
        .fields()
        .execute()


    const meta = await queryBuilder.countTotal();
    return { meta, data: Coupons };
};


const getOne = async (id: string): Promise<Coupon | null> => {
    const result = await prisma.coupon.findUnique({
      where: { id }
    });

    if (!result) {
        throw new ApiError(httpStatus.NOT_FOUND, "Coupon not found");
    }

    return result;
};

const updateOne = async (id: string, payload: Partial<Coupon>): Promise<Coupon> => {
  let slug;

  if (payload?.code) {
    slug = slugify(payload.code, { lower: true, strict: true });

    const existingCoupon = await prisma.coupon.findFirst({
      where: {
        code: slug,
        NOT: { id },
      },
    });

    if (existingCoupon) {
      throw new ApiError(httpStatus.CONFLICT, "Coupon code already exists");
    }
  }

  const isExists = await prisma.coupon.findUnique({ where: { id } });

  if (!isExists) {
    throw new ApiError(httpStatus.NOT_FOUND, "Coupon not found");
  }


    const result = await prisma.coupon.update({
      where: { id: isExists?.id },
      data: {...payload, code: slug},
    });
    return result;
};

const deleteOne = async (id: string): Promise<Coupon> => {
    const isExists = await getOne(id);

    const result = await prisma.coupon.delete({
      where: { id: isExists?.id },
    });
    return result;
};

export const CouponService = { 
    createOne, 
    updateOne, 
    deleteOne, 
    getAll, 
    getOne 
};
