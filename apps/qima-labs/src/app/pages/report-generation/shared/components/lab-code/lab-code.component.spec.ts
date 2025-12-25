import { LabCodeComponent } from './lab-code.component';
import { STORAGE_PROVIDERS } from '@qsp-ui-library/test/helpers/storage.provider';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { createComponentFactory, Spectator } from '@ngneat/spectator';
import { CookieModule } from 'ngx-cookie';

describe('LabCodeComponent', () => {
  let spectator: Spectator<LabCodeComponent>;
  const createComponent = createComponentFactory({
    component: LabCodeComponent,
    imports: [...TRANSLATE_IMPORTS, CookieModule.forRoot()],
    providers: [...STORAGE_PROVIDERS],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => (spectator = createComponent()));

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });
});
