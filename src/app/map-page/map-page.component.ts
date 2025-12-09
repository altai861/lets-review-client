// src/app/map-page/map-page.component.ts

import { Component, OnInit, AfterViewInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import * as L from 'leaflet'; // ⬅️ Requires 'npm install leaflet @types/leaflet'
import { BusinessDTO } from '../model/business.mode';
import { HomeService } from '../service/home.service';


@Component({
  selector: 'app-map-page',
  templateUrl: './map-page.component.html',
  styleUrls: ['./map-page.component.scss'],
  // ... imports for standalone component (FormsModule, CommonModule, etc.)
})
export class MapPageComponent implements OnInit, AfterViewInit {
  categoryId!: number;
  businesses: BusinessDTO[] = [];
  private map: any;

  constructor(
    private route: ActivatedRoute,
    private homeService: HomeService
  ) {}

  ngOnInit(): void {
    // 1. Get the category ID from the route parameters
    this.categoryId = Number(this.route.snapshot.paramMap.get('categoryId'));
    
    if (this.categoryId) {
      this.loadBusinesses();
    }
  }

  ngAfterViewInit(): void {
    // 2. Initialize the map AFTER the view has been rendered
    this.initMap();
  }

  private initMap(): void {
    // Set a default view (e.g., Ulaanbaatar, based on your business coordinates)
    // Coords from the API response example: 47.91176334627459, 106.91700257043103
    const defaultLat = 47.9117;
    const defaultLng = 106.9170;

    this.map = L.map('map').setView([defaultLat, defaultLng], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(this.map);

    // After loading map, add markers if businesses are already loaded
    if (this.businesses.length > 0) {
      this.addMarkersToMap();
    }
  }

  private loadBusinesses(): void {
    this.homeService.getBusinesses().subscribe({
      next: (data: BusinessDTO[]) => {
        this.businesses = data;
        // 3. If the map is ready, add markers
        if (this.map) {
          this.addMarkersToMap();
        }
      },
      error: (err: any) => console.error('Error fetching businesses:', err)
    });
  }
  
  private addMarkersToMap(): void {
    this.businesses.forEach(business => {
      L.marker([business.latitude, business.longitude])
        .addTo(this.map)
        .bindPopup(`<b>${business.businessName}</b>`)
        .openPopup();
    });
  }
}