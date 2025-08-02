import express from "express";
import validateRequest from "../../middlewares/validateRequest";
import auth from "../../middlewares/auth";
import { ENUM_USER_ROLE } from "../../../enum/user";
import { WalletController } from "./wallet.controller";
const router = express.Router();

// router.route("/stripe-customer").post(
//   auth(ENUM_USER_ROLE.CUSTOMER),
//   // validateRequest(WalletValidator.create),
//   WalletController.createStripeCustomerIfNeeded
// );

router
  .route(`/topup-wallet`)
  .post(auth(ENUM_USER_ROLE.CUSTOMER), WalletController.topUpWallet);

router
  .route(`/confirm-topup-wallet/:id`)
  .post(auth(ENUM_USER_ROLE.CUSTOMER), WalletController.confirmTopupWallet);

router
  .route(`/get-balance`)
  .get(auth(ENUM_USER_ROLE.CUSTOMER), WalletController.getWalletBalance);

router.route(`/pay-from-wallet`).post(WalletController.payFromWallet);

export const WalletRouter = router;
