
import { describe, expect, it, mock, beforeEach } from "bun:test";
import {
    PutObjectCommand,
    DeleteObjectCommand,
    HeadObjectCommand
} from "@aws-sdk/client-s3";

const send = mock(async (_command: any): Promise<any> => ({}));

mock.module("../lib/storage", () => ({
    s3Client: { send },
    bucketName: "test-bucket",
    publicUrl: "https://test.r2.dev",
}));

import { uploadFile, deleteFile } from "./storage.service";
import { MAX_FILE_SIZE } from "../utils/constant";

import { readFileSync } from "node:fs";

const validPngBuffer = readFileSync(
    `${import.meta.dir}/__fixtures__/valid.png`
);
const validJpegBuffer = readFileSync(
    `${import.meta.dir}/__fixtures__/valid.jpg`
);
const validWebpBuffer = readFileSync(
    `${import.meta.dir}/__fixtures__/valid.webp`
);

describe("Storage Service Unit Test", () => {
    beforeEach(() => {
        send.mockClear();
        send.mockResolvedValue({});
    });

    describe("uploadFile", () => {
        it("should upload PNG file successfully", async () => {
            // Arrange
            const folder = "categories";

            // Act
            const result = await uploadFile(
                validPngBuffer,
                "image/png",
                folder,
            );

            // Assert
            expect(send).toHaveBeenCalledTimes(1);

            const command = send.mock.calls[0][0];

            expect(command).toBeInstanceOf(PutObjectCommand);
            expect(command.input.Bucket).toBe("test-bucket");
            expect(command.input.ContentType).toBe("image/png");
            expect(command.input.Body).toEqual(validPngBuffer);
            expect(command.input.Key).toMatch(
                /^categories\/[0-9a-f-]+\.png$/,
            );

            expect(result.fileName).toBe(command.input.Key);
            expect(result.url).toBe(
                `https://test.r2.dev/${result.fileName}`,
            );
        });

        it("should upload JPG file successfully", async () => {
            // Arrange
            const folder = "categories";

            // Act
            const result = await uploadFile(
                validJpegBuffer,
                "image/jpeg",
                folder,
            );

            // Assert
            expect(send).toHaveBeenCalledTimes(1);

            const command = send.mock.calls[0][0];

            expect(command).toBeInstanceOf(PutObjectCommand);
            expect(command.input.Bucket).toBe("test-bucket");
            expect(command.input.ContentType).toBe("image/jpeg");
            expect(command.input.Body).toEqual(validJpegBuffer);
            expect(command.input.Key).toMatch(
                /^categories\/[0-9a-f-]+\.jpg$/,
            );

            expect(result.fileName).toBe(command.input.Key);
            expect(result.url).toBe(
                `https://test.r2.dev/${result.fileName}`,
            );
        });

        it("should upload WEBP file successfully", async () => {
            // Arrange
            const folder = "categories";

            // Act
            const result = await uploadFile(
                validWebpBuffer,
                "image/webp",
                folder,
            );

            // Assert
            expect(send).toHaveBeenCalledTimes(1);

            const command = send.mock.calls[0][0];

            expect(command).toBeInstanceOf(PutObjectCommand);
            expect(command.input.Bucket).toBe("test-bucket");
            expect(command.input.ContentType).toBe("image/webp");
            expect(command.input.Body).toEqual(validWebpBuffer);
            expect(command.input.Key).toMatch(
                /^categories\/[0-9a-f-]+\.webp$/,
            );

            expect(result.fileName).toBe(command.input.Key);
            expect(result.url).toBe(
                `https://test.r2.dev/${result.fileName}`,
            );
        });

        it("should reject when file is empty", async () => {
            // Arrange
            const emptyBuffer = Buffer.alloc(0);

            // Act & Assert
            await expect(
                uploadFile(emptyBuffer, "image/png", "categories"),
            ).rejects.toMatchObject({
                message: "No file provided.",
                statusCode: 400,
            });

            expect(send).not.toHaveBeenCalled();
        });

        it("should reject when file exceeds maximum size", async () => {
            // Arrange
            const largeBuffer = Buffer.alloc(MAX_FILE_SIZE + 1);

            // Act & Assert
            await expect(
                uploadFile(largeBuffer, "image/png", "categories"),
            ).rejects.toMatchObject({
                message: "File size exceeds the maximum limit.",
                statusCode: 400,
            });

            expect(send).not.toHaveBeenCalled();
        });

        it("should reject unsupported MIME type", async () => {
            // Act & Assert
            await expect(
                uploadFile(validPngBuffer, "image/gif", "categories"),
            ).rejects.toMatchObject({
                statusCode: 400,
            });

            expect(send).not.toHaveBeenCalled();
        });

        it("should reject invalid file content", async () => {
            // Arrange
            const invalidBuffer = Buffer.from("This is not an image");

            // Act & Assert
            await expect(
                uploadFile(invalidBuffer, "image/png", "categories"),
            ).rejects.toMatchObject({
                statusCode: 400,
            });

            expect(send).not.toHaveBeenCalled();
        });

        it("should reject when MIME type does not match actual content", async () => {
            // Act & Assert
            await expect(
                uploadFile(validPngBuffer, "image/jpeg", "categories"),
            ).rejects.toMatchObject({
                message: "File MIME type mismatch.",
                statusCode: 400,
            });

            expect(send).not.toHaveBeenCalled();
        });

        it("should propagate error when R2 upload fails", async () => {
            // Arrange
            send.mockRejectedValue(new Error("R2 upload failed"));

            // Act & Assert
            await expect(
                uploadFile(validPngBuffer, "image/png", "products"),
            ).rejects.toThrow("R2 upload failed");

            expect(send).toHaveBeenCalledTimes(1);
        });
    });

    describe("deleteFile", () => {
        it("should delete file successfully when file exists", async () => {
            // Arrange
            const fileName = "products/test-image.png";

            // Act
            await deleteFile(fileName);

            // Assert
            expect(send).toHaveBeenCalledTimes(2);

            const headCommand = send.mock.calls[0][0];
            const deleteCommand = send.mock.calls[1][0];

            expect(headCommand).toBeInstanceOf(HeadObjectCommand);
            expect(headCommand.input.Bucket).toBe("test-bucket");
            expect(headCommand.input.Key).toBe(fileName);

            expect(deleteCommand).toBeInstanceOf(DeleteObjectCommand);
            expect(deleteCommand.input.Bucket).toBe("test-bucket");
            expect(deleteCommand.input.Key).toBe(fileName);
        });

        it("should throw 404 when file does not exist", async () => {
            // Arrange
            send.mockRejectedValueOnce(
                Object.assign(new Error("Not Found"), {
                    name: "NotFound",
                    $metadata: { httpStatusCode: 404 },
                }),
            );

            // Act & Assert
            await expect(
                deleteFile("products/non-existent.png"),
            ).rejects.toMatchObject({
                statusCode: 404,
            });

            expect(send).toHaveBeenCalledTimes(1);
        });

        it("should propagate error when HeadObject fails", async () => {
            // Arrange
            send.mockRejectedValueOnce(new Error("R2 head request failed"));

            // Act & Assert
            await expect(
                deleteFile("products/test-image.png"),
            ).rejects.toThrow("R2 head request failed");

            expect(send).toHaveBeenCalledTimes(1);
        });

        it("should propagate error when R2 delete fails", async () => {
            // Arrange
            send.mockResolvedValueOnce({});
            send.mockRejectedValue(new Error("R2 delete failed"));

            // Act & Assert
            await expect(
                deleteFile("products/test-image.png"),
            ).rejects.toThrow("R2 delete failed");

            expect(send).toHaveBeenCalledTimes(2);
        });
    });
});
