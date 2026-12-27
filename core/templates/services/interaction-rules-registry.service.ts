// Copyright 2020 The Oppia Authors. All Rights Reserved.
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
 * @fileoverview Service for getting the rules services of interactions.
 */

import {Injectable, Injector, Type} from '@angular/core';

import {
  AlgebraicExpressionInputRulesService,
  // eslint-disable-next-line max-len
} from 'interactions/AlgebraicExpressionInput/directives/algebraic-expression-input-rules.service';
import {CodeReplRulesService} from 'interactions/CodeRepl/directives/code-repl-rules.service';
import {ContinueRulesService} from 'interactions/Continue/directives/continue-rules.service';
import {
  DragAndDropSortInputRulesService,
  // eslint-disable-next-line max-len
} from 'interactions/DragAndDropSortInput/directives/drag-and-drop-sort-input-rules.service';
import {EndExplorationRulesService} from 'interactions/EndExploration/directives/end-exploration-rules.service';
import {FractionInputRulesService} from 'interactions/FractionInput/directives/fraction-input-rules.service';
import {GraphInputRulesService} from 'interactions/GraphInput/directives/graph-input-rules.service';
import {ImageClickInputRulesService} from 'interactions/ImageClickInput/directives/image-click-input-rules.service';
import {InteractiveMapRulesService} from 'interactions/InteractiveMap/directives/interactive-map-rules.service';
import {
  ItemSelectionInputRulesService,
  // eslint-disable-next-line max-len
} from 'interactions/ItemSelectionInput/directives/item-selection-input-rules.service';
import {
  MathEquationInputRulesService,
  // eslint-disable-next-line max-len
} from 'interactions/MathEquationInput/directives/math-equation-input-rules.service';
import {
  MultipleChoiceInputRulesService,
  // eslint-disable-next-line max-len
} from 'interactions/MultipleChoiceInput/directives/multiple-choice-input-rules.service';
import {MusicNotesInputRulesService} from 'interactions/MusicNotesInput/directives/music-notes-input-rules.service';
import {NumberWithUnitsRulesService} from 'interactions/NumberWithUnits/directives/number-with-units-rules.service';
import {
  NumericExpressionInputRulesService,
  // eslint-disable-next-line max-len
} from 'interactions/NumericExpressionInput/directives/numeric-expression-input-rules.service';
import {NumericInputRulesService} from 'interactions/NumericInput/directives/numeric-input-rules.service';
import {PencilCodeEditorRulesService} from 'interactions/PencilCodeEditor/directives/pencil-code-editor-rules.service';
import {
  RatioExpressionInputRulesService,
  // eslint-disable-next-line max-len
} from 'interactions/RatioExpressionInput/directives/ratio-expression-input-rules.service';
import {SetInputRulesService} from 'interactions/SetInput/directives/set-input-rules.service';
import {TextInputRulesService} from 'interactions/TextInput/directives/text-input-rules.service';
import {InteractionAnswer} from 'interactions/answer-defs';
import {InteractionRuleInputs} from 'interactions/rule-input-defs';

interface InteractionRulesService {
  [ruleName: string]: (
    answer: InteractionAnswer,
    ruleInputs: InteractionRuleInputs
  ) => boolean;
}

@Injectable({providedIn: 'root'})
export class InteractionRulesRegistryService {
  // Keep the service types here. Constructing every service upfront would
  // initialize Math.js even for lessons with no NumberWithUnits interaction.
  private readonly rulesServiceRegistry = new Map<string, Type<object>>(
    Object.entries({
      AlgebraicExpressionInputRulesService,
      CodeReplRulesService,
      ContinueRulesService,
      DragAndDropSortInputRulesService,
      EndExplorationRulesService,
      FractionInputRulesService,
      GraphInputRulesService,
      ImageClickInputRulesService,
      InteractiveMapRulesService,
      ItemSelectionInputRulesService,
      MathEquationInputRulesService,
      MultipleChoiceInputRulesService,
      MusicNotesInputRulesService,
      NumberWithUnitsRulesService,
      NumericExpressionInputRulesService,
      NumericInputRulesService,
      PencilCodeEditorRulesService,
      RatioExpressionInputRulesService,
      SetInputRulesService,
      TextInputRulesService,
    })
  );

  constructor(private injector: Injector) {}

  getRulesServiceByInteractionId(
    interactionId: string
  ): InteractionRulesService {
    if (!interactionId) {
      throw new Error('Interaction ID must not be empty');
    }
    const service = this.rulesServiceRegistry.get(
      interactionId + 'RulesService'
    );
    if (!service) {
      throw new Error('Unknown interaction ID: ' + interactionId);
    }
    return this.injector.get(service) as InteractionRulesService;
  }
}
