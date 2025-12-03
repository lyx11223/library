/**
 * 用户图书管理API端点
 * 不需要管理员权限的版本
 */

const express = require('express');
const { body, validationResult } = require('express-validator');
const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./data/library.db');

// 添加图书API - 用户版本
app.post('/api/books-user', [
    body('title').notEmpty().withMessage('书名不能为空'),
    body('author').notEmpty().withMessage('作者不能为空'),
    body('isbn').optional().isLength({ min: 10, max: 20 }).withMessage('ISBN长度应为10-20字符'),
    body('total_copies').isInt({ min: 1 }).withMessage('总数量必须是大于0的整数')
], (req, res) => {
    const errors = validationResult(req);
        if (!errors.isEmpty()) {
            console.log('✅ 数据验证通过，开始添加图书...');

            const { title, author, isbn, category_id, publisher, publication_year, total_copies, description } = req.body;

            const query = `
                INSERT INTO books (title, author, isbn, category_id, publisher, publication_year, total_copies, available_copies, description)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

            db.run(query, [title, author, isbn, category_id, publisher, publication_year, total_copies, total_copies, description], function(err) {
                if (err) {
                    console.error('❌ 数据库插入失败:', err);
                    return res.status(500).json({
                        error: '添加图书失败',
                        details: err.message
                    });
                } else {
                    const bookId = this.lastID;
                    console.log(`📚 用户图书添加成功: ${title}, ID: ${bookId}`);

                    // 记录操作日志
                    db.run('INSERT INTO system_logs (user_id, action, table_name, record_id, details) VALUES (?, ?, ?, ?, ?, ?)',
                        [req.session.userId, 'CREATE', 'books', bookId, `添加图书: ${title}`],
                        (logErr) => {
                            if (logErr) console.error('日志记录失败:', logErr);
                        });
                    });

                    res.json({
                        message: '图书添加成功',
                        success: true,
                        bookId: bookId,
                        book: {
                            id: bookId,
                            title,
                            author,
                            isbn,
                            category_id,
                            publisher,
                            publication_year,
                            total_copies,
                            available_copies,
                            description
                        }
                    });
                }
            });
        } else {
            console.log('❌ 数据验证失败:', errors.array());
            return res.status(400).json({
                error: '数据验证失败',
                details: errors.array(),
                receivedData: req.body
            });
        }
    });
});

console.log('📚 用户图书管理API已启动在 /api/books-user 端点');