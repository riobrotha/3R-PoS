import {z} from "zod";

export const uploadFileSchema = z.object({
    folder: z.enum(["categories", "products"]),
});