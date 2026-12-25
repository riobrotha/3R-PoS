import { Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { AuthenticatedRequest } from "../user/user.type";
import uploadService from "./upload.service";
import { DeleteFile, DeleteFiles, UploadFolder } from "./upload.type";
import response from "../../utils/response";

export default {
    uploadFile: asyncHandler(
        async(req: AuthenticatedRequest, res: Response) => {
            const folder = req.body.folder as UploadFolder;
            const file = req.file;

            const result = await uploadService.upload(file, folder);

            return response.created(
                res,
                result,
                "File uploaded successfully"
            );
        }
    ),

    uploadFiles: asyncHandler(
        async(req: AuthenticatedRequest, res: Response) => {
            const folder = req.body.folder as UploadFolder;
            const files = req.files as Express.Multer.File[] | undefined;

            const result = await uploadService.uploads(files, folder);

            return response.created(
                res,
                result,
                "Files uploaded successfully"
            );
        }
    ),

    deleteFile: asyncHandler(
        async(req: AuthenticatedRequest, res: Response) => {
            const {fileName} = req.body as DeleteFile;
            
            const result = await uploadService.delete(fileName);

            return response.success(
                res,
                result,
                "File deleted successfully"
            )
        }
    ),
    deleteFiles: asyncHandler(
        async(req: AuthenticatedRequest, res: Response) => {
            const {fileNames} = req.body as DeleteFiles;

            const result = await uploadService.deletes(fileNames);

            return response.success(
                res,
                result,
                "Files deleted successfully"
            )
        }
    )
}