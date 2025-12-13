import { Component, OnInit, AfterViewInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import * as L from 'leaflet';
import { BusinessDTO } from '../model/business.mode';
import { BusinessSearchParams, HomeService } from '../service/home.service';
import { CategoryDTO } from '../model/category.model';
import { NavbarComponent } from '../navbar/navbar.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-search-page',
  standalone: true,
  templateUrl: './search-page.component.html',
  styleUrls: ['./search-page.component.scss'],
  imports: [NavbarComponent, CommonModule, FormsModule, RouterModule]
})
export class SearchPageComponent implements OnInit, AfterViewInit {
  searchText: string = '';
  availableCategories: CategoryDTO[] = [];
  selectedCategoryIds: number[] = [];

  businesses: BusinessDTO[] = [];
  isLoading: boolean = true;
  private map: any;

  isAISearchEnabled: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private homeService: HomeService
  ) { }

  ngOnInit(): void {
    this.loadCategories();

    this.route.queryParams.subscribe(params => {
      this.searchText = params['text'] || '';

      const categoryParam = params['categories'];
      if (categoryParam) {
        this.selectedCategoryIds = String(categoryParam).split(',').map(id => Number(id));
      } else {
        this.selectedCategoryIds = [];
      }

      const locationId = params['locationId'];
      const locationType = params['locationType'];

      this.loadBusinesses(locationId, locationType);
    });
  }

  ngAfterViewInit(): void {
    this.initMap();
  }


  private initMap(): void {
    const defaultLat = 47.9117;
    const defaultLng = 106.9170;

    this.map = L.map('map').setView([defaultLat, defaultLng], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(this.map);
  }

  private loadCategories(): void {

    this.homeService.getCategories().subscribe({
      next: (data) => {
        this.availableCategories = data;
      },
      error: (err) => {
        console.error('Error fetching categories:', err);
      }
    })
  }

  private loadBusinesses(locationId: string | undefined, locationType: string | undefined): void {
    this.isLoading = true;

    // 1. Map the Angular URL parameters to Spring Boot API parameters
    const searchParams: BusinessSearchParams = {
      categoryId: this.selectedCategoryIds.length > 0 ? this.selectedCategoryIds[0] : undefined,
    };

    // Note: Since your Spring Boot API currently only accepts one category ID, 
    // we use the first one (if multiple were selected via checkboxes).

    if (locationId && locationType) {
      // Map the single 'locationId' from Angular URL back into the specific ID 
      // expected by the Spring Boot backend based on the 'locationType'.
      switch (locationType) {
        case 'COUNTRY':
          searchParams.countryId = Number(locationId);
          break;
        case 'PROVINCE':
          searchParams.provinceId = Number(locationId);
          break;
        case 'DISTRICT':
          searchParams.districtId = Number(locationId);
          break;
      }
    }

    // 2. Call the updated service function
    this.homeService.getBusinesses(searchParams).subscribe({
      next: (data: BusinessDTO[]) => {
        this.businesses = data;
        this.isLoading = false;

        if (this.map) {
          this.addMarkersToMap();
        }
      },
      error: (err: any) => {
        console.error('Error fetching businesses:', err);
        this.isLoading = false;
      }
    });
  }

  private clearMarkers(): void {
    if (this.map) {
      this.map.eachLayer((layer: any) => {
        if (layer instanceof L.Marker) {
          this.map.removeLayer(layer);
        }
      });
    }
  }

  private addMarkersToMap(): void {
    this.clearMarkers();
    if (this.businesses.length === 0) return;

    const markers = this.businesses.map(business => {
      return L.marker([business.latitude, business.longitude])
        .bindPopup(`<b>${business.businessName}</b>`);
    });

    const group = L.featureGroup(markers).addTo(this.map);

    this.map.fitBounds(group.getBounds(), { padding: [50, 50] });
  }


  public performSearch(): void {
    const categoriesParam = this.selectedCategoryIds.join(',');

    const existingParams = this.route.snapshot.queryParams;

    const newQueryParams = {
      ...existingParams,
      text: this.searchText || undefined,
      categories: categoriesParam || undefined
    };

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: newQueryParams,
      queryParamsHandling: 'merge'
    });
  }

  onCategoryToggle(categoryId: number, event: Event): void {
    const isChecked = (event.target as HTMLInputElement).checked;

    if (isChecked) {
      this.selectedCategoryIds.push(categoryId);
    } else {
      this.selectedCategoryIds = this.selectedCategoryIds.filter(id => id !== categoryId);
    }

    this.performSearch();
  }
}