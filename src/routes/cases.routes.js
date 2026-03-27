import { authenticate, authorizeRole } from '../hooks/authenticate.js';
import { createCaseBodySchema, updateCaseBodySchema, caseQuerySchema }
  from '../schemas/case.schema.js';
import { getAllCases, getCaseById, createCase, updateCase, getCaseStats }
  from '../services/case.service.js';
import { sendError, sendSuccess } from '../utils/errors.js';
import { mkdirSync, existsSync, createWriteStream, createReadStream } from 'fs';
import { pipeline }   from 'stream/promises';
import { join, dirname, basename } from 'path';
import { fileURLToPath } from 'url';

const __dirname  = dirname(fileURLToPath(import.meta.url));
const UPLOAD_DIR = join(__dirname, '..', '..', 'uploads');
if (!existsSync(UPLOAD_DIR)) mkdirSync(UPLOAD_DIR, { recursive: true });

export default async function casesRoutes(fastify) {

  //GET /api/cases/stats
  fastify.get('/stats', {
    preHandler: [authenticate, authorizeRole('lawyer')],
  }, async (request, reply) => {
    try {
      const stats = await getCaseStats();
      return sendSuccess(reply, { data: stats });
    } catch (err) {
      return sendError(reply, err);
    }
  });

  //GET /api/cases
  fastify.get('/', {
    preHandler: [authenticate],
    schema:     { querystring: caseQuerySchema },
  }, async (request, reply) => {
    try {
      const result = await getAllCases(request.currentUser, request.query);
      return sendSuccess(reply, { data: result });
    } catch (err) {
      return sendError(reply, err);
    }
  });

  //POST /api/cases
  fastify.post('/', {
    preHandler: [authenticate, authorizeRole('client')],
    schema:     { body: createCaseBodySchema },
  }, async (request, reply) => {
    try {
      const newCase = await createCase(request.body, request.currentUser);
      return sendSuccess(reply, { data: { case: newCase } }, 201);
    } catch (err) {
      return sendError(reply, err);
    }
  });

  //GET /api/cases/:id
  fastify.get('/:id', {
    preHandler: [authenticate],
  }, async (request, reply) => {
    try {
      const caseData = await getCaseById(request.params.id, request.currentUser);
      return sendSuccess(reply, { data: { case: caseData } });
    } catch (err) {
      return sendError(reply, err);
    }
  });

  //PATCH /api/cases/:id
  fastify.patch('/:id', {
    preHandler: [authenticate, authorizeRole('lawyer')],
    schema:     { body: updateCaseBodySchema },
  }, async (request, reply) => {
    try {
      const updated = await updateCase(request.params.id, request.body, request.currentUser);
      return sendSuccess(reply, { data: { case: updated } });
    } catch (err) {
      return sendError(reply, err);
    }
  });

  fastify.post('/:id/documents', {
    preHandler: [authenticate],
  }, async (request, reply) => {
    try {
      const data = await request.file();
      if (!data) return sendError(reply, { message: 'No file uploaded', statusCode: 400, code: 'BAD_REQUEST' });

      // Sanitize filename to prevent directory traversal attacks
      const safeName = data.filename
        .replace(/[^a-zA-Z0-9._-]/g, '_')
        .replace(/\.\./g, '_');

      const filename = `${request.params.id}_${Date.now()}_${safeName}`;
      const filepath = join(UPLOAD_DIR, filename);

      await pipeline(data.file, createWriteStream(filepath));

      // Add to case documents array in DB
      const found = await getCaseById(request.params.id, request.currentUser);
      found.documents   = [...found.documents, filename];
      found.lastUpdated = new Date().toISOString().split('T')[0];
      await found.save();

      return sendSuccess(reply, { data: { filename, case: found } });
    } catch (err) {
      return sendError(reply, err);
    }
  });

  // GET /api/cases/:id/documents/:filename
  // NEW: Download a document — serves the file to the browser.

  fastify.get('/:id/documents/:filename', {
    preHandler: [authenticate],
  }, async (request, reply) => {
    try {
      const caseData = await getCaseById(request.params.id, request.currentUser);

      // Security: verify this filename actually belongs to this case
      const requestedFile = request.params.filename;
      const fileExists    = caseData.documents.includes(requestedFile);

      if (!fileExists) {
        return reply.status(404).send({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Document not found', status: 404 },
        });
      }

      // Get the safe file path — basename() prevents path traversal
      const safeFilename = basename(requestedFile);
      const filepath     = join(UPLOAD_DIR, safeFilename);

      if (!existsSync(filepath)) {
        return reply.status(404).send({
          success: false,
          error: { code: 'NOT_FOUND', message: 'File not found on server', status: 404 },
        });
      }

      // Clean display name (strip caseId_timestamp_ prefix)
      const displayName = safeFilename.replace(/^[A-Z0-9-]+_\d+_/, '') || safeFilename;

      // Determine MIME type from file extension
      const ext      = safeFilename.split('.').pop()?.toLowerCase();
      const mimeMap  = {
        pdf:  'application/pdf',
        jpg:  'image/jpeg',
        jpeg: 'image/jpeg',
        png:  'image/png',
        doc:  'application/msword',
        docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      };
      const mimeType = mimeMap[ext] || 'application/octet-stream';

      // Set headers so browser downloads the file instead of displaying it
      reply.header('Content-Type',        mimeType);
      reply.header('Content-Disposition', `attachment; filename="${displayName}"`);

      // Stream the file directly to the response
      return reply.send(createReadStream(filepath));

    } catch (err) {
      return sendError(reply, err);
    }
  });
}