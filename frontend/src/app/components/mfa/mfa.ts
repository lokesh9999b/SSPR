import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { trigger, style, animate, transition } from '@angular/animations';
import { ActivatedRoute, Params, Router } from '@angular/router';

@Component({
  selector: 'app-mfa',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './mfa.html',
  styleUrls: ['./mfa.css'],
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('500ms ease-in', style({ opacity: 1 }))
      ])
    ])
  ]
})
export class MfaComponent implements OnInit {
  mfaForm: FormGroup;
  currentStep: number = 1;
  // ✅ New property to track the chosen OTP method
  otpMethod: 'mobile' | 'email' | null = null;

  userMobile: string = '+1******5555';
  userEmail: string = 'us******@example.com';

  // New properties for alert message
  alertMessage: string = '';
  alertType: 'success' | 'error' | 'info' | null = null;

  constructor(private fb: FormBuilder, private route: ActivatedRoute, private router: Router) {
    this.mfaForm = this.fb.group({
      mobileOtp: this.fb.group({
        digit1: ['', Validators.required],
        digit2: ['', Validators.required],
        digit3: ['', Validators.required],
        digit4: ['', Validators.required],
        digit5: ['', Validators.required],
        digit6: ['', Validators.required],
      }, { disabled: true }), // Start as disabled
      emailOtp: this.fb.group({
        digit1: ['', Validators.required],
        digit2: ['', Validators.required],
        digit3: ['', Validators.required],
        digit4: ['', Validators.required],
        digit5: ['', Validators.required],
        digit6: ['', Validators.required],
      }, { disabled: true }) // Start as disabled
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe((params: Params) => {
      this.currentStep = 1; // Always start with OTP selection
    });
  }

  // Removed security questions related methods

  // Move to OTP input step
  nextStep(): void {
    if (this.otpMethod) {
      this.currentStep = 3;
    }
  }

  // ✅ New method to handle OTP selection
  selectOtpMethod(method: 'mobile' | 'email'): void {
    this.otpMethod = method;
    if (method === 'mobile') {
      this.mfaForm.get('mobileOtp')?.enable();
      this.mfaForm.get('emailOtp')?.disable();
    } else {
      this.mfaForm.get('emailOtp')?.enable();
      this.mfaForm.get('mobileOtp')?.disable();
    }
    // Only show OTP card after user selects method
    this.currentStep = 3;
  }

  onOtpInput(event: any, nextInput: HTMLInputElement | null, prevInput: HTMLInputElement | null): void {
    const input = event.target as HTMLInputElement;
    const key = event.key;

    if (key.match(/^[0-9]$/) && input.value.length > 0 && nextInput) {
      nextInput.focus();
    }
    else if (key === 'Backspace' && input.value === '' && prevInput) {
      prevInput.focus();
    }
  }

  submitMfa(): void {
    if (!this.mfaForm.valid) {
      this.alertType = 'error';
      this.alertMessage = 'Please enter a valid OTP code';
      this.mfaForm.markAllAsTouched();
      return;
    }

    // Get the OTP value based on selected method
    const otpGroup = this.otpMethod === 'mobile' ? 
      this.mfaForm.get('mobileOtp') : 
      this.mfaForm.get('emailOtp');

    if (!otpGroup) {
      this.alertType = 'error';
      this.alertMessage = 'Please select a verification method';
      return;
    }

    // Combine all digits into a single OTP string
    const otp = Object.values(otpGroup.value).join('');
    
    // Here you would typically make an API call to verify the OTP
    // For now, simulating a successful verification
    const mockVerifyOtp = (otp: string): Promise<boolean> => {
      return new Promise((resolve) => {
        setTimeout(() => {
          // Mock validation - in real app, this would be an API call
          const isValid = otp.length === 6;
          resolve(isValid);
        }, 1000);
      });
    };

    // Show loading state
    this.alertType = 'info';
    this.alertMessage = 'Verifying OTP...';

    // Verify OTP
    mockVerifyOtp(otp).then((isValid) => {
      if (isValid) {
        const workflow = this.route.snapshot.queryParams['flow'];
        this.alertType = 'success';
        
        if (workflow === 'login') {
          this.alertMessage = 'OTP verified successfully!';
          setTimeout(() => {
            this.router.navigate(['/reset_password']);
          }, 1500);
        } else {
          this.alertMessage = 'Registration successful!';
          setTimeout(() => {
            this.router.navigate(['/landing']);
          }, 1500);
        }
      } else {
        this.alertType = 'error';
        this.alertMessage = 'Invalid OTP code. Please try again.';
        otpGroup.reset();
      }
    });
  }
}