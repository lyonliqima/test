import { DepartmentStatusLabelComponent } from './department-status-label.component';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { ComponentFixture, TestBed } from '@angular/core/testing';

describe('DepartmentStatusLabelComponent', () => {
  let component: DepartmentStatusLabelComponent;
  let fixture: ComponentFixture<DepartmentStatusLabelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DepartmentStatusLabelComponent, ...TRANSLATE_IMPORTS],
    }).compileComponents();

    fixture = TestBed.createComponent(DepartmentStatusLabelComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });

  it('should parse department status array correctly', () => {
    component.data = ['TEX:Awaiting result/technical review', 'CHE:Final approved'];
    component.ngOnInit();

    expect(component.statusItems).toHaveLength(2);
    expect(component.statusItems[0].prefix).toBe('TEX:');
    expect(component.statusItems[0].status).toBe('Awaiting result/technical review');
    expect(component.statusItems[1].prefix).toBe('CHE:');
    expect(component.statusItems[1].status).toBe('Final approved');
  });

  it('should handle empty array', () => {
    component.data = [];
    component.ngOnInit();

    expect(component.statusItems).toStrictEqual([]);
  });

  it('should handle null data', () => {
    component.data = null as any;
    component.ngOnInit();

    expect(component.statusItems).toStrictEqual([]);
  });

  it('should handle status without colon', () => {
    component.data = ['Final approved'];
    component.ngOnInit();

    expect(component.statusItems).toHaveLength(1);
    expect(component.statusItems[0].prefix).toBe('');
    expect(component.statusItems[0].status).toBe('Final approved');
  });
});
