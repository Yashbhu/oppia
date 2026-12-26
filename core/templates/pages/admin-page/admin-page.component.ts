// Copyright 2014 The Oppia Authors. All Rights Reserved.
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS-IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

/**
 * @fileoverview Data and component for the Oppia admin page.
 */

import {
  ChangeDetectorRef,
  Component,
  ComponentRef,
  EventEmitter,
} from '@angular/core';
import {AppConstants} from 'app.constants';
import {WindowRef} from 'services/contextual/window-ref.service';
import type {AdminPlatformParametersTabComponent} from './platform-parameters-tab/admin-platform-parameters-tab.component';
import type {AdminPlatformParametersTabModule} from './platform-parameters-tab/admin-platform-parameters-tab.module';
import {AdminRouterService} from './services/admin-router.service';

@Component({
  selector: 'oppia-admin-page',
  templateUrl: './admin-page.component.html',
  styleUrls: ['./admin-page.component.css'],
})
export class AdminPageComponent {
  statusMessage = '';
  inDevMode = AppConstants.DEV_MODE;
  adminPageTabChange: EventEmitter<string> = new EventEmitter();

  readonly loadPlatformParametersTab = (): Promise<
    typeof AdminPlatformParametersTabModule
  > =>
    import(
      './platform-parameters-tab/admin-platform-parameters-tab.module'
    ).then(module => module.AdminPlatformParametersTabModule);

  constructor(
    private adminRouterService: AdminRouterService,
    private changeDetectorRef: ChangeDetectorRef,
    private windowRef: WindowRef
  ) {}

  ngOnInit(): void {
    this.adminRouterService.showTab(this.windowRef.nativeWindow.location.hash);
    this.windowRef.nativeWindow.onhashchange = () => {
      this.adminRouterService.showTab(
        this.windowRef.nativeWindow.location.hash
      );
    };
  }

  isActivitiesTabOpen(): boolean {
    return this.adminRouterService.isActivitiesTabOpen();
  }

  isPlatformParamsTabOpen(): boolean {
    return this.adminRouterService.isPlatformParamsTabOpen();
  }

  isRolesTabOpen(): boolean {
    return this.adminRouterService.isRolesTabOpen();
  }

  isMiscTabOpen(): boolean {
    return this.adminRouterService.isMiscTabOpen();
  }

  connectPlatformParametersTab(
    tab: ComponentRef<AdminPlatformParametersTabComponent>
  ): void {
    const subscription = tab.instance.setStatusMessage.subscribe(
      (message: string) => this.setStatusMessage(message)
    );
    tab.onDestroy(() => subscription.unsubscribe());
  }

  setStatusMessage(statusMessage: string): void {
    this.statusMessage = statusMessage;
    this.changeDetectorRef.detectChanges();
  }
}
