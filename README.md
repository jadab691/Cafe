# Cafe — Food Ordering & Delivery Management

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?logo=tailwindcss&logoColor=white)

**Cafe** is a full-stack food ordering platform that brings customers, riders, and cafe administrators into one simple workflow. Customers can browse the menu and place orders, riders can manage their assigned deliveries, and administrators can control food, inventory, staff, sales, and reviews from a clean dashboard.

---

## Highlights

- A polished, responsive customer storefront
- Customer registration, login, profile, cart, and order history
- Search and category-based menu browsing
- Rider registration, login, deliveries, earnings, and profile
- Admin dashboard with orders, menu, inventory, staff, reviews, and analytics
- JWT-based customer, rider, and admin authentication
- MongoDB-backed food, customer, rider, and order data
- Image upload support for menu items

---

## Screenshots

### Customer Experience

#### Account access

![Customer verification](Screenshots/Screenshot%20from%202026-12-01%2015-15-43.png)

The guided account screens keep sign-in and verification clear, with a warm cafe-inspired visual style.

#### Discover the menu

![Customer menu](Screenshots/Screenshot%20from%202026-12-01%2015-38-23.png)

Customers can browse foods by category, search the menu, and quickly find something to order.

#### Shopping cart

| Cart summary | Delivery details |
|---|---|
| ![Shopping cart](Screenshots/Screenshot%20from%202026-12-01%2015-38-43.png) | ![Cart delivery form](Screenshots/Screenshot%20from%202026-12-01%2015-39-11.png) |

The cart keeps quantities and order totals visible while customers provide their delivery information.

#### Checkout and order confirmation

| Checkout | Delivery overview |
|---|---|
| ![Checkout](Screenshots/Screenshot%20from%202026-12-01%2015-39-33.png) | ![Order delivery overview](Screenshots/Screenshot%20from%202026-12-01%2015-39-58.png) |

| Order history |
|---|
| ![Customer orders](Screenshots/Screenshot%20from%202026-12-01%2015-40-48.png) |

Customers can review order progress and view their previous purchases from one place.

### Rider Workspace

| Delivery overview | Rider earnings | Rider profile |
|---|---|---|
| ![Rider delivery overview](Screenshots/Screenshot%20from%202026-12-01%2015-39-58.png) | ![Rider earnings](Screenshots/Screenshot%20from%202026-12-01%2015-41-15.png) | ![Rider profile](Screenshots/Screenshot%20from%202026-12-01%2015-42-31.png) |

Riders have a dedicated workspace for earnings, active deliveries, delivery history, and account preferences.

### Admin Dashboard

| Customer reviews |
|---|
| ![Customer reviews](Screenshots/Screenshot%20from%202026-12-01%2015-41-04.png) |

| Add food | Inventory | Staff & riders |
|---|---|---|
| ![Add food](Screenshots/Screenshot%20from%202026-12-01%2015-41-42.png) | ![Inventory](Screenshots/Screenshot%20from%202026-12-01%2015-41-58.png) | ![Staff and riders](Screenshots/Screenshot%20from%202026-12-01%2015-42-08.png) |

| Admin profile |
|---|
| ![Admin profile](Screenshots/Screenshot%20from%202026-12-01%2015-42-19.png) |

The admin area provides an at-a-glance operational view and focused pages for managing the cafe.

---

## How the System Works

### Customer

1. Create an account or log in.
2. Browse or search the available menu.
3. Add menu items to the cart.
4. Enter delivery details and place the order.
5. Follow order updates and review rider service after delivery.

### Rider

1. Register or log in to the rider workspace.
2. View assigned or available deliveries.
3. Update delivery status as an order progresses.
4. Track completed deliveries and earnings.

### Administrator

1. Log in to the admin dashboard.
2. Add, edit, and organize menu items.
3. Monitor stock and sales activity.
4. Manage orders and rider assignments.
5. Review customer feedback and staff details.

---

## Tech Stack

### Frontend

- React 19
- React Router
- Vite
- Tailwind CSS
- Axios / Fetch API
- Lucide React icons

### Backend

- Node.js
- Express 5
- MongoDB with Mongoose
- JSON Web Tokens
- bcryptjs
- Multer
- Nodemailer
- CORS and dotenv

---

## Project Structure

```text
Cafe/
├── frontend/
│   ├── src/
│   │   ├── components/       # Shared customer and admin UI
│   │   ├── pages/
│   │   │   ├── public/       # Home, menu, cart, contact
│   │   │   ├── customer/     # Login, signup, profile
│   │   │   ├── rider/        # Rider dashboard and tools
│   │   │   └── admin/        # Admin management pages
│   │   └── services/         # API integration
│   └── package.json
├── backend/
│   ├── routes/               # REST API routes
│   ├── models/               # Mongoose schemas
│   ├── middleware/           # Role and auth middleware
│   ├── app.js
│   └── server.js
└── Screenshots/
```

---

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm
- MongoDB (local or MongoDB Atlas)

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd Cafe
```

### 2. Configure the backend

```bash
cd backend
npm install
cp .env.example .env
```

Update `backend/.env`:

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/cafe
JWT_SECRET=replace-with-a-long-random-secret
RIDER_REGISTRATION_CODE=set-a-private-code-for-approved-rider-signup
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace-with-a-strong-admin-password
EMAIL_USER=
EMAIL_APP_PASSWORD=
```

For MongoDB Atlas, replace `MONGO_URI` with its connection string.

### 3. Start the backend

```bash
npm run dev
```

The API will be available at `http://localhost:3000`. The health response is available from `http://localhost:3000/`.

### 4. Configure and start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite will print the local frontend URL, normally `http://localhost:5173`.

The frontend uses `http://localhost:3000/api` by default. To use another API server, create `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

---

## API Areas

| Base route | Purpose |
|---|---|
| `/api/customers` | Customer accounts and authentication |
| `/api/foods` | Menu items and food images |
| `/api/orders` | Ordering, order history, and reviews |
| `/api/riders` | Rider accounts and delivery operations |
| `/api/admin` | Admin authentication and management |

---

## Production Checklist

- Replace every sample credential in `.env`
- Use a strong, private `JWT_SECRET`
- Use a production MongoDB database
- Configure `VITE_API_BASE_URL` for the deployed backend
- Enable HTTPS for both frontend and backend
- Configure CORS for the deployed frontend origin
- Restrict rider registration and admin access
- Add real email credentials if email features are enabled

---

## Available Commands

### Backend

```bash
npm start       # Start the server
npm run dev     # Start with nodemon
```

### Frontend

```bash
npm run dev     # Start the Vite development server
npm run build   # Create a production build
npm run preview # Preview the production build locally
npm run lint    # Run the configured linter
```

---

## Contributing

Contributions are welcome. Please keep changes focused, follow the existing React and Express patterns, and test both the frontend and API before opening a pull request.