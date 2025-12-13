import { Component, OnInit } from "@angular/core";
import { LocationDTO, LocationType } from "../model/location.model";
import { HomeService } from "../service/home.service";
import { Router } from "@angular/router";
import { RouterModule } from "@angular/router";

@Component({
    selector: 'app-navbar',
    templateUrl: './navbar.component.html',
    styleUrls: ['navbar.component.scss'],
    imports: [RouterModule],
    standalone: true
})
export class NavbarComponent implements OnInit {
    locations: LocationDTO[] = [];
    selectedLocation: LocationDTO | null = null;
    isLocationDropdownOpen: boolean = false;

    constructor(private homeService: HomeService, private router: Router) { }

    ngOnInit() {
        this.loadLocations();
    }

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

    loginClick() {
        this.router.navigate(['/login']);
    }
}