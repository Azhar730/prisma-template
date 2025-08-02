import {
  Booking,
  BookingStatus,
  Currency,
  DeliveryType,
  DiscountType,
  ReqStatus,
  Role,
  ShippingAddress,
} from "@prisma/client";
import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import QueryBuilder from "../../../helpars/queryBuilder";
import { IGenericResponse } from "../../../interfaces/common";
import prisma from "../../../shared/prisma";
import { WalletService } from "../wallet/wallet.service";
import { BookingSearchableFields } from "./booking.constant";
import {
  calculateDistance,
  generateBookingRef,
  validateDeliveryOption,
} from "./booking.utils";

const createOne = async (
  bookingData: Booking,
  pickupLocationAddr: ShippingAddress,
  shippingAddr: ShippingAddress,
  user: any
): Promise<Booking | null> => {
  return await prisma.$transaction(async (tx) => {
    const customer = await tx.customer.findUnique({
      where: { userId: user?.id },
    });

    if (!customer) {
      throw new ApiError(
        httpStatus.FORBIDDEN,
        "You are not authorized to create a booking"
      );
    }

    if (
      !validateDeliveryOption(
        bookingData?.deliveryType,
        bookingData?.deliveryOption
      )
    ) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Invalid delivery option for selected delivery type"
      );
    }

    const shippingAddress = await tx.shippingAddress.create({
      data: { ...shippingAddr, userId: user.id },
    });

    if (!shippingAddress) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Failed to create shipping address"
      );
    }

    const pickupLocation = await tx.shippingAddress.create({
      data: { ...pickupLocationAddr, userId: user?.id },
    });

    if (!pickupLocation) {
      throw new ApiError(
        httpStatus.NOT_FOUND,
        "Failed to create pickup location"
      );
    }

    let couponId: string | undefined, finalPrice: number | undefined;
    if (bookingData?.couponId) {
      const coupon = await tx.coupon.findUnique({
        where: { code: bookingData.couponId },
      });

      if (!coupon) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          "Coupon not found or expired"
        );
      }

      if (coupon) {
        couponId = coupon.id;

        if (coupon.discountType === DiscountType.PERCENTAGE) {
          bookingData.finalPrice =
            bookingData.price - (bookingData.price * coupon.discount) / 100;
        } else if (coupon.discountType === DiscountType.FIXED) {
          bookingData.finalPrice = bookingData.price - coupon.discount;
        }
        finalPrice = Math.max(finalPrice!, 0);
      }

      couponId = coupon.id;
    } else {
      bookingData.finalPrice = bookingData?.price;
    }

    const category = await tx.category.findUnique({
      where: { id: bookingData?.categoryId! },
    });

    if (!category) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Category not found");
    }

    const bookingRef = await generateBookingRef();
    if (!bookingRef) {
      throw new ApiError(
        httpStatus.INTERNAL_SERVER_ERROR,
        "Failed to generate booking reference"
      );
    }

    const preparedBookingData = {
      ...bookingData,
      customerId: customer.id,
      pickupLocationId: pickupLocation?.id,
      shippingAddressId: shippingAddress?.id,
      bookingRef,
      ...(couponId ? { couponId } : {}),
    };

    const booking = await tx.booking.create({
      data: preparedBookingData,
    });

    if (!booking) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Failed to create booking");
    }

    // if (booking?.customerId) {
    //   const isUserExists = await prisma.user.findUnique({
    //     where: { id: customer?.userId },
    //   });

    //   if (!isUserExists) {
    //     throw new ApiError(httpStatus.NOT_FOUND, `user not found`);
    //   }

    //   if (isUserExists?.fcmToken) {
    //     await notificationService.sendNotification(
    //       isUserExists?.fcmToken,
    //       {
    //         title: "New Parcel With Cash Payment Requested For You",
    //         body: `You have received a new parcel request with cash payment. Sender has confirmed cash payment of ${booking.finalPrice} for order #${booking?.bookingRef}. Please collect the payment upon delivery.`,
    //         type: NotificationType.PARCEL_UPDATE,
    //         data: JSON.stringify({
    //           bookingId: booking?.id,
    //           amount: booking?.finalPrice,
    //           paymentMethod: PaymentMethod.CASH,
    //         }),
    //         targetId: booking?.id,
    //         slug: "cash-payment",
    //       },
    //       booking?.deliveryManId! || booking?.driverId!
    //     );
    //   }
    // }

    return booking;
  });
};

const bookingCompleteWithPayment = async (
  user: any,
  bookingId: string
): Promise<Booking | null> => {
  const isUserExists = await prisma.user?.findUnique({
    where: { id: user?.id },
  });

  if (!isUserExists) {
    throw new ApiError(httpStatus.NOT_FOUND, "user not found");
  }

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      customer: true,
      driver: true,
    },
  });

  if (!booking) {
    throw new ApiError(httpStatus.NOT_FOUND, "Booking not found");
  }

  if (booking.status !== BookingStatus.PENDING) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Booking is already completed or canceled"
    );
  }

  return await prisma.$transaction(async (tx) => {
    // await tx.payment.update({
    //   where: { id: booking.paymentId! },
    //   data: { status: PaymentStatus.SUCCEEDED, paymentMethodId },
    // });

    const payForBoooking = await WalletService.payFromWallet(
      isUserExists?.id,
      booking?.finalPrice,
      Currency.AED
    );

    if (!payForBoooking) {
      throw new ApiError(
        httpStatus.PAYMENT_REQUIRED,
        "payment is required for this booking"
      );
    }

    const updateBookingStatus = await tx.booking.update({
      where: { id: booking.id },
      data: { status: BookingStatus.PENDING, isPaid: true },
      include: {
        category: true,
        shippingAddress: true,
        customer: true,
        coupon: true,
      },
    });

    if (!updateBookingStatus) {
      throw new ApiError(
        httpStatus.INTERNAL_SERVER_ERROR,
        "Failed to update booking status"
      );
    }

    return updateBookingStatus;
  });
};

const takeBookingByDriver = (
  bookingId: string,
  user: any
): Promise<Booking> => {
  return prisma.$transaction(async (tx) => {
    const isBoookingExists = await tx.booking.findUnique({
      where: { id: bookingId },
    });

    const isUserExists = await tx.user.findUnique({
      where: { id: user?.id },
      include: { admin: true, deliveryman: true, driver: true },
    });

    if (!isUserExists)
      throw new ApiError(httpStatus.NOT_FOUND, "User not found");

    if (!isBoookingExists)
      throw new ApiError(httpStatus.NOT_FOUND, "Booking not found");

    let booking;
    if (
      isBoookingExists.deliveryType === DeliveryType.TOW_TRUCK &&
      isUserExists.role !== Role.DELIVERYMAN
    ) {
      booking = await tx.booking.update({
        where: { id: bookingId },
        data: {
          driverId: isUserExists.driver?.id,
          status: BookingStatus.IN_PROGRESS,
          reqStatus: ReqStatus.ACCEPT,
        },
      });
    } else if (
      isBoookingExists.deliveryType === DeliveryType.DELIVERYMAN &&
      isUserExists.role !== Role.DRIVER
    ) {
      booking = await tx.booking.update({
        where: { id: bookingId },
        data: {
          deliveryManId: isUserExists.deliveryman?.id,
          status: BookingStatus.IN_PROGRESS,
          reqStatus: ReqStatus.ACCEPT,
        },
      });
    }

    if (!booking) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Failed to take booking");
    }

    return booking;
  });
};

const cancelBookingByDriver = async (
  bookingId: string,
  user: any
): Promise<Booking> => {
  const isBoookingExists = await prisma.booking.findUnique({
    where: { id: bookingId },
  });

  const isUserExists = await prisma.user.findUnique({
    where: { id: user?.id },
    include: { admin: true, deliveryman: true, driver: true },
  });

  if (!isUserExists) throw new ApiError(httpStatus.NOT_FOUND, "User not found");

  if (!isBoookingExists)
    throw new ApiError(httpStatus.NOT_FOUND, "Booking not found");

  const booking = await prisma.booking.update({
    where: { id: bookingId },
    data: {
      driverId: null,
      deliveryManId: null,
      status: BookingStatus.PENDING,
    },
    include: {
      customer: true,
    },
  });

  if (!booking) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Failed to cancel booking");
  }

  return booking;
};

const cancelBookingByCustomer = async (
  bookingId: string,
  user: any
): Promise<Booking> => {
  const isBoookingExists = await prisma.booking.findUnique({
    where: { id: bookingId },
  });

  const isUserExists = await prisma.user.findUnique({
    where: { id: user?.id },
    include: { admin: true, deliveryman: true, driver: true },
  });

  if (!isUserExists) throw new ApiError(httpStatus.NOT_FOUND, "User not found");

  if (!isBoookingExists)
    throw new ApiError(httpStatus.NOT_FOUND, "Booking not found");

  const booking = await prisma.booking.update({
    where: { id: bookingId },
    data: {
      status: BookingStatus.CANCELLED,
    },
    include: {
      customer: true,
    },
  });

  return booking;
};

//find nearby couriers
export const findNearbyDeliveryman = async (
  pickupLat: number,
  pickupLng: number,
  _unusedPickupLat: number,
  _unusedPickupLng: number,
  dropoffLat: number,
  dropoffLng: number,
  options: {
    page?: number;
    limit?: number;
    sortBy?: "distance" | "price";
    sortOrder?: "asc" | "desc";
    maxDistance?: number;
  } = {}
) => {
  const {
    page = 1,
    limit = 10,
    sortBy = "distance",
    sortOrder = "asc",
    maxDistance = 15,
  } = options;

  const deliveryDistance = calculateDistance(
    pickupLat,
    pickupLng,
    dropoffLat,
    dropoffLng
  );

  const busyCourierIds = (
    await prisma.booking.findMany({
      where: {
        status: "IN_PROGRESS",
        paymentStatus: { in: ["PENDING", "SUCCEEDED", "REQUIRES_CAPTURE"] },
      },
      select: {
        deliveryManId: true,
      },
    })
  )
    .map((b) => b.deliveryManId)
    .filter((id): id is string => !!id);

  console.log(`see busy courier ids`, busyCourierIds);

  const availableCouriers = await prisma.user.findMany({
    where: {
      role: "DELIVERYMAN",
      status: "AVAILABLE",
      isLocationOn: true,
      lat: { not: null },
      lng: { not: null },
      id: { notIn: busyCourierIds },
    },
    // select: {
    //   id: true,
    //   username: true,
    //   email: true,
    //   lat: true,
    //   lng: true,
    //   balance: true,
    // },
  });

  console.log(`available couriers`, availableCouriers);

  const filtered = (
    await Promise.all(
      availableCouriers.map(async (courier) => {
        const distance = calculateDistance(
          pickupLat,
          pickupLng,
          courier.lat!,
          courier.lng!
        );

        if (distance > maxDistance) return null;

        const pricing = await prisma.deliveryPrice.findFirst();

        const pricePerKm =
          pricing?.pricePer40KM ??
          pricing?.emergencyPrice ??
          pricing?.regularLongDistance ??
          0;

        const deliveryPrice = parseFloat(
          (deliveryDistance * pricePerKm).toFixed(2)
        );

        return {
          id: courier.id,
          email: courier.email,
          username: courier.username,
          lat: courier.lat,
          lng: courier.lng,
          distance: parseFloat(distance.toFixed(2)),
          deliveryDistance,
          deliveryPrice,
          totalPrice: deliveryPrice,
        };
      })
    )
  ).filter((c) => c !== null) as any[];

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "price") {
      return sortOrder === "asc"
        ? a.totalPrice - b.totalPrice
        : b.totalPrice - a.totalPrice;
    } else {
      return sortOrder === "asc"
        ? a.distance - b.distance
        : b.distance - a.distance;
    }
  });

  const total = sorted.length;
  const totalPages = Math.ceil(total / limit);
  const paginated = sorted.slice((page - 1) * limit, page * limit);

  return {
    data: paginated,
    meta: {
      page,
      limit,
      total,
      totalPages,
    },
  };
};

const getAll = async (
  query: Record<string, any>
): Promise<IGenericResponse<Booking[]>> => {
  const populateFields = query.populate
    ? query.populate
        .split(",")
        // @ts-expect-error error
        .reduce((acc: Record<string, boolean>, field) => {
          acc[field] = true;
          return acc;
        }, {})
    : {};

  const queryBuilder = new QueryBuilder(prisma.booking, query);
  const bookings = await queryBuilder
    .range()
    .search(BookingSearchableFields)
    .filter(["deliveryType", "deliveryOption", "status"], ["isPaid"])
    .sort()
    .paginate()
    .fields()
    .include({
      pickupLocation: true,
      shippingAddress: true,
    })
    .populate(populateFields)
    .execute();

  const meta = await queryBuilder.countTotal();
  return { meta, data: bookings };
};

const getAllForCustomer = async (
  query: Record<string, any>,
  user: any
): Promise<IGenericResponse<Booking[]>> => {
  const customer = await prisma.customer.findUnique({
    where: { userId: user?.id },
  });

  if (!customer) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      "You are not authorized to see booking as a customer"
    );
  }

  const queryBuilder = new QueryBuilder(prisma.booking, query);
  const rawFilter = { customerId: customer.id };
  const bookings = await queryBuilder
    .rawFilter(rawFilter)
    .range()
    .search(BookingSearchableFields)
    .filter()
    .sort()
    .paginate()
    .fields()
    .execute();

  const meta = await queryBuilder.countTotal();
  return { meta, data: bookings };
};

const getAllForDriver = async (
  query: Record<string, any>,
  user: any
): Promise<IGenericResponse<Booking[]>> => {
  const driver = await prisma.driver.findUnique({
    where: { userId: user?.id },
  });

  if (!driver) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      "You are not authorized to see booking as a driver"
    );
  }

  const queryBuilder = new QueryBuilder(prisma.booking, query);
  const rawFilter = { driverId: driver.id };
  const bookings = await queryBuilder
    .rawFilter(rawFilter)
    .range()
    .search(BookingSearchableFields)
    .filter()
    .sort()
    .paginate()
    .fields()
    .execute();

  const meta = await queryBuilder.countTotal();
  return { meta, data: bookings };
};

const getAllForDeliveryMan = async (
  query: Record<string, any>,
  user: any
): Promise<IGenericResponse<Booking[]>> => {
  const deliveryman = await prisma.deliveryMan.findUnique({
    where: { userId: user?.id },
  });

  if (!deliveryman) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      "You are not authorized to see booking as a partner"
    );
  }

  const queryBuilder = new QueryBuilder(prisma.booking, query);
  const rawFilter = { deliveryManId: deliveryman.id };
  const bookings = await queryBuilder
    .rawFilter(rawFilter)
    .range()
    .search(BookingSearchableFields)
    .filter()
    .sort()
    .paginate()
    .fields()
    .execute();

  const meta = await queryBuilder.countTotal();
  return { meta, data: bookings };
};

const getOne = async (id: string): Promise<Booking | null> => {
  const result = await prisma.booking.findUnique({
    where: { id },
    include: {
      customer: true,
      driver: true,
      deliveryMan: true,
    },
  });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "booking not found");
  }

  return result;
};

const updateOne = async (
  id: string,
  payload: Partial<Booking>
): Promise<Booking> => {
  const isExists = await getOne(id);

  const result = await prisma.booking.update({
    where: { id: isExists?.id },
    data: payload,
  });
  return result;
};

const deleteOne = async (id: string): Promise<Booking> => {
  const isExists = await getOne(id);

  const result = await prisma.booking.delete({
    where: { id: isExists?.id },
  });
  return result;
};

export const BookingService = {
  createOne,
  updateOne,
  deleteOne,
  getAll,
  getOne,
  getAllForCustomer,
  getAllForDriver,
  getAllForDeliveryMan,
  bookingCompleteWithPayment,
  takeBookingByDriver,
  cancelBookingByDriver,
  cancelBookingByCustomer,
  findNearbyDeliveryman,
};
