import {
    PutObjectCommand,
    DeleteObjectCommand
} from "@aws-sdk/client-s3";

import { s3Client, bucketName } from "../lib/storage";
import { publicUrl } from "../lib/storage";
import { randomUUID } from "node:crypto";
import { AppError } from "../utils/appError";
import { StatusCodes } from "http-status-codes";
import { ALLOWED_MIME_TYPES, FILE_TYPE_EXTENSIONS, MAX_FILE_SIZE } from "../utils/constant";


export const uploadFile = async (
    file: Buffer,
    contentType: string,
    folder: "categories" | "products"
) => {
    if (!ALLOWED_MIME_TYPES.includes(contentType)) {
        throw new AppError(`File type ${contentType} is not allowed.`, StatusCodes.BAD_REQUEST);
    }

    if (file.length > MAX_FILE_SIZE) {
        throw new AppError(`File size exceeds the maximum limit of 5MB.`, StatusCodes.BAD_REQUEST);
    }

    const fileExtension = FILE_TYPE_EXTENSIONS[contentType];
    const fileName = `${folder}/${randomUUID()}.${fileExtension}`;

    await s3Client.send(
        new PutObjectCommand({
            Bucket: bucketName,
            Key: fileName,
            Body: file,
            ContentType: contentType,
        })
    );

    const url = `${publicUrl.replace(/\/$/, "")}/${fileName}`;

    return {
        url,
        fileName,
    };
}

export const deleteFile = async (fileName: string) => {
    await s3Client.send(
        new DeleteObjectCommand({
            Bucket: bucketName,
            Key: fileName,
        })
    );
}