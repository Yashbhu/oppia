// Copyright 2021 The Oppia Authors. All Rights Reserved.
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
 * @fileoverview Unit test for Answer Group Editor Component.
 */

import {CdkDragSortEvent} from '@angular/cdk/drag-drop';
import {HttpClientTestingModule} from '@angular/common/http/testing';
import {By} from '@angular/platform-browser';
import {NoopAnimationsModule} from '@angular/platform-browser/animations';
import {TranslateModule} from '@ngx-translate/core';
import {ObjectEditorComponent} from 'components/forms/custom-forms-directives/object-editor.directive';
import {SharedFormsModule} from 'components/forms/shared-forms.module';
import {RuleEditorComponent} from '../rule-editor/rule-editor.component';
import {RuleTypeSelector} from '../rule-editor/rule-type-selector.directive';
import {ReplaceInputsWithEllipsesPipe} from 'filters/string-utility-filters/replace-inputs-with-ellipses.pipe';
import {TruncatePipe} from 'filters/string-utility-filters/truncate.pipe';
import {ConvertToPlainTextPipe} from 'filters/string-utility-filters/convert-to-plain-text.pipe';
import {WrapTextWithEllipsisPipe} from 'filters/string-utility-filters/wrap-text-with-ellipsis.pipe';
import {LoggerService} from 'services/contextual/logger.service';
import {EventEmitter, NO_ERRORS_SCHEMA} from '@angular/core';
import {
  ComponentFixture,
  waitForAsync,
  TestBed,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import {StateEditorService} from 'components/state-editor/state-editor-properties-services/state-editor.service';
import {StateInteractionIdService} from 'components/state-editor/state-editor-properties-services/state-interaction-id.service';
import {StateResponsesComponent} from 'components/state-editor/state-responses-editor/state-responses.component';
import {AnswerGroup} from 'domain/exploration/answer-group.model';
import {Interaction} from 'domain/exploration/interaction.model';
import {Rule} from 'domain/exploration/rule.model';
import {ParameterizeRuleDescriptionPipe} from 'filters/parameterize-rule-description.pipe';
import {ResponsesService} from 'pages/exploration-editor-page/editor-tab/services/responses.service';
import {TrainingDataEditorPanelService} from 'pages/exploration-editor-page/editor-tab/training-panel/training-data-editor-panel.service';
import {AlertsService} from 'services/alerts.service';
import {EditabilityService} from 'services/editability.service';
import {ExternalSaveService} from 'services/external-save.service';
import {AnswerGroupEditor} from './answer-group-editor.component';
import {PlatformFeatureService} from 'services/platform-feature.service';
import {Outcome} from 'domain/exploration/outcome.model';
import {InteractionSpecsKey} from 'pages/interaction-specs.constants';

class MockPlatformFeatureService {
  status = {
    ExplorationEditorCanTagMisconceptions: {
      isEnabled: true,
    },
  };
}

describe('Answer Group Editor Component', () => {
  let component: AnswerGroupEditor;
  let fixture: ComponentFixture<AnswerGroupEditor>;
  let externalSaveService: ExternalSaveService;
  let stateEditorService: StateEditorService;
  let stateInteractionIdService: StateInteractionIdService;
  let responsesService: ResponsesService;
  let alertsService: AlertsService;
  let trainingDataEditorPanelService: TrainingDataEditorPanelService;
  let mockOnExternalSave = new EventEmitter();
  let mockOnUpdateAnswerChoices = new EventEmitter();
  let mockOnInteractionIdChanged = new EventEmitter();
  let mockPlatformFeatureService = new MockPlatformFeatureService();

  let answerChoices = [
    {
      val: 'c',
      label: '',
    },
    {
      val: 'b',
      label: '',
    },
    {
      val: 'a',
      label: '',
    },
  ];

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        NoopAnimationsModule,
        SharedFormsModule,
        TranslateModule.forRoot(),
      ],
      declarations: [
        StateResponsesComponent,
        AnswerGroupEditor,
        ParameterizeRuleDescriptionPipe,
        RuleEditorComponent,
        RuleTypeSelector,
        ConvertToPlainTextPipe,
        TruncatePipe,
      ],
      providers: [
        ParameterizeRuleDescriptionPipe,
        WrapTextWithEllipsisPipe,
        ReplaceInputsWithEllipsesPipe,
        ExternalSaveService,
        StateEditorService,
        StateInteractionIdService,
        ResponsesService,
        AlertsService,
        TrainingDataEditorPanelService,
        {
          provide: PlatformFeatureService,
          useValue: mockPlatformFeatureService,
        },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AnswerGroupEditor);
    component = fixture.componentInstance;

    externalSaveService = TestBed.inject(ExternalSaveService);
    stateEditorService = TestBed.inject(StateEditorService);
    stateInteractionIdService = TestBed.inject(StateInteractionIdService);
    responsesService = TestBed.inject(ResponsesService);
    alertsService = TestBed.inject(AlertsService);
    trainingDataEditorPanelService = TestBed.inject(
      TrainingDataEditorPanelService
    );

    spyOn(externalSaveService, 'onExternalSave').and.returnValue(
      mockOnExternalSave
    );
    spyOn(stateEditorService, 'onUpdateAnswerChoices').and.returnValue(
      mockOnUpdateAnswerChoices
    );
    spyOn(stateInteractionIdService, 'onInteractionIdChanged').and.returnValue(
      mockOnInteractionIdChanged
    );
  });

  it('should set component properties on initialization', () => {
    spyOn(responsesService, 'getActiveRuleIndex').and.returnValue(1);
    spyOn(responsesService, 'getAnswerChoices').and.returnValue(answerChoices);

    expect(component.rulesMemento).toBe(null);
    expect(component.activeRuleIndex).toBeUndefined();
    expect(component.editAnswerGroupForm).toEqual({});
    expect(component.answerChoices).toBeUndefined();

    component.ngOnInit();

    expect(component.rulesMemento).toBe(null);
    expect(component.activeRuleIndex).toBe(1);
    expect(component.editAnswerGroupForm).toEqual({});
    expect(component.answerChoices).toEqual(answerChoices);

    component.ngOnDestroy();
  });

  it(
    'should save rules when current rule is valid and user' +
      ' triggers an external save',
    fakeAsync(() => {
      const outcome = Outcome.createNew(null, 'feedback_1', 'Feedback', []);
      let externalSaveEmitter = new EventEmitter();
      spyOnProperty(externalSaveService, 'onExternalSave').and.returnValue(
        externalSaveEmitter
      );
      spyOn(stateEditorService, 'checkCurrentRuleInputIsValid').and.returnValue(
        true
      );
      spyOn(component, 'saveRules').and.stub();

      component.ngOnInit();
      component.activeRuleIndex = 1;
      component.sendOnSaveTaggedMisconception(null);
      component.sendOnSaveAnswerGroupCorrectnessLabel(outcome);
      component.sendOnSaveAnswerGroupFeedback(outcome);

      externalSaveEmitter.emit();
      tick();

      expect(component.saveRules).toHaveBeenCalled();

      component.ngOnDestroy();
    })
  );

  it(
    'should warning message when current rule is invalid and user' +
      ' triggers an external save',
    fakeAsync(() => {
      let externalSaveEmitter = new EventEmitter();
      spyOnProperty(externalSaveService, 'onExternalSave').and.returnValue(
        externalSaveEmitter
      );
      spyOn(stateEditorService, 'checkCurrentRuleInputIsValid').and.returnValue(
        false
      );
      spyOn(alertsService, 'addInfoMessage');

      component.ngOnInit();
      component.activeRuleIndex = 1;
      alertsService.addMessage('info', 'Some other message', 0);
      // The 'unknown' type is used here to bypass type checking for testing
      // purposes.
      component.sendOnSaveAnswerGroupDest(undefined as unknown as Outcome);
      // The 'unknown' type is used here to bypass type checking for testing
      // purposes.
      component.sendOnSaveAnswerGroupDestIfStuck(
        undefined as unknown as Outcome
      );

      externalSaveEmitter.emit();
      tick();

      expect(alertsService.addInfoMessage).toHaveBeenCalledWith(
        'There was an unsaved rule input which was invalid' +
          ' and has been discarded.'
      );

      component.ngOnDestroy();
    })
  );

  it('should return back when ruleTypes length is 0', () => {
    spyOn(component, 'getCurrentInteractionId').and.returnValue('Continue');
    spyOn(component, 'changeActiveRuleIndex').and.stub();

    component.addNewRule();

    expect(component.changeActiveRuleIndex).not.toHaveBeenCalled();
  });

  it('should throw error when adding rule before interaction is selected', () => {
    spyOn(component, 'getCurrentInteractionId').and.returnValue(null);

    expect(() => component.addNewRule()).toThrowError(
      'Cannot add a rule before an interaction is selected.'
    );
  });

  it('should get answer choices when user updates answer choices', fakeAsync(() => {
    let updateAnswerChoicesEmitter = new EventEmitter();
    spyOnProperty(stateEditorService, 'onUpdateAnswerChoices').and.returnValue(
      updateAnswerChoicesEmitter
    );
    spyOn(responsesService, 'getAnswerChoices').and.returnValue(answerChoices);

    component.ngOnInit();
    updateAnswerChoicesEmitter.emit();
    tick();

    expect(component.answerChoices).toEqual(answerChoices);

    component.ngOnDestroy();
  }));

  it(
    'should save rules and get answer choices when interaction' + ' is changed',
    fakeAsync(() => {
      let interactionIdChangedEmitter = new EventEmitter();
      spyOnProperty(
        stateInteractionIdService,
        'onInteractionIdChanged'
      ).and.returnValue(interactionIdChangedEmitter);
      spyOn(component, 'saveRules').and.stub();
      spyOn(responsesService, 'getAnswerChoices').and.returnValue(
        answerChoices
      );

      component.ngOnInit();
      component.activeRuleIndex = 1;

      interactionIdChangedEmitter.emit();
      tick();

      expect(component.saveRules).toHaveBeenCalled();
      expect(component.answerChoices).toEqual(answerChoices);

      component.ngOnDestroy();
    })
  );

  it('should check if editor is in question mode', () => {
    spyOn(stateEditorService, 'isInQuestionMode').and.returnValue(true);

    expect(component.isInQuestionMode()).toBe(true);
  });

  it("should get current interaction's ID", () => {
    stateInteractionIdService.savedMemento = 'TextInput';

    expect(component.getCurrentInteractionId()).toBe('TextInput');
  });

  it('should get default input values for different variable type', () => {
    // SchemaDefaultValue, the return type of getDefaultInputValue(), is a
    // deeply recursive union type. Passing it straight to Jasmine's expect
    // function makes the matcher types exceed TypeScript's type instantiation
    // depth limit. This helper returns the same value with a flat type that covers
    // every member of SchemaDefaultValue, so the assertions stay unchanged.
    const getDefaultInputValue = (
      varType: string
    ): object | string | number | boolean | null =>
      component.getDefaultInputValue(varType);

    expect(getDefaultInputValue('Null')).toBe(null);
    expect(getDefaultInputValue('Boolean')).toBe(false);
    expect(getDefaultInputValue('Int')).toBe(0);
    expect(getDefaultInputValue('PositiveInt')).toBe(1);
    expect(getDefaultInputValue('UnicodeString')).toBe('');
    expect(getDefaultInputValue('NormalizedString')).toBe('');
    expect(getDefaultInputValue('MathExpressionContent')).toBe('');
    expect(getDefaultInputValue('Html')).toBe('');
    expect(getDefaultInputValue('SanitizedUrl')).toBe('');
    expect(getDefaultInputValue('Filepath')).toBe('');
    expect(getDefaultInputValue('CodeEvaluation')).toEqual({
      code: '',
      error: '',
      evaluation: '',
      output: '',
    });
    expect(getDefaultInputValue('CoordTwoDim')).toEqual([0, 0]);
    expect(getDefaultInputValue('MusicPhrase')).toEqual([]);
    expect(getDefaultInputValue('CheckedProof')).toEqual({
      assumptions_string: '',
      correct: false,
      proof_string: '',
      target_string: '',
    });
    expect(getDefaultInputValue('Graph')).toEqual({
      edges: [],
      isDirected: false,
      isLabeled: false,
      isWeighted: false,
      vertices: [],
    });
    expect(getDefaultInputValue('NormalizedRectangle2D')).toEqual([
      [0, 0],
      [0, 0],
    ]);
    expect(getDefaultInputValue('ImageRegion')).toEqual({
      area: [
        [0, 0],
        [0, 0],
      ],
      regionType: '',
    });
    expect(getDefaultInputValue('ImageWithRegions')).toEqual({
      imagePath: '',
      labeledRegions: [],
    });
    expect(getDefaultInputValue('ClickOnImage')).toEqual({
      clickPosition: [0, 0],
      clickedRegions: [],
    });
    expect(getDefaultInputValue('TranslatableSetOfNormalizedString')).toEqual({
      contentId: null,
      normalizedStrSet: [],
    });
    expect(getDefaultInputValue('TranslatableSetOfUnicodeString')).toEqual({
      contentId: null,
      normalizedStrSet: [],
    });
  });

  it(
    "should add new rule when user click on '+ Add Another" +
      " Possible Answer'",
    () => {
      component.rules = [];
      stateInteractionIdService.savedMemento = 'TextInput';

      component.addNewRule();

      expect(component.rules).toEqual([
        new Rule(
          'StartsWith',
          {
            x: {
              contentId: null,
              normalizedStrSet: [],
            },
          },
          {
            x: 'TranslatableSetOfNormalizedString',
          }
        ),
      ]);
    }
  );

  describe('adding an answer while its editor loads', () => {
    beforeEach(() => {
      stateInteractionIdService.savedMemento = 'RatioExpressionInput';
      spyOn(responsesService, 'getAnswerChoices').and.returnValue(null);
      spyOn(component.onSaveAnswerGroupRules, 'emit');
      component.rules = [
        new Rule('Equals', {x: [3, 2]}, {x: 'RatioExpression'}),
      ];
      component.isEditable = true;
      component.outcome = Outcome.createNew('dest', 'feedback_1', '', []);
    });

    const addRatioAnswer = (): HTMLButtonElement => {
      fixture.detectChanges();
      fixture.nativeElement.querySelector('.e2e-test-add-answer').click();
      fixture.detectChanges();
      return fixture.nativeElement.querySelector('.e2e-test-save-answer');
    };

    it('should wait for initialization before saving the default ratio', async () => {
      const load = spyOn(
        ObjectEditorComponent.prototype,
        'loadEditors'
      ).and.callThrough();
      const save = addRatioAnswer();
      expect(component.rules[1].inputs.x).toEqual([1, 1]);
      expect(save.disabled).toBeTrue();
      save.click();
      expect(component.onSaveAnswerGroupRules.emit).not.toHaveBeenCalled();

      await load.calls.mostRecent().returnValue;
      await fixture.whenStable();
      fixture.detectChanges();
      expect(
        fixture.debugElement
          .query(By.directive(ObjectEditorComponent))
          .injector.get(ObjectEditorComponent).loadState
      ).toBe('ready');
      expect(save.disabled).toBeFalse();
      save.click();
      fixture.detectChanges();
      expect(component.onSaveAnswerGroupRules.emit).toHaveBeenCalledTimes(1);
      expect(component.rules[1].inputs.x).toEqual([1, 1]);
    });

    it('should prevent saving a failed editor and allow cancelling', async () => {
      spyOn(TestBed.inject(LoggerService), 'error');
      spyOn(ObjectEditorComponent.prototype, 'loadEditors').and.rejectWith(
        new Error('Download failed')
      );
      const save = addRatioAnswer();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(save.disabled).toBeTrue();
      expect(fixture.nativeElement.textContent).toContain(
        'Could not load the answer editor'
      );
      const editor = fixture.debugElement
        .query(By.directive(RuleEditorComponent))
        .injector.get(RuleEditorComponent);
      editor.saveThisRule();
      expect(component.onSaveAnswerGroupRules.emit).not.toHaveBeenCalled();
      fixture.nativeElement.querySelector('.cancel-button').click();
      fixture.detectChanges();
      expect(component.rules.length).toBe(1);
      expect(component.rules[0].inputs.x).toEqual([3, 2]);
    });

    it('should not commit an uninitialized rule through another action', () => {
      spyOn(stateEditorService, 'checkCurrentRuleInputIsValid').and.returnValue(
        true
      );
      addRatioAnswer();

      component.openRuleEditor(0);
      component.addNewRule();
      component.deleteRule(0);
      externalSaveService.onExternalSave.emit();
      expect(component.onSaveAnswerGroupRules.emit).not.toHaveBeenCalled();
      expect(component.activeRuleIndex).toBe(1);
      expect(component.rules.length).toBe(2);

      stateInteractionIdService.onInteractionIdChanged.emit('TextInput');
      expect(component.rules.length).toBe(1);
      expect(component.rules[0].inputs.x).toEqual([3, 2]);
    });
  });

  const expectReorderWithoutDraft = async (
    loadState: 'loading' | 'failed'
  ): Promise<void> => {
    stateInteractionIdService.savedMemento = 'NumericExpressionInput';
    spyOn(TestBed.inject(EditabilityService), 'isEditable').and.returnValue(
      true
    );
    const load = spyOn(ObjectEditorComponent.prototype, 'loadEditors');
    if (loadState === 'failed') {
      spyOn(TestBed.inject(LoggerService), 'error');
      load.and.rejectWith(new Error('Download failed'));
    } else {
      load.and.returnValue(new Promise<never>(() => undefined));
    }
    const groups = ['1', '2'].map(x =>
      AnswerGroup.createNew(
        [new Rule('MatchesExactlyWith', {x}, {x: 'NumericExpression'})],
        Outcome.createNew('dest', 'feedback_' + x, '', []),
        [],
        null
      )
    );
    const parent = TestBed.createComponent(StateResponsesComponent);
    parent.detectChanges();
    responsesService.onInitializeAnswerGroups.emit(
      new Interaction(groups, [], {}, null, [], 'NumericExpressionInput', null)
    );
    parent.detectChanges();
    const responses = parent.componentInstance;
    const save = spyOn(responses.onSaveInteractionAnswerGroups, 'emit');
    const tab = parent.nativeElement.querySelector('.e2e-test-response-tab');
    tab.click();
    parent.detectChanges();
    parent.nativeElement.querySelector('.e2e-test-add-answer').click();
    parent.detectChanges();
    await parent.whenStable();
    parent.detectChanges();

    const editor = parent.debugElement
      .query(By.directive(ObjectEditorComponent))
      .injector.get(ObjectEditorComponent);
    expect(editor.loadState).toBe(loadState);
    expect(responses.answerGroups).toEqual(groups);

    tab.click();
    parent.detectChanges();
    expect(responses.activeAnswerGroupIndex).toBe(-1);
    responses.drop({
      previousIndex: 0,
      currentIndex: 1,
    } as CdkDragSortEvent<AnswerGroup[]>);
    expect(save).toHaveBeenCalledOnceWith([groups[1], groups[0]]);
  };

  it('should omit the draft when reordering while the editor loads', async () => {
    await expectReorderWithoutDraft('loading');
  });

  it('should omit the draft when reordering after the editor fails', async () => {
    await expectReorderWithoutDraft('failed');
  });

  it('should not add rule for interaction specs without description', () => {
    stateInteractionIdService.savedMemento = 'MultipleChoiceInput';
    component.rules = [];
    expect(component.addNewRule()).toBe(undefined);
  });

  it('should delete rule when user clicks on delete', () => {
    component.originalContentIdToContent = {
      id1: 'content',
    };
    component.rules = [
      new Rule(
        'StartsWith',
        {
          x: {
            contentId: 'id1',
            normalizedStrSet: [],
          },
        },
        {
          x: 'TranslatableSetOfNormalizedString',
        }
      ),
      new Rule(
        'StartsWith',
        {
          x: {
            contentId: 'id2',
            normalizedStrSet: [],
          },
        },
        {
          x: 'TranslatableSetOfNormalizedString',
        }
      ),
    ];

    component.deleteRule(1);

    expect(component.rules).toEqual([
      new Rule(
        'StartsWith',
        {
          x: {
            contentId: 'id1',
            normalizedStrSet: [],
          },
        },
        {
          x: 'TranslatableSetOfNormalizedString',
        }
      ),
    ]);
  });

  it('should show warning if user deletes the only existing rule', () => {
    component.rules = [
      new Rule(
        'StartsWith',
        {
          x: {
            contentId: 'id1',
            normalizedStrSet: [],
          },
        },
        {
          x: 'TranslatableSetOfNormalizedString',
        }
      ),
    ];
    spyOn(alertsService, 'addWarning');

    component.deleteRule(0);

    expect(component.rules).toEqual([]);
    expect(alertsService.addWarning).toHaveBeenCalledWith(
      'All answer groups must have at least one rule.'
    );
  });

  it('should cancel active rule edits, when user clicks on cancel', () => {
    let rule1 = new Rule(
      'StartsWith',
      {
        x: {
          contentId: 'id1',
          normalizedStrSet: [],
        },
      },
      {
        x: 'TranslatableSetOfNormalizedString',
      }
    );
    let rule2 = new Rule(
      'StartsWith',
      {
        x: {
          contentId: 'id2',
          normalizedStrSet: [],
        },
      },
      {
        x: 'TranslatableSetOfNormalizedString',
      }
    );

    component.rules = [rule1];
    component.rulesMemento = [rule2];

    component.cancelActiveRuleEdit();

    expect(component.rules).toEqual([rule2]);
  });

  it('should only publish an edited answer on save and ignore a late cancel', () => {
    const original = new Rule('Equals', {x: [3, 2]}, {x: 'RatioExpression'});
    component.rules = [original];
    component.isEditable = true;
    const save = spyOn(component.onSaveAnswerGroupRules, 'emit');

    component.openRuleEditor(0);
    component.rules[0].inputs.x = [4, 3];
    expect(original.inputs.x).toEqual([3, 2]);
    expect(save).not.toHaveBeenCalled();

    component.saveRules();
    component.cancelActiveRuleEdit();
    expect(save).toHaveBeenCalledOnceWith([
      new Rule('Equals', {x: [4, 3]}, {x: 'RatioExpression'}),
    ]);
  });

  it('should check if ML is enabled', () => {
    expect(component.isMLEnabled()).toBe(false);
  });

  it(
    'should open training data editor when user click on' +
      " 'Modify Training Data'",
    () => {
      spyOn(trainingDataEditorPanelService, 'openTrainingDataEditor');

      component.openTrainingDataEditor();

      expect(
        trainingDataEditorPanelService.openTrainingDataEditor
      ).toHaveBeenCalled();
    }
  );

  it('should check if current interaction is trainable', () => {
    // We set the current interaction as TextInput, which is trainable.
    stateInteractionIdService.savedMemento = 'TextInput';

    expect(component.isCurrentInteractionTrainable()).toBe(true);

    // We set the current interaction as MultipleChoiceInput, which is not
    // trainable, according to the values provided during setup.
    stateInteractionIdService.savedMemento = 'MultipleChoiceInput';

    expect(component.isCurrentInteractionTrainable()).toBe(false);

    // The 'unknown' type is used here to force an invalid interaction ID
    // for testing error handling.
    stateInteractionIdService.savedMemento =
      'InvalidInteraction' as unknown as InteractionSpecsKey;
    component.rules = [];
    component.rules.push(
      new Rule(
        'dummyRule1',
        {
          x: {
            contentId: null,
            normalizedStrSet: [],
          },
        },
        {
          x: 'dummyInputType1',
        }
      )
    );
    component.rules.push(
      new Rule(
        'dummyRule2',
        {
          x: {
            contentId: null,
            normalizedStrSet: [],
          },
        },
        {
          x: 'dummyInputType2',
        }
      )
    );

    expect(() => component.isCurrentInteractionTrainable()).toThrowError(
      'Invalid interaction id - InvalidInteraction. Answer group rules: ' +
        'dummyRule1, dummyRule2'
    );
  });

  it('should not open rule editor if it is in read-only mode', () => {
    spyOn(component, 'changeActiveRuleIndex');

    component.isEditable = false;

    expect(component.openRuleEditor(0)).toBe(undefined);
    expect(component.changeActiveRuleIndex).not.toHaveBeenCalled();
  });

  it('should open rule editor if it is not in read-only mode', () => {
    let rule1 = new Rule(
      'StartsWith',
      {
        x: {
          contentId: 'id1',
          normalizedStrSet: [],
        },
      },
      {
        x: 'TranslatableSetOfNormalizedString',
      }
    );
    component.rules = [rule1];
    spyOn(component, 'changeActiveRuleIndex');

    component.isEditable = true;

    component.openRuleEditor(0);

    expect(component.rulesMemento).toEqual([rule1]);
    expect(component.changeActiveRuleIndex).toHaveBeenCalled();
  });

  it('should get misconception outcome from current outcome and cache it', () => {
    component.outcome = Outcome.createNew(
      null,
      'feedback_1',
      'Feedback text',
      []
    );

    const firstCall = component.misconceptionOutcome;
    expect(firstCall).toEqual({
      feedback: {
        content_id: 'feedback_1',
        html: 'Feedback text',
      },
      labelledAsCorrect: false,
    });

    // Should return the cached object if outcome is the same.
    const secondCall = component.misconceptionOutcome;
    expect(secondCall).toBe(firstCall);

    // Should recreate if outcome feedback changes.
    component.outcome.feedback.html = 'New feedback';
    const thirdCall = component.misconceptionOutcome;
    expect(thirdCall).not.toBe(firstCall);
    expect(thirdCall.feedback.html).toBe('New feedback');
  });

  it('should get default misconception outcome if outcome is undefined and cache it', () => {
    // Force outcome to be undefined.
    // The 'unknown' type is used here to bypass type checking for testing purposes.
    component.outcome = undefined as unknown as Outcome;

    const firstCall = component.misconceptionOutcome;
    expect(firstCall).toEqual({
      feedback: {
        html: '',
        content_id: 'default_outcome',
      },
      labelledAsCorrect: false,
    });

    // Successive calls should return the same cached default object.
    const secondCall = component.misconceptionOutcome;
    expect(secondCall).toBe(firstCall);

    // If it becomes defined, it should recreate.
    component.outcome = Outcome.createNew(
      null,
      'feedback_1',
      'Feedback text',
      []
    );
    const thirdCall = component.misconceptionOutcome;
    expect(thirdCall).not.toBe(firstCall);
    expect(thirdCall.feedback.html).toBe('Feedback text');
  });

  it('should save answer group feedback for misconception outcome', () => {
    component.outcome = Outcome.createNew(
      null,
      'feedback_1',
      'Old feedback',
      []
    );
    spyOn(component.onSaveAnswerGroupFeedback, 'emit');

    component.sendOnSaveAnswerGroupFeedback({
      feedback: {
        content_id: 'feedback_1',
        html: 'New feedback',
      },
      labelledAsCorrect: false,
    });

    expect(component.onSaveAnswerGroupFeedback.emit).toHaveBeenCalledWith(
      jasmine.objectContaining({
        feedback: jasmine.objectContaining({
          html: 'New feedback',
        }),
      })
    );
  });
});
