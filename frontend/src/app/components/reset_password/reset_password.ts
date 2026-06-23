import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertsComponent } from '../alerts/alerts.component';

@Component({
  selector: 'app-reset_password',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AlertsComponent
  ],
  templateUrl: './reset_password.html',
  styleUrls: ['./reset_password.css']
})
export class ResetPasswordComponent {
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  passwordValue: string = '';
  confirmPasswordValue: string = '';
  alertMessage: string = '';
  alertType: 'success' | 'error' | 'info' | null = null;

  constructor(private router: Router) {}

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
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
    return /[!@#$%^&*()_+\-=\[\]{};':"|,.<>/?]/.test(password);
  }

  hasZero(password: string): boolean {
    return /0/.test(password);
  }

  passwordsMatch(): boolean {
    return this.passwordValue === this.confirmPasswordValue && this.passwordValue !== '';
  }

  onPasswordChange(event: Event): void {
    this.passwordValue = (event.target as HTMLInputElement).value;
  }

  onConfirmPasswordChange(event: Event): void {
    this.confirmPasswordValue = (event.target as HTMLInputElement).value;
  }

  resetPassword(): void {
    if (!this.passwordValue || !this.confirmPasswordValue) {
      this.alertType = 'error';
      this.alertMessage = 'Please fill in all fields';
      return;
    }

    if (!this.passwordsMatch()) {
      this.alertType = 'error';
      this.alertMessage = 'Passwords do not match';
      return;
    }

    // Here you would make an API call to update the password
    // For now, simulating a successful password reset
    this.alertType = 'success';
    this.alertMessage = 'Password reset successful!';
    
    // Navigate to login page after successful reset
    setTimeout(() => {
      this.router.navigate(['/login']);
    }, 1500);
  }
}
