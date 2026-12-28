// Copyright 2019 The Oppia Authors. All Rights Reserved.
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
 * @fileoverview Module for the story viewer page.
 */

import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {MatCardModule} from '@angular/material/card';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {RouterModule} from '@angular/router';
import {NgbModalModule, NgbTooltipModule} from '@ng-bootstrap/ng-bootstrap';
import {BaseModule} from 'base-components/base.module';
import {CurriculumControlsModule} from 'components/curriculum-controls.module';
import {BackgroundBannerModule} from 'components/common-layout-directives/common-elements/background-banner.module';
import {CommonElementsModule} from 'components/common-layout-directives/common-elements/common-elements.module';

import {SelectTopicsComponent} from './topic-selector/select-topics.component';
import {SkillsListComponent} from './skills-list/skills-list.component';
import {DeleteSkillModalComponent} from './modals/delete-skill-modal.component';
import {UnassignSkillFromTopicsModalComponent} from './modals/unassign-skill-from-topics-modal.component';
import {TopicsListComponent} from './topics-list/topics-list.component';
import {DeleteTopicModalComponent} from './modals/delete-topic-modal.component';
import {AssignSkillToTopicModalComponent} from './modals/assign-skill-to-topic-modal.component';
import {MergeSkillModalComponent} from 'components/skill-selector/merge-skill-modal.component';
import {TopicsAndSkillsDashboardPageComponent} from './topics-and-skills-dashboard-page.component';
import {TopicsAndSkillsDashboardNavbarBreadcrumbComponent} from './navbar/topics-and-skills-dashboard-navbar-breadcrumb.component';
import {ToastrModule} from 'ngx-toastr';
import {toastrConfig} from 'pages/oppia-root/app.module';
import {TopicsAndSkillsDashboardPageRootComponent} from './topics-and-skills-dashboard-page-root.component';
import {TopicsAndSkillsDashboardAuthGuard} from './topics-and-skills-dashboard-auth.guard';
import {TopicCreationService} from 'components/entity-creation-services/topic-creation.service';
import {CreateNewSkillModalService} from 'pages/topic-editor-page/services/create-new-skill-modal.service';

@NgModule({
  imports: [
    CommonModule,
    BaseModule,
    BackgroundBannerModule,
    CommonElementsModule,
    CurriculumControlsModule,
    FormsModule,
    MatCardModule,
    MatProgressSpinnerModule,
    NgbModalModule,
    NgbTooltipModule,
    ToastrModule.forRoot(toastrConfig),
    RouterModule.forChild([
      {
        path: '',
        component: TopicsAndSkillsDashboardPageRootComponent,
        canActivate: [TopicsAndSkillsDashboardAuthGuard],
      },
    ]),
  ],
  declarations: [
    SkillsListComponent,
    DeleteSkillModalComponent,
    UnassignSkillFromTopicsModalComponent,
    SelectTopicsComponent,
    AssignSkillToTopicModalComponent,
    MergeSkillModalComponent,
    TopicsListComponent,
    DeleteTopicModalComponent,
    SelectTopicsComponent,
    TopicsAndSkillsDashboardPageComponent,
    TopicsAndSkillsDashboardNavbarBreadcrumbComponent,
    DeleteTopicModalComponent,
    TopicsAndSkillsDashboardPageRootComponent,
  ],
  providers: [TopicCreationService, CreateNewSkillModalService],
})
export class TopicsAndSkillsDashboardPageModule {}
