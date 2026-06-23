import { Component, signal } from '@angular/core';
import { PrimaryButton } from "../primary-button/primary-button";
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [PrimaryButton],
  templateUrl: './header.html',
  standalone: true
})
export class Header {
  Cart = signal('Login');

  constructor(private router: Router) {}

  showButton() {
    console.log("clicked");
  }

  navigateToHome() {
    this.router.navigate(['/landing']);
  }
}
