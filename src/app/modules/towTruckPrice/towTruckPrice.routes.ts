import express from "express";
import auth from "../../middlewares/auth";
import { ENUM_USER_ROLE } from "../../../enum/user";
import { TowTruckPriceController } from "./towTruckPrice.controller";
const router = express.Router();

router.route("/").post(
  auth(ENUM_USER_ROLE.ADMIN),
  // validateRequest(TowTruckPriceValidator.create),
  TowTruckPriceController.createOneOrUpdate
);

router
  .route("/:id")
  .get(TowTruckPriceController.getOne)
  .patch(
    auth(
      ENUM_USER_ROLE.ADMIN,
      ENUM_USER_ROLE.SUPER_ADMIN,
      ENUM_USER_ROLE.DRIVER,
      ENUM_USER_ROLE.DELIVERYMAN,
      ENUM_USER_ROLE.CUSTOMER
    ),
    // validateRequest(TowTruckPriceValidator.update),
    TowTruckPriceController.getOne
  );

export const TowTruckPriceRouter = router;
