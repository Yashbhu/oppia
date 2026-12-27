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
 * @fileoverview Tests for deferred contribution dialogs.
 */

import {MatBottomSheetRef} from '@angular/material/bottom-sheet';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {Subject} from 'rxjs';
import {ContributorEditorModalComponent} from './contributor-editor-modal.component';
import {QuestionsOpportunitiesSelectDifficultyModalComponent} from 'pages/topic-editor-page/modal-templates/questions-opportunities-select-difficulty-modal.component';
import {QuestionSuggestionEditorModalComponent} from './question-suggestion-editor-modal.component';
import {QuestionSuggestionReviewModalComponent} from './question-suggestion-review-modal.component';
import {TranslationModalComponent} from './translation-modal.component';
import {TranslationSuggestionReviewModalComponent} from './translation-suggestion-review-modal.component';

describe('Contributor editor modal', () => {
  let dialog: ContributorEditorModalComponent;

  beforeEach(() => {
    dialog = new ContributorEditorModalComponent(new NgbActiveModal());
  });

  it('should open the matching editor for each type of contribution', async () => {
    const editors = await import('./contributor-editors.module');

    expect(new editors.SelectDifficultyModule().tab).toBe(
      QuestionsOpportunitiesSelectDifficultyModalComponent
    );
    expect(new editors.SuggestQuestionModule().tab).toBe(
      QuestionSuggestionEditorModalComponent
    );
    expect(new editors.ReviewQuestionModule().tab).toBe(
      QuestionSuggestionReviewModalComponent
    );
    expect(new editors.SuggestTranslationModule().tab).toBe(
      TranslationModalComponent
    );
    expect(new editors.ReviewTranslationModule().tab).toBe(
      TranslationSuggestionReviewModalComponent
    );
  });

  it('should select the requested module and transfer inputs before displaying it', async () => {
    dialog.config = {
      module: 'SelectDifficultyModule',
      inputs: {skillId: 'skill1'},
    };
    const module = await dialog.loadEditor();
    const editor = {};
    expect(dialog.ready).toBeFalse();
    expect(module).toBe(
      (await import('./contributor-editors.module')).SelectDifficultyModule
    );

    dialog.initializeEditor(editor);

    expect(editor).toEqual({skillId: 'skill1'});
    expect(dialog.ready).toBeTrue();
  });

  it('should preserve the heading and subscriptions during a translation review', () => {
    const inputs = {
      initialSuggestionId: 'id1',
      suggestionIdToContribution: {},
      reviewable: true,
    };
    dialog.config = {module: 'ReviewTranslationModule', inputs};
    dialog.subheading = 'Topic / Chapter';
    const editor = {};
    dialog.initializeEditor(editor);

    expect(editor).toEqual({
      ...inputs,
      subheading: dialog.subheading,
      queuedSuggestionSummaryEmit: dialog.queuedSuggestionSummaryEmit,
      queuedSuggestionEmit: dialog.queuedSuggestionEmit,
    });
  });

  it('should retain the subscriber when forwarding a question for editing', async () => {
    const {Question} = await import('domain/question/question.model');
    const inputs = {
      question: Question.createDefaultQuestion(['skill1']),
      suggestionId: 'id1',
      suggestionIdToContribution: {},
      reviewable: true,
      misconceptionsBySkill: {},
    };
    dialog.config = {module: 'ReviewQuestionModule', inputs};
    const editor = {};
    dialog.initializeEditor(editor);

    expect(editor).toEqual({
      ...inputs,
      editSuggestionEmitter: dialog.editSuggestionEmitter,
    });
  });

  it('should dismiss the bottom sheet while the editor is loading', () => {
    const sheet: jasmine.SpyObj<
      MatBottomSheetRef<ContributorEditorModalComponent>
    > = jasmine.createSpyObj('MatBottomSheetRef', ['dismiss', 'keydownEvents']);
    sheet.keydownEvents.and.returnValue(new Subject<KeyboardEvent>());
    const modal = new NgbActiveModal();
    spyOn(modal, 'dismiss');
    const editor = new ContributorEditorModalComponent(modal, sheet);

    editor.cancel();

    expect(sheet.dismiss).toHaveBeenCalledWith('cancel');
    expect(modal.dismiss).not.toHaveBeenCalled();
  });
});
