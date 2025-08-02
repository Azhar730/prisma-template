import express from "express";
import { ENUM_USER_ROLE } from "../../../enum/user";
import { FileHelper } from "../../../helpars/file-helper";
import auth from "../../middlewares/auth";
import textToJSONParser from "../../middlewares/textToJsonParser";
import { UserController } from "./user.controller";

const router = express.Router();

router.route(`/create-admin`).post(UserController.createAdmin);

router.route(`/create-deliveryman`).post(
  FileHelper.upload.fields([
    { name: "passport", maxCount: 1 },
    { name: "license", maxCount: 1 },
    { name: "company", maxCount: 1 },
  ]),
  textToJSONParser,
  UserController.createDeliveryMan
);

router.route(`/create-driver`).post(
  FileHelper.upload.fields([
    { name: "passport", maxCount: 1 },
    { name: "license", maxCount: 1 },
    { name: "company", maxCount: 1 },
  ]),
  textToJSONParser,
  UserController.createDriver
);

router.route(`/create-customer`).post(UserController.createCustomer);

router
  .route(`/get-me`)
  .get(
    auth(
      ENUM_USER_ROLE.ADMIN,
      ENUM_USER_ROLE.DELIVERYMAN,
      ENUM_USER_ROLE.DRIVER,
      ENUM_USER_ROLE.CUSTOMER
    ),
    UserController.getMe
  );

router.route(`/`).get(auth(ENUM_USER_ROLE.ADMIN), UserController.getAll);

router.route(`/:id`).get(UserController.getOne);

export const UserRouter = router;
