import { Component } from '@angular/core';
import { Alerts } from '../alerts/alerts';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { query } from '@angular/animations';
import { Captcha } from '../captcha/captcha';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, Alerts, Captcha],
  templateUrl: './login.html',
})
export class Login {
  loginForm: FormGroup;
  alertType: 'success' | 'error' | 'info' | 'warning' = 'info';
  alertMessage: string = '';
  isCaptchaValid: boolean = false;
  isSubmitting: boolean = false;

  constructor(private fb: FormBuilder, private router: Router) {
    this.loginForm = this.fb.group({
      userId: ['', [Validators.required, Validators.email]],
      dob: ['', Validators.required],
    });
  }

  onCaptchaValidated(isValid: boolean) {
    this.isCaptchaValid = isValid;
    if (!isValid && this.isSubmitting) {
      this.alertType = 'error';
      this.alertMessage = 'Please complete the reCAPTCHA verification.';
    }
  }
  onSubmit(): void {
    this.isSubmitting = true;
    this.loginForm.markAllAsTouched();

    if (!this.isCaptchaValid) {
      this.alertType = 'error';
      this.alertMessage = 'Please complete the reCAPTCHA verification.';
      return;
    }

    if (!this.loginForm.valid) {
      this.alertType = 'error';
      this.alertMessage = 'Please fill in all required fields correctly.';
      return;
    }

    // If we get here, both form and captcha are valid
    this.alertType = 'success';
    this.alertMessage = 'Login successful!';
    setTimeout(() => {
      this.alertMessage = '';
      this.router.navigate(['./mfa'], {queryParams: {flow: 'login'}});
    }, 1500);
  }

}
