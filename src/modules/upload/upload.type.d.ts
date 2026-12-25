// export type UploadFolder = "categories" | "products";

import { uploadFileSchema, deleteFileSchema, deleteFilesSchema } from "./upload.schema";

export type UploadFolder = z.infer<typeof uploadFileSchema>["folder"];
export type DeleteFile = z.infer<typeof deleteFileSchema>;
export type DeleteFiles = z.infer<typeof deleteFilesSchema>;