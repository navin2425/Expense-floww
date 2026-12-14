import Budget from '../models/Budget.js';
import Expense from '../models/Expense.js';
import { getCurrentMonthYear, getRecentMonthsWindow } from '../utils/dateRange.js';

export const getDashboardSummary = async (req, res, next) => {
  try {
    const { year, month, startOfMonth, startOfNextMonth } = getCurrentMonthYear();

    const [aggResult, budget] = await Promise.all([
      Expense.aggregate([
        { $match: { userId: req.user._id } },
        {
          $facet: {
            overall: [
              {
                $group: {
                  _id: null,
                  totalExpenses: { $sum: 1 },
                  totalSpending: { $sum: '$amount' },
                },
              },
            ],
            currentMonth: [
              {
                $match: {
                  date: { $gte: startOfMonth, $lt: startOfNextMonth },
                },
              },
              {
                $group: {
                  _id: null,
                  currentMonthSpending: { $sum: '$amount' },
                },
              },
            ],
            currentMonthTopCategory: [
              {
                $match: {
                  date: { $gte: startOfMonth, $lt: startOfNextMonth },
                },
              },
              {
                $group: {
                  _id: '$category',
                  total: { $sum: '$amount' },
                },
              },
              { $sort: { total: -1, _id: 1 } },
              { $limit: 1 },
            ],
            overallTopCategory: [
              {
                $group: {
                  _id: '$category',
                  total: { $sum: '$amount' },
                },
              },
              { $sort: { total: -1, _id: 1 } },
              { $limit: 1 },
            ],
          },
        },
      ]),
      Budget.findOne({ userId: req.user._id, month, year }),
    ]);

    const facets = aggResult[0] || {};
    const totalExpenses = facets.overall?.[0]?.totalExpenses || 0;
    const totalSpending = facets.overall?.[0]?.totalSpending || 0;
    const currentMonthSpending = facets.currentMonth?.[0]?.currentMonthSpending || 0;

    const topCategoryDoc =
      facets.currentMonthTopCategory?.[0] || facets.overallTopCategory?.[0] || null;

    const currentMonthBudget = budget ? budget.amount : null;
    const remainingBudget = budget ? budget.amount - currentMonthSpending : null;
    const budgetUsagePercentage = budget
      ? Math.round((currentMonthSpending / budget.amount) * 1000) / 10
      : null;

    let budgetStatus = 'not_set';
    if (budget) {
      if (currentMonthSpending > budget.amount) {
        budgetStatus = 'exceeded';
      } else if (currentMonthSpending >= budget.amount * 0.8) {
        budgetStatus = 'warning';
      } else {
        budgetStatus = 'ok';
      }
    }

    res.status(200).json({
      month,
      year,
      totalExpenses,
      totalSpending,
      currentMonthSpending,
      currentMonthBudget,
      remainingBudget,
      budgetUsagePercentage,
      budgetStatus,
      highestSpendingCategory: topCategoryDoc
        ? { category: topCategoryDoc._id, amount: topCategoryDoc.total }
        : null,
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboardCategories = async (req, res, next) => {
  try {
    const { startOfMonth, startOfNextMonth } = getCurrentMonthYear();

    const rows = await Expense.aggregate([
      {
        $match: {
          userId: req.user._id,
          date: { $gte: startOfMonth, $lt: startOfNextMonth },
        },
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
        },
      },
      { $sort: { total: -1, _id: 1 } },
    ]);

    const categories = {};
    for (const row of rows) {
      categories[row._id] = row.total;
    }

    res.status(200).json(categories);
  } catch (error) {
    next(error);
  }
};

export const getDashboardMonthly = async (req, res, next) => {
  try {
    const { startDate, endDate, months } = getRecentMonthsWindow(6);

    const rows = await Expense.aggregate([
      {
        $match: {
          userId: req.user._id,
          date: { $gte: startDate, $lt: endDate },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const totalsByKey = new Map(
      rows.map((row) => [`${row._id.year}-${row._id.month}`, { total: row.total, count: row.count }])
    );

    const monthly = months.map((item) => {
      const match = totalsByKey.get(`${item.year}-${item.month}`);
      return {
        year: item.year,
        month: item.month,
        label: item.label,
        total: match ? match.total : 0,
        count: match ? match.count : 0,
      };
    });

    res.status(200).json({ months: monthly });
  } catch (error) {
    next(error);
  }
};
