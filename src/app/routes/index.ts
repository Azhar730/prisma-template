import express from "express";
import { UserRouter } from "../modules/user/user.routes";
import { ReviewRouter } from "../modules/review/review.routes";
import { DriverRouter } from "../modules/driver/driver.routes";
import { CustomerRouter } from "../modules/customer/customer.routes";
import { BookingRouter } from "../modules/booking/booking.routes";
import { AdminRouter } from "../modules/admin/admin.routes";
import { AuthRouter } from "../modules/auth/auth.router";
import { DeliveryManRouter } from "../modules/deliveryMan/deliveryMan.routes";
import { CouponRouter } from "../modules/coupon/coupon.routes";
import { CategoryRouter } from "../modules/category/category.routes";
import { ComplaintRouter } from "../modules/complaint/complaint.routes";
import { RoomRoutes } from "../modules/room/room.routes";
import { WalletRouter } from "../modules/wallet/wallet.routes";
import { DeliveryPriceRouter } from "../modules/deliveryPrice/deliveryPrice.routes";
import { TowTruckPriceRouter } from "../modules/towTruckPrice/towTruckPrice.routes";
const router = express.Router();

const moduleRoutes: { path: string; route: any }[] = [
  {
    path: "/auth",
    route: AuthRouter,
  },
  {
    path: "/admins",
    route: AdminRouter,
  },
  {
    path: "/deliverymans",
    route: DeliveryManRouter,
  },
  {
    path: "/bookings",
    route: BookingRouter,
  },
  {
    path: "/rooms",
    route: RoomRoutes,
  },
  {
    path: "/customers",
    route: CustomerRouter,
  },
  {
    path: "/drivers",
    route: DriverRouter,
  },
  {
    path: "/reviews",
    route: ReviewRouter,
  },
  {
    path: "/users",
    route: UserRouter,
  },
  {
    path: "/coupons",
    route: CouponRouter,
  },
  {
    path: "/categories",
    route: CategoryRouter,
  },
  {
    path: "/complaints",
    route: ComplaintRouter,
  },
  {
    path: "/wallets",
    route: WalletRouter,
  },
  {
    path: "/delivery-price",
    route: DeliveryPriceRouter,
  },
  {
    path: "/towtruck-price",
    route: TowTruckPriceRouter,
  },
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));
export default router;
