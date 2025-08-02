import { DeliveryOption, DeliveryType } from "@prisma/client";
import prisma from "../../../shared/prisma";

const allowedDeliveryOptions: Record<DeliveryType, DeliveryOption[]> = {
  [DeliveryType.TOW_TRUCK]: [
    DeliveryOption.NOW,
    DeliveryOption.MIN_30,
    DeliveryOption.MIN_10,
  ],
  [DeliveryType.DELIVERYMAN]: [
    DeliveryOption.REGULAR,
    DeliveryOption.EMERGENCY,
  ],
};

export function validateDeliveryOption(
  type: DeliveryType,
  option: DeliveryOption
): boolean {
  return allowedDeliveryOptions[type].includes(option);
}

export async function generateBookingRef(): Promise<string> {
  const getPrev = await prisma.booking.findFirst({
    select: { bookingRef: true },
    orderBy: { createdAt: "desc" },
  });

  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const currentDate = `${year}${month}${day}`;

  let newSequence = 1;

  if (getPrev && getPrev.bookingRef) {
    const prevDate = getPrev.bookingRef.substring(2, 10);
    const prevSequence = parseInt(getPrev.bookingRef.substring(10, 12), 10);

    if (prevDate === currentDate) {
      newSequence = prevSequence + 1;
    }
  }

  const sequenceStr = String(newSequence).padStart(2, "0");

  return `VROOMZ${currentDate}${sequenceStr}`;
}

// Function to calculate distance between two points using a more accurate method
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  // Convert coordinates to radians
  const toRad = (value: number) => (value * Math.PI) / 180;
  const R = 6371; // Earth's radius in kilometers

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const lat1Rad = toRad(lat1);
  const lat2Rad = toRad(lat2);

  // Vincenty formula - more accurate for all distances
  const a =
    Math.pow(Math.cos(lat2Rad) * Math.sin(dLon), 2) +
    Math.pow(
      Math.cos(lat1Rad) * Math.sin(lat2Rad) -
        Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLon),
      2
    );
  const b =
    Math.sin(lat1Rad) * Math.sin(lat2Rad) +
    Math.cos(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLon);
  const angle = Math.atan2(Math.sqrt(a), b);

  // Add 10% to account for road routes vs direct distance
  const directDistance = R * angle;
  const roadDistance = directDistance * 1.1; // Adding 10% for real-world road routes

  return Number(roadDistance.toFixed(2));
};
