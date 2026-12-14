import mongoose from 'mongoose';
import Expense, { EXPENSE_CATEGORIES } from '../models/Expense.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parseValidDate = (rawDate) => {
  if (rawDate === null || rawDate === undefined || rawDate === '' || typeof rawDate === 'boolean') {
    return null;
  }
  const parsed = new Date(rawDate);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const validateExpensePayload = (body = {}, { partial = false } = {}) => {
  const errors = [];
  const data = {};

  if (!partial || body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim().length === 0) {
      errors.push('Title is required.');
    } else if (body.title.trim().length > 120) {
      errors.push('Title cannot exceed 120 characters.');
    } else {
      data.title = body.title.trim();
    }
  }

  if (!partial || body.amount !== undefined) {
    const isInvalidType =
      body.amount === '' ||
      body.amount === null ||
      body.amount === undefined ||
      typeof body.amount === 'boolean';
    const parsedAmount = Number(body.amount);

    if (isInvalidType || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      errors.push('Amount is required and must be greater than 0.');
    } else {
      data.amount = parsedAmount;
    }
  }

  if (!partial || body.category !== undefined) {
    if (typeof body.category !== 'string' || !EXPENSE_CATEGORIES.includes(body.category)) {
      errors.push(`Category must be one of: ${EXPENSE_CATEGORIES.join(', ')}.`);
    } else {
      data.category = body.category;
    }
  }

  if (!partial || body.date !== undefined) {
    const parsedDate = parseValidDate(body.date);
    if (!parsedDate) {
      errors.push('Date is required and must be a valid date.');
    } else {
      data.date = parsedDate;
    }
  }

  if (body.description !== undefined) {
    if (typeof body.description !== 'string') {
      errors.push('Description must be a string.');
    } else if (body.description.trim().length > 500) {
      errors.push('Description cannot exceed 500 characters.');
    } else {
      data.description = body.description.trim();
    }
  } else if (!partial) {
    data.description = '';
  }

  return { errors, data };
};

export const createExpense = async (req, res, next) => {
  try {
    const { errors, data } = validateExpensePayload(req.body, { partial: false });

    if (errors.length > 0) {
      res.status(400);
      throw new Error(errors.join(' '));
    }

    const expense = await Expense.create({
      ...data,
      userId: req.user._id,
    });

    res.status(201).json({ expense });
  } catch (error) {
    next(error);
  }
};

export const getExpenses = async (req, res, next) => {
  try {
    const { category, search, startDate, endDate, limit } = req.query;
    const query = { userId: req.user._id };

    if (category && category !== 'All') {
      if (!EXPENSE_CATEGORIES.includes(category)) {
        res.status(400);
        throw new Error(`Invalid category filter. Supported: ${EXPENSE_CATEGORIES.join(', ')}.`);
      }
      query.category = category;
    }

    if (typeof search === 'string' && search.trim().length > 0) {
      query.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    if (startDate || endDate) {
      query.date = {};

      if (startDate) {
        const parsedStart = parseValidDate(startDate);
        if (!parsedStart) {
          res.status(400);
          throw new Error('Invalid startDate filter.');
        }
        query.date.$gte = parsedStart;
      }

      if (endDate) {
        const parsedEnd = parseValidDate(endDate);
        if (!parsedEnd) {
          res.status(400);
          throw new Error('Invalid endDate filter.');
        }
        if (/^\d{4}-\d{2}-\d{2}$/.test(String(endDate).trim())) {
          parsedEnd.setUTCHours(23, 59, 59, 999);
        }
        query.date.$lte = parsedEnd;
      }
    }

    let expenseQuery = Expense.find(query).sort({ date: -1, createdAt: -1 });

    if (limit !== undefined) {
      const parsedLimit = Number(limit);
      if (!Number.isInteger(parsedLimit) || parsedLimit <= 0 || parsedLimit > 100) {
        res.status(400);
        throw new Error('Limit must be an integer between 1 and 100.');
      }
      expenseQuery = expenseQuery.limit(parsedLimit);
    }

    const expenses = await expenseQuery;

    res.status(200).json({
      expenses,
      count: expenses.length,
    });
  } catch (error) {
    next(error);
  }
};

export const getExpenseById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid expense ID.');
    }

    const expense = await Expense.findOne({ _id: id, userId: req.user._id });
    if (!expense) {
      res.status(404);
      throw new Error('Expense not found.');
    }

    res.status(200).json({ expense });
  } catch (error) {
    next(error);
  }
};

export const updateExpense = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid expense ID.');
    }

    const { errors, data } = validateExpensePayload(req.body, { partial: true });
    if (errors.length > 0) {
      res.status(400);
      throw new Error(errors.join(' '));
    }

    if (Object.keys(data).length === 0) {
      res.status(400);
      throw new Error('At least one valid field is required to update an expense.');
    }

    const expense = await Expense.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      data,
      { new: true, runValidators: true }
    );

    if (!expense) {
      res.status(404);
      throw new Error('Expense not found.');
    }

    res.status(200).json({ expense });
  } catch (error) {
    next(error);
  }
};

export const deleteExpense = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid expense ID.');
    }

    const expense = await Expense.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!expense) {
      res.status(404);
      throw new Error('Expense not found.');
    }

    res.status(200).json({
      message: 'Expense deleted successfully.',
      id: expense._id,
    });
  } catch (error) {
    next(error);
  }
};
