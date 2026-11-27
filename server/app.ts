import multer from 'multer';
import { draftDirectory, readDraft } from './audioDraftRepository';
import express, { type ErrorRequestHandler } from 'express';
import { resolve } from 'node:path';
import { ValidateError } from 'tsoa';
import { RegisterRoutes } from './generated/routes';
import openapi from './generated/swagger.json';

export const app = express();
app.disable('x-powered-by');
app.use(express.json());
RegisterRoutes(app, { multer: multer({ limits: { fileSize: 32 * 1024 * 1024, files: 1, fields: 3 } }) });
app.get('/api/audio-drafts/:id/:asset', async (request, response, next) => {
  const draft = await readDraft(request.params.id);
  const asset = request.params.asset;
  if (!draft || !['audio', 'cover'].includes(asset) || (asset === 'cover' && !draft.hasCover)) {
    response.sendStatus(404);
    return;
  }
  if (asset === 'audio') response.type(draft.mime);
  else response.type(draft.coverMime ?? 'application/octet-stream');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.sendFile(asset, { root: draftDirectory(draft.id) }, error => { if (error) next(error); });
});
app.get('/api/openapi.json', (_request, response) => response.json(openapi));
app.use('/api', (_request, response) => response.status(404).json({ message: 'Route not found' }));
app.use(express.static(resolve(__dirname, '../client')));

const handleError: ErrorRequestHandler = (error, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }
  if (error instanceof multer.MulterError) {
    response.status(error.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({ message: 'MP3 또는 WAV 한 파일을 32 MiB 이하로 올려 주세요.' });
    return;
  }
  if (error instanceof ValidateError) {
    response.status(422).json({ message: 'Validation failed', fields: error.fields });
    return;
  }
  console.error(error);
  response.status(500).json({ message: 'Internal server error' });
};
app.use(handleError);
