import express from "express";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { RoomController } from "./room.controller";
import { RoomValidation } from "./room.validation";
import { FileHelper } from "../../../helpars/file-helper";
import textToJSONParser from "../../middlewares/textToJsonParser";

const router = express.Router();

router
  .route(`/`)
  .post(
    FileHelper.upload.fields([{ name: "img", maxCount: 1 }]),
    textToJSONParser,
    validateRequest(RoomValidation.create),
    auth(),
    RoomController.createOne
  )
  .get(auth(), RoomController.getAll);

router
  .route(`/image-to-link`)
  .post(
    FileHelper.upload.fields([{ name: "img", maxCount: 1 }]),
    textToJSONParser,
    auth(),
    RoomController.imageToLink
  );

router
  .route(`/:id`)
  .get(
    auth(),
    RoomController.getOne
  )
  .patch(
    FileHelper.upload.fields([{ name: "img", maxCount: 1 }]),
    textToJSONParser,
    validateRequest(RoomValidation.update),
    auth(),
    RoomController.updateOne
  )
  .delete(auth(), RoomController.deleteOne);

export const RoomRoutes = router;
