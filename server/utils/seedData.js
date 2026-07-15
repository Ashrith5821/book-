const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load env from parent directory
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Book = require('../models/Book');
const Category = require('../models/Category');
const Coupon = require('../models/Coupon');
const Review = require('../models/Review');

// Sample categories
const categories = [
  { name: 'Fiction', description: 'Novels, short stories, and literary works', icon: 'FiBook' },
  { name: 'Non-Fiction', description: 'Biographies, memoirs, and real-life stories', icon: 'FiFileText' },
  { name: 'Programming', description: 'Software development and coding books', icon: 'FiCode' },
  { name: 'Science', description: 'Scientific discoveries and research', icon: 'FiCpu' },
  { name: 'History', description: 'Historical events and civilizations', icon: 'FiClock' },
  { name: 'Business', description: 'Business, finance, and entrepreneurship', icon: 'FiTrendingUp' },
  { name: 'Self-Help', description: 'Personal development and motivation', icon: 'FiHeart' },
  { name: 'Fantasy', description: 'Magic, mythical worlds, and epic adventures', icon: 'FiStar' },
  { name: 'Romance', description: 'Love stories and romantic novels', icon: 'FiHeart' },
  { name: 'Mystery', description: 'Thrillers, crime, and detective fiction', icon: 'FiSearch' },
];

// Book cover image helper using picsum with seeds for consistent images
const coverUrl = (seed) => `https://picsum.photos/seed/${seed}/300/450`;

// Sample books
const books = [
  // Fiction
  { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', categoryIndex: 0, description: 'A story of the mysteriously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan. A portrait of the Jazz Age in all of its decadence and excess.', price: 14.99, discount: 10, stock: 50, rating: 4.5, coverImage: coverUrl('gatsby'), isbn: '9780743273565', publisher: 'Scribner', language: 'English', pages: 180, publishedDate: new Date('1925-04-10'), isFeatured: true, isBestSeller: true },
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', categoryIndex: 0, description: 'The unforgettable novel of a childhood in a sleepy Southern town and the crisis of conscience that rocked it. Compassionate, dramatic, and deeply moving.', price: 12.99, discount: 0, stock: 75, rating: 4.8, coverImage: coverUrl('mockingbird'), isbn: '9780061120084', publisher: 'Harper Perennial', language: 'English', pages: 336, publishedDate: new Date('1960-07-11'), isFeatured: true, isBestSeller: true },
  { title: '1984', author: 'George Orwell', categoryIndex: 0, description: 'A dystopian social science fiction novel and cautionary tale about the dangers of totalitarianism. Big Brother is watching you.', price: 11.99, discount: 15, stock: 100, rating: 4.7, coverImage: coverUrl('1984orwell'), isbn: '9780451524935', publisher: 'Signet Classic', language: 'English', pages: 328, publishedDate: new Date('1949-06-08'), isFeatured: true, isBestSeller: true },

  // Non-Fiction
  { title: 'Sapiens: A Brief History of Humankind', author: 'Yuval Noah Harari', categoryIndex: 1, description: 'A groundbreaking narrative of humanity\'s creation and evolution that explores the ways in which biology and history have defined us.', price: 18.99, discount: 20, stock: 60, rating: 4.6, coverImage: coverUrl('sapiens'), isbn: '9780062316097', publisher: 'Harper', language: 'English', pages: 498, publishedDate: new Date('2015-02-10'), isFeatured: true, isBestSeller: true },
  { title: 'Educated: A Memoir', author: 'Tara Westover', categoryIndex: 1, description: 'An unforgettable memoir about a young girl who leaves her survivalist family and goes on to earn a PhD from Cambridge University.', price: 16.99, discount: 0, stock: 40, rating: 4.7, coverImage: coverUrl('educated'), isbn: '9780399590504', publisher: 'Random House', language: 'English', pages: 352, publishedDate: new Date('2018-02-20'), isNewArrival: true },
  { title: 'Becoming', author: 'Michelle Obama', categoryIndex: 1, description: 'An intimate, powerful, and inspiring memoir by the former First Lady of the United States, chronicling her journey from the South Side of Chicago.', price: 19.99, discount: 10, stock: 55, rating: 4.8, coverImage: coverUrl('becoming'), isbn: '9781524763138', publisher: 'Crown', language: 'English', pages: 448, publishedDate: new Date('2018-11-13'), isBestSeller: true },

  // Programming
  { title: 'Clean Code', author: 'Robert C. Martin', categoryIndex: 2, description: 'A handbook of agile software craftsmanship. Even bad code can function. But if code isn\'t clean, it can bring a development organization to its knees.', price: 39.99, discount: 0, stock: 30, rating: 4.6, coverImage: coverUrl('cleancode'), isbn: '9780132350884', publisher: 'Prentice Hall', language: 'English', pages: 464, publishedDate: new Date('2008-08-01'), isFeatured: true, isBestSeller: true },
  { title: 'JavaScript: The Good Parts', author: 'Douglas Crockford', categoryIndex: 2, description: 'Most programming languages contain good and bad parts, but JavaScript has more than its share of the bad. This book reveals the best of JavaScript.', price: 29.99, discount: 15, stock: 45, rating: 4.4, coverImage: coverUrl('jsgoodparts'), isbn: '9780596517748', publisher: 'O\'Reilly Media', language: 'English', pages: 170, publishedDate: new Date('2008-05-01') },
  { title: 'The Pragmatic Programmer', author: 'David Thomas & Andrew Hunt', categoryIndex: 2, description: 'Your journey to mastery. Cuts through the increasing specialization and technicalities of modern software development to examine the core process.', price: 44.99, discount: 10, stock: 25, rating: 4.8, coverImage: coverUrl('pragmatic'), isbn: '9780135957059', publisher: 'Addison-Wesley', language: 'English', pages: 352, publishedDate: new Date('2019-09-23'), isNewArrival: true, isBestSeller: true },
  { title: 'Design Patterns', author: 'Erich Gamma et al.', categoryIndex: 2, description: 'Elements of reusable object-oriented software. Four top-notch developers present a catalog of simple and succinct solutions to commonly occurring design problems.', price: 49.99, discount: 0, stock: 20, rating: 4.5, coverImage: coverUrl('designpatterns'), isbn: '9780201633610', publisher: 'Addison-Wesley', language: 'English', pages: 416, publishedDate: new Date('1994-10-31') },
  { title: 'Python Crash Course', author: 'Eric Matthes', categoryIndex: 2, description: 'A hands-on, project-based introduction to programming. Learn Python basics, data visualization, and web applications.', price: 35.99, discount: 20, stock: 50, rating: 4.7, coverImage: coverUrl('pythoncrash'), isbn: '9781593279288', publisher: 'No Starch Press', language: 'English', pages: 544, publishedDate: new Date('2019-05-03'), isNewArrival: true },

  // Science
  { title: 'A Brief History of Time', author: 'Stephen Hawking', categoryIndex: 3, description: 'A landmark volume in science writing that explores the nature of space and time, the Big Bang, black holes, and more.', price: 15.99, discount: 0, stock: 65, rating: 4.6, coverImage: coverUrl('briefhistory'), isbn: '9780553380163', publisher: 'Bantam', language: 'English', pages: 212, publishedDate: new Date('1998-09-01'), isFeatured: true },
  { title: 'The Selfish Gene', author: 'Richard Dawkins', categoryIndex: 3, description: 'A groundbreaking exploration of the gene-centered view of evolution. How genes drive the behavior of organisms for their own survival.', price: 14.99, discount: 10, stock: 35, rating: 4.5, coverImage: coverUrl('selfishgene'), isbn: '9780198788607', publisher: 'Oxford University Press', language: 'English', pages: 360, publishedDate: new Date('2016-06-09') },
  { title: 'Cosmos', author: 'Carl Sagan', categoryIndex: 3, description: 'Explores how civilization and science evolved together. From the ancient Library of Alexandria to modern space exploration.', price: 17.99, discount: 0, stock: 40, rating: 4.8, coverImage: coverUrl('cosmossagan'), isbn: '9780345539434', publisher: 'Ballantine Books', language: 'English', pages: 432, publishedDate: new Date('2013-06-04'), isBestSeller: true },

  // History
  { title: 'Guns, Germs, and Steel', author: 'Jared Diamond', categoryIndex: 4, description: 'The fates of human societies. A groundbreaking understanding of why certain civilizations flourished while others perished.', price: 16.99, discount: 5, stock: 55, rating: 4.4, coverImage: coverUrl('gunsgems'), isbn: '9780393354324', publisher: 'W. W. Norton', language: 'English', pages: 528, publishedDate: new Date('2017-03-07') },
  { title: 'The Art of War', author: 'Sun Tzu', categoryIndex: 4, description: 'An ancient Chinese military treatise dating from the Late Spring and Autumn Period. Attributed to the military strategist Sun Tzu.', price: 8.99, discount: 0, stock: 120, rating: 4.5, coverImage: coverUrl('artofwar'), isbn: '9781599869773', publisher: 'Filiquarian', language: 'English', pages: 68, publishedDate: new Date('2007-01-01') },

  // Business
  { title: 'The Lean Startup', author: 'Eric Ries', categoryIndex: 5, description: 'How today\'s entrepreneurs use continuous innovation to create radically successful businesses. A new approach to building companies and products.', price: 24.99, discount: 15, stock: 40, rating: 4.3, coverImage: coverUrl('leanstartup'), isbn: '9780307887894', publisher: 'Crown Business', language: 'English', pages: 336, publishedDate: new Date('2011-09-13'), isFeatured: true, isBestSeller: true },
  { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', categoryIndex: 5, description: 'A groundbreaking tour of the mind explaining the two systems that drive the way we think. System 1 is fast and intuitive, System 2 is slow and deliberate.', price: 17.99, discount: 0, stock: 50, rating: 4.6, coverImage: coverUrl('thinkingfast'), isbn: '9780374533557', publisher: 'Farrar Straus Giroux', language: 'English', pages: 512, publishedDate: new Date('2013-04-02') },

  // Self-Help
  { title: 'Atomic Habits', author: 'James Clear', categoryIndex: 6, description: 'An easy and proven way to build good habits and break bad ones. Tiny changes, remarkable results. Transform your life one habit at a time.', price: 21.99, discount: 20, stock: 80, rating: 4.9, coverImage: coverUrl('atomichabits'), isbn: '9780735211292', publisher: 'Avery', language: 'English', pages: 320, publishedDate: new Date('2018-10-16'), isFeatured: true, isBestSeller: true, isNewArrival: true },
  { title: 'The 7 Habits of Highly Effective People', author: 'Stephen R. Covey', categoryIndex: 6, description: 'A holistic, integrated, principle-centered approach for solving personal and professional problems. Timeless wisdom for the modern age.', price: 18.99, discount: 10, stock: 60, rating: 4.6, coverImage: coverUrl('7habits'), isbn: '9781982137274', publisher: 'Simon & Schuster', language: 'English', pages: 432, publishedDate: new Date('2020-05-19') },

  // Fantasy
  { title: 'The Hobbit', author: 'J.R.R. Tolkien', categoryIndex: 7, description: 'Bilbo Baggins is a hobbit who enjoys a comfortable life, rarely traveling far from home. His world is turned upside down when the wizard Gandalf arrives.', price: 14.99, discount: 0, stock: 70, rating: 4.7, coverImage: coverUrl('hobbit'), isbn: '9780547928227', publisher: 'Mariner Books', language: 'English', pages: 300, publishedDate: new Date('2012-09-25'), isBestSeller: true },
  { title: 'The Name of the Wind', author: 'Patrick Rothfuss', categoryIndex: 7, description: 'The riveting first-person narrative of Kvothe, a young man who grows to become the most notorious wizard his world has ever seen.', price: 16.99, discount: 5, stock: 35, rating: 4.8, coverImage: coverUrl('namethewind'), isbn: '9780756404789', publisher: 'DAW Books', language: 'English', pages: 722, publishedDate: new Date('2008-03-04') },

  // Mystery
  { title: 'The Girl with the Dragon Tattoo', author: 'Stieg Larsson', categoryIndex: 9, description: 'A spellbinding amalgam of murder mystery, family saga, love story, and financial intrigue. Journalist Mikael Blomkvist finds himself on a dangerous investigation.', price: 15.99, discount: 10, stock: 45, rating: 4.4, coverImage: coverUrl('dragontattoo'), isbn: '9780307949486', publisher: 'Vintage Crime', language: 'English', pages: 672, publishedDate: new Date('2011-12-20'), isNewArrival: true },
  { title: 'Gone Girl', author: 'Gillian Flynn', categoryIndex: 9, description: 'On a warm summer morning in North Carthage, Missouri, it is Nick and Amy Dunne\'s fifth wedding anniversary. Amy is missing. Is Nick a killer?', price: 13.99, discount: 0, stock: 55, rating: 4.3, coverImage: coverUrl('gonegirl'), isbn: '9780307588371', publisher: 'Crown', language: 'English', pages: 432, publishedDate: new Date('2014-05-27') },
];

// Sample coupons
const coupons = [
  { code: 'WELCOME10', discountPercent: 10, expiryDate: new Date('2027-12-31'), isActive: true },
  { code: 'SAVE20', discountPercent: 20, expiryDate: new Date('2027-06-30'), isActive: true },
  { code: 'BOOKWORM', discountPercent: 15, expiryDate: new Date('2027-09-30'), isActive: true },
  { code: 'SUMMER25', discountPercent: 25, expiryDate: new Date('2027-08-31'), isActive: true },
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany();
    await Book.deleteMany();
    await Category.deleteMany();
    await Coupon.deleteMany();
    await Review.deleteMany();
    console.log('Cleared existing data');

    // Seed categories
    const createdCategories = await Category.insertMany(categories);
    console.log(`Seeded ${createdCategories.length} categories`);

    // Seed admin user
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@bookstore.com',
      password: 'admin123',
      role: 'admin',
      phone: '+1234567890',
    });
    console.log('Seeded admin user (admin@bookstore.com / admin123)');

    // Seed regular user
    const regularUser = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      role: 'user',
      phone: '+1987654321',
    });
    console.log('Seeded regular user (john@example.com / password123)');

    // Seed books with category references
    const bookDocs = [];
    for (const book of books) {
      const { categoryIndex, ...bookData } = book;
      bookDocs.push({
        ...bookData,
        category: createdCategories[categoryIndex]._id,
      });
    }
    const createdBooks = await Book.insertMany(bookDocs);
    console.log(`Seeded ${createdBooks.length} books`);

    // Seed some reviews
    const sampleReviews = [
      { user: regularUser._id, book: createdBooks[0]._id, rating: 5, comment: 'An absolute masterpiece of American literature. The symbolism and prose are breathtaking.' },
      { user: regularUser._id, book: createdBooks[2]._id, rating: 5, comment: 'Terrifyingly prophetic. A must-read for everyone. Orwell saw it all coming.' },
      { user: regularUser._id, book: createdBooks[6]._id, rating: 4, comment: 'Essential reading for any developer. Changed how I think about writing code.' },
      { user: regularUser._id, book: createdBooks[19]._id, rating: 5, comment: 'Life-changing book. The habit framework is simple yet incredibly powerful.' },
    ];
    const createdReviews = await Review.insertMany(sampleReviews);
    console.log(`Seeded ${createdReviews.length} reviews`);

    // Update book ratings
    for (const review of createdReviews) {
      await Review.updateBookRating(review.book);
    }
    console.log('Updated book ratings');

    // Seed coupons
    await Coupon.insertMany(coupons);
    console.log(`Seeded ${coupons.length} coupons`);

    console.log('\n✅ Database seeded successfully!');
    console.log('\nAdmin credentials:');
    console.log('  Email: admin@bookstore.com');
    console.log('  Password: admin123');
    console.log('\nUser credentials:');
    console.log('  Email: john@example.com');
    console.log('  Password: password123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
