# ShelfSpace — Library Book Lending

A responsive Single Page Application (SPA) built with **React**, **TypeScript**, and **Vite** for the **5COSC026W Advanced Client-Side Development** final coursework (2026/27).

- **GitHub Repository:** https://github.com/vihangarandima/library-book-lending
- **Deployed URL (GitHub Pages):** https://vihangarandima.github.io/library-book-lending/

---

## Setup and Installation

### Prerequisites
- Node.js (v20 or later recommended)
- npm

### Install dependencies
```bash
npm install
```

## Running the Application

Start the development server:
```bash
npm run dev
```

Build for production:
```bash
npm run build
```

Preview the production build locally:
```bash
npm run preview
```

Type-check with TypeScript:
```bash
npm run typecheck
```

## Testing (Vitest)

This project uses **Vitest** with **React Testing Library**, **@testing-library/jest-dom**, **@testing-library/user-event**, and **happy-dom**.

Configuration is located in `vite.config.ts`:
- `globals: true`
- `environment: 'happy-dom'`
- `setupFiles: './src/setupTests.ts'`

Run the full test suite once:
```bash
npm test
```

Run tests in watch mode during development:
```bash
npm run test:watch
```

Test files included:
- `src/components/BookCard.test.tsx` — card rendering, link target, borrow bag toggle
- `src/components/BookForm.test.tsx` — disabled invalid submit, inline validation errors, valid submit
- `src/components/ConfirmDialog.test.tsx` — modal open/close, confirm/cancel callbacks, Escape key
- `src/store/readingBagStore.test.ts` — Zustand bag deduplication, removal, loan transition
- `src/services/bookService.test.ts` — JSON fetch, simulated CRUD operations, HTTP error handling
- `src/pages/Books.test.tsx` — async loading, search filtering, empty state

---

## Implemented Features

- **React & TypeScript Architecture:** Modular folders (`components/`, `pages/`, `services/`, `hooks/`, `store/`, `context/`, `types/`), strict TypeScript with no `any` types.
- **Reusable Components:** `Button`, `StatusBadge`, `StateMessage`, `ConfirmDialog`, `BookCard`, `BookForm`, `Navbar`, `Footer`, `AppLayout`, and `ProtectedRoute`.
- **Data Consumption & Service Layer:** Fetches 12 book records from `public/data/books.json` via `src/services/bookService.ts` using `import.meta.env.BASE_URL` so asset paths work locally and on GitHub Pages.
- **Full Simulated CRUD:** Create, read, update (pre-populated form), delete (accessible confirmation modal), plus borrow and return operations. Updates appear immediately via TanStack Query cache invalidation. Because GitHub Pages is static, changes exist in memory and reset on page refresh.
- **Forms & Validation:** Controlled inputs with inline field-level error messages linked via `aria-describedby` and `aria-invalid`, covering title, author, ISBN (10/13 digits), publication year, pages, total copies, and description. Submit buttons are disabled while invalid.
- **Routing (`HashRouter`):** Home (`/`), Catalogue (`/books`), Book Details (`/books/:id`), Login (`/login`), protected Create (`/books/new`), Edit (`/books/:id/edit`), My Loans (`/my-loans`), and Not Found (`*`).
- **Simulated Authentication:** Login form with validation, simulated JWT-formatted token with 2-hour expiry stored in `localStorage`, protected routes redirecting unauthenticated users, and logout clearing session, query cache, and bag state.
  - Demo member account: `member@library.demo` / `Password123`
  - Demo librarian account: `librarian@library.demo` / `Password123`
- **State Management:**
  - Local state (`useState`) for filters, pagination, search input, menu toggle, dialog visibility, and form fields.
  - Global client state (**Zustand** in `src/store/readingBagStore.ts`) for the shared borrow bag and active session loans.
  - Server state (**TanStack Query**) for fetching, caching, loading/error states, and cache invalidation after mutations.
- **Responsive & Accessible UI:** Tested around 375 px mobile and 1280 px laptop widths using CSS custom properties, Flexbox/Grid, semantic HTML, skip link, associated `<label>` elements, meaningful `alt` text, `:focus-visible` outlines, and `prefers-reduced-motion`.

---

## JSON Data Structure

The initial catalogue is stored in `public/data/books.json` (12 records). Each record matches the `Book` TypeScript interface in `src/types/Book.ts`:

```json
{
  "id": 1,
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "isbn": "9780132350884",
  "category": "Technology",
  "year": 2008,
  "pages": 464,
  "description": "A practical handbook on writing readable, maintainable software...",
  "coverImage": "covers/technology.svg",
  "availableCopies": 3,
  "totalCopies": 4
}
```

---

## Screenshots

> Add screenshots of your running application before submitting (for example, inside a `docs/screenshots/` folder and linked here):
- Home page (desktop & mobile)
- Catalogue page with filters
- Book details & delete confirmation dialog
- Add / Edit book form (valid & invalid states)
- Login & My Loans pages
- Passing `npm test` output and Lighthouse Mobile accessibility report

---

## Reflection (250–400 words)

I built **ShelfSpace**, a responsive library book lending application using React, TypeScript, and Vite. I chose the library domain because it maps naturally to CRUD workflows, search and filtering, availability states, and a shared borrow bag that benefits from clear separation between local, client, and server state.

One technical challenge was keeping static asset paths and routing reliable for GitHub Pages deployment. Using `HashRouter` prevented refresh errors on nested routes, while resolving the JSON dataset and local SVG book covers through `import.meta.env.BASE_URL` ensured paths worked under the `/library-book-lending/` base path. Another challenge was deciding where each piece of state belonged. Placing the books catalogue in TanStack Query handled loading, errors, caching, and post-mutation refreshes cleanly, while keeping the borrow bag and active loans in Zustand avoided prop drilling between the navigation badge, book cards, details page, and loans view. Keeping modal visibility, search text, and form drafts in local `useState` kept the global store minimal.

Through this coursework I strengthened my understanding of strict TypeScript typing, controlled form validation with accessible error associations (`aria-invalid` and `aria-describedby`), and testing real user interactions with Vitest and React Testing Library. I also learned how important it is to communicate static-hosting constraints honestly, such as making it clear that simulated CRUD changes reset on refresh.

For authentication, I stored a simulated JWT-shaped token in `localStorage` so sessions persist across page reloads on static hosting. However, this approach is vulnerable to Cross-Site Scripting (XSS) because JavaScript can read `localStorage`, and client-side checks cannot enforce real security. In a production system, an authoritative backend would verify passwords, sign tokens, enforce role permissions, and ideally deliver tokens via `HttpOnly`, `Secure`, `SameSite` cookies.

With more time, I would add due-date tracking, loan renewal rules, an error boundary, and persistent demo storage synced with `localStorage` (with a reset button). I used an AI coding assistant as documented below to help scaffold structure, review TypeScript types, and check accessibility patterns, while reviewing and testing the code so I can explain how each module works.

---

## AI Use Declaration

In accordance with Section 14 of the module coursework brief:
- **Tools used:** Antigravity (AI coding assistant).
- **Purpose:** Used to assist with scaffolding the Vite + React + TypeScript project structure, drafting modular CSS styles and local SVG cover assets, reviewing TypeScript interfaces, TanStack Query/Zustand setup, Vitest test structure, and README documentation.
- **Estimated influence:** Please update this line before submission to accurately reflect the proportion of AI assistance vs. your own edits, testing, screenshots, and final review.
- All code should be read, understood, tested, and verified by the student prior to submission and any authenticity viva.
