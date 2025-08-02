import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { WalletService } from "./wallet.service";

// const createStripeCustomerIfNeeded = catchAsync(
//   async (req: Request, res: Response) => {
//     const user: any = req?.user;
//     const result = await WalletService.createStripeCustomerIfNeeded(
//       user?.id,
//       req?.body?.email
//     );
//     sendResponse(res, {
//       statusCode: httpStatus.OK,
//       success: true,
//       message: "Stripe Customer Added Successfully!",
//       data: result,
//     });
//   }
// );

const getWalletBalance = catchAsync(async (req: Request, res: Response) => {
  const user: any = req?.user;
  const result = await WalletService.getWalletBalance(user?.id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Wallet Balance Found successfully!",
    data: result,
  });
});

const payFromWallet = catchAsync(async (req: Request, res: Response) => {
  const user: any = req?.user;
  const result = await WalletService.payFromWallet(
    user?.id,
    req?.body?.amount,
    req?.body?.currency
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Paid From Wallet successfully!",
    data: result,
  });
});

const topUpWallet = catchAsync(async (req: Request, res: Response) => {
  const user: any = req?.user;
  const data = req?.body;
  const result = await WalletService.topUpWallet(
    user?.id,
    data?.amount,
    data?.currency,
    data?.billingAddress
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "topup created successfully!",
    data: result,
  });
});

const confirmTopupWallet = catchAsync(async (req: Request, res: Response) => {
  const user: any = req?.user;
  const result = await WalletService.confirmTopupWallet(
    user?.id,
    req?.params?.id,
    req?.body?.paymentMethodId
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "topup and user balance updated successfully!",
    data: result,
  });
});

export const WalletController = {
  getWalletBalance,
  payFromWallet,
  topUpWallet,
  confirmTopupWallet,
};
