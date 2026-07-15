import { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const WishlistContext = createContext();

export const useWishlist = () => useContext(WishlistContext);

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem('wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const addToWishlist = (book) => {
    setWishlist((prev) => {
      if (prev.find((item) => item._id === book._id)) {
        toast('Already in wishlist', { icon: 'ℹ️' });
        return prev;
      }
      toast.success(`${book.title} added to wishlist`);
      return [...prev, book];
    });
  };

  const removeFromWishlist = (bookId) => {
    setWishlist((prev) => {
      const item = prev.find((i) => i._id === bookId);
      if (item) toast.success(`${item.title} removed from wishlist`);
      return prev.filter((item) => item._id !== bookId);
    });
  };

  const isInWishlist = (bookId) => {
    return wishlist.some((item) => item._id === bookId);
  };

  const clearWishlist = () => {
    setWishlist([]);
  };

  return (
    <WishlistContext.Provider
      value={{ wishlist, addToWishlist, removeFromWishlist, isInWishlist, clearWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
};
