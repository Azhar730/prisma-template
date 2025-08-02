import express from "express";
import { ENUM_USER_ROLE } from "../../../enum/user";
import auth from "../../middlewares/auth";
import { BookingController } from "./booking.controller";
const router = express.Router();

router
  .route("/")
  .post(
    auth(
      ENUM_USER_ROLE.ADMIN,
      ENUM_USER_ROLE.SUPER_ADMIN,
      ENUM_USER_ROLE.DRIVER,
      ENUM_USER_ROLE.CUSTOMER
    ),
    // validateRequest(BookingValidator.create),
    BookingController.createOne
  )
  .get(BookingController.getAll);

router
  .route(`/booking-confirm/:id`)
  .patch(
    auth(
      ENUM_USER_ROLE.ADMIN,
      ENUM_USER_ROLE.SUPER_ADMIN,
      ENUM_USER_ROLE.CUSTOMER
    ),
    BookingController.bookingCompleteWithPayment
  );

router
  .route(`/take-booking/:id`)
  .get(
    auth(
      ENUM_USER_ROLE.ADMIN,
      ENUM_USER_ROLE.SUPER_ADMIN,
      ENUM_USER_ROLE.DELIVERYMAN,
      ENUM_USER_ROLE.DRIVER
    ),
    BookingController.takeBookingByDriver
  );

router
  .route(`/find-nearby-deliverymans`)
  .get(auth(ENUM_USER_ROLE.CUSTOMER), BookingController.findNearbyDeliveryman);

router
  .route(`/customer`)
  .get(
    auth(
      ENUM_USER_ROLE.ADMIN,
      ENUM_USER_ROLE.SUPER_ADMIN,
      ENUM_USER_ROLE.DRIVER,
      ENUM_USER_ROLE.CUSTOMER
    ),
    BookingController.getAllForCustomer
  );

router
  .route(`/driver`)
  .get(
    auth(
      ENUM_USER_ROLE.ADMIN,
      ENUM_USER_ROLE.SUPER_ADMIN,
      ENUM_USER_ROLE.DRIVER,
      ENUM_USER_ROLE.DRIVER
    ),
    BookingController.getAllForDriver
  );

router
  .route(`/deliveryman`)
  .get(
    auth(
      ENUM_USER_ROLE.ADMIN,
      ENUM_USER_ROLE.SUPER_ADMIN,
      ENUM_USER_ROLE.DELIVERYMAN,
      ENUM_USER_ROLE.DRIVER
    ),
    BookingController.getAllForDeliveryMan
  );

router
  .route("/:id")
  .get(BookingController.getOne)
  .patch(
    auth(
      ENUM_USER_ROLE.ADMIN,
      ENUM_USER_ROLE.SUPER_ADMIN,
      ENUM_USER_ROLE.DRIVER,
      ENUM_USER_ROLE.CUSTOMER
    ),
    // validateRequest(BookingValidator.update),
    BookingController.updateOne
  )
  .delete(
    auth(
      ENUM_USER_ROLE.ADMIN,
      ENUM_USER_ROLE.SUPER_ADMIN,
      ENUM_USER_ROLE.DRIVER,
      ENUM_USER_ROLE.CUSTOMER
    ),
    BookingController.deleteOne
  );

export const BookingRouter = router;
