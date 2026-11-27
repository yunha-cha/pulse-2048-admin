import catalog from './data/tracks.json';
import type { Track } from './track';

export interface TrackRepository {
  list(): Promise<Track[]>;
}

export const trackRepository: TrackRepository = {
  async list() {
    return catalog.map(track => ({ ...track, status: 'draft' }));
  },
};
