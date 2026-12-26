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
 * @fileoverview Tests for loading an editor tab on demand.
 */

import {
  Component,
  ErrorHandler,
  NgModule,
  NgModuleRef,
  NO_ERRORS_SCHEMA,
} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';

import {MockTranslatePipe} from 'tests/unit-test-utils';
import {LazyTabComponent} from './lazy-tab.component';

@Component({selector: 'oppia-test-tab', template: 'Editor'})
class TestTabComponent {}

@NgModule({declarations: [TestTabComponent]})
class TestTabModule {
  readonly tab = TestTabComponent;

  constructor(moduleRef: NgModuleRef<TestTabModule>) {
    moduleRef.onDestroy(() => this.dispose());
  }

  dispose(): void {}
}

describe('Lazy tab component', () => {
  let fixture: ComponentFixture<LazyTabComponent<TestTabComponent>>;
  let component: LazyTabComponent<TestTabComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [LazyTabComponent, MockTranslatePipe],
      schemas: [NO_ERRORS_SCHEMA],
    });
    fixture =
      TestBed.createComponent<LazyTabComponent<TestTabComponent>>(
        LazyTabComponent
      );
    component = fixture.componentInstance;
    component.loadTab = () => Promise.resolve(TestTabModule);
  });

  it('should render the requested editor and dispose of its module', async () => {
    const onCreate = jasmine.createSpy('onCreate');
    const onDestroy = spyOn(TestTabModule.prototype, 'dispose');
    component.tabCreated.subscribe(onCreate);
    fixture.detectChanges();
    expect(component.loading).toBeTrue();

    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.loading).toBeFalse();
    expect(onCreate.calls.mostRecent().args[0].instance).toEqual(
      jasmine.any(TestTabComponent)
    );
    expect(fixture.nativeElement.textContent).toContain('Editor');
    fixture.destroy();
    expect(onDestroy).toHaveBeenCalledTimes(1);
  });

  it('should ignore a late response after leaving the tab', async () => {
    const onCreate = spyOn(component.tabCreated, 'emit');
    fixture.detectChanges();
    fixture.destroy();
    await Promise.resolve();

    expect(onCreate).not.toHaveBeenCalled();
  });

  it('should allow retrying a failed tab download', async () => {
    const failure = new Error('Download failed');
    const handleError = spyOn(TestBed.inject(ErrorHandler), 'handleError');
    component.loadTab = () => Promise.reject(failure);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(handleError).toHaveBeenCalledWith(failure);
    expect(component.loading).toBeFalse();
    component.loadTab = () => Promise.resolve(TestTabModule);
    fixture.nativeElement.querySelector('button').click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('button')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Editor');
  });

  it('should ignore download errors after leaving the tab', async () => {
    const handleError = spyOn(TestBed.inject(ErrorHandler), 'handleError');
    component.loadTab = () => Promise.reject(new Error('Download failed'));
    fixture.detectChanges();
    fixture.destroy();
    await Promise.resolve();

    expect(handleError).not.toHaveBeenCalled();
  });
});
