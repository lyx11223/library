const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

// 创建数据库文件夹
if (!fs.existsSync(path.join(__dirname, '../data'))) {
    fs.mkdirSync(path.join(__dirname, '../data'));
}

// 创建或连接数据库
const db = new sqlite3.Database(path.join(__dirname, '../data/library.db'), (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
        return;
    }
    console.log('Connected to SQLite database.');
});

// 读取并执行初始化SQL脚本
const initScript = fs.readFileSync(path.join(__dirname, 'init.sql'), 'utf8');

// 分割SQL语句
const statements = initScript.split(';').filter(stmt => stmt.trim());

db.serialize(() => {
    statements.forEach((statement, index) => {
        if (statement.trim()) {
            db.run(statement, (err) => {
                if (err) {
                    console.error(`Error executing statement ${index + 1}:`, err.message);
                } else {
                    console.log(`Statement ${index + 1} executed successfully.`);
                }
            });
        }
    });
});

// 关闭数据库连接
db.close((err) => {
    if (err) {
        console.error('Error closing database:', err.message);
    } else {
        console.log('Database initialized and closed successfully.');
    }
});

console.log('📚 图书馆管理系统数据库初始化完成！');
console.log('🔑 默认管理员账户: admin / admin123');
console.log('🎉 系统已准备就绪，可以启动服务了！');