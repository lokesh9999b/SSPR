import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { Header } from "./components/header/header";

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Header, CommonModule],
  template: `
  <app-header *ngIf="showHeader"/>
  <router-outlet/>
  `,
})
export class AppComponent implements OnInit {
  title = 'angular-ecomm';
  showHeader = true;

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.showHeader = !(event.urlAfterRedirects === '/landing' || event.urlAfterRedirects === '/');
      });
  }
}
