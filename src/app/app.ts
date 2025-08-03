import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { EmojiSelector } from './components/emoji-selector';

@Component({
  selector: 'app-root',
  imports: [MatFormFieldModule, EmojiSelector, ReactiveFormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  control = new FormControl(null, Validators.required);

  constructor() {
    this.control.valueChanges.subscribe((value) => console.log(value));
  }
}
