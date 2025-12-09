import { Inject, Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { LocationDTO } from "../model/location.model";
import { Observable } from "rxjs";
import { CategoryDTO } from "../model/category.model";
import { BusinessDTO } from "../model/business.mode";


@Injectable({
    providedIn: 'root'
})
export class HomeService {
    private apiUrl = 'http://localhost:8080';
    
    constructor(private http: HttpClient) {}

    getLocations(): Observable<LocationDTO[]> {
        return this.http.get<LocationDTO[]>(`${this.apiUrl}/api/home/locations`);
    }

    getCategories(): Observable<CategoryDTO[]> {
        return this.http.get<CategoryDTO[]>(`${this.apiUrl}/api/categories`);
    }

    getBusinesses(): Observable<BusinessDTO[]> {
        return this.http.get<BusinessDTO[]>(`${this.apiUrl}/api/businesses`);
    }
}