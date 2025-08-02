import httpStatus from "http-status";
import prisma from "../../../shared/prisma";
import ApiError from "../../../errors/ApiErrors";
import { Request } from "express";
import { IDigitalOcean } from "../../../interfaces/file";
import { FileHelper } from "../../../helpars/file-helper";

const createOne = async (req: Request) => {
  const data = req?.body;
  const user = req?.user as any;
  const files = req.files as Partial<Record<string, Express.Multer.File[]>>;
  const images = files?.img as Express.Multer.File[];

  let uploadedFile: IDigitalOcean | null = null;

  if (images && images?.length > 0) {
    uploadedFile = await FileHelper.uploadToDigitalOceanAWS(images[0]!);
  }

  const result = await prisma.room.create({
    data: {
      ...data,
      img: uploadedFile?.location!,
      creatorId: user?.id,
      participants: {
        create: {
          userId: user?.id, // Add the creator as the first participant
        },
      },
    },
    include: {
      participants: true,
    },
  });

  if (!result) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Room not created");
  }

  return result;
};

const getAll = async () => {
  const result = await prisma.room.findMany({
    include: {
      participants: {
        include: {
          user: {
            select: {
              avatar: true,
            },
          },
        },
      },
    },
  });

  if (result.length === 0) {
    return { message: "No Room found" };
  }

  const RoomsWithParticipantDetails = result.map((room) => ({
    ...room,
    participants: room?.participants?.map((participant) => ({
      ...participant,
    })),
    participantCount: room?.participants?.length,
  }));

  return RoomsWithParticipantDetails;
};

const getOne = async (roomId: string) => {
  const result = await prisma.room.findUnique({
    where: {
      id: roomId,
    },
    include: {
      participants: true,
      chat: true,
    },
  });

  console.log(`see result`, result);

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "Room not found");
  }

  return result;
};

const updateOne = async (req: Request) => {
  const data = req?.body;
  const user = req?.user as any;
  const files = req.files as Partial<Record<string, Express.Multer.File[]>>;
  const images = files?.img as Express.Multer.File[];

  const isExists = await prisma.room.findUnique({
    where: { id: req?.params?.id },
  });

  if (!isExists) {
    throw new ApiError(httpStatus.NOT_FOUND, "Room not found!");
  }

  let uploadedFile: IDigitalOcean | null = null;

  if (images && images?.length > 0) {
    uploadedFile = await FileHelper.uploadToDigitalOceanAWS(images[0]!);
    if (uploadedFile?.location) {
      // await FileHelper.deleteFromDigitalOceanAWS();
    }
  }

  const result = await prisma.room.update({
    where: {
      id: isExists?.id,
      creatorId: user?.id,
    },
    data: {
      ...data,
      img: uploadedFile?.location!,
    },
    include: {
      participants: true,
      chat: true,
    },
  });

  if (!result) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Room not updated");
  }

  return result;
};

const deleteOne = async (userId: string, roomId: string) => {
  try {
    const deletedItem = await prisma.$transaction(async (prisma) => {
      // Step 1: Delete all related chats
      await prisma.chat.deleteMany({
        where: { roomId: roomId },
      });

      // Step 2: Delete all related room participants
      await prisma.roomUser.deleteMany({
        where: { roomId: roomId },
      });

      // Step 3: Delete the room (Room)
      const deletedRoom = await prisma.room.delete({
        where: {
          id: roomId,
          creatorId: userId,
        },
      });

      // if (deletedRoom) {
      //   await FileHelper.deleteFromDigitalOceanAWS(deletedRoom?.img!);
      // }

      if (!deletedRoom) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          "Room not found or you are not the creator"
        );
      }

      return deletedRoom;
    });

    return deletedItem;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Failed to delete Room and related data"
    );
  }
};

export const RoomService = {
  createOne,
  getAll,
  getOne,
  updateOne,
  deleteOne,
};
