const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const DB_NAME = process.env.DB_NAME || 'expense_income_manager';

app.use(cors());
app.use(express.json());

mongoose.set('strictQuery', false);

mongoose.connect(process.env.MONGODB_URI, {
  dbName: DB_NAME,
})
  .then(() => console.log(`MongoDB connected successfully to ${DB_NAME}`))
  .catch((error) => {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  });

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    icon: { type: String, default: 'FaTag', trim: true },
  },
  { timestamps: true, collection: 'categories' }
);
const Category = mongoose.model('Category', categorySchema);

const subCategorySchema = new mongoose.Schema(
  {
    categories_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    icon: { type: String, default: 'FaTag', trim: true },
  },
  { timestamps: true, collection: 'sub_categoies' }
);
const SubCategory = mongoose.model('SubCategory', subCategorySchema);

const expenseSchema = new mongoose.Schema(
  {
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    sub_category: { type: mongoose.Schema.Types.ObjectId, ref: 'SubCategory', required: false },
    date: { type: Date, required: true },
    amount: { type: Number, required: true, min: 0 },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Description must not exceed 1000 characters'],
    },
  },
  { timestamps: true, collection: 'expense' }
);
const Expense = mongoose.model('Expense', expenseSchema);

const incomeSchema = new mongoose.Schema(
  {
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    sub_category: { type: mongoose.Schema.Types.ObjectId, ref: 'SubCategory', required: false },
    date: { type: Date, required: true },
    amount: { type: Number, required: true, min: 0 },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Description must not exceed 1000 characters'],
    },
  },
  { timestamps: true, collection: 'income' }
);
const Income = mongoose.model('Income', incomeSchema);

function registerCrudRoutes(app, basePath, Model, populateFields = [], options = {}) {
  const withTrend = !!options.trend;

  app.get(basePath, async (req, res) => {
    try {
      const { page, limit, category, sub_category, dateFrom, dateTo, search } = req.query;
      const filter = {};
      const pageNumber = Math.max(Number(page) || 1, 1);
      const requestedLimit = Math.max(Number(limit) || 0, 0);
      const pageSize = requestedLimit ? Math.min(requestedLimit, 100) : 0;

      if (category) filter.category = category;
      if (sub_category) filter.sub_category = sub_category;
      if (dateFrom || dateTo) {
        filter.date = {};
        if (dateFrom) filter.date.$gte = new Date(dateFrom);
        if (dateTo) filter.date.$lte = new Date(dateTo);
      }
      if (search) {
        filter.$or = [
          { description: { $regex: search, $options: 'i' } },
          { name: { $regex: search, $options: 'i' } },
        ];
      }

      const query = Model.find(filter);
      populateFields.forEach((field) => query.populate(field));
      let itemsQuery = query.sort({ date: -1, createdAt: -1 });

      if (page && pageSize) {
        const totalItems = await Model.countDocuments(filter);
        const totalPages = Math.max(Math.ceil(totalItems / pageSize), 1);
        const safePage = Math.min(pageNumber, totalPages);
        const items = await itemsQuery.skip((safePage - 1) * pageSize).limit(pageSize);

        let trend = null;
        if (withTrend) {
          const now = new Date();
          const year = now.getFullYear();
          const months = [];
          for (let m = 0; m < 12; m += 1) {
            months.push({
              year,
              month: m,
              label: new Date(Date.UTC(year, m, 1)).toLocaleString('default', { month: 'short', timeZone: 'UTC' }),
            });
          }
          const allDocs = await Model.find(filter).lean();
          trend = months.map(({ year, month, label }) => {
            const total = allDocs.reduce((sum, doc) => {
              const dt = doc.date ? new Date(doc.date) : null;
              if (dt && dt.getUTCFullYear() === year && dt.getUTCMonth() === month) {
                return sum + (Number(doc.amount) || 0);
              }
              return sum;
            }, 0);
            return { label, total };
          });
        }

        return res.json({
          data: items,
          pagination: {
            page: safePage,
            limit: pageSize,
            totalItems,
            totalPages,
            hasPrevPage: safePage > 1,
            hasNextPage: safePage < totalPages,
          },
          trend,
        });
      }

      if (pageSize) {
        itemsQuery = itemsQuery.limit(pageSize);
      }

      const items = await itemsQuery;
      res.json(items);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get(`${basePath}/:id`, async (req, res) => {
    try {
      const query = Model.findById(req.params.id);
      populateFields.forEach((field) => query.populate(field));
      const item = await query;
      if (!item) return res.status(404).json({ message: 'Item not found' });
      res.json(item);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post(basePath, async (req, res) => {
    try {
      let data = req.body;
      // Convert empty string to null for optional ObjectId fields
      if (data.sub_category === '') {
        data.sub_category = null;
      }
      const item = new Model(data);
      await item.save({ runValidators: true });
      res.status(201).json(item);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put(`${basePath}/:id`, async (req, res) => {
    try {
      let data = req.body;
      // Convert empty string to null for optional ObjectId fields
      if (data.sub_category === '') {
        data.sub_category = null;
      }
      const query = Model.findByIdAndUpdate(req.params.id, data, {
        new: true,
        runValidators: true,
      });
      populateFields.forEach((field) => query.populate(field));
      const item = await query;
      if (!item) return res.status(404).json({ message: 'Item not found' });
      res.json(item);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete(`${basePath}/:id`, async (req, res) => {
    try {
      const item = await Model.findByIdAndDelete(req.params.id);
      if (!item) return res.status(404).json({ message: 'Item not found' });
      res.json({ message: 'Deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  });
}

registerCrudRoutes(app, '/api/categories', Category);
registerCrudRoutes(app, '/api/subcategories', SubCategory, ['categories_id']);
registerCrudRoutes(app, '/api/sub-categories', SubCategory, ['categories_id']);
registerCrudRoutes(app, '/api/sub_categoies', SubCategory, ['categories_id']);
registerCrudRoutes(app, '/api/expenses', Expense, ['category', 'sub_category'], { trend: true });
registerCrudRoutes(app, '/api/incomes', Income, ['category', 'sub_category'], { trend: true });

app.get('/', (req, res) => {
  res.json({ message: 'Expense Income Manager API is running' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
