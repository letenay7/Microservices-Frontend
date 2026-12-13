import { Routes } from '@angular/router';
import { HomeComponent } from './home-component/home-component';
import { RegistrationComponent } from './registration-component/registration-component';

export const routes: Routes = [
    {
        path: '', 
        component: HomeComponent,
        title: 'Home' 
    },
    {
        path: 'register',
        component: RegistrationComponent,
        title: 'Registration'
    }
];
