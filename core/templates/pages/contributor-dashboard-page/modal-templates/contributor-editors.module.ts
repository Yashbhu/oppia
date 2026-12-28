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
 * @fileoverview Lazy entry points for contribution and review dialogs.
 */

import {CommonModule} from '@angular/common';
import {NgModule} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {NgbTooltipModule} from '@ng-bootstrap/ng-bootstrap';
import {SharedComponentsModule} from 'components/shared-component.module';
import {SharedFormsModule} from 'components/forms/shared-forms.module';
import {RteHelperService} from 'services/rte-helper.service';
import {InteractionExtensionsModule} from 'interactions/interactions.module';
import {QuestionsOpportunitiesSelectDifficultyModalComponent} from 'pages/topic-editor-page/modal-templates/questions-opportunities-select-difficulty-modal.component';
import {QuestionSuggestionEditorModalComponent} from './question-suggestion-editor-modal.component';
import {QuestionSuggestionReviewModalComponent} from './question-suggestion-review-modal.component';
import {TranslationModalComponent} from './translation-modal.component';
import {TranslationSuggestionReviewModalComponent} from './translation-suggestion-review-modal.component';

@NgModule({imports: [SharedComponentsModule]})
export class SelectDifficultyModule {
  readonly tab = QuestionsOpportunitiesSelectDifficultyModalComponent;
}

@NgModule({imports: [SharedComponentsModule, InteractionExtensionsModule]})
export class SuggestQuestionModule {
  readonly tab = QuestionSuggestionEditorModalComponent;
}

@NgModule({imports: [SharedComponentsModule, InteractionExtensionsModule]})
export class ReviewQuestionModule {
  readonly tab = QuestionSuggestionReviewModalComponent;
}

// Translation temporarily customizes how the editor opens widget dialogs.
@NgModule({imports: [SharedComponentsModule], providers: [RteHelperService]})
export class SuggestTranslationModule {
  readonly tab = TranslationModalComponent;
}

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    SharedComponentsModule,
    SharedFormsModule,
    NgbTooltipModule,
  ],
  declarations: [TranslationSuggestionReviewModalComponent],
})
export class ReviewTranslationModule {
  readonly tab = TranslationSuggestionReviewModalComponent;
}
