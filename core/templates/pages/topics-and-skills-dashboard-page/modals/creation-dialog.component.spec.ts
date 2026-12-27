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
 * @fileoverview Tests for the topic and skill creation dialogs.
 */

import {NO_ERRORS_SCHEMA} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {By} from '@angular/platform-browser';
import {MatBottomSheetRef} from '@angular/material/bottom-sheet';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {Subject} from 'rxjs';
import {MockTranslatePipe} from 'tests/unit-test-utils';
import {CreateNewSkillModalComponent} from './create-new-skill-modal.component';
import {CreateNewTopicModalComponent} from './create-new-topic-modal.component';
import {
  NewSkillDialogComponent,
  NewTopicDialogComponent,
} from './creation-dialog.component';

describe('Creation dialogs', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [
        NewSkillDialogComponent,
        NewTopicDialogComponent,
        MockTranslatePipe,
      ],
      providers: [NgbActiveModal],
      schemas: [NO_ERRORS_SCHEMA],
    });
  });

  it('should load the topic form and remove the temporary cancel button', async () => {
    const fixture = TestBed.createComponent(NewTopicDialogComponent);
    fixture.detectChanges();
    const cancelButton = By.css('button');
    expect(fixture.debugElement.query(cancelButton)).toBeTruthy();

    const editor = await fixture.componentInstance.loadEditor();
    expect(new editor().tab).toBe(CreateNewTopicModalComponent);
    fixture.debugElement
      .query(By.css('oppia-lazy-tab'))
      .triggerEventHandler('tabCreated', {});
    fixture.detectChanges();

    expect(fixture.debugElement.query(cancelButton)).toBeNull();
  });

  it('should allow cancellation before the skill form is ready', async () => {
    const fixture = TestBed.createComponent(NewSkillDialogComponent);
    const modal = TestBed.inject(NgbActiveModal);
    spyOn(modal, 'dismiss');
    fixture.detectChanges();

    const pendingEditor = fixture.componentInstance.loadEditor();
    fixture.debugElement
      .query(By.css('button'))
      .triggerEventHandler('click', {});
    expect(modal.dismiss).toHaveBeenCalled();
    fixture.destroy();

    const editor = await pendingEditor;
    expect(new editor().tab).toBe(CreateNewSkillModalComponent);
  });

  it('should dismiss the bottom sheet while the topic form is loading', () => {
    const sheet: jasmine.SpyObj<MatBottomSheetRef<NewTopicDialogComponent>> =
      jasmine.createSpyObj('MatBottomSheetRef', ['dismiss', 'keydownEvents']);
    sheet.keydownEvents.and.returnValue(new Subject<KeyboardEvent>());
    TestBed.configureTestingModule({
      providers: [{provide: MatBottomSheetRef, useValue: sheet}],
    });
    const fixture = TestBed.createComponent(NewTopicDialogComponent);
    fixture.detectChanges();

    fixture.debugElement
      .query(By.css('button'))
      .triggerEventHandler('click', {});

    expect(sheet.dismiss).toHaveBeenCalledWith('cancel');
  });
});
