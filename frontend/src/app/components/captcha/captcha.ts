import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RecaptchaModule, RecaptchaFormsModule } from 'ng-recaptcha';

@Component({
  selector: 'app-captcha',
  standalone: true,
  imports: [CommonModule, RecaptchaModule, RecaptchaFormsModule],
  template: `
    <div class="captcha-container">
      <re-captcha
        #captchaRef="reCaptcha"
        [siteKey]="siteKey"
        (resolved)="onResolved($event)"
      ></re-captcha>
    </div>
  `,
  styles: [`
    .captcha-container {
      margin: 15px 0;
      display: flex;
      justify-content: center;
    }
  `]
})
export class Captcha implements OnInit {
  @Output() captchaValidated = new EventEmitter<boolean>();
  
  // Replace this with your actual reCAPTCHA site key from Google reCAPTCHA admin console
  siteKey: string = '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI'; // This is Google's test key

  ngOnInit() {
    // Initial setup if needed
  }

  onResolved(response: string | null) {
    // The response contains the verification token from reCAPTCHA
    if (response) {
      this.captchaValidated.emit(true);
    } else {
      this.captchaValidated.emit(false);
    }
  }
}
