import { Request, Response, NextFunction } from "express";
import { response } from "../utils/response";
import { StatusCodes } from "http-status-codes";
import { AppError } from "../utils/appError";
import { JsonWebTokenError } from "jsonwebtoken";
import multer from "multer";
import { formatFileSize } from "../utils/file";
import { MAX_FILE_SIZE } from "../utils/constant";

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.error(err);

  if (err instanceof AppError) {
    return response.error(
      res,
      err.message,
      err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR,
      err.error,
    );
  }

  if (err instanceof JsonWebTokenError) {
    return response.error(
      res,
      "Unauthorized",
      StatusCodes.UNAUTHORIZED,
      "Unauthorized due to invalid token (" + err.message + ")",
    );
  }

  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      const maxSize = formatFileSize(MAX_FILE_SIZE);
      return response.error(
        res,
        "File size exceeds the maximum limit.",
        StatusCodes.BAD_REQUEST,
        `File size exceeds the maximum limit of ${maxSize}.`,
      );
    }
  }


  return response.error(
    res,
    err.message || "Internal Server Error",
    err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR,
    err.error,
  );
};
