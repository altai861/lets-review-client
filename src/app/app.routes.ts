import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { MapPageComponent } from './map-page/map-page.component';

export const routes: Routes = [
    { path: '', component: HomeComponent },
    { path: 'search/:categoryId', component: MapPageComponent },
    { path: '**', redirectTo: '' }
];
