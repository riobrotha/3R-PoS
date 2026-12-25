import { describe, expect, it } from "bun:test";
import {
    uploadFileSchema,
    deleteFileSchema,
    deleteFilesSchema,
} from "./upload.schema";
import { MAX_FILES } from "../../utils/constant";

describe("Upload Schema Unit Test", () => {
    describe("uploadFileSchema", () => {
        it("should validate categories folder", () => {
            const result = uploadFileSchema.safeParse({
                folder: "categories",
            });

            expect(result.success).toBe(true);
        });

        it("should validate products folder", () => {
            const result = uploadFileSchema.safeParse({
                folder: "products",
            });

            expect(result.success).toBe(true);
        });

        it("should reject invalid folder", () => {
            const result = uploadFileSchema.safeParse({
                folder: "users",
            });

            expect(result.success).toBe(false);
        });

        it("should reject when folder is missing", () => {
            const result = uploadFileSchema.safeParse({});

            expect(result.success).toBe(false);
        });
    });

    describe("deleteFileSchema", () => {
        it("should validate file name successfully", () => {
            const result = deleteFileSchema.safeParse({
                fileName: "categories/test-image.png",
            });

            expect(result.success).toBe(true);
        });

        it("should reject when file name is empty", () => {
            const result = deleteFileSchema.safeParse({
                fileName: "",
            });

            expect(result.success).toBe(false);

            if (!result.success) {
                expect(result.error.issues[0].message).toBe(
                    "File name is required.",
                );
            }
        });

        it("should reject when file name is missing", () => {
            const result = deleteFileSchema.safeParse({});

            expect(result.success).toBe(false);
        });
    });

    describe("deleteFilesSchema", () => {
        it("should validate multiple file names successfully", () => {
            const result = deleteFilesSchema.safeParse({
                fileNames: [
                    "categories/image-1.png",
                    "products/image-2.jpg",
                ],
            });

            expect(result.success).toBe(true);
        });

        it("should reject when file names array is empty", () => {
            const result = deleteFilesSchema.safeParse({
                fileNames: [],
            });

            expect(result.success).toBe(false);

            if (!result.success) {
                expect(result.error.issues[0].message).toBe(
                    "At least one file name is required.",
                );
            }
        });

        it("should reject when file name is empty", () => {
            const result = deleteFilesSchema.safeParse({
                fileNames: ["categories/image-1.png", ""],
            });

            expect(result.success).toBe(false);
        });

        it("should reject when file names exceed maximum limit", () => {
            const fileNames = Array.from(
                { length: MAX_FILES + 1 },
                (_, index) => `categories/image-${index}.png`,
            );

            const result = deleteFilesSchema.safeParse({
                fileNames,
            });

            expect(result.success).toBe(false);

            if (!result.success) {
                expect(result.error.issues[0].message).toBe(
                    `You can delete a maximum of ${MAX_FILES} files at once.`,
                );
            }
        });

        it("should reject when file names are missing", () => {
            const result = deleteFilesSchema.safeParse({});

            expect(result.success).toBe(false);
        });
    });
});