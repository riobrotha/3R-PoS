import {z} from "zod";
import {ALLOWED_FOLDERS, MAX_FILES} from "../../utils/constant";

export const uploadFileSchema = z.object({
    folder: z.enum(ALLOWED_FOLDERS),
});

export const deleteFileSchema = z.object({
    fileName: z.string().min(1, "File name is required."),
});

export const deleteFilesSchema = z.object({
    fileNames: z.array(z.string().min(1, "File name is required.")).min(1, "At least one file name is required.").max(MAX_FILES, `You can delete a maximum of ${MAX_FILES} files at once.`),
});