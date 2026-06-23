import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Alerts } from '../alerts/alerts';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, Alerts],
  templateUrl: './register.html',
})
export class Register {
  registerForm: FormGroup;
  alertType: 'success' | 'error' | 'info' | 'warning' = 'info';
  alertMessage: string = '';

  constructor(private fb: FormBuilder, private router: Router) {
    this.registerForm = this.fb.group({
      userId: ['', [Validators.required, Validators.email]],
      dob: ['', Validators.required],
      password: ['', Validators.required],
      confirmPassword: ['', Validators.required],
    });
  }

  onSubmit(): void {
    if (this.registerForm.valid && this.registerForm.value.password === this.registerForm.value.confirmPassword) {
      this.alertType = 'success';
      this.alertMessage = 'Registration successful!';
      setTimeout(() => {
        this.alertMessage = '';
        this.router.navigate(['./login']);
      }, 3000); // Increased timeout for better visibility
    } else if (this.registerForm.value.password !== this.registerForm.value.confirmPassword) {
      this.alertType = 'error';
      this.alertMessage = 'Passwords do not match.';
    } else {
      this.alertType = 'error';
      this.alertMessage = 'Form is invalid or missing required fields.';
      this.registerForm.markAllAsTouched();
    }
  }
}
