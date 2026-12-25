export enum ROLES {
    CASHIER = "CASHIER",
    ADMIN = "ADMIN"
}


//Upload file constants
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const MAX_FILE_SIZE_MB = MAX_FILE_SIZE / (1024 * 1024); // 5MB in MB
export const MAX_FILES = 5;
export const ALLOWED_MIME_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
]
export const FILE_TYPE_EXTENSIONS: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
}
export const ALLOWED_FOLDERS = ["categories", "products"] as const;
export const ALLOWED_EXTENSIONS = ["jpg", "png", "webp"] as const;