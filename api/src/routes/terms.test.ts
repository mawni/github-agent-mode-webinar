import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import termsRouter, { blockBots } from './terms';

let app: express.Express;

beforeAll(() => {
  app = express();
  app.use(express.json());
  app.use('/terms', termsRouter);
});

describe('Terms API - bot protection', () => {
  it('should block requests without a User-Agent header', async () => {
    const response = await request(app)
      .get('/terms/download')
      .unset('User-Agent');
    expect(response.status).toBe(403);
    expect(response.body.error).toMatch(/User-Agent/i);
  });

  it('should block Googlebot', async () => {
    const response = await request(app)
      .get('/terms/download')
      .set('User-Agent', 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)');
    expect(response.status).toBe(403);
    expect(response.body.error).toMatch(/automated bots/i);
  });

  it('should block GPTBot', async () => {
    const response = await request(app)
      .get('/terms/download')
      .set('User-Agent', 'GPTBot/1.0 (+https://openai.com/gptbot)');
    expect(response.status).toBe(403);
  });

  it('should block ClaudeBot', async () => {
    const response = await request(app)
      .get('/terms/download')
      .set('User-Agent', 'claudebot/1.0');
    expect(response.status).toBe(403);
  });

  it('should block Bingbot', async () => {
    const response = await request(app)
      .get('/terms/download')
      .set('User-Agent', 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)');
    expect(response.status).toBe(403);
  });

  it('should block python-requests', async () => {
    const response = await request(app)
      .get('/terms/download')
      .set('User-Agent', 'python-requests/2.31.0');
    expect(response.status).toBe(403);
  });
});

describe('Terms API - download endpoint', () => {
  const humanUserAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

  it('should return English terms by default', async () => {
    const response = await request(app)
      .get('/terms/download')
      .set('User-Agent', humanUserAgent);
    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/text\/plain/);
    expect(response.headers['content-disposition']).toContain('terms_en.txt');
    expect(response.text).toContain('TERMS AND CONDITIONS');
  });

  it('should return French terms when lang=fr', async () => {
    const response = await request(app)
      .get('/terms/download?lang=fr')
      .set('User-Agent', humanUserAgent);
    expect(response.status).toBe(200);
    expect(response.headers['content-disposition']).toContain('terms_fr.txt');
    expect(response.text).toContain('CONDITIONS');
  });

  it('should return German terms when lang=de', async () => {
    const response = await request(app)
      .get('/terms/download?lang=de')
      .set('User-Agent', humanUserAgent);
    expect(response.status).toBe(200);
    expect(response.headers['content-disposition']).toContain('terms_de.txt');
    expect(response.text).toContain('ALLGEMEINE');
  });

  it('should return Spanish terms when lang=es', async () => {
    const response = await request(app)
      .get('/terms/download?lang=es')
      .set('User-Agent', humanUserAgent);
    expect(response.status).toBe(200);
    expect(response.headers['content-disposition']).toContain('terms_es.txt');
    expect(response.text).toContain('TÉRMINOS');
  });

  it('should return 400 for unsupported language', async () => {
    const response = await request(app)
      .get('/terms/download?lang=zh')
      .set('User-Agent', humanUserAgent);
    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/Unsupported language/i);
  });
});

describe('blockBots middleware unit tests', () => {
  it('should call next() for legitimate browser User-Agent', () => {
    const req = {
      headers: {
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      },
    } as unknown as express.Request;
    const res = {
      status: () => res,
      json: () => res,
    } as unknown as express.Response;
    let nextCalled = false;
    const next = () => { nextCalled = true; };

    blockBots(req, res, next as express.NextFunction);
    expect(nextCalled).toBe(true);
  });

  it('should not call next() for Scrapy User-Agent', () => {
    const req = {
      headers: {
        'user-agent': 'Scrapy/2.11.0 (+https://scrapy.org)',
      },
    } as unknown as express.Request;
    let statusCode = 0;
    const res = {
      status: (code: number) => { statusCode = code; return res; },
      json: () => res,
    } as unknown as express.Response;
    let nextCalled = false;
    const next = () => { nextCalled = true; };

    blockBots(req, res, next as express.NextFunction);
    expect(nextCalled).toBe(false);
    expect(statusCode).toBe(403);
  });
});
