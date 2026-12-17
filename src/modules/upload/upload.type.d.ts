// export type UploadFolder = "categories" | "products";

import { uploadFileSchema } from "./upload.schema";

export type UploadFolder = z.infer<typeof uploadFileSchema>["folder"];