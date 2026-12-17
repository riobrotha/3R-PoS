export const formatFileSize = (
    size: number
) : string => {
    const mb = size / (1024 * 1024);
    return `${mb} MB`;
}