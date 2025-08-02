import express from "express";
import auth from "../../middlewares/auth";
import { ENUM_USER_ROLE } from "../../../enum/user";
import { DeliveryPriceController } from "./deliveryPrice.controller";
const router = express.Router();

router.route("/").post(
  auth(ENUM_USER_ROLE.ADMIN),
  // validateRequest(DeliveryPriceValidator.create),
  DeliveryPriceController.createOneOrUpdate
);

router
  .route("/:id")
  .get(DeliveryPriceController.getOne)
  .patch(
    auth(
      ENUM_USER_ROLE.ADMIN,
      ENUM_USER_ROLE.SUPER_ADMIN,
      ENUM_USER_ROLE.DRIVER,
      ENUM_USER_ROLE.DELIVERYMAN,
      ENUM_USER_ROLE.CUSTOMER
    ),
    // validateRequest(DeliveryPriceValidator.update),
    DeliveryPriceController.getOne
  );

export const DeliveryPriceRouter = router;
