
import { describe, expect, it, mock, beforeEach } from "bun:test";

const uploadFileMock = mock(
    async (
        _buffer: Buffer,
        _contentType: string,
        _folder: "categories" | "products",
    ) => ({
        url: "https://test.r2.dev/categories/test-image.png",
        fileName: "categories/test-image.png",
    }),
);

const deleteFileMock = mock(async (_fileName: string) => undefined);

mock.module("../../services/storage.service", () => ({
    uploadFile: uploadFileMock,
    deleteFile: deleteFileMock,
}));

import uploadService from "./upload.service";

const validFileName = "categories/550e8400-e29b-41d4-a716-446655440000.png";
const validProductFileName = "products/550e8400-e29b-41d4-a716-446655440001.jpg";

const createMockFile = (
    fileName = "test-image.png",
    mimetype = "image/png",
): Express.Multer.File => ({
    fieldname: "file",
    originalname: fileName,
    encoding: "7bit",
    mimetype,
    buffer: Buffer.from("test image"),
    size: 10,
    destination: "",
    filename: fileName,
    path: "",
    stream: undefined as any,
}) as Express.Multer.File;

describe("Upload Service Unit Test", () => {
    beforeEach(() => {
        uploadFileMock.mockClear();
        deleteFileMock.mockClear();

        uploadFileMock.mockResolvedValue({
            url: "https://test.r2.dev/categories/test-image.png",
            fileName: "categories/test-image.png",
        });

        deleteFileMock.mockResolvedValue(undefined);
    });

    describe("upload", () => {
        it("should upload single file successfully", async () => {
            // Arrange
            const file = createMockFile();

            // Act
            const result = await uploadService.upload(file, "categories");

            // Assert
            expect(uploadFileMock).toHaveBeenCalledTimes(1);
            expect(uploadFileMock).toHaveBeenCalledWith(
                file.buffer,
                file.mimetype,
                "categories",
            );

            expect(result).toEqual({
                imageUrl: "https://test.r2.dev/categories/test-image.png",
                fileName: "categories/test-image.png",
            });
        });

        it("should reject when file is not provided", async () => {
            // Act & Assert
            await expect(
                uploadService.upload(undefined, "categories"),
            ).rejects.toMatchObject({
                message: "No file provided.",
                statusCode: 400,
            });

            expect(uploadFileMock).not.toHaveBeenCalled();
        });

        it("should propagate error when storage upload fails", async () => {
            // Arrange
            uploadFileMock.mockRejectedValue(
                new Error("R2 upload failed"),
            );

            // Act & Assert
            await expect(
                uploadService.upload(createMockFile(), "categories"),
            ).rejects.toThrow("R2 upload failed");
        });
    });

    describe("uploads", () => {
        it("should upload multiple files successfully", async () => {
            // Arrange
            const files = [
                createMockFile("image-1.png"),
                createMockFile("image-2.png"),
            ];

            uploadFileMock
                .mockResolvedValueOnce({
                    url: "https://test.r2.dev/products/image-1.png",
                    fileName: "products/image-1.png",
                })
                .mockResolvedValueOnce({
                    url: "https://test.r2.dev/products/image-2.png",
                    fileName: "products/image-2.png",
                });

            // Act
            const result = await uploadService.uploads(files, "products");

            // Assert
            expect(uploadFileMock).toHaveBeenCalledTimes(2);

            expect(uploadFileMock).toHaveBeenNthCalledWith(
                1,
                files[0].buffer,
                files[0].mimetype,
                "products",
            );

            expect(uploadFileMock).toHaveBeenNthCalledWith(
                2,
                files[1].buffer,
                files[1].mimetype,
                "products",
            );

            expect(result).toEqual([
                {
                    imageUrl: "https://test.r2.dev/products/image-1.png",
                    fileName: "products/image-1.png",
                },
                {
                    imageUrl: "https://test.r2.dev/products/image-2.png",
                    fileName: "products/image-2.png",
                },
            ]);
        });

        it("should reject when files are not provided", async () => {
            // Act & Assert
            await expect(
                uploadService.uploads(undefined, "products"),
            ).rejects.toMatchObject({
                message: "No files provided.",
                statusCode: 400,
            });

            expect(uploadFileMock).not.toHaveBeenCalled();
        });

        it("should reject when files array is empty", async () => {
            // Act & Assert
            await expect(
                uploadService.uploads([], "products"),
            ).rejects.toMatchObject({
                message: "No files provided.",
                statusCode: 400,
            });

            expect(uploadFileMock).not.toHaveBeenCalled();
        });

        it("should propagate error when one of the uploads fails", async () => {
            // Arrange
            uploadFileMock.mockRejectedValue(
                new Error("R2 upload failed"),
            );

            // Act & Assert
            await expect(
                uploadService.uploads(
                    [createMockFile(), createMockFile("image-2.png")],
                    "products",
                ),
            ).rejects.toThrow("R2 upload failed");
        });
    });

    describe("delete", () => {
        it("should delete file successfully", async () => {
            // Arrange
            const fileName = validFileName;

            // Act
            const result = await uploadService.delete(fileName);

            // Assert
            expect(deleteFileMock).toHaveBeenCalledTimes(1);
            expect(deleteFileMock).toHaveBeenCalledWith(fileName);

            expect(result).toEqual({
                fileName,
            });
        });

        it("should reject when file name is invalid", async () => {
            // Arrange
            const fileName = "../invalid/test-image.png";

            // Act & Assert
            await expect(
                uploadService.delete(fileName),
            ).rejects.toMatchObject({
                message: "Invalid file name.",
                statusCode: 400,
            });

            expect(deleteFileMock).not.toHaveBeenCalled();
        });

        it("should propagate error when storage delete fails", async () => {
            // Arrange
            deleteFileMock.mockRejectedValue(
                new Error("R2 delete failed"),
            );

            // Act & Assert
            await expect(
                uploadService.delete(validFileName),
            ).rejects.toThrow("R2 delete failed");
        });
    });

    describe("deletes", () => {
        it("should delete multiple files successfully", async () => {
            // Arrange
            const fileNames = [
                validFileName,
                validProductFileName,
            ];

            // Act
            const result = await uploadService.deletes(fileNames);

            // Assert
            expect(deleteFileMock).toHaveBeenCalledTimes(2);
            expect(deleteFileMock).toHaveBeenNthCalledWith(
                1,
                validFileName,
            );
            expect(deleteFileMock).toHaveBeenNthCalledWith(
                2,
                validProductFileName,
            );

            expect(result).toEqual([
                { fileName: validFileName },
                { fileName: validProductFileName },
            ]);
        });

        it("should reject when file names array is empty", async () => {
            // Act & Assert
            await expect(
                uploadService.deletes([]),
            ).rejects.toMatchObject({
                message: "No file names provided.",
                statusCode: 400,
            });

            expect(deleteFileMock).not.toHaveBeenCalled();
        });

        it("should reject when file names are not provided", async () => {
            // Act & Assert
            await expect(
                uploadService.deletes(undefined as any),
            ).rejects.toMatchObject({
                message: "No file names provided.",
                statusCode: 400,
            });

            expect(deleteFileMock).not.toHaveBeenCalled();
        });

        it("should reject when one of the file names is invalid", async () => {
            // Arrange
            const fileNames = [
                validFileName,
                "../invalid/test-image.png",
            ];

            // Act & Assert
            await expect(
                uploadService.deletes(fileNames),
            ).rejects.toMatchObject({
                message: "Invalid file name.",
                statusCode: 400,
            });

            // Ensure validation happens before deletion
            expect(deleteFileMock).not.toHaveBeenCalled();
        });

        it("should propagate error when storage delete fails", async () => {
            // Arrange
            deleteFileMock.mockRejectedValue(
                new Error("R2 delete failed"),
            );

            // Act & Assert
            await expect(
                uploadService.deletes([
                    validFileName,
                    validProductFileName,
                ]),
            ).rejects.toThrow("R2 delete failed");
        });
    });
});
