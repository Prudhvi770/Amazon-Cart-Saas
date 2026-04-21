import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, User, LogOut, Package } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Header() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/?search=${encodeURIComponent(query.trim())}`);
      setQuery(''); 
    }
  };

  return (
    <header className="bg-amazon-nav text-white sticky top-0 z-50">

      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 py-2 max-w-7xl mx-auto">

        {/* Logo */}
        <Link to="/" className="text-amazon-yellow font-bold text-2xl tracking-tight shrink-0">
          amazon
        </Link>

        {/* Search bar */}
        <form onSubmit={handleSearch} className="flex flex-1 max-w-2xl">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, brands and categories..."
            className="flex-1 text-black px-3 py-2 rounded-l-md text-sm focus:outline-none"
          />
          <button
            type="submit"
            className="bg-amazon-orange px-4 rounded-r-md hover:bg-yellow-500 transition-colors"
          >
            <Search size={20} />
          </button>
        </form>

        {/* Right nav */}
        <div className="flex items-center gap-4 shrink-0">

          {user ? (
            <>
              <span className="text-sm hidden md:block">
                Hello, {user?.name?.split(' ')[0] || 'User'}
              </span>

              <Link
                to="/orders"
                className="flex items-center gap-1 hover:text-amazon-yellow text-sm"
              >
                <Package size={18} /> Orders
              </Link>

              <button
                onClick={logout}
                className="flex items-center gap-1 hover:text-amazon-yellow text-sm"
              >
                <LogOut size={18} /> Sign out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1 hover:text-amazon-yellow text-sm"
            >
              <User size={18} /> Sign in
            </Link>
          )}

          {/* Cart */}
          <Link
            to="/cart"
            className="flex items-center gap-1 hover:text-amazon-yellow relative"
          >
            <ShoppingCart size={26} />

            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-amazon-orange text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full">
                {itemCount > 99 ? '99+' : itemCount}
              </span>
            )}

            <span className="text-sm hidden md:block">Cart</span>
          </Link>
        </div>
      </div>

      {/* Sub-nav */}
      <div className="bg-amazon-navhover px-4 py-1 text-sm flex gap-6 max-w-7xl mx-auto overflow-x-auto">
        {['Electronics', 'Books & E-Readers', 'Kitchen', 'Shoes', 'Computers', 'Toys'].map(cat => (
          <Link
            key={cat}
            to={`/?category=${encodeURIComponent(cat)}`}
            className="hover:text-amazon-yellow whitespace-nowrap"
          >
            {cat}
          </Link>
        ))}
      </div>
    </header>
  );
}