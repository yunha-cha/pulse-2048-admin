import { Controller, Get, Route, Tags } from 'tsoa';
import type { Track } from '../track';
import { trackRepository } from '../trackRepository';

@Route('tracks')
@Tags('Tracks')
export class TracksController extends Controller {
  @Get()
  public async list(): Promise<Track[]> {
    return trackRepository.list();
  }
}
