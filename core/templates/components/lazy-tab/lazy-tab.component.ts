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
 * @fileoverview Loads an editor tab when the user opens it.
 */

import {
  Compiler,
  Component,
  ComponentRef,
  ErrorHandler,
  EventEmitter,
  Input,
  NgModuleRef,
  OnDestroy,
  OnInit,
  Output,
  Type,
  ViewChild,
  ViewContainerRef,
} from '@angular/core';

export interface TabModule<T> {
  readonly tab: Type<T>;
}

@Component({
  selector: 'oppia-lazy-tab',
  templateUrl: './lazy-tab.component.html',
})
export class LazyTabComponent<T> implements OnInit, OnDestroy {
  @Input() loadTab!: () => Promise<Type<TabModule<T>>>;
  @Output() tabCreated = new EventEmitter<ComponentRef<T>>();
  @ViewChild('container', {read: ViewContainerRef, static: true})
  container!: ViewContainerRef;

  loading = false;
  loadFailed = false;
  private destroyed = false;
  private moduleRef?: NgModuleRef<TabModule<T>>;

  constructor(
    private compiler: Compiler,
    private errorHandler: ErrorHandler
  ) {}

  ngOnInit(): void {
    this.openTab();
  }

  async openTab(): Promise<void> {
    this.loading = true;
    this.loadFailed = false;
    try {
      const tabModule = await this.loadTab();
      // The user might have switched tabs while the bundle was loading.
      if (this.destroyed) {
        return;
      }
      this.moduleRef = this.compiler
        .compileModuleSync(tabModule)
        .create(this.container.injector);
      const factory =
        this.moduleRef.componentFactoryResolver.resolveComponentFactory(
          this.moduleRef.instance.tab
        );
      // Nested dialogs need the editor's providers, including the scroll
      // strategy for Material selects. The host remains the parent injector.
      this.tabCreated.emit(
        this.container.createComponent(
          factory,
          undefined,
          this.moduleRef.injector
        )
      );
    } catch (error) {
      if (!this.destroyed) {
        this.moduleRef?.destroy();
        this.moduleRef = undefined;
        this.loadFailed = true;
        this.errorHandler.handleError(error);
      }
    } finally {
      this.loading = false;
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.moduleRef?.destroy();
  }
}
