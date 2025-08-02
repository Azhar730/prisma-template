import { Category } from "@prisma/client";
import { IGenericResponse } from "../../../interfaces/common";
import QueryBuilder from "../../../helpars/queryBuilder";
import prisma from "../../../shared/prisma";
import { CategorySearchableFields } from "./category.constant";
import ApiError from "../../../errors/ApiErrors";
import httpStatus from "http-status";
import slugify from "slugify";

const createOne = async (data: Category): Promise<Category> => {
  
  const slug = slugify(data?.name, { lower: true, strict: true });
  
  const isCategoryExists = await prisma.category.findUnique({where: {name: slug}});
  
  if (isCategoryExists) {
    throw new ApiError(httpStatus.BAD_REQUEST, `Category ${data.name} already exists`);
  }

  const result = await prisma.category.create({
    data: {...data, name: slug},
  });

  return result;
};

const getAll = async (query: Record<string, any>): Promise<IGenericResponse<Category[]>> => {
    const queryBuilder = new QueryBuilder(prisma.category, query);
    const categorys = await queryBuilder
        .range()
        .search(CategorySearchableFields)
        .filter()
        .sort()
        .paginate()
        .fields()
        .execute()


    const meta = await queryBuilder.countTotal();
    return { meta, data: categorys };
};


const getOne = async (id: string): Promise<Category | null> => {
    const result = await prisma.category.findUnique({
      where: { id }
    });

    if (!result) {
        throw new ApiError(httpStatus.NOT_FOUND, "category not found");
    }

    return result;
};

const updateOne = async (id: string, payload: Partial<Category>): Promise<Category> => {
  let slug;

  if (payload?.name) {
    slug = slugify(payload.name, { lower: true, strict: true });

    const existingCategory = await prisma.category.findFirst({
      where: {
        name: slug,
        NOT: { id },
      },
    });

    if (existingCategory) {
      throw new ApiError(httpStatus.CONFLICT, "Category name already exists");
    }
  }

  const isExists = await prisma.category.findUnique({ where: { id } });

  if (!isExists) {
    throw new ApiError(httpStatus.NOT_FOUND, "Category not found");
  }


    const result = await prisma.category.update({
      where: { id: isExists?.id },
      data: {...payload, name: slug},
    });
    return result;
};

const deleteOne = async (id: string): Promise<Category> => {
    const isExists = await getOne(id);

    const result = await prisma.category.delete({
      where: { id: isExists?.id },
    });
    return result;
};

export const CategoryService = { 
    createOne, 
    updateOne, 
    deleteOne, 
    getAll, 
    getOne 
};
