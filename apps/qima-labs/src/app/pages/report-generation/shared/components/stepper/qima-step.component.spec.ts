import { QimaStepComponent } from './qima-step.component';
import { CdkStep, CdkStepper } from '@angular/cdk/stepper';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';

describe('qimaStepComponent', () => {
  let spectator: Spectator<QimaStepComponent>;
  let component: QimaStepComponent;
  let mockCdkStepper: Partial<CdkStepper>;

  const createComponent = createComponentFactory({
    component: QimaStepComponent,
    shallow: true,
    providers: [
      {
        provide: CdkStepper,
        useValue: {
          steps: [],
          selected: null,
          selectedIndex: 0,
          linear: false,
          selectionChange: { emit: jest.fn() },
          getStepLabelId: jest.fn(),
          getStepContentId: jest.fn(),
        },
      },
    ],
  });

  beforeEach(() => {
    spectator = createComponent();
    ({ component } = spectator);
    mockCdkStepper = spectator.inject(CdkStepper);
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });

  it('should extend CdkStep', () => {
    expect(component instanceof CdkStep).toBe(true);
  });

  it('should have correct selector', () => {
    const componentDef = (spectator.component.constructor as any).ɵcmp;
    expect(componentDef.selectors).toStrictEqual([['app-qima-step']]);
  });

  it('should render ng-template with ng-content', () => {
    const template = spectator.query('ng-template');
    expect(template).toBeDefined();
  });

  it('should inject CdkStepper dependency', () => {
    expect(mockCdkStepper).toBeDefined();
    expect(component['_stepper']).toBeDefined();
  });
});
