import { Component, signal } from '@angular/core';
import { HeaderComponent } from '../components/header-component/header-component';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet, HeaderComponent],
  selector: 'app-home',
  styleUrl: './home-component.css',
  templateUrl: './home-component.html',
})
export class HomeComponent {
  pageTitle = signal('Home') 
}
