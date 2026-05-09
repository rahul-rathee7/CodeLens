import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import Review from '../models/Review';
import { reviewCode } from '../services/claude';

const router = Router();

// All review routes require auth
router.use(authenticate);

// POST /api/reviews — submit code for review
router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { code, language } = req.body;

    if (!code || !language) {
      res.status(400).json({ error: 'Code and language are required' });
      return;
    }

    if (code.length > 10000) {
      res.status(400).json({ error: 'Code must be under 10,000 characters' });
      return;
    }

    const allowedLanguages = ['javascript', 'typescript', 'python', 'java', 'go', 'rust', 'cpp', 'csharp', 'php', 'ruby'];
    if (!allowedLanguages.includes(language)) {
      res.status(400).json({ error: 'Unsupported language' });
      return;
    }

    // Call Claude API
    const feedback = await reviewCode(code, language);

    // Save to DB
    const review = await Review.create({
      userId: req.userId,
      code,
      language,
      feedback,
    });

    res.status(201).json({ review });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Review failed';
    res.status(500).json({ error: message });
  }
});

// GET /api/reviews — get current user's reviews (paginated)
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 10, 50);
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      Review.find({ userId: req.userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-code'), // Don't send full code in list view
      Review.countDocuments({ userId: req.userId }),
    ]);

    res.json({
      reviews,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch {
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

// GET /api/reviews/:id — get single review with full code
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const review = await Review.findOne({ _id: req.params.id, userId: req.userId });

    if (!review) {
      res.status(404).json({ error: 'Review not found' });
      return;
    }

    res.json({ review });
  } catch {
    res.status(500).json({ error: 'Failed to fetch review' });
  }
});

// DELETE /api/reviews/:id — delete a review
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const review = await Review.findOneAndDelete({ _id: req.params.id, userId: req.userId });

    if (!review) {
      res.status(404).json({ error: 'Review not found' });
      return;
    }

    res.json({ message: 'Review deleted' });
  } catch {
    res.status(500).json({ error: 'Failed to delete review' });
  }
});

export default router;
