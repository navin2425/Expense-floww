import Budget from '../models/Budget.js';
import Expense from '../models/Expense.js';
import { getCurrentMonthYear } from '../utils/dateRange.js';

const parsePositiveAmount = (rawAmount) => {
  const isInvalidType =
    rawAmount === '' ||
    rawAmount === null ||
    rawAmount === undefined ||
    typeof rawAmount === 'boolean';

  const parsed = Number(rawAmount);
  if (isInvalidType || !Number.isFinite(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
};

const getCurrentMonthSpent = async (userId, startOfMonth, startOfNextMonth) => {
  const [result] = await Expense.aggregate([
    {
      $match: {
        userId,
        date: { $gte: startOfMonth, $lt: startOfNextMonth },
      },
    },
    {
      $group: {
        _id: null,
        totalSpent: { $sum: '$amount' },
      },
    },
  ]);

  return result ? result.totalSpent : 0;
};

const buildBudgetResponse = (budget, spent, month, year) => {
  if (!budget) {
    return {
      budget: null,
      month,
      year,
      spent,
      remaining: null,
      percentUsed: null,
      status: 'not_set',
    };
  }

  const remaining = budget.amount - spent;
  const percentUsed = Math.round((spent / budget.amount) * 1000) / 10;

  let status = 'ok';
  if (spent > budget.amount) {
    status = 'exceeded';
  } else if (spent >= budget.amount * 0.8) {
    status = 'warning';
  }

  return {
    budget,
    month,
    year,
    spent,
    remaining,
    percentUsed,
    status,
  };
};

export const getCurrentBudget = async (req, res, next) => {
  try {
    const { year, month, startOfMonth, startOfNextMonth } = getCurrentMonthYear();

    const [budget, spent] = await Promise.all([
      Budget.findOne({ userId: req.user._id, month, year }),
      getCurrentMonthSpent(req.user._id, startOfMonth, startOfNextMonth),
    ]);

    res.status(200).json(buildBudgetResponse(budget, spent, month, year));
  } catch (error) {
    next(error);
  }
};

export const createBudget = async (req, res, next) => {
  try {
    const amount = parsePositiveAmount(req.body?.amount);
    if (!amount) {
      res.status(400);
      throw new Error('Budget amount is required and must be greater than 0.');
    }

    const { year, month, startOfMonth, startOfNextMonth } = getCurrentMonthYear();
    const existing = await Budget.findOne({ userId: req.user._id, month, year });

    if (existing) {
      res.status(409);
      throw new Error('A budget for the current month already exists. Use update instead.');
    }

    const budget = await Budget.create({
      userId: req.user._id,
      month,
      year,
      amount,
    });

    const spent = await getCurrentMonthSpent(req.user._id, startOfMonth, startOfNextMonth);

    res.status(201).json(buildBudgetResponse(budget, spent, month, year));
  } catch (error) {
    next(error);
  }
};

export const updateBudget = async (req, res, next) => {
  try {
    const amount = parsePositiveAmount(req.body?.amount);
    if (!amount) {
      res.status(400);
      throw new Error('Budget amount is required and must be greater than 0.');
    }

    const { year, month, startOfMonth, startOfNextMonth } = getCurrentMonthYear();

    const budget = await Budget.findOneAndUpdate(
      { userId: req.user._id, month, year },
      { amount },
      { new: true, runValidators: true }
    );

    if (!budget) {
      res.status(404);
      throw new Error('No budget configured for the current month.');
    }

    const spent = await getCurrentMonthSpent(req.user._id, startOfMonth, startOfNextMonth);

    res.status(200).json(buildBudgetResponse(budget, spent, month, year));
  } catch (error) {
    next(error);
  }
};
