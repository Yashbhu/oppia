// Copyright 2026 The Oppia Authors. All Rights Reserved.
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
 * @fileoverview Forms and dialogs shared by topic and skill editors.
 */

import {DragDropModule} from '@angular/cdk/drag-drop';
import {CommonModule} from '@angular/common';
import {NgModule} from '@angular/core';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import {BaseModule} from 'base-components/base.module';
import {MaterialModule} from 'modules/material.module';
import {RichTextComponentsModule} from 'rich_text_components/rich-text-components.module';
import {BackgroundBannerModule} from './common-layout-directives/common-elements/background-banner.module';
import {CommonElementsModule} from './common-layout-directives/common-elements/common-elements.module';
import {SharedFormsModule} from './forms/shared-forms.module';
import {ConfirmQuestionExitModalComponent} from './question-directives/modal-templates/confirm-question-exit-modal.component';
import {CreateNewSkillModalComponent} from 'pages/topics-and-skills-dashboard-page/modals/create-new-skill-modal.component';
import {EditThumbnailModalComponent} from './forms/custom-forms-directives/edit-thumbnail-modal.component';
import {FilteredChoicesFieldComponent} from './filter-fields/filtered-choices-field/filtered-choices-field.component';
import {ImageUploaderComponent} from './forms/custom-forms-directives/image-uploader.component';
import {ImageUploaderModalComponent} from './forms/custom-forms-directives/image-uploader-modal.component';
import {MultiSelectionFieldComponent} from './filter-fields/multi-selection-field/multi-selection-field.component';
import {PreviewThumbnailComponent} from 'pages/topic-editor-page/modal-templates/preview-thumbnail.component';
import {ReviewMaterialEditorComponent} from './review-material-editor/review-material-editor.component';
import {RubricsEditorComponent} from './rubrics-editor/rubrics-editor.component';
import {SavePendingChangesModalComponent} from './save-pending-changes/save-pending-changes-modal.component';
import {SelectSkillModalComponent} from './skill-selector/select-skill-modal.component';
import {SkillSelectorComponent} from './skill-selector/skill-selector.component';
import {StaleTabInfoModalComponent} from './stale-tab-info/stale-tab-info-modal.component';
import {SummaryListHeaderComponent} from './state-directives/answer-group-editor/summary-list-header.component';
import {ThumbnailDisplayComponent} from './forms/custom-forms-directives/thumbnail-display.component';
import {ThumbnailUploaderComponent} from './forms/custom-forms-directives/thumbnail-uploader.component';
import {TopicsAndSkillsDashboardNavbarBreadcrumbComponent} from 'pages/topics-and-skills-dashboard-page/navbar/topics-and-skills-dashboard-navbar-breadcrumb.component';
import {UnsavedChangesStatusInfoModalComponent} from './unsaved-changes-status-info/unsaved-changes-status-info-modal.component';
import {UrlFragmentEditorComponent} from './url-fragment-editor/url-fragment-editor.component';

@NgModule({
  imports: [
    BackgroundBannerModule,
    BaseModule,
    CommonElementsModule,
    CommonModule,
    DragDropModule,
    FormsModule,
    MaterialModule,
    NgbModule,
    ReactiveFormsModule,
    RichTextComponentsModule,
    SharedFormsModule,
  ],
  declarations: [
    ConfirmQuestionExitModalComponent,
    CreateNewSkillModalComponent,
    EditThumbnailModalComponent,
    FilteredChoicesFieldComponent,
    ImageUploaderComponent,
    ImageUploaderModalComponent,
    MultiSelectionFieldComponent,
    PreviewThumbnailComponent,
    ReviewMaterialEditorComponent,
    RubricsEditorComponent,
    SavePendingChangesModalComponent,
    SelectSkillModalComponent,
    SkillSelectorComponent,
    StaleTabInfoModalComponent,
    SummaryListHeaderComponent,
    ThumbnailDisplayComponent,
    ThumbnailUploaderComponent,
    TopicsAndSkillsDashboardNavbarBreadcrumbComponent,
    UnsavedChangesStatusInfoModalComponent,
    UrlFragmentEditorComponent,
  ],
  exports: [
    BackgroundBannerModule,
    BaseModule,
    CommonElementsModule,
    CommonModule,
    DragDropModule,
    FormsModule,
    MaterialModule,
    NgbModule,
    ReactiveFormsModule,
    RichTextComponentsModule,
    SharedFormsModule,
    ConfirmQuestionExitModalComponent,
    CreateNewSkillModalComponent,
    EditThumbnailModalComponent,
    FilteredChoicesFieldComponent,
    ImageUploaderComponent,
    ImageUploaderModalComponent,
    MultiSelectionFieldComponent,
    PreviewThumbnailComponent,
    ReviewMaterialEditorComponent,
    RubricsEditorComponent,
    SavePendingChangesModalComponent,
    SelectSkillModalComponent,
    SkillSelectorComponent,
    SummaryListHeaderComponent,
    ThumbnailDisplayComponent,
    ThumbnailUploaderComponent,
    TopicsAndSkillsDashboardNavbarBreadcrumbComponent,
    UrlFragmentEditorComponent,
  ],
})
export class CurriculumEditorModule {}
