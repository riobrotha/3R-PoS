
import { describe, expect, it, mock, beforeEach } from "bun:test";
import { StatusCodes } from "http-status-codes";

const uploadMock = mock(async (_file: any, _folder: string) => ({
    imageUrl: "https://test.r2.dev/categories/test-image.png",
    fileName: "categories/test-image.png",
}));

const uploadsMock = mock(async (_files: any, _folder: string) => ([
    {
        imageUrl: "https://test.r2.dev/products/image-1.png",
        fileName: "products/image-1.png",
    },
    {
        imageUrl: "https://test.r2.dev/products/image-2.png",
        fileName: "products/image-2.png",
    },
]));

const deleteMock = mock(async (_fileName: string) => ({
    fileName: "categories/test-image.png",
}));

const deletesMock = mock(async (_fileNames: string[]) => ([
    { fileName: "categories/image-1.png" },
    { fileName: "products/image-2.png" },
]));

const createdMock = mock((_res: any, _data: any, _message: string) => ({}));
const successMock = mock((_res: any, _data: any, _message: string) => ({}));

mock.module("./upload.service", () => ({
    default: {
        upload: uploadMock,
        uploads: uploadsMock,
        delete: deleteMock,
        deletes: deletesMock,
    },
}));

mock.module("../../utils/response", () => ({
    default: {
        created: createdMock,
        success: successMock,
    },
}));

import uploadController from "./upload.controller";

const createMockRequest = (overrides: Record<string, any> = {}) => ({
    body: {},
    file: undefined,
    files: undefined,
    ...overrides,
});

const createMockResponse = () => ({
    status: mock((_statusCode: number) => responseMock),
    json: mock((_body: any) => responseMock),
});

const responseMock = {
    status: mock((_statusCode: number) => responseMock),
    json: mock((_body: any) => responseMock),
};

const createMockNext = () => mock((_error?: unknown) => undefined);

const executeController = async (
    controller: any,
    req: any,
    res: any,
    next: any,
) => {
    await controller(req, res, next);
};

describe("Upload Controller Unit Test", () => {
    beforeEach(() => {
        uploadMock.mockClear();
        uploadsMock.mockClear();
        deleteMock.mockClear();
        deletesMock.mockClear();
        createdMock.mockClear();
        successMock.mockClear();

        uploadMock.mockResolvedValue({
            imageUrl: "https://test.r2.dev/categories/test-image.png",
            fileName: "categories/test-image.png",
        });

        uploadsMock.mockResolvedValue([
            {
                imageUrl: "https://test.r2.dev/products/image-1.png",
                fileName: "products/image-1.png",
            },
            {
                imageUrl: "https://test.r2.dev/products/image-2.png",
                fileName: "products/image-2.png",
            },
        ]);

        deleteMock.mockResolvedValue({
            fileName: "categories/test-image.png",
        });

        deletesMock.mockResolvedValue([
            { fileName: "categories/image-1.png" },
            { fileName: "products/image-2.png" },
        ]);
    });

    describe("uploadFile", () => {
        it("should upload single file successfully", async () => {
            // Arrange
            const file = { originalname: "test.png" };
            const req = createMockRequest({
                body: { folder: "categories" },
                file,
            });
            const res = createMockResponse();
            const next = createMockNext();

            // Act
            await executeController(
                uploadController.uploadFile,
                req,
                res,
                next,
            );

            // Assert
            expect(uploadMock).toHaveBeenCalledTimes(1);
            expect(uploadMock).toHaveBeenCalledWith(
                file,
                "categories",
            );

            expect(createdMock).toHaveBeenCalledTimes(1);
            expect(createdMock).toHaveBeenCalledWith(
                res,
                {
                    imageUrl: "https://test.r2.dev/categories/test-image.png",
                    fileName: "categories/test-image.png",
                },
                "File uploaded successfully",
            );

            expect(next).not.toHaveBeenCalled();
        });

        it("should forward error when upload service fails", async () => {
            // Arrange
            const error = new Error("Upload failed");
            uploadMock.mockRejectedValueOnce(error);

            const req = createMockRequest({
                body: { folder: "categories" },
                file: { originalname: "test.png" },
            });
            const res = createMockResponse();
            const next = createMockNext();

            // Act
            await executeController(
                uploadController.uploadFile,
                req,
                res,
                next,
            );

            // Assert
            expect(next).toHaveBeenCalledWith(error);
            expect(createdMock).not.toHaveBeenCalled();
        });
    });

    describe("uploadFiles", () => {
        it("should upload multiple files successfully", async () => {
            // Arrange
            const files = [
                { originalname: "image-1.png" },
                { originalname: "image-2.png" },
            ];

            const req = createMockRequest({
                body: { folder: "products" },
                files,
            });
            const res = createMockResponse();
            const next = createMockNext();

            // Act
            await executeController(
                uploadController.uploadFiles,
                req,
                res,
                next,
            );

            // Assert
            expect(uploadsMock).toHaveBeenCalledTimes(1);
            expect(uploadsMock).toHaveBeenCalledWith(
                files,
                "products",
            );

            expect(createdMock).toHaveBeenCalledWith(
                res,
                [
                    {
                        imageUrl: "https://test.r2.dev/products/image-1.png",
                        fileName: "products/image-1.png",
                    },
                    {
                        imageUrl: "https://test.r2.dev/products/image-2.png",
                        fileName: "products/image-2.png",
                    },
                ],
                "Files uploaded successfully",
            );

            expect(next).not.toHaveBeenCalled();
        });

        it("should forward error when multiple upload service fails", async () => {
            // Arrange
            const error = new Error("Multiple upload failed");
            uploadsMock.mockRejectedValueOnce(error);

            const req = createMockRequest({
                body: { folder: "products" },
                files: [{ originalname: "image.png" }],
            });
            const res = createMockResponse();
            const next = createMockNext();

            // Act
            await executeController(
                uploadController.uploadFiles,
                req,
                res,
                next,
            );

            // Assert
            expect(next).toHaveBeenCalledWith(error);
            expect(createdMock).not.toHaveBeenCalled();
        });
    });

    describe("deleteFile", () => {
        it("should delete single file successfully", async () => {
            // Arrange
            const fileName = "categories/test-image.png";
            const req = createMockRequest({
                body: { fileName },
            });
            const res = createMockResponse();
            const next = createMockNext();

            // Act
            await executeController(
                uploadController.deleteFile,
                req,
                res,
                next,
            );

            // Assert
            expect(deleteMock).toHaveBeenCalledTimes(1);
            expect(deleteMock).toHaveBeenCalledWith(fileName);

            expect(successMock).toHaveBeenCalledWith(
                res,
                { fileName },
                "File deleted successfully",
            );

            expect(next).not.toHaveBeenCalled();
        });

        it("should forward error when delete service fails", async () => {
            // Arrange
            const error = new Error("Delete failed");
            deleteMock.mockRejectedValueOnce(error);

            const req = createMockRequest({
                body: { fileName: "categories/test-image.png" },
            });
            const res = createMockResponse();
            const next = createMockNext();

            // Act
            await executeController(
                uploadController.deleteFile,
                req,
                res,
                next,
            );

            // Assert
            expect(next).toHaveBeenCalledWith(error);
            expect(successMock).not.toHaveBeenCalled();
        });
    });

    describe("deleteFiles", () => {
        it("should delete multiple files successfully", async () => {
            // Arrange
            const fileNames = [
                "categories/image-1.png",
                "products/image-2.png",
            ];

            const req = createMockRequest({
                body: { fileNames },
            });
            const res = createMockResponse();
            const next = createMockNext();

            // Act
            await executeController(
                uploadController.deleteFiles,
                req,
                res,
                next,
            );

            // Assert
            expect(deletesMock).toHaveBeenCalledTimes(1);
            expect(deletesMock).toHaveBeenCalledWith(fileNames);

            expect(successMock).toHaveBeenCalledWith(
                res,
                [
                    { fileName: "categories/image-1.png" },
                    { fileName: "products/image-2.png" },
                ],
                "Files deleted successfully",
            );

            expect(next).not.toHaveBeenCalled();
        });

        it("should forward error when multiple delete service fails", async () => {
            // Arrange
            const error = new Error("Multiple delete failed");
            deletesMock.mockRejectedValueOnce(error);

            const req = createMockRequest({
                body: {
                    fileNames: ["categories/image-1.png"],
                },
            });
            const res = createMockResponse();
            const next = createMockNext();

            // Act
            await executeController(
                uploadController.deleteFiles,
                req,
                res,
                next,
            );

            // Assert
            expect(next).toHaveBeenCalledWith(error);
            expect(successMock).not.toHaveBeenCalled();
        });
    });
});
