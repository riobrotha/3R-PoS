import express from "express";
import auth from "../../middlewares/auth.middleware";
import uploadController from "./upload.controller";
import { uploadFileSchema, deleteFileSchema, deleteFilesSchema } from "./upload.schema";
import validateRequest from "../../middlewares/validateReq.middleware";
import { ROLES } from "../../utils/constant";
import { uploadMultipleFiles, uploadSingleFile } from "../../middlewares/upload.middleware";
import aclMiddleware from "../../middlewares/acl.middleware";

const router = express.Router();

const adminMiddleware = [
    auth,
    aclMiddleware([ROLES.ADMIN])
]

router.post(
    "/image",
    [
        ...adminMiddleware,
        uploadSingleFile,
        validateRequest(uploadFileSchema)
    ],
    uploadController.uploadFile
)

router.post(
    "/images",
    [
        ...adminMiddleware,
        uploadMultipleFiles,
        validateRequest(uploadFileSchema)
    ],
    uploadController.uploadFiles
)

router.delete(
    "/image",
    [
        ...adminMiddleware,
        validateRequest(deleteFileSchema)
    ],
    uploadController.deleteFile
)

router.delete(
    "/images",
    [
        ...adminMiddleware,
        validateRequest(deleteFilesSchema)
    ],
    uploadController.deleteFiles
)

export default router;