import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class UiStateService {
  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  showLoader(): void {
    this.isLoading.set(true);
  }
  hideLoader(): void {
    this.isLoading.set(false);
  }

  showError(message: string): void {
    this.errorMessage.set(message);
    setTimeout(() => this.clearError(), 5000);
  }

  clearError(): void {
    this.errorMessage.set(null);
  }
}
