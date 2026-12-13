import { Navbar } from '../../interfaces/navbar';

import { Component } from '@angular/core';
import { MatButtonModule, } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

@Component({
  imports: [
    MatButtonModule,
    MatToolbarModule,
    MatIconModule,
    RouterLink
  ],
  selector: 'app-nav-toolbar',
  styleUrl: './nav-toolbar.css',
  templateUrl: './nav-toolbar.html',
})
export class NavToolbar {
  navBar: Navbar = {
    items: [
      // {
      //   label: "Products",
      //   route: "/products"

      // },
      // {
      //   label: "Login",
      //   route: '/login'
      // },
      {
        label: 'Register',
        route: '/register'
      }
    ],
  };

}
