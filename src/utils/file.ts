import { ALLOWED_EXTENSIONS, ALLOWED_FOLDERS } from "./constant";

export const formatFileSize = (
    size: number
) : string => {
    const mb = size / (1024 * 1024);
    return `${mb} MB`;
}

export const isValidFileName = (fileName: string): boolean => {
    const pattern = new RegExp(
        `^(${ALLOWED_FOLDERS.join("|")})/[a-f0-9-]+\\.(${ALLOWED_EXTENSIONS.join("|")})$`,
        "i",
    );

    return pattern.test(fileName);
};