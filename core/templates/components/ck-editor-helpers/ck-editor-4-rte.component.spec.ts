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
 * @fileoverview Tests for loading the rich-text editor on demand.
 */

import {ComponentFixture, TestBed} from '@angular/core/testing';
import {MockTranslatePipe} from 'tests/unit-test-utils';
import {RteHelperService} from 'services/rte-helper.service';
import {PageContextService} from 'services/page-context.service';
import {ExternalRteSaveService} from 'services/external-rte-save.service';
import {HtmlEscaperService} from 'services/html-escaper.service';
import {InternetConnectivityService} from 'services/internet-connectivity.service';
import {CkEditorCopyContentService} from './ck-editor-copy-content.service';
import {CkEditor4RteComponent} from './ck-editor-4-rte.component';

describe('Rich-text editor startup', () => {
  let fixture: ComponentFixture<CkEditor4RteComponent>;
  let component: CkEditor4RteComponent;
  let initialize: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CkEditor4RteComponent, MockTranslatePipe],
      providers: [
        {provide: CkEditorCopyContentService, useValue: {}},
        {provide: PageContextService, useValue: {}},
        {provide: ExternalRteSaveService, useValue: {}},
        {provide: HtmlEscaperService, useValue: {}},
        {provide: InternetConnectivityService, useValue: {}},
      ],
    });
    fixture = TestBed.createComponent(CkEditor4RteComponent);
    component = fixture.componentInstance;
    initialize = spyOn(component, 'initializeEditor');
  });

  it('should use the editor injector to classify rich-text widgets', () => {
    const helper = TestBed.inject(RteHelperService);
    const classify = spyOn(helper, 'isInlineComponent').and.callThrough();
    const tag = '<oppia-noninteractive-math></oppia-noninteractive-math>';

    expect(component.wrapComponents(tag)).toBe(
      '<span type="oppia-noninteractive-math">' + tag + '</span>'
    );
    expect(classify).toHaveBeenCalledWith('math');
  });

  it('should load the library before initializing the editor', async () => {
    const pending = component.ngAfterViewInit();
    expect(initialize).not.toHaveBeenCalled();
    await pending;

    expect(initialize).toHaveBeenCalledTimes(1);
    const loading = initialize.calls.mostRecent().args[0];
    expect(loading.textContent).toBe('Loading...');
    fixture.destroy();
    expect(loading.parentElement).toBeNull();
  });

  it('should avoid loading an editor with invalid configuration', async () => {
    const load = spyOn(component, 'loadLibrary');
    component.configError = 'Invalid configuration';
    await component.ngAfterViewInit();

    expect(load).not.toHaveBeenCalled();
  });

  it('should avoid initializing a destroyed editor', async () => {
    spyOn(component, 'loadLibrary').and.resolveTo();
    const pending = component.ngAfterViewInit();
    fixture.destroy();
    await pending;

    expect(initialize).not.toHaveBeenCalled();
  });

  it('should show an error when the library cannot load', async () => {
    spyOn(component, 'loadLibrary').and.rejectWith(
      new Error('Download failed')
    );
    await component.ngAfterViewInit();

    expect(component.configError).toContain('Could not load the editor');
    expect(fixture.nativeElement.style.display).toBe('');
    expect(initialize).not.toHaveBeenCalled();
  });
});
