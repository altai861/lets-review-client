import { Component, OnInit } from '@angular/core';
import { LocationDTO, LocationType } from '../model/location.model';
import { CategoryDTO } from '../model/category.model';
import { HomeService } from '../service/home.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar.component';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  imports: [CommonModule, FormsModule, NavbarComponent]
})
export class HomeComponent implements OnInit {
  // Location State
  locations: LocationDTO[] = [];
  selectedLocation: LocationDTO | null = null;
  isLocationDropdownOpen: boolean = false;

  // Search State
  searchQuery: string = '';
  isAISearchEnabled: boolean = false;

  // Category State
  categories: CategoryDTO[] = [];
  selectedCategoryIds: number[] = [];

  constructor(private homeService: HomeService, private router: Router) { }

  ngOnInit(): void {
    this.loadLocations();
    this.loadCategories();

    // Attach click listener to document to close the dropdown when clicking outside
    document.addEventListener('click', this.closeDropdown.bind(this));
  }

  ngOnDestroy(): void {
    document.removeEventListener('click', this.closeDropdown.bind(this));
  }

  // --- API Loaders ---

  private loadLocations(): void {
    this.homeService.getLocations().subscribe({
      next: (data) => {
        this.locations = data;
        // Set a default location (e.g., the first country)
        this.selectedLocation = data.find(loc => loc.type === LocationType.COUNTRY) || data[0] || null;
      },
      error: (err) => console.error('Error fetching locations:', err)
    });
  }

  private loadCategories(): void {
    this.homeService.getCategories().subscribe({
      next: (data) => {
        // Display only the first 8 as per the UI design
        this.categories = data;
        for (let i = 0; i < this.categories.length; i++) {
          this.categories[i].iconFilePath = `http://localhost:8080${this.categories[i].iconFilePath}`;
        }
      },
      error: (err) => console.error('Error fetching categories:', err)
    });
  }

  // --- Location Dropdown Logic ---

  toggleLocationDropdown(event: Event): void {
    // Prevent event from bubbling up to the document click handler immediately
    event.stopPropagation();
    this.isLocationDropdownOpen = !this.isLocationDropdownOpen;
  }

  selectLocation(event: Event, location: LocationDTO): void {
    event.stopPropagation();
    this.selectedLocation = location;
    this.isLocationDropdownOpen = false;
    console.log('Location selected:', location.locationName);
  }

  // Close dropdown if click occurs anywhere outside of the location button
  closeDropdown(event: Event): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.location-picker-button')) {
      this.isLocationDropdownOpen = false;
    }
  }

  // --- Search Logic ---

  handleSearch(): void {
    const queryParams: any = {};

    // 1. Add Text Query
    if (this.searchQuery) {
      queryParams['text'] = this.searchQuery;
    }

    // 2. Add Location ID and Type using the helper function
    const locationParams = this.getSelectedLocationQueryParams();
    if (locationParams) {
      // Pass the calculated specific ID
      queryParams['locationId'] = locationParams.locationId;
      // Pass the type data
      queryParams['locationType'] = locationParams.locationType;
    }

    // 3. Add AI Flag
    if (this.isAISearchEnabled) {
      queryParams['ai'] = true;
    }

    console.log('Navigating to /search with query parameters (Text Search):', queryParams);

    // Navigate to the search route with query parameters
    this.router.navigate(['/search'], { queryParams: queryParams });
  }

  // --- Category Logic ---

  onCategoryClick(category: CategoryDTO): void {
    console.log(`Navigating with category: ${category.categoryName} (ID: ${category.categoryId})`);

    const locationParams = this.getSelectedLocationQueryParams();

    const queryParams: any = {
      categories: category.categoryId,
    };

    if (locationParams) {
      queryParams['locationId'] = locationParams.locationId;
      queryParams['locationType'] = locationParams.locationType;
    }

    // Navigate to the search route with query parameters
    this.router.navigate(['/search'], { queryParams: queryParams });
  }

  private getSelectedLocationQueryParams(): { locationId: number; locationType: LocationType } | null {
    if (!this.selectedLocation) {
      return null;
    }

    const loc = this.selectedLocation;
    let specificId: number | null = null;

    // 1. Check for District ID (most specific)
    if (loc.districtId) {
      specificId = loc.districtId;
    }
    // 2. Check for Province ID
    else if (loc.provinceId) {
      specificId = loc.provinceId;
    }
    // 3. Use Country ID (least specific)
    else if (loc.countryId) {
      specificId = loc.countryId;
    }

    if (specificId !== null) {
      return {
        // The determined specific ID
        locationId: specificId,
        // The type of the selected location object (Country, Province, District)
        locationType: loc.type
      };
    }

    return null;
  }
}