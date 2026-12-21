import { trackAssetsDir } from './repositories/trackRepository';
import multer from 'multer';
import express, { type ErrorRequestHandler } from 'express';
import { resolve } from 'node:path';
import { ValidateError } from 'tsoa';
import { RegisterRoutes } from './generated/routes';
import openapi from './generated/swagger.json';

export const app = express();

app.disable('x-powered-by');

app.use(express.json());

RegisterRoutes(app, { multer: multer({ limits: { fileSize: 32 * 1024 * 1024, files: 1, fields: 7 } }) });

app.get('/api/openapi.json', (_request, response) => response.json(openapi));

app.use('/api/track-assets', express.static(trackAssetsDir, {
  index: false,
  setHeaders(response) { response.setHeader('X-Content-Type-Options', 'nosniff'); },
}));
app.use('/api', (_request, response) => response.status(404).json({ message: 'Route not found' }));

const clientDir = resolve(__dirname, '../client');
app.use(express.static(clientDir));
app.get('/manager{/{*page}}', (_request, response) => {
  response.sendFile(resolve(clientDir, 'index.html'));
});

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

