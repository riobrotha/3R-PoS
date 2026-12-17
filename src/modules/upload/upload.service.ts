import { StatusCodes } from "http-status-codes";
import { AppError } from "../../utils/appError";
import { uploadFile } from "../../services/storage.service";
import { UploadFolder } from "./upload.type";


export default { 
    async upload(
        file: Express.Multer.File | undefined,
        folder: UploadFolder
    ) {
        if (!file) {
            throw new AppError(
                "No file provided.", 
                StatusCodes.BAD_REQUEST, 
                "Please provide a file to upload."
            );
        }

        const result = await uploadFile(
            file.buffer,
            file.mimetype,
            folder
        )

        return {
            imageUrl: result.url,
            fileName: result.fileName
        }
    },

    async uploads(
        files: Express.Multer.File[] | undefined,
        folder: UploadFolder
    ) {
        if (!files || files.length === 0) {
            throw new AppError(
                "No files provided.", 
                StatusCodes.BAD_REQUEST, 
                "Please provide files to upload."
            );
        }

        const uploadResults = await Promise.all(
            files.map(async (file) => {
                const result = await uploadFile(
                    file.buffer,
                    file.mimetype,
                    folder
                );

                return {
                    imageUrl: result.url,
                    fileName: result.fileName
                }
            })
        )

        return uploadResults;
    }
}

