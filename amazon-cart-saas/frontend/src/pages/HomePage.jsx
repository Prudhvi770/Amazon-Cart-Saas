
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';
import { SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  const search   = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const page     = parseInt(searchParams.get('page') || '1');
  const sortBy   = searchParams.get('sortBy') || 'createdAt';
  const order    = searchParams.get('order') || 'DESC';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = { page, limit: 20, sortBy, order };

        if (search) params.search = search;
        if (category) params.category = category;
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice) params.maxPrice = maxPrice;

        const { data } = await api.get('/products', { params });

        setProducts(data.products || []);
        setPagination(data.pagination || {});
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const fetchCategories = async () => {
      try {
        const { data } = await api.get('/products/categories');
        setCategories(data || []);
      } catch {}
    };

    fetchProducts();
    fetchCategories();
  }, [search, category, page, sortBy, order, minPrice, maxPrice]);

  const updateParam = (key, value) => {
    const p = new URLSearchParams(searchParams);
    value ? p.set(key, value) : p.delete(key);
    p.delete('page');
    setSearchParams(p);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-4">

      {/* Banner */}
      {!search && !category && (
        <div className="bg-gradient-to-r from-amazon-nav to-amazon-navhover text-white rounded-lg p-8 mb-6">
          <h1 className="text-3xl font-bold mb-2">Welcome to Amazon Clone</h1>
          <p className="text-gray-300">Millions of products. Fast delivery. Great deals.</p>
        </div>
      )}

      {/* Search heading */}
      {(search || category) && (
        <div className="mb-4">
          <h2 className="text-xl font-medium text-gray-800">
            {search ? `Results for "${search}"` : `Category: ${category}`}
            <span className="text-sm text-gray-500 ml-2">
              ({pagination.total || 0} results)
            </span>
          </h2>
        </div>
      )}

      <div className="flex gap-4">

        {/* Sidebar */}
        <aside className="hidden md:block w-56 shrink-0">
          <div className="card">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <SlidersHorizontal size={16} /> Filter by
            </h3>

            {/* Categories */}
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Category</p>

              <button
                onClick={() => updateParam('category', '')}
                className={`block text-sm w-full text-left py-1 px-2 rounded hover:bg-gray-100 ${!category ? 'font-semibold text-amazon-link' : ''}`}>
                All Categories
              </button>

              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => updateParam('category', cat)}
                  className={`block text-sm w-full text-left py-1 px-2 rounded hover:bg-gray-100 ${category === cat ? 'font-semibold text-amazon-link' : ''}`}>
                  {cat}
                </button>
              ))}
            </div>

            {/* Price */}
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Price</p>

              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  className="input-field"
                  defaultValue={minPrice}
                  onBlur={e => updateParam('minPrice', e.target.value)}
                />

                <input
                  type="number"
                  placeholder="Max"
                  className="input-field"
                  defaultValue={maxPrice}
                  onBlur={e => updateParam('maxPrice', e.target.value)}
                />
              </div>
            </div>

            {/* Sort */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Sort by</p>

              {[
                { label: 'Newest', sortBy: 'createdAt', order: 'DESC' },
                { label: 'Price: Low to High', sortBy: 'price', order: 'ASC' },
                { label: 'Price: High to Low', sortBy: 'price', order: 'DESC' },
                { label: 'Best Rated', sortBy: 'rating', order: 'DESC' }
              ].map(opt => (
                <button
                  key={opt.label}
                  onClick={() => {
                    updateParam('sortBy', opt.sortBy);
                    updateParam('order', opt.order);
                  }}
                  className={`block text-sm w-full text-left py-1 px-2 rounded hover:bg-gray-100 ${sortBy === opt.sortBy ? 'font-semibold text-amazon-link' : ''}`}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Products */}
        <div className="flex-1">

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="card animate-pulse h-72 bg-gray-200 rounded-md" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 text-gray-500">No products found.</div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {products.map(p => <ProductCard key={p.id} product={p} />)}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-8">

                  <button
                    disabled={page <= 1}
                    onClick={() => updateParam('page', page - 1)}
                    className="btn-secondary flex items-center gap-1 disabled:opacity-40">
                    <ChevronLeft size={16}/> Prev
                  </button>

                  <span className="text-sm text-gray-600">
                    Page {page} of {pagination.totalPages}
                  </span>

                  <button
                    disabled={page >= pagination.totalPages}
                    onClick={() => updateParam('page', page + 1)}
                    className="btn-secondary flex items-center gap-1 disabled:opacity-40">
                    Next <ChevronRight size={16}/>
                  </button>

                </div>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
}