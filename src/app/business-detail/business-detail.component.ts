import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from '../navbar/navbar.component';
import { BusinessDTO } from '../model/business.mode';
import { HomeService } from '../service/home.service';

@Component({
    selector: 'app-business-detail',
    standalone: true,
    templateUrl: './business-detail.component.html',
    styleUrls: ['./business-detail.component.scss'],
    imports: [CommonModule, NavbarComponent]
})
export class BusinessDetailComponent implements OnInit {
    business: BusinessDTO | null = null;
    isLoading: boolean = true;
    businessId!: number;

    // Assuming your base URL for images is this:
    private imageBaseUrl = 'http://localhost:8080';

    constructor(
        private route: ActivatedRoute,
        private homeService: HomeService
    ) { }

    ngOnInit(): void {
        // 1. Get the business ID from the route path parameter
        const idParam = this.route.snapshot.paramMap.get('id');

        if (idParam) {
            this.businessId = Number(idParam);
            this.loadBusinessDetails(this.businessId);
        } else {
            console.error('Business ID not found in route parameters.');
            this.isLoading = false;
        }
    }

    loadBusinessDetails(id: number): void {
        this.isLoading = true;
        this.homeService.getBusinessDetail(id).subscribe({
            next: (data) => {
                this.business = data;
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Error fetching business details:', err);
                this.isLoading = false;
                this.business = null; // Clear data on error
            }
        });
    }

    getImagePath(filePath: string): string {
        return `${this.imageBaseUrl}${filePath}`;
    }
}