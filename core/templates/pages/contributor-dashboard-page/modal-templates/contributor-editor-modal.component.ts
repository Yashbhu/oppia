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
 * @fileoverview Opens a contribution dialog without loading all the editors
 * when a user visits the dashboard.
 */

import {Component, EventEmitter, Optional, Type} from '@angular/core';
import {MatBottomSheetRef} from '@angular/material/bottom-sheet';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {ConfirmOrCancelModal} from 'components/common-layout-directives/common-elements/confirm-or-cancel-modal.component';
import type {TabModule} from 'components/lazy-tab/lazy-tab.component';
import type {QuestionSuggestionModalValue} from './question-suggestion-review-modal.component';
import type {
  ActiveContributionDict,
  PendingSuggestionDict,
} from './translation-suggestion-review-modal.component';
import type {TranslationOpportunity} from './translation-modal.component';
import type {Question} from 'domain/question/question.model';
import type {Skill} from 'domain/skill/skill.model';
import type {State} from 'domain/state/state.model';
import type {MisconceptionSkillMap} from 'domain/skill/misconception.model';

export type QuestionEditorInputs = {
  skill: Skill;
  skillDifficulty: number;
} & (
  | {suggestionId: ''; questionId: null}
  | {
      suggestionId: string;
      question: Question;
      questionId: string;
      questionStateData: State;
    }
);

type EditorConfig =
  | {module: 'SelectDifficultyModule'; inputs: {skillId: string}}
  | {
      module: 'SuggestTranslationModule';
      inputs: {opportunity: TranslationOpportunity};
    }
  | {module: 'SuggestQuestionModule'; inputs: QuestionEditorInputs}
  | {
      module: 'ReviewQuestionModule';
      inputs: {
        question: Question | undefined;
        suggestionId: string;
        reviewable: boolean;
        misconceptionsBySkill: MisconceptionSkillMap;
        suggestionIdToContribution: Record<string, ActiveContributionDict>;
      };
    }
  | {
      module: 'ReviewTranslationModule';
      inputs: {
        initialSuggestionId: string;
        reviewable: boolean;
        suggestionIdToContribution: Record<string, ActiveContributionDict>;
      };
    };

@Component({
  selector: 'oppia-contributor-editor-modal',
  templateUrl: './contributor-editor-modal.component.html',
})
export class ContributorEditorModalComponent extends ConfirmOrCancelModal {
  config!: EditorConfig;
  subheading!: string;
  ready = false;

  // The dashboard subscribes as soon as NgbModal opens. Pass the same
  // emitters to the review dialog before its first change detection.
  readonly editSuggestionEmitter =
    new EventEmitter<QuestionSuggestionModalValue>();
  readonly queuedSuggestionEmit = new EventEmitter<PendingSuggestionDict>();
  readonly queuedSuggestionSummaryEmit =
    new EventEmitter<PendingSuggestionDict>();

  constructor(
    @Optional() activeModal: NgbActiveModal,
    @Optional()
    bottomSheetRef?: MatBottomSheetRef<ContributorEditorModalComponent>
  ) {
    super(activeModal, bottomSheetRef);
  }

  readonly loadEditor = async (): Promise<Type<TabModule<object>>> => {
    const editors = await import('./contributor-editors.module');
    return editors[this.config.module];
  };

  initializeEditor(instance: object): void {
    Object.assign(instance, this.config.inputs);
    if (this.config.module === 'ReviewQuestionModule') {
      Object.assign(instance, {
        editSuggestionEmitter: this.editSuggestionEmitter,
      });
    } else if (this.config.module === 'ReviewTranslationModule') {
      Object.assign(instance, {
        subheading: this.subheading,
        queuedSuggestionEmit: this.queuedSuggestionEmit,
        queuedSuggestionSummaryEmit: this.queuedSuggestionSummaryEmit,
      });
    }
    this.ready = true;
  }
}
