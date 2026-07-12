# Expense Income Manager - Frontend

A React-based frontend for the Expense Income Manager ERP system. This application provides a user-friendly interface for managing expenses, income, and categories.

## Features

- **Categories Management**: Create, read, update, and delete expense/income categories
- **Sub-Categories**: Organize categories with sub-categories
- **Expense Tracking**: Track all expenses with date, amount, and description
- **Income Tracking**: Monitor all income sources
- **Dashboard**: Overview of the application
- **Responsive Design**: Works on desktop and mobile devices

## Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)
- Backend server running on `http://localhost:5000`

## Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file with the backend API URL:
```
REACT_APP_API_URL=http://localhost:5000
```

## Running the Application

Start the development server:
```bash
npm start
```

The application will open at `http://localhost:3000` in your browser.

## Available Scripts

### `npm start`
Runs the app in development mode. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### `npm build`
Builds the app for production to the `build` folder.

### `npm test`
Launches the test runner in interactive watch mode.

## API Integration

The frontend communicates with the backend API using axios. The API service is located in `src/services/api.js`.

### Available API Endpoints

- **Categories**
  - `GET /api/categories` - Get all categories
  - `POST /api/categories` - Create a category
  - `PUT /api/categories/:id` - Update a category
  - `DELETE /api/categories/:id` - Delete a category

- **Sub-Categories**
  - `GET /api/subcategories` - Get all subcategories
  - `POST /api/subcategories` - Create a subcategory
  - `PUT /api/subcategories/:id` - Update a subcategory
  - `DELETE /api/subcategories/:id` - Delete a subcategory

- **Expenses**
  - `GET /api/expenses` - Get all expenses
  - `POST /api/expenses` - Create an expense
  - `PUT /api/expenses/:id` - Update an expense
  - `DELETE /api/expenses/:id` - Delete an expense

- **Income**
  - `GET /api/incomes` - Get all income entries
  - `POST /api/incomes` - Create an income entry
  - `PUT /api/incomes/:id` - Update an income entry
  - `DELETE /api/incomes/:id` - Delete an income entry

## Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── CategoryManager.js
│   │   ├── ExpenseManager.js
│   │   └── IncomeManager.js
│   ├── services/
│   │   └── api.js
│   ├── styles/
│   │   └── Manager.css
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
├── .env
├── .gitignore
└── package.json
```

## Technologies Used

- **React** - JavaScript library for building user interfaces
- **Axios** - Promise-based HTTP client for API communication
- **CSS3** - Styling and responsive design

## Development

To add new features:

1. Create new components in the `src/components/` directory
2. Add API methods to `src/services/api.js` as needed
3. Import and use components in the main `App.js`

## Error Handling

The application includes error handling for:
- Network errors
- API failures
- Form validation errors
- Missing required fields

All errors are displayed to the user in a user-friendly manner.

## Notes

- Make sure the backend server is running before starting the frontend
- The frontend expects the backend to be running on `http://localhost:5000` (configurable in `.env`)
- All dates are displayed in your local timezone
- Currency amounts are displayed with 2 decimal places

## License

This project is part of the Expense Income Manager ERP system.
