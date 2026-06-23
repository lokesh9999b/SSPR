import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-primary-button',
  imports: [],
  template: `
    <button class="bg-orange-500 text-white w-full boarder px-5 py-2 rounded-xl shadow-md hover:opacity-90" (click)="btnClicked.emit()">
      {{label()}}
    </button>
  `,
  styles: ``
})
export class PrimaryButton {
  label = input('');
  btnClicked = output();

}
