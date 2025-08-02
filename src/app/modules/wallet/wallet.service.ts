import {
  Currency,
  PaymentMethod,
  PaymentStatus,
  Transaction,
} from "@prisma/client";
import ApiError from "../../../errors/ApiErrors";
import stripe from "../../../helpars/stripe";
import prisma from "../../../shared/prisma";
import httpStatus from "http-status";

// const createStripeCustomerIfNeeded = async (userId: string, email: string) => {
//   const isCustomerExists = await prisma.customer.findUnique({
//     where: { userId: userId },
//   });

//   if (!isCustomerExists) {
//     throw new ApiError(httpStatus.NOT_FOUND, "customer not found");
//   }

//   if (isCustomerExists?.stripeCustomerId) {
//     return isCustomerExists.stripeCustomerId;
//   }

//   const customer = await stripe.customers.create({ email });

//   await prisma.customer.update({
//     where: { id: isCustomerExists?.id },
//     data: { stripeCustomerId: customer.id },
//   });

//   return customer.id;
// };

const topUpWallet = async (
  userId: string,
  amount: number,
  currency: Currency,
  billingAddress: any
): Promise<Transaction | null> => {
  const isCustomerExists = await prisma.customer.findUnique({
    where: { userId },
  });

  if (!isCustomerExists) throw new Error("customer not found.");

  const paymentIntent = await stripe.paymentIntents.create({
    amount: amount * 100,
    currency,
    payment_method_types: ["card"],
    metadata: {
      userId: isCustomerExists.id,
    },
  });

  if (paymentIntent.status === "requires_payment_method") {
    // Log transaction
    const transaction = await prisma.transaction.create({
      data: {
        userId,
        type: "topup",
        amount,
        currency,
        stripePaymentIntentId: paymentIntent.id,
        status: PaymentStatus.PROCESSING,
        billingAddress,
      },
    });

    return transaction;
  }

  return null;
};

const confirmTopupWallet = async (
  userId: string,
  transactionId: string,
  paymentMethodId: string
) => {
  const result = await prisma.$transaction(async (tx) => {
    const isTransactionExists = await tx.transaction.findFirst({
      where: { id: transactionId, userId },
    });

    if (!isTransactionExists) {
      throw new ApiError(httpStatus.NOT_FOUND, "transaction not found");
    }

    const isUserExists = await tx.user.findUnique({ where: { id: userId } });

    if (!isUserExists) {
      throw new ApiError(httpStatus.NOT_FOUND, "user not found");
    }

    const transactionUpdation = await tx.transaction.update({
      where: { id: transactionId },
      data: { paymentMethodId },
    });

    if (!transactionUpdation) {
      throw new ApiError(httpStatus.NOT_FOUND, "transaction not updated");
    }

    const userBalanceUpdation = await tx.user.update({
      where: { id: isUserExists?.id },
      data: {
        balance: isUserExists.balance + (transactionUpdation?.amount || 0),
      },
    });

    if (!userBalanceUpdation) {
      throw new ApiError(httpStatus.NOT_FOUND, "user balance is not updated");
    }

    return transactionUpdation;
  });

  return result;
};

const getWalletBalance = async (userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("User not found.");
  return user.balance;
};

const payFromWallet = async (
  userId: string,
  amount: number,
  currency: Currency
) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("User not found.");

  if (user.balance < amount) {
    throw new ApiError(httpStatus.PAYMENT_REQUIRED, "Insufficient balance");
  }

  // Deduct balance
  await prisma.user.update({
    where: { id: userId },
    data: { balance: { decrement: amount } },
  });

  // Log transaction
  await prisma.transaction.create({
    data: {
      userId,
      type: "payment",
      amount,
      currency,
      status: PaymentStatus.SUCCEEDED,
    },
  });

  return { success: true, newBalance: user.balance - amount };
};

export const WalletService = {
  // createStripeCustomerIfNeeded,
  getWalletBalance,
  payFromWallet,
  topUpWallet,
  confirmTopupWallet,
};
