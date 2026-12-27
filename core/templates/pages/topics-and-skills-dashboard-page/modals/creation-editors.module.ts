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
 * @fileoverview Topic and skill editors loaded only when a user opens a creation dialog.
 */

import {NgModule} from '@angular/core';
import {CurriculumEditorModule} from 'components/curriculum-editor.module';
import {RteHelperService} from 'services/rte-helper.service';
import {CreateNewTopicModalComponent} from './create-new-topic-modal.component';
import {CreateNewSkillModalComponent} from './create-new-skill-modal.component';

@NgModule({
  imports: [CurriculumEditorModule],
  declarations: [CreateNewTopicModalComponent],
})
export class NewTopicEditorModule {
  readonly tab = CreateNewTopicModalComponent;
}

@NgModule({
  imports: [CurriculumEditorModule],
  providers: [RteHelperService],
})
export class NewSkillEditorModule {
  readonly tab = CreateNewSkillModalComponent;
}
