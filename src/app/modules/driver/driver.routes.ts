import express from "express";
import validateRequest from "../../middlewares/validateRequest";
import { DriverController } from "./driver.controller";
import { DriverValidator } from "./driver.validation";
import auth from "../../middlewares/auth";
import { ENUM_USER_ROLE } from "../../../enum/user";
import { FileHelper } from "../../../helpars/file-helper";
import textToJSONParser from "../../middlewares/textToJsonParser";
const router = express.Router();

router.route("/").get(
  // auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
  DriverController.getAll
);

router
  .route("/:id")
  .get(
    auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
    DriverController.getOne
  )
  .patch(
    // validateRequest(DriverValidator.update),
    // auth(
    //   ENUM_USER_ROLE.ADMIN,
    //   ENUM_USER_ROLE.SUPER_ADMIN,
    //   ENUM_USER_ROLE.DRIVER
    // ),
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
    DriverController.updateOne
  )
  .delete(
    auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
    DriverController.deleteOne
  );

export const DriverRouter = router;
