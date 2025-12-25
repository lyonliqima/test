import { EnumDotLabelComponent } from './enum-dot-label.component';
import { LOGROCKET_ENVIRONMENT_ID_PROVIDER } from '@qsp-ui-library/providers/logrocket-environment-id.provider';
import { STORAGE_PROVIDERS } from '@qsp-ui-library/test/helpers/storage.provider';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { ActivatedRoute } from '@angular/router';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { QimaDateModule, QimaKeyboardService, QimaLoggerService, QimaSnackbarService } from '@qima/ngx-qima';
import { CookieModule } from 'ngx-cookie';

describe('enumDotLabelComponent', () => {
  let spectator: Spectator<EnumDotLabelComponent>;
  const createComponent = createComponentFactory({
    component: EnumDotLabelComponent,
    imports: [...TRANSLATE_IMPORTS, CookieModule.forRoot(), QimaDateModule],
    providers: [
      LOGROCKET_ENVIRONMENT_ID_PROVIDER,
      QimaLoggerService,
      ...STORAGE_PROVIDERS,
      QimaSnackbarService,
      QimaKeyboardService,
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { params: { id: '' } } },
      },
    ],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => (spectator = createComponent()));

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  it('should set correct color for awaiting submission', () => {
    spectator.setInput('enumDotLabel', 'Awaiting submission');
    spectator.component.ngOnInit();

    expect(spectator.component.label).toBe('Awaiting submission');
    expect(spectator.component.color).toBe(spectator.component.qimaColor.pool.POOL_600);
  });

  it('should set correct color for first page approved', () => {
    spectator.setInput('enumDotLabel', 'First page approved');
    spectator.component.ngOnInit();

    expect(spectator.component.label).toBe('First page approved');
    expect(spectator.component.color).toBe(spectator.component.qimaColor.kiwi.KIWI_600);
  });
});
