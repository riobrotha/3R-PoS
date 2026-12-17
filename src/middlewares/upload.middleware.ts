import multer from 'multer';
import {AppError} from '../utils/appError';
import {StatusCodes} from 'http-status-codes';
import {ALLOWED_MIME_TYPES, MAX_FILE_SIZE, MAX_FILES} from '../utils/constant';

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: MAX_FILE_SIZE,
        files: MAX_FILES
    },
    fileFilter: (_req, file, callback) => {
        console.log('file.mimetype', file.mimetype);
        if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
            return callback(
                new AppError(`File type ${file.mimetype} is not allowed.`, StatusCodes.BAD_REQUEST, "Invalid file type"),
            )
        }

        callback(null, true);
    }
});

export const uploadSingleFile = upload.single('file');
export const uploadMultipleFiles = upload.array('files', MAX_FILES);

export const uploadFileFields = upload.fields([
    {name: 'file', maxCount: 1},
    {name: 'files', maxCount: MAX_FILES}
]);