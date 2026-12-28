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
 * @fileoverview Hosts for the topic and skill creation dialogs.
 */

import {Component, Optional, Type} from '@angular/core';
import {MatBottomSheetRef} from '@angular/material/bottom-sheet';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {ConfirmOrCancelModal} from 'components/common-layout-directives/common-elements/confirm-or-cancel-modal.component';
import type {
  NewSkillEditorModule,
  NewTopicEditorModule,
} from './creation-editors.module';

@Component({
  selector: 'oppia-new-topic-dialog',
  templateUrl: './creation-dialog.component.html',
})
export class NewTopicDialogComponent extends ConfirmOrCancelModal {
  ready = false;
  readonly loadEditor = async (): Promise<Type<NewTopicEditorModule>> =>
    (await import('./creation-editors.module')).NewTopicEditorModule;

  constructor(
    @Optional() activeModal: NgbActiveModal,
    @Optional() bottomSheetRef?: MatBottomSheetRef<NewTopicDialogComponent>
  ) {
    super(activeModal, bottomSheetRef);
  }
}

@Component({
  selector: 'oppia-new-skill-dialog',
  templateUrl: './creation-dialog.component.html',
})
export class NewSkillDialogComponent extends ConfirmOrCancelModal {
  ready = false;
  readonly loadEditor = async (): Promise<Type<NewSkillEditorModule>> =>
    (await import('./creation-editors.module')).NewSkillEditorModule;

  constructor(
    @Optional() activeModal: NgbActiveModal,
    @Optional() bottomSheetRef?: MatBottomSheetRef<NewSkillDialogComponent>
  ) {
    super(activeModal, bottomSheetRef);
  }
}
