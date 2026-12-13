import { Router } from 'express';
import { getStore } from '../data/store';
import { requireApiKey } from '../middleware/apiKey';
import { Tool, ToolCondition } from '../models/types';
import { AppError } from '../middleware/errorHandler';
import { parseId } from '../utils/validators';

const router = Router();

const CONDITIONS: ToolCondition[] = ['good', 'fair', 'poor'];
const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 100;

function parseOptionalPositiveInt(value: unknown, valueName: string): number | undefined {
  if (value === undefined) return undefined;

  const parsedValue = parseId(String(value));
  if (parsedValue === null) throw new AppError(400, `${valueName} must be a positive whole number`);

  return parsedValue;
}

router.get('/', (req, res) => {
  const { tools } = getStore();
  const category = req.query.category;

  const filteredTools = typeof category === 'string'
    ? tools.filter((t) => t.category === category.toLowerCase())
    : tools;

  const page = parseOptionalPositiveInt(req.query.page, 'page');
  const pageSize = parseOptionalPositiveInt(req.query.pageSize, 'pageSize');

  if (page === undefined && pageSize === undefined) {
    res.json(filteredTools);
    return
  }

  const currentPage = page ?? 1;
  const size = Math.min(pageSize ?? DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE);
  // Pages start a 1, multiply by size to get number of elements to skip
  const startIndex = (currentPage - 1) * size;

  res.json({
    items: filteredTools.slice(startIndex, startIndex + size),
    total: filteredTools.length,
    page: currentPage,
    pageSize: size,
    totalPages: Math.ceil(filteredTools.length / size),
  });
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
