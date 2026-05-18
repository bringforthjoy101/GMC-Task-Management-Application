const Task = require('../models/Task');
const {
  taskCreateSchema,
  taskUpdateSchema,
  taskQuerySchema,
} = require('../validators/schemas');

const PRIORITY_RANK = { low: 1, medium: 2, high: 3 };

async function list(req, res, next) {
  try {
    const { status, q, sortBy, order, page, limit } = taskQuerySchema.parse(req.query);

    const filter = { userId: req.user.id };
    if (status) filter.status = status;
    if (q && q.trim()) {
      const rx = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: rx }, { description: rx }, { tags: rx }];
    }

    const sortDir = order === 'asc' ? 1 : -1;
    let sort;
    if (sortBy === 'priority') {
      sort = { priority: sortDir, createdAt: -1 };
    } else if (sortBy === 'deadline') {
      sort = { deadline: sortDir, createdAt: -1 };
    } else {
      sort = { createdAt: sortDir };
    }

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Task.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Task.countDocuments(filter),
    ]);

    if (sortBy === 'priority') {
      items.sort((a, b) => {
        const diff = (PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]) * sortDir;
        if (diff !== 0) return diff;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
    }

    res.json({
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (e) {
    next(e);
  }
}

async function create(req, res, next) {
  try {
    const data = taskCreateSchema.parse(req.body);
    const task = await Task.create({ ...data, userId: req.user.id });
    res.status(201).json(task);
  } catch (e) {
    next(e);
  }
}

async function getOne(req, res, next) {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user.id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (e) {
    if (e.name === 'CastError') return res.status(404).json({ message: 'Task not found' });
    next(e);
  }
}

async function update(req, res, next) {
  try {
    const data = taskUpdateSchema.parse(req.body);
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: data },
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (e) {
    if (e.name === 'CastError') return res.status(404).json({ message: 'Task not found' });
    next(e);
  }
}

async function remove(req, res, next) {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ ok: true });
  } catch (e) {
    if (e.name === 'CastError') return res.status(404).json({ message: 'Task not found' });
    next(e);
  }
}

module.exports = { list, create, getOne, update, remove };
