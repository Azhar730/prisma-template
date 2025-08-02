import prisma from "../../../shared/prisma";
import httpStatus from "http-status";
import config from "../../../config";
import { JwtPayload } from "jsonwebtoken";
import bcrypt from "bcrypt";
import { Admin, Customer, DeliveryMan, Driver, User } from "@prisma/client";
import { ENUM_USER_ROLE } from "../../../enum/user";
import ApiError from "../../../errors/ApiErrors";
import { Request } from "express";
import { IDigitalOcean } from "../../../interfaces/file";
import { FileHelper } from "../../../helpars/file-helper";
import { IGenericResponse } from "../../../interfaces/common";
import QueryBuilder from "../../../helpars/queryBuilder";
import { UserSearchableFields } from "./user.constant";

const createAdmin = async (
  adminData: Admin,
  userData: User
): Promise<{ message: string }> => {
  await prisma.$transaction(async (transactionClient) => {
    userData.role = ENUM_USER_ROLE.ADMIN;

    if (!userData.password) {
      userData.password = config.pass.admin as string;
    }

    userData.password = await hashPassword(userData.password);

    const userCreation = await transactionClient.user.create({
      data: userData,
    });

    if (!userCreation) {
      throw new ApiError(httpStatus.BAD_REQUEST, `Failed to create User`);
    }

    const adminCreation = await transactionClient.admin.create({
      data: {
        ...adminData,
        userId: userCreation.id,
      },
    });

    if (!adminCreation) {
      throw new ApiError(httpStatus.BAD_REQUEST, `Failed to create Admin`);
    }
  });

  return { message: `Admin created successfully` };
};

const getOne = async (id: string): Promise<User | null> => {
  const result = await prisma.user.findUnique({
    where: {
      id,
    },
    include: {
      admin: true,
      deliveryman: true,
      driver: true,
      customer: true,
    },
  });

  return result;
};

const createDeliveryMan = async (
  req: Request
): Promise<{ message: string }> => {
  await prisma.$transaction(async (transactionClient) => {
    const { deliveryman, ...userData } = req?.body;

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
    }

    if (license && license?.length > 0) {
      uploadedlicenseFile = await FileHelper.uploadToDigitalOceanAWS(
        license[0]!
      );
    }

    if (company && company?.length > 0) {
      uploadedCompanyFile = await FileHelper.uploadToDigitalOceanAWS(
        company[0]!
      );
    }

    userData.role = ENUM_USER_ROLE.DELIVERYMAN;

    if (!userData.password) {
      userData.password = config.pass.deliveryman as string;
    }

    userData.password = await hashPassword(userData.password);
    const userCreation = await transactionClient.user.create({
      data: userData,
    });

    if (!userCreation) {
      throw new ApiError(httpStatus.BAD_REQUEST, `Failed to create User`);
    }

    const deliveryManCreation = await transactionClient.deliveryMan.create({
      data: {
        ...deliveryman,
        userId: userCreation.id,
        passportImg: uploadedPassportFile?.location,
        drivingLicense: uploadedlicenseFile?.location,
        companyLicense: uploadedCompanyFile?.location,
      },
    });

    if (!deliveryManCreation) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `Failed to create deliveryMan`
      );
    }
  });

  return { message: `deliveryMan created successfully` };
};

const createDriver = async (req: Request): Promise<{ message: string }> => {
  const { driver, ...userData } = req?.body;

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
  }

  if (license && license?.length > 0) {
    uploadedlicenseFile = await FileHelper.uploadToDigitalOceanAWS(license[0]!);
  }

  if (company && company?.length > 0) {
    uploadedCompanyFile = await FileHelper.uploadToDigitalOceanAWS(company[0]!);
  }

  await prisma.$transaction(async (transactionClient) => {
    userData.role = ENUM_USER_ROLE.DRIVER;

    if (!userData.password) {
      userData.password = config.pass.driver as string;
    }

    userData.password = await hashPassword(userData.password);
    const userCreation = await transactionClient.user.create({
      data: userData,
    });

    if (!userCreation) {
      throw new ApiError(httpStatus.BAD_REQUEST, `Failed to create User`);
    }

    const driverCreation = await transactionClient.driver.create({
      data: {
        ...driver,
        userId: userCreation.id,
        passportImg: uploadedPassportFile?.location,
        drivingLicense: uploadedlicenseFile?.location,
        companyLicense: uploadedCompanyFile?.location,
      },
    });

    if (!driverCreation) {
      throw new ApiError(httpStatus.BAD_REQUEST, `Failed to create Driver`);
    }
  });

  return { message: `Driver created successfully` };
};

const createCustomer = async (
  customerData: Customer,
  userData: User
): Promise<{ message: string }> => {
  await prisma.$transaction(async (transactionClient) => {
    userData.role = ENUM_USER_ROLE.CUSTOMER;

    if (!userData.password) {
      userData.password = config.pass.customer as string;
    }

    userData.password = await hashPassword(userData.password);

    const userCreation = await transactionClient.user.create({
      data: userData,
    });

    if (!userCreation) {
      throw new ApiError(httpStatus.BAD_REQUEST, `Failed to create User`);
    }

    const customerCreation = await transactionClient.customer.create({
      data: { ...customerData, userId: userCreation.id },
    });

    if (!customerCreation) {
      throw new ApiError(httpStatus.BAD_REQUEST, `Failed to create Customer`);
    }
  });

  return { message: `Customer created successfully` };
};

const getMe = async (
  user: JwtPayload | null
): Promise<Admin | DeliveryMan | Driver | Customer | null | any> => {
  if (!user?.id) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "User is not authenticated");
  }

  // Fetch the user along with their roles
  const isUserExist = await prisma.user.findUnique({
    where: { id: user.id },
    include: {
      admin: true,
      deliveryman: true,
      driver: true,
      customer: true,
    },
  });

  if (!isUserExist) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  let result;

  // Return the respective role details based on the user's role
  if (isUserExist.role === ENUM_USER_ROLE.ADMIN && isUserExist.admin) {
    result = await prisma.admin.findUnique({
      where: { id: isUserExist.admin.id },
    });
  } else if (
    isUserExist.role === ENUM_USER_ROLE.DELIVERYMAN &&
    isUserExist.deliveryman
  ) {
    result = await prisma.deliveryMan.findUnique({
      where: { id: isUserExist.deliveryman.id },
    });
  } else if (isUserExist.role === ENUM_USER_ROLE.DRIVER && isUserExist.driver) {
    result = await prisma.driver.findUnique({
      where: { id: isUserExist.driver.id },
    });
  } else if (
    isUserExist.role === ENUM_USER_ROLE.CUSTOMER &&
    isUserExist.customer
  ) {
    result = await prisma.customer.findUnique({
      where: { id: isUserExist.customer.id },
    });
  } else {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      "User role not recognized or role data missing"
    );
  }

  return {
    ...result,
    name: isUserExist?.username,
    email: isUserExist?.email,
    role: isUserExist?.role,
    avatar: isUserExist?.avatar,
  };
};

const hashPassword = async (password: string): Promise<string> => {
  const hashedPassword = await bcrypt.hash(
    password,
    Number(config?.bycrypt_salt_rounds!)
  );
  return hashedPassword;
};

const getAll = async (
  query: Record<string, any>
): Promise<IGenericResponse<User[]>> => {
  const queryBuilder = new QueryBuilder(prisma.user, query);
  const users = await queryBuilder
    .range()
    .search(UserSearchableFields)
    .rawFilter({
      role: {
        in: [ENUM_USER_ROLE.DELIVERYMAN, ENUM_USER_ROLE.DRIVER],
      },
    })
    .filter(["role"])
    .sort()
    .paginate()
    .fields()
    .include({
      admin: true,
      deliveryman: true,
      driver: true,
      customer: true,
    })
    .execute();

  const meta = await queryBuilder.countTotal();
  return { meta, data: users };
};

export const UserService = {
  createAdmin,
  createDeliveryMan,
  createDriver,
  createCustomer,
  getOne,
  getMe,
  getAll,
};
