/**
 * @swagger
 * tags:
 *   name: Terms
 *   description: Terms and Conditions download endpoint
 */

/**
 * @swagger
 * /api/terms/download:
 *   get:
 *     summary: Download the Terms and Conditions document
 *     tags: [Terms]
 *     parameters:
 *       - in: query
 *         name: lang
 *         schema:
 *           type: string
 *           enum: [en, fr, de, es]
 *           default: en
 *         required: false
 *         description: Language code for the Terms and Conditions document
 *     responses:
 *       200:
 *         description: Terms and Conditions document
 *         content:
 *           text/plain:
 *             schema:
 *               type: string
 *       400:
 *         description: Unsupported language
 *       403:
 *         description: Access denied (automated bots and crawlers are not permitted)
 *       429:
 *         description: Too many requests
 */

import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import rateLimit from 'express-rate-limit';

const router = express.Router();

const SUPPORTED_LANGUAGES = ['en', 'fr', 'de', 'es'] as const;
type SupportedLanguage = typeof SUPPORTED_LANGUAGES[number];

const TERMS_DIR = path.join(__dirname, '../assets/terms');

/** Pre-computed, absolute file paths for every supported language. */
const TERMS_FILES: Record<SupportedLanguage, string> = {
  en: path.join(TERMS_DIR, 'terms_en.txt'),
  fr: path.join(TERMS_DIR, 'terms_fr.txt'),
  de: path.join(TERMS_DIR, 'terms_de.txt'),
  es: path.join(TERMS_DIR, 'terms_es.txt'),
};

/**
 * Known bot and crawler User-Agent patterns.
 * Covers major search engine bots, AI crawlers, and generic scraper signatures.
 */
const BOT_PATTERNS = [
  // Search engine crawlers
  /googlebot/i,
  /bingbot/i,
  /slurp/i,
  /duckduckbot/i,
  /baiduspider/i,
  /yandexbot/i,
  /sogou/i,
  /exabot/i,
  /facebot/i,
  /ia_archiver/i,
  /msnbot/i,
  /teoma/i,
  /archive\.org_bot/i,
  // AI / LLM crawlers
  /gptbot/i,
  /chatgpt-user/i,
  /oai-searchbot/i,
  /claudebot/i,
  /anthropic-ai/i,
  /cohere-ai/i,
  /perplexitybot/i,
  /diffbot/i,
  /bytespider/i,
  /applebot/i,
  // Generic scraper / automation signals
  /scrapy/i,
  /python-requests/i,
  /go-http-client/i,
  /java\/\d/i,
  /wget/i,
  /curl\/\d/i,
  /libwww-perl/i,
  /mechanize/i,
];

/**
 * Middleware that blocks known bots and crawlers.
 * Returns 403 when the User-Agent matches a known automated client pattern
 * or when the User-Agent header is absent.
 */
export const blockBots = (req: Request, res: Response, next: NextFunction): void => {
  const userAgent = req.headers['user-agent'];

  if (!userAgent) {
    res.status(403).json({ error: 'Access denied: User-Agent header is required.' });
    return;
  }

  const isBot = BOT_PATTERNS.some((pattern) => pattern.test(userAgent));
  if (isBot) {
    res.status(403).json({ error: 'Access denied: automated bots and crawlers are not permitted.' });
    return;
  }

  next();
};

/** Rate limiter: max 30 requests per 15 minutes per IP. */
const downloadRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later.' },
});

// Apply bot-blocking and rate-limiting middleware to all routes in this router
router.use(blockBots);
router.use(downloadRateLimit);

// GET /api/terms/download?lang=en
router.get('/download', (req: Request, res: Response) => {
  const lang = (req.query.lang as string) || 'en';

  if (!(SUPPORTED_LANGUAGES as readonly string[]).includes(lang)) {
    res.status(400).json({
      error: `Unsupported language: '${lang}'. Supported languages are: ${SUPPORTED_LANGUAGES.join(', ')}.`,
    });
    return;
  }

  const filePath = TERMS_FILES[lang as SupportedLanguage];

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="terms_${lang}.txt"`);
  res.sendFile(filePath, (err) => {
    if (err && !res.headersSent) {
      res.status(500).json({ error: 'Failed to download terms document.' });
    }
  });
});

export default router;

