# Employee Management Mini-Project

A responsive and dynamic Employee Management mini-project built to fulfill the frontend technical assessment requirements. The application boasts a modern aesthetic, using custom CSS and Angular.

## 🚀 Features

- **Login Page**: Secured authentication mock. Use `admin` / `admin123` to log in.
- **Employee List Page**:
  - Auto-generated 100 dummy employees.
  - Server-side simulated search functionality (AND rule) for Name and Group.
  - Sorting for table headers.
  - Pagination with customizable page sizes.
  - Edit and Delete dummy action buttons with distinct color notifications.
  - List states (current page, sorting, filtering) are preserved upon navigation.
- **Add & Edit Employee**:
  - Comprehensive mandatory form validations.
  - Responsive layout design.
  - Custom searchable dropdown component for Group selection.
  - Native date picker bounded to not exceed the current date.
- **Employee Detail Page**:
  - Beautifully crafted detail overview.
  - Formatted data presentation (e.g. Basic Salary displayed as Indonesian Rupiah `Rp. xx.xxx,xx`).

## ⚙️ Environment Specifications

Ensure your local development environment meets the following requirements:

- **Node.js**: `v16.20.2` (or compatible)
- **NPM**: `8.19.4`
- **Angular CLI**: `v15.2.11`
- **TypeScript**: `~4.9.4`

## 🛠️ How to Run Locally

Follow these steps to run the application on your local machine:

1. **Navigate to the project directory** (if you aren't already there):
   ```bash
   cd /home/yosuairfon/work/test-assesment-angular
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run start
   ```

4. **Open in Browser**:
   Navigate to `http://localhost:4200/` in your preferred web browser. The app will automatically reload if you change any of the source files.

## 🔑 Login Credentials

Since this application uses hardcoded mock data, use the following credentials to access the dashboard:
- **Username**: `admin`
- **Password**: `admin123`
