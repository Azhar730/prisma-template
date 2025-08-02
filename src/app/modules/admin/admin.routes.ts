import express from "express";
import validateRequest from "../../middlewares/validateRequest";
import { AdminController } from "./admin.controller";
import { AdminValidator } from "./admin.validation";
import auth from "../../middlewares/auth";
import { ENUM_USER_ROLE } from "../../../enum/user";
import textToJSONParser from "../../middlewares/textToJsonParser";
import { FileHelper } from "../../../helpars/file-helper";
const router = express.Router();

router
  .route("/")
  .get(
    auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
    AdminController.getAll
  );

router
  .route("/:id")
  .get(
    auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
    AdminController.getOne
  )
  .patch(
    auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
    FileHelper.upload.fields([{ name: "avatar", maxCount: 1 }]),
    textToJSONParser,
    // validateRequest(AdminValidator.update),
    AdminController.updateOne
  )
  .delete(
    // auth(ENUM_USER_ROLE.ADMIN),
    auth(ENUM_USER_ROLE.SUPER_ADMIN),
    AdminController.deleteOne
  );

export const AdminRouter = router;
