import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DemoSwitcherComponent } from './shared/ui/demo-switcher.component';
import { ToastHostComponent } from './shared/ui/toast-host.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastHostComponent, DemoSwitcherComponent],
  template: `<router-outlet /><app-toast-host /><app-demo-switcher />`,
})
export class AppComponent {}
