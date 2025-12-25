import { QimaStepComponent } from './qima-step.component';
import { QimaStepperComponent } from './qima-stepper.component';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { CdkStepperModule } from '@angular/cdk/stepper';
import { ChangeDetectorRef } from '@angular/core';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { EQimaIconName } from '@qima/ngx-qima';

describe('qimaStepperComponent', () => {
  let spectator: Spectator<QimaStepperComponent>;

  const createComponent = createComponentFactory({
    component: QimaStepperComponent,
    imports: [CdkStepperModule],
    providers: [
      {
        provide: QimaIconService,
        useValue: {
          iconName: EQimaIconName,
        },
      },
      {
        provide: ChangeDetectorRef,
        useValue: {
          markForCheck: jest.fn(),
        },
      },
    ],
    detectChanges: false,
  });

  beforeEach(() => {
    spectator = createComponent();
  });

  function createStep(): QimaStepComponent {
    return {
      completed: false,
      select: jest.fn(),
    } as unknown as QimaStepComponent;
  }

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  describe('stepIsNavigable', () => {
    it('should return true when step is completed', () => {
      const step = createStep();

      step.completed = true;
      spectator.component.steps.reset([step]);

      const result = spectator.component.stepIsNavigable(0, step);

      expect(result).toBe(true);
    });

    it('should return true when previous step is completed', () => {
      const previousStep = createStep();
      const currentStep = createStep();

      previousStep.completed = true;
      spectator.component.steps.reset([previousStep, currentStep]);

      const result = spectator.component.stepIsNavigable(1, currentStep);

      expect(result).toBe(true);
    });

    it('should return true when current step is selected', () => {
      const step = createStep();

      spectator.component.selectedIndex = 0;
      spectator.component.steps.reset([step]);

      const result = spectator.component.stepIsNavigable(0, step);

      expect(result).toBe(true);
    });

    it('should return true when not linear', () => {
      spectator.component.linear = false;
      const step = createStep();

      const result = spectator.component.stepIsNavigable(0, step);

      expect(result).toBe(true);
    });

    it('should return false when step is not navigable', () => {
      spectator.component.linear = true;
      const step = createStep();

      step.completed = false;
      spectator.component.selectedIndex = 1;
      spectator.component.steps.reset([step]);

      const result = spectator.component.stepIsNavigable(0, step);

      expect(result).toBe(false);
    });
  });

  describe('trackByIndex', () => {
    it('should return the index', () => {
      const index = 5;
      const result = spectator.component.trackByIndex(index);

      expect(result).toBe(index);
    });
  });

  describe('onStepClick', () => {
    it('should select step and emit stepper click event', () => {
      const step = createStep();
      const selectSpy = jest.spyOn(step, 'select').mockImplementation();
      const emitSpy = jest.spyOn(spectator.component.stepperClick, 'emit');

      spectator.component.onStepClick(step, 2);

      expect(selectSpy).toHaveBeenCalled();
      expect(emitSpy).toHaveBeenCalledWith(2);
    });
  });
});
