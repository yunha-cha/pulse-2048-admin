import { join } from 'node:path';
import { createMapper, getStatement } from 'mybatis-mapper';

createMapper([join(__dirname, 'mappers', 'tracks.xml')]);

export function trackStatement(id: string): string {
  return getStatement('tracks', id);
}
