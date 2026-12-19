# PizzaHub Backend

Role-based REST backend for the PizzaHub pizza ordering platform.

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)

## 🌐 Live Links

- [Backend](https://pizzahub-avfg.vercel.app)
- [Frontend](https://pizzahub-phi.vercel.app)
- [Health check](https://pizzahub-avfg.vercel.app/api/health)

## About the Project

The PizzaHub backend provides authentication, role-aware APIs, MongoDB data access, and order/menu workflows for Customer, Vendor, and Admin users. It uses Better Auth for authentication and stores application data in MongoDB through the native MongoDB driver. The backend is implemented as an Express ES module application and is configured for local Node.js execution and Vercel deployment.

## ✨ Features

### Customer

- Place orders for approved and active menu items.
- List the customer's own orders.
- Cancel a customer order.
- Browse public categories and approved/published menu items.

### Vendor

- View vendor overview statistics.
- List, create, update, and delete vendor menu items.
- View orders assigned to the vendor.
- Accept or reject vendor orders.
- Create menu items subject to the implemented free-plan active-item limit.

### Admin

- View platform overview statistics.
- Search and list users.
- Block or unblock users.
- Search and list menu items.
- Approve or reject menu-item reviews.
- Activate or deactivate menu items.
- Delete menu items.
- View transactions.

### Authentication and Security

- Email/password authentication through Better Auth.
- Google and GitHub social-provider configuration.
- Better Auth session validation for protected routes.
- Role checks for Customer, Vendor, and Admin routes.
- Blocked/deactivated-account checks.
- Helmet security headers.
- CORS restricted to `CLIENT_URL`, with credentials enabled.
- JSON request parsing.

## 🧰 Tech Stack

| Technology | Purpose |
| --- | --- |
| Node.js | JavaScript runtime |
| Express 5 | HTTP application and routing |
| MongoDB native driver | MongoDB connection and collection access |
| Better Auth | Authentication, sessions, and social providers |
| `@better-auth/mongo-adapter` | Better Auth MongoDB adapter |
| CORS | Cross-origin policy and credentialed browser requests |
| Helmet | HTTP security headers |
| dotenv | Environment-variable loading |

## 📁 Project Structure

```text
backend/
├── src/
│   ├── app.js                 # Express app, middleware, route mounts, health endpoint
│   ├── server.js              # Environment loading, database startup, local listener, Vercel export
│   ├── config/
│   │   └── db.js              # MongoDB client, database connection, and DB accessor
│   ├── lib/
│   │   └── auth.js            # Better Auth configuration and vendor creation hook
│   ├── middlewares/
│   │   └── auth.middleware.js # Session verification and role authorization
│   └── modules/
│       ├── admin/
│       │   ├── admin.routes.js    # Admin route definitions
│       │   ├── admin.controler.js # Admin HTTP handlers
│       │   └── admin.services.js  # Admin MongoDB operations
│       ├── category/
│       │   ├── category.routes.js # Public category routes
│       │   ├── category.controller.js
│       │   └── category.service.js
│       ├── menuItem/
│       │   ├── menuItem.routes.js
│       │   ├── menuItem.controller.js
│       │   └── menuItem.service.js
│       ├── order/
│       │   ├── order.routes.js
│       │   ├── order.controller.js
│       │   └── order.service.js
│       └── vendor/
│           ├── vendor.routes.js
│           ├── vendor.controller.js
│           └── vendor.service.js
├── vercel.json                # Vercel Node build and route configuration
└── package.json
```

Each module is separated into route, controller/handler, and service/data-access files where applicable.

## 🗄️ Database Overview

> **Implementation note:** this repository does not contain Mongoose, Mongoose models, or schema declarations. The project uses `mongodb`'s native `MongoClient`; the following describes the MongoDB collections and document fields observed in the code.

| Collection | Key fields used in code |
| --- | --- |
| `user` | `id`, `_id`, `name`, `email`, `role`, `phone`, `photoURL`, `status`, `isBlocked`, `isDeleted`, `createdAt`, `updatedAt` |
| `vendors` | `userId`, `restaurantName`, `kitchenName`, `ownerName`, `plan`, `slug`, `description`, `logoUrl`, `bannerUrl`, `address`, `openingTime`, `closingTime`, `isOpen`, `estimatedDeliveryTime`, `deliveryFee`, `minimumOrderAmount`, `subscription`, `isProfileComplete`, `status`, `isDeleted`, `rating`, `createdAt`, `updatedAt` |
| `categories` | `_id`, `id`, `name`, `slug`, `isDeleted` |
| `menuItems` | `vendorId`, `userId`, `vendorName`, `categoryId`, `categoryName`, `categorySlug`, `name`, `title`, `slug`, `description`, `location`, `imageUrl`, `basePrice`, `price`, `sizes`, `addons`, `isSpicy`, `isVegetarian`, `totalSold`, `approvalStatus`, `status`, `isAvailable`, `isActive`, `isPublished`, `isDeleted`, `rating`, `createdAt`, `updatedAt` |
| `orders` | `userId`, `customerId`, `customerName`, `customerEmail`, `menuItemId`, `itemName`, `itemImage`, `vendorId`, `vendorName`, `sizeLabel`, `addons`, `quantity`, `unitPrice`, `totalPrice`, `deliveryDate`, `deliveryDateKey`, `deliveryAddress`, `specialInstructions`, `status`, `isDeleted`, `createdAt`, `updatedAt` |
| `transactions` | `_id`, `vendorId`, `transactionDate`, plus fields returned by existing documents |

Better Auth collections used by the configured MongoDB adapter are managed by Better Auth; this codebase does not define their schemas explicitly.

No `reviews` collection or reviews Mongoose model is implemented in this repository.

## 🔌 API Reference

All application API routes use the `/api/v1` prefix unless listed otherwise.

### Better Auth

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `ALL` | `/api/auth/*` | Public | Better Auth catch-all route (Express mount: `/api/auth/*splat`) for authentication operations handled by Better Auth |

### Categories

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/categories/` | Public | Get categories that are not marked deleted |

### Menu Items

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/menu-item/` | Public | Get approved and published menu items |
| `GET` | `/api/v1/menu-item/:id` | Public | Get an approved, published menu item by ID |

### Vendor

All routes in this module require a valid session and the `vendor` role.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/vendor/overview` | Vendor | Get vendor overview statistics |
| `GET` | `/api/v1/vendor/menu-items` | Vendor | List the vendor's menu items |
| `POST` | `/api/v1/vendor/menu-items` | Vendor | Create a menu item |
| `PATCH` | `/api/v1/vendor/menu-items/:id` | Vendor | Update a menu item |
| `DELETE` | `/api/v1/vendor/menu-items/:id` | Vendor | Delete a menu item |

### Orders

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/orders/` | Customer | Create an order |
| `GET` | `/api/v1/orders/my` | Customer | List the customer's orders |
| `PATCH` | `/api/v1/orders/:id/cancel` | Customer | Cancel an order |
| `GET` | `/api/v1/orders/vendor` | Vendor | List vendor orders |
| `PATCH` | `/api/v1/orders/:id/accept` | Vendor | Accept an order |
| `PATCH` | `/api/v1/orders/:id/reject` | Vendor | Reject an order |

### Admin

All routes in this module require a valid session and the `admin` role.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/admin/overview` | Admin | Get platform overview statistics |
| `GET` | `/api/v1/admin/users` | Admin | Search/list users |
| `PATCH` | `/api/v1/admin/users/:id/block` | Admin | Block or unblock a user |
| `GET` | `/api/v1/admin/menu-items` | Admin | Search/list menu items |
| `PATCH` | `/api/v1/admin/menu-items/:id/review` | Admin | Approve or reject a menu item |
| `PATCH` | `/api/v1/admin/menu-items/:id/status` | Admin | Activate or deactivate a menu item |
| `DELETE` | `/api/v1/admin/menu-items/:id` | Admin | Delete a menu item |
| `GET` | `/api/v1/admin/transactions` | Admin | List transactions |

### Health

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Report backend health status |

## 🔐 Authentication and Authorization

Better Auth is configured with MongoDB, email/password authentication, optional Google and GitHub social providers, and additional user fields for `role`, `phone`, `photoURL`, `status`, `isBlocked`, and `isDeleted`. Better Auth routes are handled through the catch-all `/api/auth/*` mount.

Protected routes call `verifySession`, which obtains the Better Auth session from request headers, verifies the associated user in MongoDB, and attaches `req.session` and `req.user`. The middleware rejects blocked, deleted, or inactive status records. `requireRole(...allowedRoles)` then checks `req.user.role` against the roles declared by the route.

The user creation hook defaults unrecognized roles to `customer`; vendor users trigger creation of an initial vendor document. Better Auth session cookies are used according to the configured Better Auth and CORS setup.

## 🔧 Environment Variables

Do not commit real secrets or database credentials.

| Variable | Description | Placeholder example |
| --- | --- | --- |
| `MONGODB_URI` | MongoDB connection URI used by `MongoClient` | `mongodb+srv://<user>:<password>@<cluster>/<database>` |
| `DB_NAME` | Optional database name; defaults to `pizza_hub` | `pizzahub` |
| `BETTER_AUTH_SECRET` | Better Auth signing/encryption secret | `<better-auth-secret>` |
| `BETTER_AUTH_URL` | Public Better Auth base URL | `http://localhost:5000` |
| `CLIENT_URL` | Allowed frontend origin for CORS/trusted origins | `http://localhost:<frontend-port>` |
| `GOOGLE_CLIENT_ID` | Google social-provider client ID | `<google-client-id>` |
| `GOOGLE_CLIENT_SECRET` | Google social-provider client secret | `<google-client-secret>` |
| `GITHUB_CLIENT_ID` | GitHub social-provider client ID | `<github-client-id>` |
| `GITHUB_CLIENT_SECRET` | GitHub social-provider client secret | `<github-client-secret>` |

`VERCEL` is read to detect Vercel hosting and is normally provided by the Vercel platform; it is not normally a user-set application secret.

Example `.env`:

```dotenv
MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>/<database>"
DB_NAME="pizzahub"
BETTER_AUTH_SECRET="<better-auth-secret>"
BETTER_AUTH_URL="http://localhost:5000"
CLIENT_URL="http://localhost:<frontend-port>"
GOOGLE_CLIENT_ID="<google-client-id>"
GOOGLE_CLIENT_SECRET="<google-client-secret>"
GITHUB_CLIENT_ID="<github-client-id>"
GITHUB_CLIENT_SECRET="<github-client-secret>"
```

## 🚀 Getting Started Locally

### Prerequisites

- Node.js (a version compatible with the installed dependencies)
- npm
- MongoDB or MongoDB Atlas access
- A frontend origin for `CLIENT_URL`

### Clone and Install

```bash
git clone https://github.com/farukalways/pizzahub.git
cd pizzahub/backend
npm install
```

### Configure Environment

Create or update `backend/.env` using placeholders rather than real credentials:

```dotenv
MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>/<database>"
DB_NAME="pizzahub"
BETTER_AUTH_SECRET="<better-auth-secret>"
BETTER_AUTH_URL="http://localhost:5000"
CLIENT_URL="http://localhost:<frontend-port>"
GOOGLE_CLIENT_ID="<google-client-id>"
GOOGLE_CLIENT_SECRET="<google-client-secret>"
GITHUB_CLIENT_ID="<github-client-id>"
GITHUB_CLIENT_SECRET="<github-client-secret>"
```

### Run

```bash
npm run dev
```

The local server listens on port `5000`. It is intended to be available at `http://localhost:5000`.

For a non-watch process:

```bash
npm start
```

## ☁️ Deployment

The repository's `vercel.json` uses `@vercel/node` to build `src/server.js` and routes all incoming requests to it:

- Build source: `src/server.js`
- Route: `/(.*)` -> `src/server.js`

`server.js` loads dotenv, connects to MongoDB, imports the Express app, and only calls `app.listen(5000)` when `process.env.VERCEL` is not set. On Vercel, `VERCEL` is platform-provided and the exported Express app is used instead of starting a local listener.

Configure these environment variables in the Vercel dashboard for the backend deployment:

- `MONGODB_URI`
- `DB_NAME` (optional if the default `pizza_hub` is acceptable)
- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL` set to the deployed backend URL
- `CLIENT_URL` set to the deployed frontend URL
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` for Google login
- `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` for GitHub login

`VERCEL` should be treated as a platform-provided variable, not a manually maintained secret.

## 📜 Scripts

| Script | Command | Description |
| --- | --- | --- |
| `npm run dev` | `node --watch src/server.js` | Run the server with Node watch mode |
| `npm start` | `node src/server.js` | Start the server |
| `npm test` | `echo "Error: no test specified" && exit 1` | Placeholder; no test suite is configured |

## Author

**Name:** `[YOUR NAME]`  
**GitHub:** `[YOUR GITHUB PROFILE URL]`  
**Email:** `[YOUR EMAIL]`

## License

Package metadata declares the **ISC** license. `[YOUR NAME]` and repository copyright details should be confirmed and completed before publication.

## Frontend

Frontend code is outside this backend README's scope. See the [live frontend](https://pizzahub-phi.vercel.app) or the frontend directory/repository in the project.
