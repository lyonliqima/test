import { IUploadResultTableFileModal } from '@qima-labs/app/pages/test-assignment/shared/components/manual-upload-file/manual-upload-file.interface';
import { IFirstPage } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { IMenuItem, IResponseMenuData } from '@qima-labs/app/pages/report-generation/shared/models/side-menu.interface';
import { ITestPageHeaderData } from '@qima-labs/app/pages/report-generation/shared/models/test-page-header.interface';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class OrderDetailSubscribeService {
  private readonly _dataSubject$ = new BehaviorSubject<unknown>(null);
  private readonly _reportClickSubject$ = new Subject<string>();
  private readonly _sideMenuSubject$ = new BehaviorSubject<IMenuItem | undefined>(undefined);
  private readonly _allSideMenuSubject$ = new BehaviorSubject<IResponseMenuData | undefined>(undefined);

  private readonly _testRejectSubject$ = new Subject<IFirstPage | undefined>();
  private readonly _testPageHeaderDataSubject$ = new BehaviorSubject<ITestPageHeaderData | undefined>(undefined);
  private readonly _manualUploadFileSuccessSubject$ = new Subject<string>();
  // Cache for manual upload file data by testId
  private readonly _manualUploadFileDataCache = new Map<string, BehaviorSubject<IUploadResultTableFileModal | null>>();

  public getData$<T>(): Observable<T> {
    return this._dataSubject$.asObservable() as Observable<T>;
  }

  // set data back to order-detail
  public setData<T>(data: T): void {
    this._dataSubject$.next(data);
  }

  // overView page click to navigate to report detail
  public setReportClick(reportId: string): void {
    this._reportClickSubject$.next(reportId);
  }

  // detail page get click event to navigate to report detail
  public getReportClick$(): Observable<string> {
    return this._reportClickSubject$.asObservable();
  }

  public setSideMenu(menu: IMenuItem): void {
    this._sideMenuSubject$.next(menu);
  }

  public getSideMenu$(): Observable<IMenuItem | undefined> {
    return this._sideMenuSubject$.asObservable();
  }

  public setAllMenuData(menuData: IResponseMenuData): void {
    this._allSideMenuSubject$.next(menuData);
  }

  public getAllMenuData$(): Observable<IResponseMenuData | undefined> {
    return this._allSideMenuSubject$.asObservable();
  }

  public setTestRejectData(data: IFirstPage | undefined): void {
    this._testRejectSubject$.next(data);
  }

  public getTestRejectData$(): Observable<IFirstPage | undefined> {
    return this._testRejectSubject$.asObservable();
  }

  public setTestPageHeaderData(data: ITestPageHeaderData): void {
    this._testPageHeaderDataSubject$.next(data);
  }

  public getTestPageHeaderData$(): Observable<ITestPageHeaderData | undefined> {
    return this._testPageHeaderDataSubject$.asObservable();
  }

  public setManualUploadFileSuccess(testId: string): void {
    this._manualUploadFileSuccessSubject$.next(testId);
  }

  public getManualUploadFileSuccess$(): Observable<string> {
    return this._manualUploadFileSuccessSubject$.asObservable();
  }

  /**
   * Set manual upload file data for a specific test ID
   * This allows sharing data between test-detail and manual-upload-file components
   */
  public setManualUploadFileData(testId: string, data: IUploadResultTableFileModal | null): void {
    if (!this._manualUploadFileDataCache.has(testId)) {
      this._manualUploadFileDataCache.set(testId, new BehaviorSubject<IUploadResultTableFileModal | null>(null));
    }
    this._manualUploadFileDataCache.get(testId)!.next(data);
  }

  /**
   * Get manual upload file data Observable for a specific test ID
   * Returns an Observable that emits the cached data and updates when data changes
   */
  public getManualUploadFileData$(testId: string): Observable<IUploadResultTableFileModal | null> {
    if (!this._manualUploadFileDataCache.has(testId)) {
      this._manualUploadFileDataCache.set(testId, new BehaviorSubject<IUploadResultTableFileModal | null>(null));
    }
    return this._manualUploadFileDataCache.get(testId)!.asObservable();
  }

  /**
   * Get current manual upload file data for a specific test ID (synchronous)
   * Returns null if no data is cached
   */
  public getManualUploadFileData(testId: string): IUploadResultTableFileModal | null {
    return this._manualUploadFileDataCache.get(testId)?.getValue() ?? null;
  }

  /**
   * Clear manual upload file data cache for a specific test ID
   */
  public clearManualUploadFileData(testId: string): void {
    if (this._manualUploadFileDataCache.has(testId)) {
      this._manualUploadFileDataCache.get(testId)!.next(null);
      this._manualUploadFileDataCache.delete(testId);
    }
  }
}
