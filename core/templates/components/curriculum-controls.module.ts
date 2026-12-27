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
 * @fileoverview Controls shared between curriculum lists and editors.
 */

import {CommonModule} from '@angular/common';
import {NgModule} from '@angular/core';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {MatAutocompleteModule} from '@angular/material/autocomplete';
import {MatCardModule} from '@angular/material/card';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatChipsModule} from '@angular/material/chips';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatRadioModule} from '@angular/material/radio';
import {MatSelectModule} from '@angular/material/select';
import {NgxMatSelectSearchModule} from 'ngx-mat-select-search';
import {I18nModule} from 'i18n/i18n.module';
import {LazyTabModule} from 'components/lazy-tab/lazy-tab.module';
import {
  NewSkillDialogComponent,
  NewTopicDialogComponent,
} from 'pages/topics-and-skills-dashboard-page/modals/creation-dialog.component';
import {FilteredChoicesFieldComponent} from './filter-fields/filtered-choices-field/filtered-choices-field.component';
import {MultiSelectionFieldComponent} from './filter-fields/multi-selection-field/multi-selection-field.component';
import {SkillSelectorComponent} from './skill-selector/skill-selector.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    I18nModule,
    LazyTabModule,
    MatAutocompleteModule,
    MatCardModule,
    MatCheckboxModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatRadioModule,
    MatSelectModule,
    NgxMatSelectSearchModule,
    ReactiveFormsModule,
  ],
  declarations: [
    FilteredChoicesFieldComponent,
    MultiSelectionFieldComponent,
    SkillSelectorComponent,
    NewSkillDialogComponent,
    NewTopicDialogComponent,
  ],
  exports: [
    FilteredChoicesFieldComponent,
    MultiSelectionFieldComponent,
    SkillSelectorComponent,
  ],
})
export class CurriculumControlsModule {}
