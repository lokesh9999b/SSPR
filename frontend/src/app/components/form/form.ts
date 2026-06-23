import { Component } from '@angular/core';
import { NgForm } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { CommonModule, NgClass } from '@angular/common';
import { Router } from '@angular/router';
import { Alerts } from '../alerts/alerts';

@Component({
  selector: 'app-form',
  standalone: true,
  imports: [FormsModule, CommonModule, NgClass, Alerts], // Add Alerts to imports
  templateUrl: './form.html',
})
export class Form {
  passwordValue: string = '';
  confirmPasswordValue: string = '';
  showPassword = false; // ADD THIS: For password visibility toggle
  showConfirmPassword = false; // ADD THIS: For confirm password visibility

  // For custom alert
  alertType: 'success' | 'error' | 'info' | 'warning' = 'info';
  alertMessage: string = '';

  // 2. Inject the Router in the constructor
  constructor(private router: Router) {}

  // ADD THIS: Toggles password visibility
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  // ADD THIS: Toggles confirm password visibility
  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onPasswordChange(event: any): void {
    this.passwordValue = event.target.value;
  }

  onConfirmPasswordChange(event: any): void {
    this.confirmPasswordValue = event.target.value;
  }

  passwordsMatch(): boolean {
    return this.passwordValue === this.confirmPasswordValue && this.passwordValue !== '';
  }

  hasUppercase(password: string): boolean {
    return /[A-Z]/.test(password);
  }

  hasLowercase(password: string): boolean {
    return /[a-z]/.test(password);
  }

  hasNumber(password: string): boolean {
    return /[1-9]/.test(password);
  }

  hasSpecialChar(password: string): boolean {
    return /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
  }

  hasZero(password: string): boolean {
    return /0/.test(password);
  }

  submit(form: NgForm): void {
    if (form.valid && this.passwordsMatch()) {
      this.alertType = 'success';
      this.alertMessage = 'Account created successfully!';
      setTimeout(() => {
        this.alertMessage = '';
        this.router.navigate(['./mfa']);
      }, 3000);
    } else {
      this.alertType = 'error';
      this.alertMessage = 'Form is invalid or passwords do not match';
    }
  }
}