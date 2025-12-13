export interface BusinessDTO {
    businessId: number;
    businessName: string;
    latitude: number;
    media: MediaFile[];
    longitude: number;
}

export interface MediaFile {
    createdAt: string;
    filePath: string;
    mediaId: number;
    originalFilename: string;
    subject: string;
}