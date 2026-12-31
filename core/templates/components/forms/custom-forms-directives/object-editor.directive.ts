// Copyright 2014 The Oppia Authors. All Rights Reserved.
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
 * @fileoverview Directives for the object editors.
 */

// Individual object editor directives are in extensions/objects/templates.
/**
 * NOTE: This component creates an Object Editor Component. Since it is a
 * created by us dynamically, we have to manage the entire life cycle of the
 * component from creation to deletion. This also includes updating of @Input
 * properties and listening to @Output events. In future, if some of the @Input
 * properties change, you can pass them to the ObjectEditor using ngOnChanges
 * function.
 */

import {
  AfterViewInit,
  Component,
  Compiler,
  EventEmitter,
  forwardRef,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChange,
  SimpleChanges,
  Type,
  ViewContainerRef,
} from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
  Validator,
} from '@angular/forms';
import {LoggerService} from 'services/contextual/logger.service';
import {ComponentRef} from '@angular/core';
import {Subscription} from 'rxjs';
import {SchemaDefaultValue} from 'services/schema-default-value.service';
interface AngularJSFormController {
  $setValidity: (errorKey: string, isValid: boolean) => void;
}

interface ObjectEditor {
  alwaysEditable?: boolean;
  initArgs?: SchemaDefaultValue;
  isEditable?: boolean;
  modalId?: symbol;
  objType?: string;
  schema?: SchemaDefaultValue;
  value?: SchemaDefaultValue;
  valueChanged?: EventEmitter<SchemaDefaultValue>;
  validityChange?: EventEmitter<Record<string, boolean>>;
  ngOnChanges?: (changes: SimpleChanges) => void;
}

@Component({
  selector: 'object-editor',
  template: '',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ObjectEditorComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => ObjectEditorComponent),
      multi: true,
    },
  ],
})
export class ObjectEditorComponent
  implements
    AfterViewInit,
    OnChanges,
    OnDestroy,
    ControlValueAccessor,
    Validator
{
  private _value!: SchemaDefaultValue;
  @Input() alwaysEditable!: boolean;
  @Input() initArgs!: SchemaDefaultValue;
  @Input() isEditable!: boolean;
  @Input() modalId!: symbol;
  @Input() objType!: string;
  @Input() schema!: SchemaDefaultValue;
  @Input() form!: AbstractControl | AngularJSFormController;
  @Output() validityChange: EventEmitter<void> = new EventEmitter();
  get value(): SchemaDefaultValue {
    return this._value;
  }

  @Input() set value(val: SchemaDefaultValue) {
    const previousValue = this._value;
    this._value = val;
    // Angular can call writeValue before we create the component. Hence a
    // check to see if component has been created.
    if (this.componentRef) {
      this.componentRef.instance.value = this._value;
      this.onChange(this._value);
      this.valueChange.emit(this._value);
      if (this.componentRef.instance.ngOnChanges) {
        const componentInputPropsChangeObject: SimpleChanges = {
          value: new SimpleChange(previousValue, val, false),
        };
        this.componentRef.instance.ngOnChanges(componentInputPropsChangeObject);
      }
    }
  }

  @Output() valueChange = new EventEmitter();
  componentRef?: ComponentRef<ObjectEditor>;
  loadState: 'loading' | 'ready' | 'failed' = 'loading';
  componentSubscriptions = new Subscription();
  onChange: (_: SchemaDefaultValue) => void = () => {};
  onTouch!: () => void;
  onValidatorChange: () => void = () => {};

  // A hashmap is used instead of an array for faster lookup.
  componentErrors: Record<string, false> = {};

  getComponentValidationState(): Record<string, boolean> {
    return this.componentErrors;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouch = fn;
  }

  registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }

  writeValue(obj: SchemaDefaultValue): void {
    if (obj === null || obj === undefined) {
      return;
    }
    this.value = obj;
  }

  registerOnChange(fn: (_: SchemaDefaultValue) => void): void {
    this.onChange = fn;
  }

  constructor(
    private loggerService: LoggerService,
    private compiler: Compiler,
    private viewContainerRef: ViewContainerRef
  ) {}

  loadGuppy(): Promise<typeof import('third-party-imports/guppy.import')> {
    return import('third-party-imports/guppy.import');
  }

  loadEditors(
    editorName: string
  ): Promise<typeof import('objects/object-components.module')> {
    const editors = import('objects/object-components.module');
    // Math editors access Guppy when Angular creates their views.
    if (
      ['algebraic-expression', 'math-equation', 'numeric-expression'].includes(
        editorName
      )
    ) {
      return Promise.all([editors, this.loadGuppy()]).then(
        ([loadedEditors]) => loadedEditors
      );
    }
    return editors;
  }

  async ngAfterViewInit(): Promise<void> {
    const editorName = this.objType
      .replace(/([a-z])([A-Z])/g, '$1-$2')
      .toLowerCase();
    if (
      editorName === 'list-of-sets-of-translatable-html-content-ids' &&
      !this.initArgs
    ) {
      throw new Error('\nProvided initArgs: ' + this.initArgs);
    }
    // These editors depend on drawing, map and formula libraries. Most
    // forms only use built-in schema fields and never need this module.
    const editors = await this.loadEditors(editorName).catch(() => null);
    if (this.componentSubscriptions.closed) {
      return;
    }
    if (!editors) {
      this.loadState = 'failed';
      this.componentErrors.editorLoadFailed = false;
      this.onValidatorChange();
      this.loggerService.error('Could not load the object editor.');
      return;
    }
    const {ObjectComponentsModule, OBJECT_EDITORS} = editors;
    if (Object.prototype.hasOwnProperty.call(OBJECT_EDITORS, editorName)) {
      const moduleRef = this.compiler
        .compileModuleSync(ObjectComponentsModule)
        .create(this.viewContainerRef.injector);
      this.componentSubscriptions.add(() => moduleRef.destroy());
      const componentFactory =
        moduleRef.componentFactoryResolver.resolveComponentFactory(
          OBJECT_EDITORS[editorName] as Type<ObjectEditor>
        );
      this.viewContainerRef.clear();
      const componentRef =
        this.viewContainerRef.createComponent(componentFactory);

      const instance = componentRef.instance;
      instance.alwaysEditable = this.alwaysEditable;
      instance.initArgs = this.initArgs;
      instance.isEditable = this.isEditable;
      instance.modalId = this.modalId;
      instance.objType = this.objType;

      // Some Object editors have a schema predefined. In order to not
      // replace it with an undefined value, we check if "this.schema" is
      // defined and component doesn't have its own schema property.
      if (this.schema && !instance.schema) {
        instance.schema = this.schema;
      }
      instance.value = this.value;

      // Listening to @Output events (valueChanged and validityChange).
      if (instance.valueChanged) {
        this.componentSubscriptions.add(
          instance.valueChanged.subscribe(newValue => {
            // Changes to array are not caught if the array reference doesn't
            // change. This is a hack for change detection.
            if (Array.isArray(newValue)) {
              this.value = [...newValue];
              return;
            }
            this.value = newValue;
          })
        );
      }
      if (instance.validityChange) {
        this.componentSubscriptions.add(
          instance.validityChange.subscribe(
            (errorsMap: Record<string, boolean>) => {
              for (const errorKey of Object.keys(errorsMap)) {
                // Errors map contains true for a key if valid state and false
                // for an error state. We remove the key from componentErrors
                // when it is valid and add it when it is reported as error.
                const errorState = errorsMap[errorKey];
                if (errorState !== true) {
                  if (this.componentErrors[errorKey] === undefined) {
                    this.componentErrors[errorKey] = errorState;
                  }
                } else {
                  if (this.componentErrors[errorKey] !== undefined) {
                    delete this.componentErrors[errorKey];
                  }
                }
                if (this.form && '$setValidity' in this.form) {
                  this.form.$setValidity(errorKey, errorsMap[errorKey]);
                  this.validityChange.emit();
                }
              }
              this.onValidatorChange();
            }
          )
        );
      }
      this.componentRef = componentRef;
      this.componentRef.changeDetectorRef.detectChanges();
      this.loadState = 'ready';
    } else {
      this.loadState = 'failed';
      this.loggerService.error('Editor: ' + editorName + ' not supported');
    }
  }

  validate(control: AbstractControl): ValidationErrors | null {
    return Object.keys(this.componentErrors).length > 0
      ? this.componentErrors
      : null;
  }

  ngOnChanges(changes: SimpleChanges): void {
    // This is left empty on purpose. See NOTE at the top.
  }

  ngOnDestroy(): void {
    this.viewContainerRef.clear();
    this.componentSubscriptions.unsubscribe();
  }
}
