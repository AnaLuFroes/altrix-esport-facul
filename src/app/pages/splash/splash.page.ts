import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-splash',
  templateUrl: './splash.page.html',
  styleUrls: ['./splash.page.scss'],
  standalone: false,
})
export class SplashPage {
  constructor(private router: Router) {}

  getStarted() {
    this.router.navigate(['/auth/register']);
  }

  irParaLogin() {
    this.router.navigate(['/auth/login']);
  }
}
