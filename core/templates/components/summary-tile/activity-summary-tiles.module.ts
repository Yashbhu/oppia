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
 * @fileoverview Collection and exploration tiles used outside the editor.
 */

import {CommonModule} from '@angular/common';
import {NgModule} from '@angular/core';
import {MatCardModule} from '@angular/material/card';
import {NgbTooltipModule} from '@ng-bootstrap/ng-bootstrap';
import {TranslateModule} from '@ngx-translate/core';
import {StringUtilityPipesModule} from 'filters/string-utility-filters/string-utility-pipes.module';
import {SummarizeNonnegativeNumberPipe} from 'filters/summarize-nonnegative-number.pipe';
import {CollectionSummaryTileComponent} from './collection-summary-tile.component';
import {ExplorationSummaryTileComponent} from './exploration-summary-tile.component';

@NgModule({
  imports: [
    CommonModule,
    MatCardModule,
    NgbTooltipModule,
    StringUtilityPipesModule,
    TranslateModule,
  ],
  declarations: [
    CollectionSummaryTileComponent,
    ExplorationSummaryTileComponent,
    SummarizeNonnegativeNumberPipe,
  ],
  exports: [
    CollectionSummaryTileComponent,
    ExplorationSummaryTileComponent,
    SummarizeNonnegativeNumberPipe,
  ],
})
export class ActivitySummaryTilesModule {}
