import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AnimationOptions, LottieComponent } from 'ngx-lottie';
import { AnimationItem } from 'lottie-web';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [
    CommonModule,
    LottieComponent // 🔑 Required for <ng-lottie>
  ],
  templateUrl: './landing.html',
  styleUrls: ['./landing.css']
})
export class Landing implements OnInit, OnDestroy {
  lottieOptions: AnimationOptions = {
  path: '../../assets/animations/landing.json',
  renderer: 'svg',
  loop: true,
  autoplay: true,
  animationData: null,
};


  private animationItem: AnimationItem | undefined;

  constructor(private router: Router) {}

  ngOnInit(): void {}

  animationCreated(event: AnimationItem): void {
    console.log('Lottie animation created:', event);
    this.animationItem = event;
  }

  play(): void {
    this.animationItem?.play();
  }

  pause(): void {
    this.animationItem?.pause();
  }

  stop(): void {
    this.animationItem?.stop();
  }

  ngOnDestroy(): void {
    this.animationItem?.destroy();
  }

  onLoginClick(): void {
    this.router.navigate(['./login']);
  }

  onRegisterClick(): void {
    this.router.navigate(['./register']);
  }
}
