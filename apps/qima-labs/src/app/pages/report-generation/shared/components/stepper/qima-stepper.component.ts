import { QimaStepComponent } from './qima-step.component';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { CdkStepper, CdkStep } from '@angular/cdk/stepper';
import { NgFor, NgIf, NgTemplateOutlet } from '@angular/common';
import { Component, ChangeDetectionStrategy, Output, EventEmitter, Input } from '@angular/core';
import { EQimaIconName, EQimaIconUnit, QimaIconModule } from '@qima/ngx-qima';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-qima-stepper',
  templateUrl: './qima-stepper.component.html',
  styleUrls: ['./qima-stepper.component.scss'],
  providers: [{ provide: CdkStepper, useExisting: QimaStepperComponent }],
  imports: [QimaIconModule, NgFor, NgIf, NgTemplateOutlet],
})
export class QimaStepperComponent extends CdkStepper {
  /**
   * @description
   * Called when the stepper is clicked
   * @type {EventEmitter<number>}
   */
  @Output('qimaStepperClick')
  public readonly stepperClick: EventEmitter<number> = new EventEmitter<number>();

  /**
   * @description
   * Whether the stepper is disabled
   * @type {boolean}
   * @default false
   */
  @Input('qimaStepperIsDisabled')
  public isDisabled: boolean = false;

  /**
   * @description
   * Whether the stepper should show an icon
   * @type {boolean}
   * @default true
   */
  @Input('qimaStepperShowIcon')
  public isShowIcon: boolean = true;

  public readonly icons: typeof EQimaIconName = EQimaIconName;
  public readonly iconUnit: EQimaIconUnit.EM = EQimaIconUnit.EM;

  public constructor(public readonly qimaIcon: QimaIconService) {
    super();
  }

  // 👇 This method is used in template to improve readability
  // 🔗 Inspired by material implementation : https://github.com/angular/components/blob/main/src/material/stepper/stepper.html
  public stepIsNavigable(index: number, step: QimaStepComponent): boolean {
    return this.steps.get(index - 1)?.completed || step?.completed || this.selectedIndex === index || !this.linear;
  }

  public trackByIndex = (index: number): number => index;

  public onStepClick(step: Readonly<CdkStep>, index: Readonly<number>): void {
    step.select();
    this.stepperClick.emit(index);
  }
}
