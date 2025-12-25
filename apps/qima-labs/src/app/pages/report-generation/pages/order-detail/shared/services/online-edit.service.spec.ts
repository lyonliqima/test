import { OnlineEditService } from './online-edit.service';
import { createHttpFactory, HttpMethod, SpectatorHttp } from '@ngneat/spectator/jest';

describe('OnlineEditService', () => {
  let spectator: SpectatorHttp<OnlineEditService>;
  const createHttp = createHttpFactory({
    service: OnlineEditService,
  });

  beforeEach(() => {
    spectator = createHttp();
  });

  it('should be created', () => {
    expect(spectator.service).toBeDefined();
  });

  describe('getOnlineEditUrl$', () => {
    it('should get online edit URL with correct parameters', done => {
      const reportId = 'report-123';
      const wordFileId = 'file-456';
      const expectedUrl = 'https://sharepoint.example.com/edit';
      const mockResponse = {
        content: expectedUrl,
        success: true,
      };

      spectator.service.getOnlineEditUrl$(reportId, wordFileId).subscribe(url => {
        expect(url).toBe(expectedUrl);
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report/${reportId}/first-page/share-point-url?wordFileId=${wordFileId}`, HttpMethod.GET);

      req.flush(mockResponse);
    });

    it('should handle empty URL response', done => {
      const reportId = 'report-123';
      const wordFileId = 'file-456';
      const mockResponse = {
        content: '',
        success: true,
      };

      spectator.service.getOnlineEditUrl$(reportId, wordFileId).subscribe(url => {
        expect(url).toBe('');
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report/${reportId}/first-page/share-point-url?wordFileId=${wordFileId}`, HttpMethod.GET);

      req.flush(mockResponse);
    });

    it('should handle special characters in parameters', done => {
      const reportId = 'report-with-special-chars-123';
      const wordFileId = 'file@#$456';
      const expectedUrl = 'https://sharepoint.example.com/edit/special';
      const mockResponse = {
        content: expectedUrl,
        success: true,
      };

      spectator.service.getOnlineEditUrl$(reportId, wordFileId).subscribe(url => {
        expect(url).toBe(expectedUrl);
        done();
      });

      spectator.expectOne(`/lab-service-cloud/v1.0/report/${reportId}/first-page/share-point-url?wordFileId=${wordFileId}`, HttpMethod.GET).flush(mockResponse);
    });
  });
});
