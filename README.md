HRM USED:
https://github.com/ravindusw/HRMS

Why used this one:

Fully English & Clean Architecture: Standard English variable names with a clean separation of controllers, models, and routes on the backend.

Built-in HR Features: It already has Role-Based Access Control (Admin, HR, Employee) and leave tracking. This proves you can work within a "real" system, which hiring managers love.

Easy Setup: It includes a Database_Scripts folder with the SQL dump, so you can spin up the MySQL tables instantly without writing schema migrations from scratch.

### AI tools used:

- Antigravity
- ChatGPT
- Gemini

## demo Admin login:

email: kamal.perera@example.lk
password: 12345678

## Getting Started 🚀

### Prerequisites ✅

- Node.js (v14 or higher)
- MySQL (v8 or higher)
- Git

### Installation 🛠️

1. **Clone the Repository**

    ```bash
    git clone https://github.com/your-username/hrms.git
    cd hrms
    ```

2. **Install Dependencies**

    Backend setup:

    ```bash
    cd backend
    npm install
    ```

    Frontend setup:

    ```bash
    cd ../frontend
    npm install
    ```

3. **Database Configuration** 🗄️
    - Create a MySQL database named `hrms`
    - Import the schema and seed data from `HRMS/Database_Scripts` folder

    **Note:** The dump file is generated from a MySQL database hosted in Digital Ocean. In case of any issues (e.g. The `DEFINER` in routines is not automatically replaced to a valid user in your database during importing), you may need to refer and update the dump file accordingly or run relevant scripts to solve those issues.

4. **Environment Setup** 🌍

    Backend `.env` file:

    ```env
    DB_HOST=localhost
    DB_USER=root
    DB_PASSWORD=yourpassword
    DB_NAME=hrms
    JWT_SECRET=your_jwt_secret
    ```

5. **Launch the Application** 🚀

    Start the backend:

    ```bash
    cd backend
    npm start
    ```

    Start the frontend:

    ```bash
    cd ../frontend
    npm run dev
    ```

6. **Access the Platform** 🌐
    - Navigate to [http://localhost:5173](http://localhost:5173) in your browser. (**Note**: The port number may be different)

## User Roles & Capabilities 👥

### Administrator 🛡️

- Configure organizational structure including job titles and pay grades
- Establish and modify leave policies
- Manage system-wide settings and user permissions

### HR Manager 📊

- Add and update employee profiles
- Generate comprehensive reports and analytics
- Oversee employee records and information

### Supervisor 👨‍💼

- Review and approve leave requests
- Monitor employee attendance and leave balances
- Access team-specific reports and data

### Employee 🧑‍💼

- Submit and track personal leave requests
- Access personalized notifications
- View and update profile information

## Project Structure 📂

```txt
HRMS/
├── backend/
│   ├── controllers/       # Request handlers and business logic
│   ├── middleware/        # Custom middleware functions
│   ├── models/            # Database schemas and relationships
│   ├── routes/            # API endpoint definitions
│   ├── config/            # Application configuration files
│   └── server.js          # Application entry point
├── Database_Scripts/      # MySQL schema and seed data
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Complete page components
│   │   ├── assets/        # Static resources and images
│   │   ├── context/       # React context providers
│   │   ├── utils/         # Utility functions and helper methods
│   │   ├── App.js         # Root application component
│   │   └── index.js       # JavaScript entry point
│   └── public/            # Static public assets
└── README.md              # Project documentation
```

---

<p align="center">
  <strong>HRMS</strong> - Streamlining HR processes for the modern workplace 🌟<br>
  Developed with ❤️ by Group 14
</p>
