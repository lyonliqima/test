import { StyleGroupOperationComponent } from './style-group-operation.component';
import { IStyleGroup } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/test-page.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';

describe('styleGroupOperationComponent', () => {
  let spectator: Spectator<StyleGroupOperationComponent>;

  const createComponent = createComponentFactory({
    component: StyleGroupOperationComponent,
    imports: [...TRANSLATE_IMPORTS],
    providers: [
      {
        provide: QimaButtonService,
        useValue: {
          buttonStyle: {},
          buttonSize: {},
        },
      },
      {
        provide: QimaIconService,
        useValue: {
          iconName: {},
        },
      },
    ],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    spectator = createComponent();
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  it('should initialize with default values', () => {
    expect(spectator.component.styleGroups).toHaveLength(0);
    expect(spectator.component.styleInfoMap).toBeInstanceOf(Map);
    expect(spectator.component.maxStyleGroupNum).toBe(10);
  });

  it('should calculate styleTotalNum correctly', () => {
    const mockStyleGroups: IStyleGroup[] = [
      { groupName: 'Group 1', id: '1', styleIds: ['style1', 'style2'] },
      { groupName: 'Group 2', id: '2', styleIds: ['style3'] },
    ];
    spectator.component.styleGroups = mockStyleGroups;

    expect(spectator.component.styleTotalNum).toBe(3);
  });

  it('should handle onStyleDrop when same container', () => {
    const mockStyleGroups: IStyleGroup[] = [{ groupName: 'Group 1', id: '1', styleIds: ['style1', 'style2'] }];
    spectator.component.styleGroups = mockStyleGroups;
    const emitChangeSpy = jest.spyOn(spectator.component as any, '_emitChange');

    const event = {
      previousContainer: { data: ['style1', 'style2'] },
      container: { data: ['style1', 'style2'] },
      previousIndex: 0,
      currentIndex: 1,
    } as CdkDragDrop<string[]>;

    spectator.component.onStyleDrop(event);

    expect(emitChangeSpy).toHaveBeenCalled();
  });

  it('should handle onStyleDrop when different containers', () => {
    const mockStyleGroups: IStyleGroup[] = [
      { groupName: 'Group 1', id: '1', styleIds: ['style1', 'style2'] },
      { groupName: 'Group 2', id: '2', styleIds: ['style3'] },
    ];
    spectator.component.styleGroups = mockStyleGroups;
    const emitChangeSpy = jest.spyOn(spectator.component as any, '_emitChange');

    const event = {
      previousContainer: { data: ['style1', 'style2'] },
      container: { data: ['style3'] },
      previousIndex: 0,
      currentIndex: 0,
    } as CdkDragDrop<string[]>;

    spectator.component.onStyleDrop(event);

    expect(emitChangeSpy).toHaveBeenCalled();
  });

  it('should add new style group', () => {
    const initialLength = spectator.component.styleGroups.length;
    const emitChangeSpy = jest.spyOn(spectator.component as any, '_emitChange');

    spectator.component.addStyleGroup();

    expect(spectator.component.styleGroups).toHaveLength(initialLength + 1);
    expect(spectator.component.styleGroups[initialLength]).toStrictEqual({
      groupName: 'Style Group 1',
      styleIds: [],
      id: '',
    });
    expect(emitChangeSpy).toHaveBeenCalled();
  });

  it('should not delete first style group', () => {
    const mockStyleGroups: IStyleGroup[] = [
      { groupName: 'Group 1', id: '1', styleIds: ['style1'] },
      { groupName: 'Group 2', id: '2', styleIds: ['style2'] },
    ];
    spectator.component.styleGroups = mockStyleGroups;
    const initialLength = spectator.component.styleGroups.length;

    spectator.component.deleteStyleGroup(0);

    expect(spectator.component.styleGroups).toHaveLength(initialLength);
  });

  it('should delete style group and move styles to first group', () => {
    const mockStyleGroups: IStyleGroup[] = [
      { groupName: 'Group 1', id: '1', styleIds: ['style1'] },
      { groupName: 'Group 2', id: '2', styleIds: ['style2', 'style3'] },
    ];
    spectator.component.styleGroups = mockStyleGroups;
    const emitChangeSpy = jest.spyOn(spectator.component as any, '_emitChange');

    spectator.component.deleteStyleGroup(1);

    expect(spectator.component.styleGroups).toHaveLength(1);
    expect(spectator.component.styleGroups[0].styleIds).toHaveLength(3);
    expect(spectator.component.styleGroups[0].styleIds).toStrictEqual(['style1', 'style2', 'style3']);
    expect(emitChangeSpy).toHaveBeenCalled();
  });

  it('should correctly determine canDeleteGroup', () => {
    expect(spectator.component.canDeleteGroup(0)).toBe(false);
    expect(spectator.component.canDeleteGroup(1)).toBe(true);
  });

  it('should get connected drop lists', () => {
    const mockStyleGroups: IStyleGroup[] = [
      { groupName: 'Group 1', id: '1', styleIds: ['style1'] },
      { groupName: 'Group 2', id: '2', styleIds: ['style2'] },
    ];
    spectator.component.styleGroups = mockStyleGroups;

    const result = spectator.component.getConnectedDropLists();

    expect(result).toStrictEqual(['group-0', 'group-1']);
  });

  it('should track by group index correctly', () => {
    const mockItem: IStyleGroup = { groupName: 'Test Group', id: '1', styleIds: [] };

    const result = spectator.component.trackByGroupIndex(0, mockItem);

    expect(result).toBe('Test Group');
  });

  it('should track by style index correctly', () => {
    const result = spectator.component.trackByStyleIndex(0, 'test-style');

    expect(result).toBe('test-style');
  });

  it('should emit change with updated group names', () => {
    const mockStyleGroups: IStyleGroup[] = [
      { groupName: '', id: '1', styleIds: ['style1'] },
      { groupName: '', id: '2', styleIds: ['style2'] },
    ];
    spectator.component.styleGroups = mockStyleGroups;
    const styleGroupChangeSpy = jest.spyOn(spectator.component.styleGroupChange, 'emit');
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

    spectator.component['_emitChange']();

    expect(spectator.component.styleGroups[0].groupName).toBe('Style Group 1');
    expect(spectator.component.styleGroups[1].groupName).toBe('Style Group 2');
    expect(styleGroupChangeSpy).toHaveBeenCalledWith([...spectator.component.styleGroups]);
    expect(consoleSpy).toHaveBeenCalledWith(spectator.component.styleGroups);
    consoleSpy.mockRestore();
  });
});
