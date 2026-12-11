import { Router } from 'express';
import { getStore } from '../data/store';
import { requireApiKey } from '../middleware/apiKey';
import { Tool, ToolCondition } from '../models/types';

const router = Router();

const CONDITIONS: ToolCondition[] = ['good', 'fair', 'poor'];

router.get('/', (req, res) => {
  const { tools } = getStore();
  const category = req.query.category;

  if (typeof category === 'string') {
    res.json(tools.filter((t) => t.category === category.toLowerCase()));
    return;
  }

  res.json(tools);
});

router.get('/:id', (req, res) => {
  const tool = getStore().tools.find((t) => t.id === Number(req.params.id));
  if (!tool) {
    res.status(404).json({ error: 'Tool not found' });
    return;
  }
  res.json(tool);
});

router.post('/', requireApiKey, (req, res) => {
  const { name, category, condition } = req.body ?? {};

  if (typeof name !== 'string' || name.trim() === '') {
    res.status(400).json({ error: 'name is required' });
    return;
  }
  if (typeof category !== 'string' || category.trim() === '') {
    res.status(400).json({ error: 'category is required' });
    return;
  }
  if (!CONDITIONS.includes(condition)) {
    res.status(400).json({ error: `condition must be one of: ${CONDITIONS.join(', ')}` });
    return;
  }

  const store = getStore();
  const tool: Tool = {
    id: store.nextToolId++,
    name: name.trim(),
    category: category.trim().toLowerCase(),
    condition,
    available: true,
  };
  store.tools.push(tool);

  res.status(201).json(tool);
});

export default router;
