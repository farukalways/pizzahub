# PizzaHub

Role-based pizza ordering platform for customers, vendors, and administrators.

[![Next.js](https://img.shields.io/badge/Next.js-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)](https://vercel.com/)

## 🌐 Live Links

- Frontend: [https://pizzahub-phi.vercel.app](https://pizzahub-phi.vercel.app)
- Backend API: [https://pizzahub-avfg.vercel.app](https://pizzahub-avfg.vercel.app)

### Screenshot / Demo

![PizzaHub screenshot or demo GIF](./docs/screenshots/pizzahub-demo-placeholder.png)

## About the Project

PizzaHub is a frontend for browsing approved pizza menu items, placing and tracking customer orders, and managing restaurant operations. Customers can discover menus and manage their orders, vendors can manage restaurant profiles and menu items, and administrators can oversee users, menu approvals, and transactions. The frontend communicates with the Express backend through Better Auth and REST API calls.

## ✨ Features

### Public

- Home page with banner, featured menu items, pizza categories, benefits, and process sections
- Browse approved menu items with name search plus category and location filters
- Dynamic menu item detail pages
- Customer/vendor registration and email/password or social login

### Customer

- Place orders from approved, active menu items
- Complete an order form with delivery date, address, quantity, and instructions
- Customer dashboard overview and order summary
- View order details and status
- Cancel pending orders
- Customer profile view

### Vendor

- Vendor dashboard overview
- Restaurant/vendor profile management
- Add, edit, and delete menu items
- Review active/pending/rejected menu-item states
- Review incoming customer orders and accept or reject pending orders
- Free-plan active-item limit and premium-plan status display
- Links to subscription information (the `/vendor/subscription` destination is not present in this repository)

### Admin

- Admin dashboard overview
- User management
- Menu-item approval and management
- Total-vendors view
- Transaction/subscription-plan reporting

### General

- Responsive layouts
- Dark utility styles are present in parts of the vendor/admin UI, but no app-wide theme provider or verified theme toggle is implemented
- CSS transitions, hover effects, skeleton/loading states, and pulse animations

## 🧰 Tech Stack

| Technology                            | Purpose                                                             |
| ------------------------------------- | ------------------------------------------------------------------- |
| Next.js 16.5.1                        | App Router frontend framework and routing                           |
| React 19.3.1 / React DOM 19.3.1       | Component-based UI                                                  |
| Tailwind CSS 4.3.3                    | Utility-first styling                                               |
| TypeScript 5                          | Typed application source                                            |
| Better Auth 1.7.30                    | Frontend authentication client and session handling                 |
| React Icons 5.7.0                     | Icon components                                                     |
| ESLint 10 / eslint-config-next 16.5.1 | Linting                                                             |
| @tailwindcss/turbopack 4.3.3          | Tailwind/Turbopack integration declared in development dependencies |

The following packages are declared in `package.json`, but no source imports were found in `src/`:

- `framer-motion` and `motion`
- `lucide-react`
- `next-themes`

## 🗺️ Pages and Routes

Route groups such as `(public)` and `(private)` do not appear in URLs.

| Route                               | Description                                       | Access                                             |
| ----------------------------------- | ------------------------------------------------- | -------------------------------------------------- |
| `/`                                 | Home page and public marketing/menu sections      | Public                                             |
| `/login`                            | Email/password and social login                   | Public                                             |
| `/register`                         | Customer/vendor registration                      | Public                                             |
| `/browse-menu`                      | Searchable and filterable menu                    | Public                                             |
| `/browse-menu/[id]`                 | Menu item details and ordering flow               | Public; ordering is restricted by sign-in and role |
| `/admin/dashboard`                  | Redirects to `/admin/dashboard/overview`          | Admin                                              |
| `/admin/dashboard/overview`         | Admin overview                                    | Admin                                              |
| `/admin/dashboard/users`            | User management                                   | Admin                                              |
| `/admin/dashboard/menu-items`       | Menu approval and management                      | Admin                                              |
| `/admin/dashboard/total-vendors`    | Vendor listing/view                               | Admin                                              |
| `/admin/dashboard/transactions`     | Transaction/subscription-plan reporting           | Admin                                              |
| `/customer/dashboard`               | Redirects to `/customer/dashboard/overview`       | Customer                                           |
| `/customer/dashboard/overview`      | Customer order overview                           | Customer                                           |
| `/customer/dashboard/my-orders`     | Order list/details and pending-order cancellation | Customer                                           |
| `/customer/dashboard/profile`       | Customer profile                                  | Customer                                           |
| `/vendor/dashboard`                 | Redirects to `/vendor/dashboard/vendor-overview`  | Vendor                                             |
| `/vendor/dashboard/vendor-overview` | Vendor overview, plan status, and limits          | Vendor                                             |
| `/vendor/dashboard/profile`         | Vendor profile                                    | Vendor                                             |
| `/vendor/dashboard/add-menu-item`   | Add menu item                                     | Vendor                                             |
| `/vendor/dashboard/menu-items`      | Vendor menu-item management                       | Vendor                                             |
| `/vendor/dashboard/customer-orders` | Incoming order review                             | Vendor                                             |

## 📁 Project Structure

```text
frontend/
├── public/                  # Static public assets
├── src/
│   ├── app/                 # Next.js App Router pages, layouts, and route groups
│   ├── components/          # Shared, page, and role/dashboard components
│   ├── lib/                 # Auth and API client modules
│   └── types/               # Shared TypeScript types
├── package.json             # Dependencies and npm scripts
├── next.config.ts           # Next.js configuration
├── tsconfig.json            # TypeScript configuration
└── eslint.config.mjs        # ESLint configuration
```

There is no `src/hooks/` directory in the current repository.

## 🔐 Authentication and Route Protection

The frontend uses the Better Auth React client in `src/lib/auth-client.ts`. API/auth requests use `NEXT_PUBLIC_API_URL` and `credentials: "include"` for cookie-based sessions.

- The `(private)` layout calls `useSession()` and redirects unauthenticated users to `/login`.
- The admin layout requires a session whose `role` is `admin`.
- The vendor layout requires a session whose role is `vendor`.
- The customer dashboard layout redirects vendors and admins to their dashboards and otherwise expects a signed-in user.
- Registration can set a customer or vendor role; login redirects admins to `/admin/dashboard`, vendors to `/vendor/dashboard`, and other roles to `/`.

**TODO:** The customer dashboard layout redirects unauthenticated users to `/register`, but this frontend defines `/login` rather than `/register`; align these routes.

## 🔧 Environment Variables

Only variables referenced by frontend source are listed below.

| Variable                    | Description                                               | Placeholder               |
| --------------------------- | --------------------------------------------------------- | ------------------------- |
| `NEXT_PUBLIC_API_URL`       | Backend base URL used by Better Auth and REST API modules | `https://api.example.com` |
| `NEXT_PUBLIC_IMGBB_API_KEY` | API key used by frontend image-upload helpers             | `your-imgbb-api-key`      |

Example:

```dotenv
NEXT_PUBLIC_API_URL=https://api.example.com
NEXT_PUBLIC_IMGBB_API_KEY=your-imgbb-api-key
```

The repository environment file also contains additional names that are not referenced by the current frontend source (including `NEXT_PUBLIC_BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL`). Do not add secrets or credentials to source control.

## 🚀 Getting Started Locally

### Prerequisites

- Node.js and npm (no exact Node.js version is pinned in the repository)
- A locally running backend/API that supports the routes used by this frontend

### Installation

```bash
git clone <YOUR_REPOSITORY_URL>
cd <FRONTEND_REPOSITORY_DIRECTORY>
npm install
```

Create `frontend/.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_IMGBB_API_KEY=your-imgbb-api-key
```

The backend must be running locally and accept the configured frontend origin and cookie/auth settings.

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:3000` unless Next.js reports a different port.

## ☁️ Deployment

The frontend is deployed on Vercel. In the Vercel project settings, set at least:

- `NEXT_PUBLIC_API_URL` — the deployed backend URL, for example `https://pizzahub-avfg.vercel.app`
- `NEXT_PUBLIC_IMGBB_API_KEY` — required for image-upload flows

Redeploy after changing environment variables. Confirm that the backend allows the deployed frontend origin and that cookie/auth configuration is compatible with the deployed domains.

## 📜 Scripts

| Script  | Command         | Purpose                            |
| ------- | --------------- | ---------------------------------- |
| `dev`   | `npm run dev`   | Run the Next.js development server |
| `build` | `npm run build` | Create a production build          |
| `start` | `npm run start` | Start the production server        |
| `lint`  | `npm run lint`  | Run ESLint                         |

## 🔗 Related Repositories

- Backend repository: [Add backend repository link](BACKEND_REPOSITORY_URL)
- Backend API: [https://pizzahub-avfg.vercel.app](https://pizzahub-avfg.vercel.app)

## Author

- **Name:** _[Your Name]_
- **GitHub:** _[Your GitHub profile]_
- **LinkedIn:** _[Your LinkedIn profile]_

## 📄 License

_[Add license name and/or link, e.g. MIT License]_
