# Expense Income Manager API

A simple Node.js + Express + MongoDB Atlas CRUD API for managing:
- Categories
- Subcategories
- Expenses
- Incomes

## Setup
1. Install dependencies: npm install
2. Make sure your MongoDB Atlas connection string is in the .env file
3. Start the server: npm start

The API connects to the MongoDB database `expense_income_manager` by default.

## MongoDB Collections
- `categories`
- `sub_categoies`
- `expense`
- `income`

## API Endpoints
- Categories: `/api/categories`
- Subcategories: `/api/subcategories`
- Subcategories aliases: `/api/sub-categories`, `/api/sub_categoies`
- Expenses: `/api/expenses`
- Incomes: `/api/incomes`

Every endpoint supports:
- `GET /api/<resource>`
- `GET /api/<resource>/:id`
- `POST /api/<resource>`
- `PUT /api/<resource>/:id`
- `DELETE /api/<resource>/:id`

## Example Request Bodies

### Create category
```json
{
  "name": "Food",
  "description": "Food and grocery expenses"
}
```

### Create subcategory
```json
{
  "categories_id": "CATEGORY_ID_HERE",
  "name": "Groceries",
  "description": "Daily grocery purchases"
}
```

### Create expense
```json
{
  "category": "CATEGORY_ID_HERE",
  "sub_category": "SUB_CATEGORY_ID_HERE",
  "date": "2026-07-09",
  "amount": 500,
  "description": "Bought vegetables"
}
```

### Create income
```json
{
  "category": "CATEGORY_ID_HERE",
  "sub_category": "SUB_CATEGORY_ID_HERE",
  "date": "2026-07-09",
  "amount": 2000,
  "description": "Freelance payment"
}
```
