import { HashRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { BookCreate } from './pages/BookCreate';
import { BookDetails } from './pages/BookDetails';
import { BookEdit } from './pages/BookEdit';
import { Books } from './pages/Books';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { MyLoans } from './pages/MyLoans';
import { NotFound } from './pages/NotFound';

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/books" element={<Books />} />
          <Route path="/books/:id" element={<BookDetails />} />
          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/books/new" element={<BookCreate />} />
            <Route path="/books/:id/edit" element={<BookEdit />} />
            <Route path="/my-loans" element={<MyLoans />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;
