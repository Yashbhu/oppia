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
 * @fileoverview Tests for loading the object editor chosen by the schema.
 */

import {ComponentFixture, TestBed} from '@angular/core/testing';
import {FormControl} from '@angular/forms';
import {LoggerService} from 'services/contextual/logger.service';
import {SharedFormsModule} from '../shared-forms.module';
import {ObjectEditorComponent} from './object-editor.directive';

describe('Object editor directive', () => {
  let fixture: ComponentFixture<ObjectEditorComponent>;
  let component: ObjectEditorComponent;
  let logError: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({imports: [SharedFormsModule]});
    fixture = TestBed.createComponent(ObjectEditorComponent);
    component = fixture.componentInstance;
    component.objType = 'Boolean';
    logError = spyOn(TestBed.inject(LoggerService), 'error');
  });

  it('should use the latest value and forward edits after loading', async () => {
    const changed = jasmine.createSpy('changed');
    component.valueChange.subscribe(changed);
    component.writeValue(false);
    const pending = component.ngAfterViewInit();
    component.writeValue(true);
    await pending;

    const checkbox =
      component.componentRef?.location.nativeElement.querySelector('input');
    expect(checkbox.checked).toBeTrue();
    checkbox.click();
    expect(changed).toHaveBeenCalledWith(false);
    expect(component.value).toBeFalse();
  });

  it('should load Guppy only for editors that accept formulas', async () => {
    const loadGuppy = spyOn(component, 'loadGuppy').and.callThrough();
    await component.loadEditors('boolean');
    expect(loadGuppy).not.toHaveBeenCalled();

    for (const name of [
      'algebraic-expression',
      'math-equation',
      'numeric-expression',
    ]) {
      loadGuppy.calls.reset();
      await component.loadEditors(name);
      expect(loadGuppy).toHaveBeenCalledTimes(1);
      expect(Guppy.configure).toBeDefined();
    }
  });

  it('should keep a formula field invalid if Guppy fails to load', async () => {
    component.objType = 'MathEquation';
    spyOn(component, 'loadGuppy').and.rejectWith(new Error('Download failed'));

    await component.ngAfterViewInit();

    expect(component.componentRef).toBeUndefined();
    expect(component.validate(new FormControl())).toEqual({
      editorLoadFailed: false,
    });
    expect(logError).toHaveBeenCalledWith('Could not load the object editor.');
  });

  it('should ignore a load that finishes after closing the editor', async () => {
    const pending = component.ngAfterViewInit();
    fixture.destroy();
    await pending;

    expect(component.componentRef).toBeUndefined();
    expect(logError).not.toHaveBeenCalled();
  });

  it('should report unsupported types without creating an editor', async () => {
    component.objType = 'MissingEditor';
    await component.ngAfterViewInit();

    expect(logError).toHaveBeenCalledWith(
      'Editor: missing-editor not supported'
    );
    expect(component.componentRef).toBeUndefined();
  });

  it('should invalidate a field if the editor fails to load', async () => {
    spyOn(component, 'loadEditors').and.rejectWith(
      new Error('Download failed')
    );
    const changed = jasmine.createSpy('changed');
    component.registerOnValidatorChange(changed);
    await component.ngAfterViewInit();

    expect(logError).toHaveBeenCalledWith('Could not load the object editor.');
    expect(changed).toHaveBeenCalled();
    expect(component.validate(new FormControl())).toEqual({
      editorLoadFailed: false,
    });
  });
});
