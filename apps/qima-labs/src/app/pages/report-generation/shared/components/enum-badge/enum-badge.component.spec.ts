import { EnumBadgeComponent } from './enum-badge.component';
import { QimaBadgeService } from '@qsp-ui-library/services/exported-services/qima-badge/qima-badge.service';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { EQimaBadgeStyle } from '@qima/ngx-qima';

describe('enumBadgeComponent', () => {
  let spectator: Spectator<EnumBadgeComponent>;
  let component: EnumBadgeComponent;

  const createComponent = createComponentFactory({
    component: EnumBadgeComponent,
    providers: [
      {
        provide: QimaBadgeService,
        useValue: {
          badgeStyle: {
            // eslint-disable-next-line @typescript-eslint/naming-convention
            POOL: EQimaBadgeStyle.POOL,
            // eslint-disable-next-line @typescript-eslint/naming-convention
            KIWI_LIGHT: EQimaBadgeStyle.KIWI_LIGHT,
            // eslint-disable-next-line @typescript-eslint/naming-convention
            CHERRY_LIGHT: EQimaBadgeStyle.CHERRY_LIGHT,
            // eslint-disable-next-line @typescript-eslint/naming-convention
            CLOUD: EQimaBadgeStyle.CLOUD,
          },
        },
      },
    ],
  });

  beforeEach(() => {
    spectator = createComponent();
    component = spectator.component;
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });

  describe('ngOnChanges', () => {
    it('should call _getColor with label', () => {
      const spy = jest.spyOn(component as any, '_getColor');
      component.label = 'Pass';
      component.ngOnChanges();
      expect(spy).toHaveBeenCalledWith('Pass');
    });
  });

  describe('_getColor', () => {
    it('should set KIWI_LIGHT style for pass labels', () => {
      const passLabels = ['Pass', 'Pass with information', 'Conditional pass'];
      passLabels.forEach(label => {
        component['_getColor'](label);
        expect(component.style).toBe(component.qimaBadge.badgeStyle.KIWI_LIGHT);
      });
    });

    it('should set CHERRY_LIGHT style for fail labels', () => {
      const failLabels = ['Fail', 'Fail with information', 'Fail-accepted', 'Conditional fail', 'Marginal', 'Inconclusive', 'Inconclusive with information'];
      failLabels.forEach(label => {
        component['_getColor'](label);
        expect(component.style).toBe(component.qimaBadge.badgeStyle.CHERRY_LIGHT);
      });
    });

    it('should set CLOUD style for information labels', () => {
      const infoLabels = ['Information only', 'Exempted', 'Quality'];
      infoLabels.forEach(label => {
        component['_getColor'](label);
        expect(component.style).toBe(component.qimaBadge.badgeStyle.CLOUD);
      });
    });

    it('should set CLOUD style for unknown labels', () => {
      component.style = component.qimaBadge.badgeStyle.POOL;
      component['_getColor']('Unknown label');
      expect(component.style).toBe(component.qimaBadge.badgeStyle.CLOUD);
    });
  });

  describe('template rendering', () => {
    it('should render qima-badge when enumBadgeStyle is normal', () => {
      component.enumBadgeStyle = 'normal';
      component.label = 'Pass';
      spectator.detectChanges();
      expect(spectator.query('qima-badge')).toBeDefined();
      expect(spectator.query('.full-container')).toBeNull();
    });

    it('should render full container when enumBadgeStyle is full', () => {
      component.enumBadgeStyle = 'full';
      component.label = 'Pass';
      spectator.detectChanges();
      expect(spectator.query('.full-container')).toBeDefined();
    });
  });

  describe('input properties', () => {
    it('should have default values', () => {
      expect(component.label).toBe('');
      expect(component.enumBadgeStyle).toBe('normal');
    });

    it('should update label input', () => {
      spectator.setInput('enumBadgeLabel', 'Test Label');
      expect(component.label).toBe('Test Label');
    });

    it('should update enumBadgeStyle input', () => {
      spectator.setInput('enumBadgeStyle', 'full');
      expect(component.enumBadgeStyle).toBe('full');
    });
  });
});
