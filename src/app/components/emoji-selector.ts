import { CdkConnectedOverlay, CdkOverlayOrigin } from '@angular/cdk/overlay';
import {
  Component,
  DoCheck,
  ElementRef,
  inject,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import {
  ControlValueAccessor,
  FormGroupDirective,
  NgControl,
  NgForm,
} from '@angular/forms';
import { _ErrorStateTracker, ErrorStateMatcher } from '@angular/material/core';
import {
  MatFormField,
  MatFormFieldControl,
} from '@angular/material/form-field';
import { Subject } from 'rxjs';
import { Emoji, emojis } from './data';
import { NgFor } from '@angular/common';

@Component({
  selector: 'app-emoji-selector',
  templateUrl: './emoji-selector.html',
  styleUrl: './emoji-selector.scss',
  imports: [CdkOverlayOrigin, CdkConnectedOverlay],
  providers: [{ provide: MatFormFieldControl, useExisting: EmojiSelector }],
  encapsulation: ViewEncapsulation.None,
  host: {
    tabindex: '0',
    '(focus)': '_onFocus()',
    '(blur)': '_onBlur()',
  },
})
export class EmojiSelector
  implements MatFormFieldControl<Emoji>, ControlValueAccessor, DoCheck
{
  get value() {
    return this._value;
  }

  set value(emoji: Emoji | null) {
    this._value = emoji;
    this.stateChanges.next();
  }

  private _value: Emoji | null = null;

  stateChanges = new Subject<void>();

  id = '';

  placeholder = '';

  ngControl = inject(NgControl, { optional: true, self: true });

  get focused() {
    return this._focused() || this.panelOpen();
  }

  _focused = signal(false);

  get empty() {
    return !this.value || this.value.symbol === '';
  }

  get shouldLabelFloat() {
    return this.focused || !this.empty || this.panelOpen();
  }

  required = false;
  disabled = false;

  get errorState() {
    return this._errorStateTracker.errorState;
  }

  setDescribedByIds(ids: string[]): void {}

  onContainerClick(event: MouseEvent): void {
    this.open();
  }

  private _parentField = inject(MatFormField);

  private _errorStateTracker: _ErrorStateTracker;

  overlayOrigin: ElementRef | undefined;

  panelOpen = signal(false);

  emojis = signal<Emoji[]>(emojis);

  _onChange: (value: any) => void = () => {};

  _onTouched = () => {};

  constructor() {
    const defaultError = inject(ErrorStateMatcher);
    const parentForm = inject(NgForm, { optional: true });
    const parentFormGroup = inject(FormGroupDirective, { optional: true });

    if (this.ngControl != null) {
      this.ngControl.valueAccessor = this;
    }

    this._errorStateTracker = new _ErrorStateTracker(
      defaultError,
      this.ngControl,
      parentFormGroup,
      parentForm,
      this.stateChanges,
    );
  }

  ngDoCheck(): void {
    this.updateErrorState();
  }

  updateErrorState() {
    if (this._errorStateTracker) {
      this._errorStateTracker.updateErrorState();
    }
  }

  writeValue(obj: Emoji | null): void {
    this.value = obj;
    this.stateChanges.next();
  }
  registerOnChange(fn: any): void {
    this._onChange = fn;
  }
  registerOnTouched(fn: any): void {
    this._onTouched = fn;
  }
  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.stateChanges.next();
  }

  open() {
    if (this._parentField) {
      this.overlayOrigin = this._parentField.getConnectedOverlayOrigin();
    }

    this.panelOpen.set(true);
  }

  close() {
    this.panelOpen.set(false);

    this.stateChanges.next();
  }

  _onFocus() {
    if (!this.disabled) {
      this._focused.set(true);
      this.stateChanges.next();
    }
  }

  _onBlur() {
    this._focused.set(false);

    if (!this.disabled) {
      this._onTouched();
      this.stateChanges.next();
    }
  }

  selectEmoji(emoji: Emoji) {
    this._value = emoji;
    this._onChange(this._value);
    this.close();
    this.stateChanges.next();
  }

  isSelected(emoji: Emoji) {
    return (
      this.value?.name === emoji.name && this.value.symbol === emoji.symbol
    );
  }
}
