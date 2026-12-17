import {describe, it, expect, test} from "bun:test";
import { categoryIdParamSchema, createCategorySchema, queryCategorySchema, updateCategorySchema } from "./category.schema";

describe("Category Schema Unit Tests", () => {  
    describe("createCategorySchema", () => {
        test("should accept valid category data", () => {
            const payload = {
                name: "Lifestyle",
                description: "Lifestyle related content",
                isActive: true,
            }

            const result = createCategorySchema.safeParse(payload);

            expect(result.success).toBe(true);
        });

        test("should reject empty category name", () => {
            const payload = {
                name: "",
                description: "Lifestyle related content",
                isActive: true,
            }

            const result = createCategorySchema.safeParse(payload);

            expect(result.success).toBe(false);
        });

        test("should allow optional description", () => {
            const payload = {
                name: "Lifestyle",
            }

            const result = createCategorySchema.safeParse(payload);

            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.description).toBeUndefined();
            }
        });

        test("should default isActive to true if not provided", () => {
            const payload = {
                name: "Lifestyle"
            }

            const result = createCategorySchema.safeParse(payload);

            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.isActive).toBe(true);
            }
        });

        test("should reject non-boolean isActive", () => {
            const payload = {
                name: "Lifestyle",
                isActive: "true"
            }

            const result = createCategorySchema.safeParse(payload);
            expect(result.success).toBe(false);
        });
    });

    describe("updateCategorySchema", () => {
        test("should allow empty object", () => {
            const result = updateCategorySchema.safeParse({});
            expect(result.success).toBe(true);
        });

        test("should accept partial category data", () => {
            const payload = {
                name: "Updated Lifestyle",
            }

            const result = updateCategorySchema.safeParse(payload);
            expect(result.success).toBe(true);
        });

        test("should reject empty category name when provided", () => {
            const payload = {
                name: "",
            }

            const result = updateCategorySchema.safeParse(payload);
            expect(result.success).toBe(false);
        });
    });

    describe("queryCategorySchema", () => {
        test("should apply default values", () => {
            const result = queryCategorySchema.safeParse({});
            expect(result.success).toBe(true);

            if (result.success) {
                expect(result.data.page).toBe(1);
                expect(result.data.limit).toBe(10);
                expect(result.data.search).toBeUndefined();
                expect(result.data.isActive).toBeUndefined();
            }
        });

        test("should coerce page and limit from strings to numbers", () => {
            const payload = {
                page: "2",
                limit: "20",
            }

            const result = queryCategorySchema.safeParse(payload);
            expect(result.success).toBe(true);

            if (result.success) {
                expect(result.data.page).toBe(2);
                expect(result.data.limit).toBe(20);
            }
        });

        test("should reject page less than 1", () => {
            const result = queryCategorySchema.safeParse({
                page: "0",
            });

            expect(result.success).toBe(false);
        });

        test("should reject limit greater than 100", () => {
            const result = queryCategorySchema.safeParse({
                limit: "101",
            });

            expect(result.success).toBe(false);
        });

        test('should transform isActive "true" to boolean true', () => {
            const result = queryCategorySchema.safeParse({
                isActive: "true",
            });

            expect(result.success).toBe(true);

            if (result.success) {
                expect(result.data.isActive).toBe(true);
            }
        });

        test('should transform isActive "false" to boolean false', () => {
            const result = queryCategorySchema.safeParse({
                isActive: "false",
            });

            expect(result.success).toBe(true);

            if (result.success) {
                expect(result.data.isActive).toBe(false);
            }
        });

        test("should reject invalid isActive value", () => {
            const result = queryCategorySchema.safeParse({
                isActive: "yes",
            });

            expect(result.success).toBe(false);
        });
    });

    describe("categoryIdParamSchema", () => {
        test("should coerce categoryId from string to number", () => {
            const result = categoryIdParamSchema.safeParse({
                categoryId: "1",
            });

            expect(result.success).toBe(true);

            if (result.success) {
                expect(result.data.categoryId).toBe(1);
            }
        });

        test("should reject categoryId equal to zero", () => {
            const result = categoryIdParamSchema.safeParse({
                categoryId: "0",
            });

            expect(result.success).toBe(false);
        });

        test("should reject negative categoryId", () => {
            const result = categoryIdParamSchema.safeParse({
                categoryId: "-1",
            });

            expect(result.success).toBe(false);
        });

        test("should reject decimal categoryId", () => {
            const result = categoryIdParamSchema.safeParse({
                categoryId: "1.5",
            });

            expect(result.success).toBe(false);
        });
    });
});