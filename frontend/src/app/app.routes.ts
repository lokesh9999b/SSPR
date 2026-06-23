import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { MfaComponent } from './components/mfa/mfa'; 
import { Form } from './components/form/form'; 
import { Landing } from './components/landing/landing';
import { ResetPasswordComponent } from './components/reset_password/reset_password';


export const routes: Routes = [
  // When the app loads, it will show the registration form
  { path: '', redirectTo: 'landing', pathMatch: 'full' },
  { path: 'landing', component: Landing },
  { path: 'login', component: Login },
  { path: 'register', component: Form },
  // Add the route for the MFA component
  { path: 'mfa', component: MfaComponent },
  // Add the route for reset password
  { path: 'reset_password', component: ResetPasswordComponent }
];