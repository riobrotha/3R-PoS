import {
    PutObjectCommand,
    DeleteObjectCommand,
    HeadObjectCommand
} from "@aws-sdk/client-s3";

import { s3Client, bucketName, publicUrl } from "../lib/storage";
import { randomUUID } from "node:crypto";
import { AppError } from "../utils/appError";
import { StatusCodes } from "http-status-codes";
import { fileTypeFromBuffer } from "file-type";
import { ALLOWED_MIME_TYPES, FILE_TYPE_EXTENSIONS, MAX_FILE_SIZE } from "../utils/constant";
import { formatFileSize } from "../utils/file";


const validateFile = async (
    file: Buffer,
    contentType: string
) => {
    if (!file || file.length === 0) {
        throw new AppError(
            'No file provided.', 
            StatusCodes.BAD_REQUEST, 
            'Please provide a file to upload.'
        );
    }

    if (file.length > MAX_FILE_SIZE) {
        const maxSize = formatFileSize(MAX_FILE_SIZE);
        throw new AppError(
            `File size exceeds the maximum limit.`, 
            StatusCodes.BAD_REQUEST,
            `File size exceeds the maximum limit of ${maxSize}.`
        );
    }

    if (!ALLOWED_MIME_TYPES.includes(contentType)) {
        throw new AppError(
            `File type ${contentType} is not allowed.`, 
            StatusCodes.BAD_REQUEST,
            `The provided file type ${contentType} is not allowed.`
        );
    }

    const detectedFileType = await fileTypeFromBuffer(file);

    if (!detectedFileType || !ALLOWED_MIME_TYPES.includes(detectedFileType.mime)){
        throw new AppError(
            `File type ${detectedFileType?.mime || 'unknown'} is not allowed.`, 
            StatusCodes.BAD_REQUEST,
            `The detected file type ${detectedFileType?.mime || 'unknown'} is not allowed.`
        );
    }

    if (contentType !== detectedFileType.mime) {
        throw new AppError(
            'File MIME type mismatch.', 
            StatusCodes.BAD_REQUEST,
            'Declared MIME type does not match actual file content.'
        );
    }

    
    return detectedFileType;
        
}

export const uploadFile = async (
    file: Buffer,
    contentType: string,
    folder: "categories" | "products"
) => {
    const detectedFileType = await validateFile(file, contentType);
    const fileExtension = FILE_TYPE_EXTENSIONS[detectedFileType.mime];
    const fileName = `${folder}/${randomUUID()}.${fileExtension}`;

    await s3Client.send(
        new PutObjectCommand({
            Bucket: bucketName,
            Key: fileName,
            Body: file,
            ContentType: detectedFileType.mime,
        })
    );

    const url = `${publicUrl.replace(/\/$/, "")}/${fileName}`;

    return {
        url,
        fileName,
    };
}

export const deleteFile = async (fileName: string) => {

    try {
        await s3Client.send(
            new HeadObjectCommand({
                Bucket: bucketName,
                Key: fileName
            })
        );
    } catch (error: any) {
        if (
            error?.name === "NotFound" ||
            error?.$metadata?.httpStatusCode === StatusCodes.NOT_FOUND
        ) {
            throw new AppError(
                "File not Found",
                StatusCodes.NOT_FOUND,
                "The requested file does not exist in storage"
            )
        }

        throw error
    }


    await s3Client.send(
        new DeleteObjectCommand({
            Bucket: bucketName,
            Key: fileName,
        })
    );
}