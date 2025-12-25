import { TableCellMergeDirective } from './table-cell-merge.directive';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

// eslint-disable-next-line @angular-eslint/use-component-selector
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div appTableCellMerge>
      <table class="main-table">
        <tbody>
          <tr>
            <td>Header 1</td>
            <td>Header 1</td>
            <td>Header 2</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  standalone: true,
  imports: [TableCellMergeDirective],
})
class TestComponent {}

describe('TableCellMergeDirective', (): void => {
  let component: TestComponent;
  let fixture: ComponentFixture<TestComponent>;

  beforeEach(async (): Promise<void> => {
    await TestBed.configureTestingModule({
      imports: [TestComponent, TableCellMergeDirective],
    }).compileComponents();

    fixture = TestBed.createComponent(TestComponent);
    component = fixture.componentInstance;
  });

  it('should create an instance', (): void => {
    // eslint-disable-next-line jest/no-restricted-matchers
    expect(component).toBeTruthy();
  });

  it('should apply the directive to the element', (): void => {
    fixture.detectChanges();
    const directiveElement = fixture.nativeElement.querySelector('[appTableCellMerge]');

    // eslint-disable-next-line jest/no-restricted-matchers
    expect(directiveElement).toBeTruthy();
  });

  it('should find the table element', (): void => {
    fixture.detectChanges();
    const table = fixture.nativeElement.querySelector('.main-table');

    // eslint-disable-next-line jest/no-restricted-matchers
    expect(table).toBeTruthy();
  });

  it('should have the correct input defaults', (): void => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const directiveInstance = new TableCellMergeDirective({ nativeElement: document.createElement('div') } as any, {} as any);

    expect(directiveInstance.maxRowsToMerge).toBe(1);
    expect(directiveInstance.tableSelector).toBe('.main-table');
    expect(directiveInstance.debounceTime).toBe(150);
    expect(directiveInstance.excludedCellClasses).toStrictEqual(['spacer', 'operation-cell']);
  });

  it('should support custom configuration', (): void => {
    const directiveInstance = new TableCellMergeDirective(
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      { nativeElement: document.createElement('div') } as any,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      {} as any
    );

    directiveInstance.maxRowsToMerge = 2;
    directiveInstance.tableSelector = '.custom-table';
    directiveInstance.debounceTime = 300;
    directiveInstance.excludedCellClasses = ['custom-class'];

    expect(directiveInstance.maxRowsToMerge).toBe(2);
    expect(directiveInstance.tableSelector).toBe('.custom-table');
    expect(directiveInstance.debounceTime).toBe(300);
    expect(directiveInstance.excludedCellClasses).toStrictEqual(['custom-class']);
  });

  it('should expose requestMerge method', (): void => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const directiveInstance = new TableCellMergeDirective({ nativeElement: document.createElement('div') } as any, {} as any);

    expect(typeof directiveInstance.requestMerge).toBe('function');
    expect((): void => directiveInstance.requestMerge()).not.toThrow();
  });
});
