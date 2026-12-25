import { StatusCodes } from "http-status-codes";
import { AppError } from "../../utils/appError";
import { deleteFile, uploadFile } from "../../services/storage.service";
import { UploadFolder } from "./upload.type";
import { isValidFileName } from "../../utils/file";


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
    },

    async delete(fileName: string) {
        if (!isValidFileName(fileName)) {
            throw new AppError(
                "Invalid file name.", 
                StatusCodes.BAD_REQUEST, 
                "The provided file name is invalid."
            );
        }

        await deleteFile(fileName);

        return {
            fileName
        };
    },

    async deletes(fileNames: string[]) {
        if(!fileNames || fileNames.length === 0) {
            throw new AppError(
                "No file names provided.", 
                StatusCodes.BAD_REQUEST, 
                "Please provide file names to delete."
            );
        }

        const invalidFile = fileNames.find((fileName) => !isValidFileName(fileName));
        if (invalidFile) {
            throw new AppError(
                "Invalid file name.", 
                StatusCodes.BAD_REQUEST, 
                `The provided file name "${invalidFile}" is invalid.`
            );
        }

        const results = await Promise.all(
            fileNames.map(async (fileName) => {
                await deleteFile(fileName);
                return fileName;
            })
        );

        return results.map((fileName) => ({
            fileName,
        }));
    }
}

