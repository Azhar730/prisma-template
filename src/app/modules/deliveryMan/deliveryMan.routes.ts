import express from "express";
import auth from "../../middlewares/auth";
import { ENUM_USER_ROLE } from "../../../enum/user";
import { DeliveryManController } from "./deliveryMan.controller";
import textToJSONParser from "../../middlewares/textToJsonParser";
import { FileHelper } from "../../../helpars/file-helper";
const router = express.Router();

router
  .route("/")
  .get(
    auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
    DeliveryManController.getAll
  );

router
  .route("/:id")
  .get(
    auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
    DeliveryManController.getOne
  )
  .patch(
    auth(
      ENUM_USER_ROLE.ADMIN,
      ENUM_USER_ROLE.SUPER_ADMIN,
      ENUM_USER_ROLE.DELIVERYMAN
    ),
    FileHelper.upload.fields([
      {
        name: "passport",
        maxCount: 1,
      },
      {
        name: "license",
        maxCount: 1,
      },
      {
        name: "company",
        maxCount: 1,
      },
    ]),
    textToJSONParser,
    // validateRequest(AdminValidator.update),
    DeliveryManController.updateOne
  )
  .delete(
    // auth(ENUM_USER_ROLE.ADMIN),
    auth(ENUM_USER_ROLE.SUPER_ADMIN),
    DeliveryManController.deleteOne
  );

export const DeliveryManRouter = router;
