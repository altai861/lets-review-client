export enum LocationType {
    COUNTRY = 'COUNTRY',
    PROVINCE = 'PROVINCE',
    DISTRICT = 'DISTRICT',
}

export interface LocationDTO {
    locationName: string;
    type: LocationType;
    countryId: number | null;
    provinceId: number | null;
    districtId: number | null;
}

