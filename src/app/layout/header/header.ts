import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { TokenService } from '../../core/services/token-service';

@Component({
  selector: 'app-header',
  imports: [RouterLinkActive, RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  private tokenService = inject(TokenService);
  private router = inject(Router);

  isAuthenticated = this.tokenService.isAuthenticated;

  isMenuOpen = signal(false);

  toggleMenu() {
    this.isMenuOpen.update((value: boolean) => !value);
  }

  closeMenu() {
    this.isMenuOpen.set(false);
  }
}
