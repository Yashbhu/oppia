// Copyright 2022 The Oppia Authors. All Rights Reserved.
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
 * @fileoverview Unit tests for interaction display component.
 */

import {
  ComponentFactoryResolver,
  ComponentRef,
  ElementRef,
  SimpleChange,
  ViewContainerRef,
} from '@angular/core';
import {ComponentFixture, TestBed, waitForAsync} from '@angular/core/testing';
import {MockTranslatePipe} from 'tests/unit-test-utils';
import {InteractionDisplayComponent} from './interaction-display.component';

interface MockInteractionComponent {
  placeholderWithValue: string;
  lastAnswer?: string;
}

describe('Interaction display', () => {
  let fixture: ComponentFixture<InteractionDisplayComponent>;
  let componentInstance: InteractionDisplayComponent;
  let componentFactoryResolver: ComponentFactoryResolver;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [InteractionDisplayComponent, MockTranslatePipe],
    }).compileComponents();

    fixture = TestBed.createComponent(InteractionDisplayComponent);
    componentInstance = fixture.componentInstance;
    componentFactoryResolver = TestBed.inject(ComponentFactoryResolver);
  }));

  it('should load the runtime for each supported input but not for saved answers', async () => {
    expect(
      componentInstance.loadLibrary('OPPIA-INTERACTIVE-TEXT-INPUT')
    ).toBeUndefined();
    expect(
      componentInstance.loadLibrary('OPPIA-SHORT-RESPONSE-CODE-REPL')
    ).toBeUndefined();
    await componentInstance.loadLibrary('OPPIA-INTERACTIVE-CODE-REPL');
    expect(Sk.configure).toBeDefined();
    for (const input of [
      'ALGEBRAIC-EXPRESSION',
      'NUMERIC-EXPRESSION',
      'MATH-EQUATION',
    ]) {
      const load = componentInstance.loadLibrary(
        'OPPIA-INTERACTIVE-' + input + '-INPUT'
      );
      expect(load).toBeDefined();
      await load;
      expect(Guppy.configure).toBeDefined();
    }
  });

  it('should create an interaction once its library is ready', async () => {
    fixture.detectChanges();
    const resolve = spyOn(componentFactoryResolver, 'resolveComponentFactory');
    const detect = jasmine.createSpy('detect');
    const create: jasmine.Spy = spyOn(
      componentInstance.viewContainerRef,
      'createComponent'
    );
    create.and.returnValue({
      instance: {},
      changeDetectorRef: {detectChanges: detect},
    });
    componentInstance.htmlData =
      '<oppia-interactive-code-repl></oppia-interactive-code-repl>';

    const pending = componentInstance.buildInteraction();
    expect(resolve).not.toHaveBeenCalled();
    await pending;

    expect(componentInstance.loadingLibrary).toBeFalse();
    expect(componentInstance.libraryLoadFailed).toBeFalse();
    expect(create).toHaveBeenCalledTimes(1);
    expect(detect).toHaveBeenCalled();
  });

  it('should avoid rendering a previous card after changing cards', async () => {
    fixture.detectChanges();
    const resolve = spyOn(componentFactoryResolver, 'resolveComponentFactory');
    componentInstance.htmlData =
      '<oppia-interactive-code-repl></oppia-interactive-code-repl>';
    const pending = componentInstance.buildInteraction();
    expect(componentInstance.loadingLibrary).toBeTrue();
    componentInstance.htmlData = '';
    await componentInstance.buildInteraction();
    await pending;
    expect(resolve).not.toHaveBeenCalled();
    expect(componentInstance.loadingLibrary).toBeFalse();
  });

  it('should ignore a download that finishes after the display is destroyed', async () => {
    fixture.detectChanges();
    const resolve = spyOn(componentFactoryResolver, 'resolveComponentFactory');
    componentInstance.htmlData =
      '<oppia-interactive-math-equation-input></oppia-interactive-math-equation-input>';
    const pending = componentInstance.buildInteraction();
    fixture.destroy();
    await pending;
    expect(resolve).not.toHaveBeenCalled();
  });

  it('should let learners retry a failed library download', async () => {
    const load = spyOn(componentInstance, 'loadLibrary').and.callFake(() =>
      Promise.reject(new Error('Download failed'))
    );
    componentInstance.htmlData =
      '<oppia-interactive-code-repl></oppia-interactive-code-repl>';
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(componentInstance.loadingLibrary).toBeFalse();
    expect(componentInstance.libraryLoadFailed).toBeTrue();
    fixture.nativeElement.querySelector('button').click();
    await fixture.whenStable();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('should create', () => {
    expect(componentInstance).toBeDefined();
  });

  it('should build interaction using htmlData', () => {
    componentInstance.htmlData =
      '<oppia-interactive-text-input rows-with-value="1" ' +
      'placeholder-with-value="{&amp;quot;unicode_str&amp;quot;:&amp;quot;}"' +
      '[last-answer]="null"></oppia-interactive-text-input>';

    let setAttributeSpy = jasmine.createSpy('setAttribute');
    let mockComponentRef = {
      instance: {
        placeholderWithValue: '',
      },
      location: new ElementRef({
        setAttribute: setAttributeSpy,
      }),
      changeDetectorRef: jasmine.createSpyObj('ChangeDetectorRef', [
        'detectChanges',
      ]),
    } as jasmine.SpyObj<ComponentRef<MockInteractionComponent>>;

    componentInstance.viewContainerRef = jasmine.createSpyObj<ViewContainerRef>(
      'ViewContainerRef',
      ['createComponent', 'clear']
    );
    spyOn(componentFactoryResolver, 'resolveComponentFactory');

    // The type of the component is not known because it is
    // dynamically created based on the interaction type.
    (
      componentInstance.viewContainerRef.createComponent as jasmine.Spy
    ).and.returnValue(mockComponentRef);

    componentInstance.buildInteraction();

    expect(setAttributeSpy).toHaveBeenCalled();
    expect(
      mockComponentRef.instance.placeholderWithValue.length
    ).toBeGreaterThan(0);
  });

  it('should build interaction using htmlData and parentScope', () => {
    let lastAnswer = 'last-answer';
    componentInstance.htmlData =
      '<oppia-interactive-text-input rows-with-value="1" ' +
      'placeholder-with-value="{&amp;quot;unicode_str&amp;quot;:&amp;quot;}"' +
      '[last-answer]="lastAnswer"></oppia-interactive-text-input>';

    let setAttributeSpy = jasmine.createSpy('setAttribute');
    let mockComponentRef = {
      instance: {
        placeholderWithValue: '',
        lastAnswer: '',
      },
      location: new ElementRef({
        setAttribute: setAttributeSpy,
      }),
      changeDetectorRef: jasmine.createSpyObj('ChangeDetectorRef', [
        'detectChanges',
      ]),
    } as jasmine.SpyObj<ComponentRef<MockInteractionComponent>>;

    componentInstance.viewContainerRef = jasmine.createSpyObj<ViewContainerRef>(
      'ViewContainerRef',
      ['createComponent', 'clear']
    );
    componentInstance.parentScope = {
      lastAnswer,
    };

    spyOn(componentFactoryResolver, 'resolveComponentFactory');

    // The type of the component is not known because it is
    // dynamically created based on the interaction type.
    (
      componentInstance.viewContainerRef.createComponent as jasmine.Spy
    ).and.returnValue(mockComponentRef);

    componentInstance.buildInteraction();

    expect(setAttributeSpy).toHaveBeenCalled();
    expect(
      mockComponentRef.instance.placeholderWithValue.length
    ).toBeGreaterThan(0);
    expect(mockComponentRef.instance.lastAnswer).toEqual(lastAnswer);
  });

  it('should invoke interactioni after view is initialized', () => {
    spyOn(componentInstance, 'buildInteraction');

    componentInstance.ngAfterViewInit();

    expect(componentInstance.buildInteraction).toHaveBeenCalled();
  });

  it('should rebuild interaction if htmlData is updated', () => {
    componentInstance.viewContainerRef = jasmine.createSpyObj<ViewContainerRef>(
      'ViewContainerRef',
      ['clear']
    );
    spyOn(componentInstance, 'buildInteraction');

    componentInstance.ngOnChanges({
      htmlData: new SimpleChange('previousValue', 'newValue', true),
    });

    expect(componentInstance.buildInteraction).toHaveBeenCalled();
  });
});
