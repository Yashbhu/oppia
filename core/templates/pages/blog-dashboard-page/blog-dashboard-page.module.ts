// Copyright 2021 The Oppia Authors. All Rights Reserved.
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
 * @fileoverview Module for the blog-dashboard page.
 */

import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {BaseModule} from 'base-components/base.module';
import {LazyTabModule} from 'components/lazy-tab/lazy-tab.module';
import {MatButtonModule} from '@angular/material/button';
import {MatCardModule} from '@angular/material/card';
import {MatDividerModule} from '@angular/material/divider';
import {MatListModule} from '@angular/material/list';
import {MatMenuModule} from '@angular/material/menu';
import {MatTabsModule} from '@angular/material/tabs';
import {MatTooltipModule} from '@angular/material/tooltip';
import {TranslateModule} from '@ngx-translate/core';
import {RouterModule} from '@angular/router';
import {BlogDashboardPageComponent} from 'pages/blog-dashboard-page/blog-dashboard-page.component';
import {BlogDashboardNavbarBreadcrumbComponent} from 'pages/blog-dashboard-page/navbar/navbar-breadcrumb/blog-dashboard-navbar-breadcrumb.component';
import {BlogDashboardTileComponent} from 'pages/blog-dashboard-page/blog-dashboard-tile/blog-dashboard-tile.component';
import {BlogPostActionConfirmationModalComponent} from 'pages/blog-dashboard-page/blog-post-action-confirmation/blog-post-action-confirmation.component';
import {BlogPostEditorNavbarPreLogoActionComponent} from 'pages/blog-dashboard-page/navbar/navbar-pre-logo-action/blog-post-editor-pre-logo-action.component';
import {NgModule} from '@angular/core';
import {ToastrModule} from 'ngx-toastr';
import {toastrConfig} from 'pages/oppia-root/app.module';
import {BlogDashboardPageRootComponent} from './blog-dashboard-page-root.component';
import {BlogAuthorDetailsEditorComponent} from './modal-templates/author-detail-editor-modal.component';
import {BlogDashboardPageAuthGuard} from './blog-dashboard-page-auth.guard';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    BaseModule,
    LazyTabModule,
    MatButtonModule,
    MatCardModule,
    MatDividerModule,
    MatListModule,
    MatMenuModule,
    MatTabsModule,
    MatTooltipModule,
    TranslateModule,
    ToastrModule.forRoot(toastrConfig),
    RouterModule.forChild([
      {
        path: '',
        component: BlogDashboardPageRootComponent,
        canActivate: [BlogDashboardPageAuthGuard],
      },
    ]),
  ],
  declarations: [
    BlogDashboardNavbarBreadcrumbComponent,
    BlogDashboardTileComponent,
    BlogPostActionConfirmationModalComponent,
    BlogPostEditorNavbarPreLogoActionComponent,
    BlogDashboardPageComponent,
    BlogAuthorDetailsEditorComponent,
    BlogDashboardPageRootComponent,
  ],
})
export class BlogDashboardPageModule {}
