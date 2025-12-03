const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const session = require('express-session');
const { body, validationResult } = require('express-validator');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3005;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here';

// 系统状态检查API端点
app.get('/api/system-status', isAuthenticated, (req, res) => {
    const query = `
        SELECT
            'total_books' as total_books,
            'total_users' as total_users,
            'current_borrows' as current_borrows,
            'available_books' as available_books
        FROM (
            SELECT COUNT(*) as total_books FROM books,
            SELECT COUNT(*) as total_users FROM users,
            SELECT COUNT(*) as current_borrows FROM borrow_records WHERE status = 'borrowed',
            SELECT SUM(available_copies) as available_books FROM books
        )`;

    db.all(query, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: '数据库错误' });
        }

        const status = rows[0];
        res.json({
            success: true,
            system_status: 'running',
            database: 'connected',
            timestamp: new Date().toISOString(),
            statistics: {
                total_books: status.total_books || 0,
                total_users: status.total_users || 0,
                current_borrows: status.current_borrows || 0,
                available_books: status.available_books || 0
            }
        });
    });
});

// 中间件设置
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
    secret: JWT_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false } // 在生产环境中设置为true (HTTPS)
}));

// 设置视图引擎 (EJS)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 数据库连接
const db = new sqlite3.Database('./data/library.db', (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database.');
    }
});

// 初始化数据库
db.serialize(() => {
    // 创建用户表
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        role VARCHAR(20) DEFAULT 'user',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // 创建分类表
    db.run(`CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name VARCHAR(100) UNIQUE NOT NULL,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // 创建图书表
    db.run(`CREATE TABLE IF NOT EXISTS books (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        isbn VARCHAR(20) UNIQUE,
        title VARCHAR(200) NOT NULL,
        author VARCHAR(100) NOT NULL,
        category_id INTEGER,
        publisher VARCHAR(100),
        publication_year INTEGER,
        total_copies INTEGER DEFAULT 1,
        available_copies INTEGER DEFAULT 1,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories(id)
    )`);

    // 创建借阅记录表
    db.run(`CREATE TABLE IF NOT EXISTS borrow_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        book_id INTEGER NOT NULL,
        borrow_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        due_date DATETIME NOT NULL,
        return_date DATETIME,
        status VARCHAR(20) DEFAULT 'borrowed',
        fine DECIMAL(10,2) DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (book_id) REFERENCES books(id)
    )`);

    // 创建预约记录表
    db.run(`CREATE TABLE IF NOT EXISTS reservations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        book_id INTEGER NOT NULL,
        reservation_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        expiry_date DATETIME NOT NULL,
        status VARCHAR(20) DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (book_id) REFERENCES books(id)
    )`);

    // 创建系统日志表
    db.run(`CREATE TABLE IF NOT EXISTS system_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        action VARCHAR(50) NOT NULL,
        table_name VARCHAR(50),
        record_id INTEGER,
        details TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    // 创建默认管理员用户
    const defaultAdminPassword = bcrypt.hashSync('admin123', 10);
    db.run(`INSERT OR IGNORE INTO users (username, password, email, role)
             VALUES (?, ?, ?, ?)`,
             ['admin', defaultAdminPassword, 'admin@library.com', 'admin']);

    // 创建默认图书分类
    const defaultCategories = [
        ['文学', '包括小说、散文、诗歌等文学作品'],
        ['科技', '包括计算机、工程、自然科学等科技类图书'],
        ['历史', '包括历史书籍、传记等'],
        ['艺术', '包括艺术理论、绘画、音乐等艺术类图书'],
        ['哲学', '包括哲学、宗教、心理学等'],
        ['教育', '包括教材、教育理论等'],
        ['经济', '包括经济学、管理学等'],
        ['其他', '其他类别图书']
    ];

    const insertCategory = db.prepare(`INSERT OR IGNORE INTO categories (name, description) VALUES (?, ?)`);
    defaultCategories.forEach(category => {
        insertCategory.run(category);
    });
    insertCategory.finalize();

    console.log('Database initialized successfully.');
});

// 认证中间件
function isAuthenticated(req, res, next) {
    if (req.session.userId) {
        return next();
    }
    res.redirect('/login');
}

// 管理员权限中间件
function isAdmin(req, res, next) {
    if (req.session.role === 'admin') {
        return next();
    }
    res.status(403).json({ error: '需要管理员权限' });
}

// 路由定义

// 首页
app.get('/', (req, res) => {
    res.render('index', {
        title: '图书馆管理系统',
        user: req.session.user
    });
});

// 登录页面
app.get('/login', (req, res) => {
    if (req.session.userId) {
        return res.redirect('/dashboard');
    }
    res.render('login', { title: '用户登录', error: null });
});

// 登录处理
app.post('/login', [
    body('username').notEmpty().withMessage('用户名不能为空'),
    body('password').notEmpty().withMessage('密码不能为空')
], (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.render('login', {
            title: '用户登录',
            error: errors.array()[0].msg
        });
    }

    const { username, password } = req.body;

    db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
        if (err || !user) {
            return res.render('login', {
                title: '用户登录',
                error: '用户名或密码错误'
            });
        }

        bcrypt.compare(password, user.password, (err, result) => {
            if (result) {
                req.session.userId = user.id;
                req.session.username = user.username;
                req.session.role = user.role;
                req.session.user = user;
                res.redirect('/dashboard');
            } else {
                res.render('login', {
                    title: '用户登录',
                    error: '用户名或密码错误'
                });
            }
        });
    });
});

// 注册页面
app.get('/register', (req, res) => {
    res.render('register', { title: '用户注册', error: null });
});

// 注册处理
app.post('/register', [
    body('username').isLength({ min: 3 }).withMessage('用户名至少3个字符'),
    body('password').isLength({ min: 6 }).withMessage('密码至少6个字符'),
    body('email').isEmail().withMessage('请输入有效的邮箱地址')
], (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.render('register', {
            title: '用户注册',
            error: errors.array()[0].msg
        });
    }

    const { username, password, email } = req.body;
    const hashedPassword = bcrypt.hashSync(password, 10);

    db.run('INSERT INTO users (username, password, email) VALUES (?, ?, ?)',
           [username, hashedPassword, email], function(err) {
        if (err) {
            res.render('register', {
                title: '用户注册',
                error: '用户名或邮箱已存在'
            });
        } else {
            res.redirect('/login');
        }
    });
});

// 仪表板
app.get('/dashboard', isAuthenticated, (req, res) => {
    res.render('dashboard', {
        title: '仪表板',
        user: req.session.user
    });
});

// 图书管理
app.get('/books', isAuthenticated, (req, res) => {
    const query = `
        SELECT b.*, c.name as category_name
        FROM books b
        LEFT JOIN categories c ON b.category_id = c.id
        ORDER BY b.created_at DESC
    `;

    db.all(query, [], (err, books) => {
        if (err) {
            console.error(err);
            return res.status(500).send('服务器错误');
        }

        res.render('books', {
            title: '图书管理',
            books: books,
            user: req.session.user,
            isAdmin: req.session.role === 'admin'
        });
    });
});

// API路由 - 获取所有图书
app.get('/api/books', isAuthenticated, (req, res) => {
    const query = `
        SELECT b.*, c.name as category_name
        FROM books b
        LEFT JOIN categories c ON b.category_id = c.id
        ORDER BY b.title
    `;

    db.all(query, [], (err, books) => {
        if (err) {
            return res.status(500).json({ error: '数据库错误' });
        }
        res.json(books);
    });
});

// API路由 - 获取所有分类
app.get('/api/categories', isAuthenticated, (req, res) => {
    db.all('SELECT * FROM categories ORDER BY name', [], (err, categories) => {
        if (err) {
            return res.status(500).json({ error: '数据库错误' });
        }
        res.json(categories);
    });
});

// API路由 - 添加图书 (仅管理员)
// API路由 - 添加图书 (仅管理员)
app.post('/api/books', isAuthenticated, isAdmin, [
    body('title').notEmpty().withMessage('书名不能为空'),
    body('author').notEmpty().withMessage('作者不能为空'),
    body('isbn').optional().isLength({ min: 10, max: 20 }).withMessage('ISBN长度应为10-20字符'),
    body('total_copies').isInt({ min: 1 }).withMessage('总数量必须是大于0的整数')
], (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            error: '数据验证失败',
            details: errors.array()
        });
    }

    const { title, author, isbn, category_id, publisher, publication_year, total_copies, description } = req.body;

    const query = `
        INSERT INTO books (title, author, isbn, category_id, publisher, publication_year, total_copies, available_copies, description)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.run(query, [title, author, isbn, category_id, publisher, publication_year, total_copies, total_copies, description], function(err) {
        if (err) {
            console.error('添加图书失败:', err);
            return res.status(500).json({ error: '添加图书失败' });
        }

        // 记录操作日志
        db.run('INSERT INTO system_logs (user_id, action, table_name, record_id, details) VALUES (?, ?, ?, ?, ?)',
               [req.session.userId, 'CREATE', 'books', this.lastID, `添加图书: ${title}`]);

        res.json({
            message: '图书添加成功',
            bookId: this.lastID
        });
    });
});

// API路由 - 删除图书 (仅管理员)
app.delete('/api/books/:id', isAuthenticated, isAdmin, (req, res) => {
    const bookId = req.params.id;
    const forceDelete = req.query.force === 'true';

    // 先获取图书信息用于日志记录
    db.get('SELECT title, author FROM books WHERE id = ?', [bookId], (err, book) => {
        if (err) {
            return res.status(500).json({ error: '数据库错误' });
        }

        if (!book) {
            return res.status(404).json({ error: '图书不存在' });
        }

        // 检查是否有未归还的借阅记录
        db.get('SELECT COUNT(*) as count FROM borrow_records WHERE book_id = ? AND status = "borrowed"',
               [bookId], (err, result) => {
            if (err) {
                return res.status(500).json({ error: '数据库错误' });
            }

            if (result.count > 0 && !forceDelete) {
                return res.status(400).json({
                    error: '该图书有未归还的借阅记录，无法删除',
                    hasBorrowedRecords: true,
                    borrowedCount: result.count,
                    message: '如果需要强制删除，请添加 ?force=true 参数'
                });
            }

            // 开始事务处理删除操作
            db.serialize(() => {
                db.run('BEGIN TRANSACTION');

                // 如果强制删除，先标记相关借阅记录为已删除状态
                if (forceDelete && result.count > 0) {
                    db.run('UPDATE borrow_records SET status = "deleted", return_date = CURRENT_TIMESTAMP WHERE book_id = ? AND status = "borrowed"',
                           [bookId], (err) => {
                        if (err) {
                            db.run('ROLLBACK');
                            return res.status(500).json({ error: '更新借阅记录失败' });
                        }
                    });
                }

                // 删除相关的预约记录
                db.run('DELETE FROM reservations WHERE book_id = ?', [bookId], (err) => {
                    if (err) {
                        db.run('ROLLBACK');
                        return res.status(500).json({ error: '删除预约记录失败' });
                    }
                });

                // 删除图书
                db.run('DELETE FROM books WHERE id = ?', [bookId], function(err) {
                    if (err) {
                        db.run('ROLLBACK');
                        return res.status(500).json({ error: '删除图书失败' });
                    }

                    if (this.changes === 0) {
                        db.run('ROLLBACK');
                        return res.status(404).json({ error: '图书不存在' });
                    }

                    // 提交事务
                    db.run('COMMIT', (err) => {
                        if (err) {
                            return res.status(500).json({ error: '事务提交失败' });
                        }

                        // 记录操作日志
                        const logDetails = forceDelete ?
                            `强制删除图书: ${book.title} - ${book.author} (影响了${result.count}条借阅记录)` :
                            `删除图书: ${book.title} - ${book.author}`;

                        db.run('INSERT INTO system_logs (user_id, action, table_name, record_id, details) VALUES (?, ?, ?, ?, ?)',
                               [req.session.userId, forceDelete ? 'FORCE_DELETE' : 'DELETE', 'books', bookId, logDetails]);

                        res.json({
                            message: forceDelete ? '图书强制删除成功' : '图书删除成功',
                            deletedBook: { title: book.title, author: book.author },
                            affectedBorrowRecords: forceDelete ? result.count : 0
                        });
                    });
                });
            });
        });
    });
});

// API路由 - 更新图书 (仅管理员)
app.put('/api/books/:id', isAuthenticated, isAdmin, [
    body('title').optional().notEmpty().withMessage('书名不能为空'),
    body('author').optional().notEmpty().withMessage('作者不能为空'),
    body('total_copies').optional().isInt({ min: 1 }).withMessage('总数量必须是大于0的整数')
], (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            error: '数据验证失败',
            details: errors.array()
        });
    }

    const bookId = req.params.id;
    const { title, author, isbn, category_id, publisher, publication_year, total_copies, description } = req.body;

    // 获取当前图书信息
    db.get('SELECT * FROM books WHERE id = ?', [bookId], (err, book) => {
        if (err) {
            return res.status(500).json({ error: '数据库错误' });
        }

        if (!book) {
            return res.status(404).json({ error: '图书不存在' });
        }

        // 计算新的可用数量
        const borrowed = book.total_copies - book.available_copies;
        const newAvailableCopies = total_copies ? total_copies - borrowed : book.available_copies;

        if (newAvailableCopies < 0) {
            return res.status(400).json({ error: '总数量不能小于已借出的数量' });
        }

        const query = `
            UPDATE books
            SET title = ?, author = ?, isbn = ?, category_id = ?,
                publisher = ?, publication_year = ?, total_copies = ?,
                available_copies = ?, description = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `;

        db.run(query, [title, author, isbn, category_id, publisher, publication_year,
                      total_copies || book.total_copies, newAvailableCopies, description, bookId], function(err) {
            if (err) {
                return res.status(500).json({ error: '更新图书失败' });
            }

            // 记录操作日志
            db.run('INSERT INTO system_logs (user_id, action, table_name, record_id, details) VALUES (?, ?, ?, ?, ?)',
                   [req.session.userId, 'UPDATE', 'books', bookId, `更新图书: ${title}`]);

            res.json({ message: '图书更新成功' });
        });
    });
});

// API路由 - 借阅图书
app.post('/api/borrow/:bookId', isAuthenticated, (req, res) => {
    const bookId = req.params.bookId;
    const userId = req.session.userId;

    // 检查图书是否有可借数量
    db.get('SELECT * FROM books WHERE id = ? AND available_copies > 0', [bookId], (err, book) => {
        if (err) {
            return res.status(500).json({ error: '数据库错误' });
        }

        if (!book) {
            return res.status(400).json({ error: '图书不存在或无可借数量' });
        }

        // 检查用户是否已经借阅过此书且未归还
        db.get('SELECT * FROM borrow_records WHERE user_id = ? AND book_id = ? AND status = "borrowed"',
               [userId, bookId], (err, existingRecord) => {
            if (err) {
                return res.status(500).json({ error: '数据库错误' });
            }

            if (existingRecord) {
                return res.status(400).json({ error: '您已经借阅了这本书且未归还' });
            }

            // 创建借阅记录
            const borrowDate = new Date();
            const dueDate = new Date();
            dueDate.setDate(dueDate.getDate() + 30); // 30天后到期

            db.run('INSERT INTO borrow_records (user_id, book_id, borrow_date, due_date) VALUES (?, ?, ?, ?)',
                   [userId, bookId, borrowDate.toISOString(), dueDate.toISOString()], function(err) {
                if (err) {
                    return res.status(500).json({ error: '创建借阅记录失败' });
                }

                // 更新图书可用数量
                db.run('UPDATE books SET available_copies = available_copies - 1 WHERE id = ?', [bookId]);

                res.json({
                    message: '借阅成功',
                    dueDate: dueDate.toISOString().split('T')[0]
                });
            });
        });
    });
});

// API路由 - 归还图书
app.post('/api/return/:recordId', isAuthenticated, (req, res) => {
    const recordId = req.params.recordId;
    const userId = req.session.userId;
    const isAdmin = req.session.role === 'admin';

    // 获取借阅记录 - 管理员可以归还任何人的书，普通用户只能归还自己的书
    let query = 'SELECT * FROM borrow_records WHERE id = ? AND status = "borrowed"';
    let params = [recordId];

    if (!isAdmin) {
        query += ' AND user_id = ?';
        params.push(userId);
    }

    db.get(query, params, (err, record) => {
        if (err) {
            return res.status(500).json({ error: '数据库错误' });
        }

        if (!record) {
            return res.status(404).json({ error: '借阅记录不存在或已归还' });
        }

        // 更新借阅记录
        const returnDate = new Date();
        db.run('UPDATE borrow_records SET status = "returned", return_date = ? WHERE id = ?',
               [returnDate.toISOString(), recordId], function(err) {
            if (err) {
                return res.status(500).json({ error: '更新借阅记录失败' });
            }

            // 更新图书可用数量
            db.run('UPDATE books SET available_copies = available_copies + 1 WHERE id = ?', [record.book_id]);

            res.json({ message: '归还成功' });
        });
    });
});

// API路由 - 获取用户借阅记录
app.get('/api/borrow-records', isAuthenticated, (req, res) => {
    const userId = req.session.userId;
    const isAdmin = req.session.role === 'admin';

    let query = `
        SELECT br.*, b.title, b.author, u.username
        FROM borrow_records br
        JOIN books b ON br.book_id = b.id
        JOIN users u ON br.user_id = u.id
    `;

    const params = [];

    if (!isAdmin) {
        query += ' WHERE br.user_id = ?';
        params.push(userId);
    }

    query += ' ORDER BY br.borrow_date DESC';

    db.all(query, params, (err, records) => {
        if (err) {
            return res.status(500).json({ error: '数据库错误' });
        }
        res.json(records);
    });
});

// API路由 - 获取所有用户 (仅管理员)
app.get('/api/users', isAuthenticated, isAdmin, (req, res) => {
    const query = `
        SELECT id, username, email, role, created_at, updated_at
        FROM users
        ORDER BY created_at DESC
    `;

    db.all(query, [], (err, users) => {
        if (err) {
            console.error('获取用户列表失败:', err);
            return res.status(500).json({
                success: false,
                error: '数据库错误'
            });
        }

        res.json({
            success: true,
            users: users
        });
    });
});

// API路由 - 删除用户 (仅管理员)
app.delete('/api/users/:id', isAuthenticated, isAdmin, (req, res) => {
    const userId = req.params.id;
    const currentUserId = req.session.userId;

    // 不能删除自己
    if (parseInt(userId) === currentUserId) {
        return res.status(400).json({
            success: false,
            error: '不能删除自己的账户'
        });
    }

    // 不能删除默认管理员 (ID=1)
    if (parseInt(userId) === 1) {
        return res.status(400).json({
            success: false,
            error: '不能删除默认管理员账户'
        });
    }

    // 检查用户是否有未归还的图书
    db.get('SELECT COUNT(*) as count FROM borrow_records WHERE user_id = ? AND status = "borrowed"',
           [userId], (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                error: '数据库错误'
            });
        }

        if (result.count > 0) {
            return res.status(400).json({
                success: false,
                error: '该用户有未归还的图书，无法删除'
            });
        }

        // 获取用户信息用于日志记录
        db.get('SELECT username, email FROM users WHERE id = ?', [userId], (err, user) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    error: '数据库错误'
                });
            }

            if (!user) {
                return res.status(404).json({
                    success: false,
                    error: '用户不存在'
                });
            }

            // 开始事务删除用户
            db.serialize(() => {
                db.run('BEGIN TRANSACTION');

                // 删除用户的预约记录
                db.run('DELETE FROM reservations WHERE user_id = ?', [userId], (err) => {
                    if (err) {
                        db.run('ROLLBACK');
                        return res.status(500).json({
                            success: false,
                            error: '删除预约记录失败'
                        });
                    }
                });

                // 删除用户
                db.run('DELETE FROM users WHERE id = ?', [userId], function(err) {
                    if (err) {
                        db.run('ROLLBACK');
                        return res.status(500).json({
                            success: false,
                            error: '删除用户失败'
                        });
                    }

                    if (this.changes === 0) {
                        db.run('ROLLBACK');
                        return res.status(404).json({
                            success: false,
                            error: '用户不存在'
                        });
                    }

                    // 提交事务
                    db.run('COMMIT', (err) => {
                        if (err) {
                            return res.status(500).json({
                                success: false,
                                error: '事务提交失败'
                            });
                        }

                        // 记录操作日志
                        db.run('INSERT INTO system_logs (user_id, action, table_name, record_id, details) VALUES (?, ?, ?, ?, ?)',
                               [currentUserId, 'DELETE', 'users', userId, `删除用户: ${user.username} (${user.email})`]);

                        res.json({
                            success: true,
                            message: '用户删除成功',
                            deletedUser: {
                                username: user.username,
                                email: user.email
                            }
                        });
                    });
                });
            });
        });
    });
});

// API路由 - 更新用户角色 (仅管理员)
app.put('/api/users/:id/role', isAuthenticated, isAdmin, [
    body('role').isIn(['user', 'admin']).withMessage('角色必须是user或admin')
], (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            error: '数据验证失败',
            details: errors.array()
        });
    }

    const userId = req.params.id;
    const { role } = req.body;
    const currentUserId = req.session.userId;

    // 不能修改自己的角色
    if (parseInt(userId) === currentUserId) {
        return res.status(400).json({
            success: false,
            error: '不能修改自己的角色'
        });
    }

    // 获取当前用户信息
    db.get('SELECT username, role as currentRole FROM users WHERE id = ?', [userId], (err, user) => {
        if (err) {
            return res.status(500).json({
                success: false,
                error: '数据库错误'
            });
        }

        if (!user) {
            return res.status(404).json({
                success: false,
                error: '用户不存在'
            });
        }

        // 更新用户角色
        db.run('UPDATE users SET role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [role, userId], function(err) {
            if (err) {
                return res.status(500).json({
                    success: false,
                    error: '更新用户角色失败'
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    success: false,
                    error: '用户不存在'
                });
            }

            // 记录操作日志
            db.run('INSERT INTO system_logs (user_id, action, table_name, record_id, details) VALUES (?, ?, ?, ?, ?)',
                   [currentUserId, 'UPDATE_ROLE', 'users', userId, `更新用户角色: ${user.username} 从 ${user.currentRole} 改为 ${role}`]);

            res.json({
                success: true,
                message: '用户角色更新成功',
                username: user.username,
                oldRole: user.currentRole,
                newRole: role
            });
        });
    });
});

// API路由 - 获取统计信息 (所有用户)
app.get('/api/stats', isAuthenticated, (req, res) => {
    const userId = req.session.userId;
    const isAdmin = req.session.role === 'admin';
    const stats = {};

    if (isAdmin) {
        // 管理员获取系统统计
        db.get('SELECT COUNT(*) as total FROM books', (err, row) => {
            if (err) return res.status(500).json({ error: '数据库错误' });
            stats.totalBooks = row.total;

            db.get('SELECT COUNT(*) as total FROM users', (err, row) => {
                if (err) return res.status(500).json({ error: '数据库错误' });
                stats.totalUsers = row.total;

                db.get('SELECT COUNT(*) as total FROM borrow_records WHERE status = "borrowed"', (err, row) => {
                    if (err) return res.status(500).json({ error: '数据库错误' });
                    stats.activeBorrows = row.total;

                    // 获取逾期记录数
                    const today = new Date().toISOString().split('T')[0];
                    db.get('SELECT COUNT(*) as total FROM borrow_records WHERE status = "borrowed" AND due_date < ?', [today], (err, row) => {
                        if (err) return res.status(500).json({ error: '数据库错误' });
                        stats.overdueRecords = row.total;

                        // 获取今日借出数
                        db.get('SELECT COUNT(*) as total FROM borrow_records WHERE DATE(borrow_date) = ?', [today], (err, row) => {
                            if (err) return res.status(500).json({ error: '数据库错误' });
                            stats.todayBorrows = row.total;

                            res.json(stats);
                        });
                    });
                });
            });
        });
    } else {
        // 普通用户获取个人统计
        db.all('SELECT br.*, b.title, b.author FROM borrow_records br JOIN books b ON br.book_id = b.id WHERE br.user_id = ? ORDER BY br.borrow_date DESC LIMIT 10',
               [userId], (err, borrows) => {
            if (err) return res.status(500).json({ error: '数据库错误' });
            stats.userBorrows = borrows;

            db.all('SELECT r.*, b.title FROM reservations r JOIN books b ON r.book_id = b.id WHERE r.user_id = ? ORDER BY r.reservation_date DESC LIMIT 5',
                   [userId], (err, reservations) => {
                if (err) return res.status(500).json({ error: '数据库错误' });
                stats.userReservations = reservations;

                res.json(stats);
            });
        });
    }
});

// 退出登录
app.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('销毁会话失败:', err);
        }
        res.redirect('/login');
    });
});

// 错误处理中间件
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('服务器内部错误');
});

// 404处理
app.use((req, res) => {
    res.status(404).render('404', { title: '页面未找到' });
});

// 启动服务器
// 检测是否在Vercel环境中运行
if (process.env.NODE_ENV === 'production' && process.env.VERCEL) {
    // Vercel环境 - 不需要手动启动服务器
    console.log('📚 图书馆管理系统在Vercel环境中运行');
    console.log(`👤 默认管理员账户: admin / admin123`);
} else {
    // 本地开发环境
    app.listen(PORT, () => {
        console.log(`📚 图书馆管理系统服务器运行在 http://localhost:${PORT}`);
        console.log(`👤 默认管理员账户: admin / admin123`);
    });
}

module.exports = app;