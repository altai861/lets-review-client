import { Injectable } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { LocationDTO } from "../model/location.model";
import { Observable } from "rxjs";
import { CategoryDTO } from "../model/category.model";
import { BusinessDTO } from "../model/business.mode";
import { apiUrl } from "./apiUrl";

export interface BusinessSearchParams {
    countryId?: number;
    provinceId?: number;
    districtId?: number;
    categoryId?: number;
}

@Injectable({
    providedIn: 'root'
})
export class HomeService {
    private apiUrl = apiUrl;

    constructor(private http: HttpClient) { }

    getLocations(): Observable<LocationDTO[]> {
        return this.http.get<LocationDTO[]>(`${this.apiUrl}/api/home/locations`);
    }

    getCategories(): Observable<CategoryDTO[]> {
        return this.http.get<CategoryDTO[]>(`${this.apiUrl}/api/categories`);
    }

    getBusinesses(params: BusinessSearchParams = {}): Observable<BusinessDTO[]> {

        let httpParams = new HttpParams();

        if (params.countryId !== undefined && params.countryId !== null) {
            httpParams = httpParams.set('countryId', params.countryId.toString());
        }
        if (params.provinceId !== undefined && params.provinceId !== null) {
            httpParams = httpParams.set('provinceId', params.provinceId.toString());
        }
        if (params.districtId !== undefined && params.districtId !== null) {
            httpParams = httpParams.set('districtId', params.districtId.toString());
        }
        if (params.categoryId !== undefined && params.categoryId !== null) {
            httpParams = httpParams.set('categoryId', params.categoryId.toString());
        }

        return this.http.get<BusinessDTO[]>(`${this.apiUrl}/api/businesses`, { params: httpParams });
    }

    getBusinessDetail(id: number): Observable<BusinessDTO> {
        return this.http.get<BusinessDTO>(`${this.apiUrl}/api/businesses/${id}`);
    }
}