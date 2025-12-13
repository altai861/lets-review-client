import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { LocationDTO } from "../model/location.model";
import { Observable } from "rxjs";
import { CategoryDTO } from "../model/category.model";
import { BusinessDTO } from "../model/business.mode";
import { apiUrl } from "./apiUrl";

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = apiUrl;

    constructor(private http: HttpClient) {}

    login(email: string, password: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/api/auth/login`, { email, password });
    }
    
    register(email: string, password: string, username: string, firstName: string, lastName: string, phoneNumber: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/api/auth/register`, { email, password, username, firstName, lastName, phoneNumber });
    }
}