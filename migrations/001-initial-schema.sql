-- 会员表
CREATE TABLE IF NOT EXISTS members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL UNIQUE,
    pet_name TEXT,
    pet_breed TEXT,
    pet_gender TEXT,
    balance REAL NOT NULL DEFAULT 0,
    remark TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 服务项目表
CREATE TABLE IF NOT EXISTS service_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    duration INTEGER NOT NULL,
    description TEXT
);

-- 充值规则表
CREATE TABLE IF NOT EXISTS recharge_rules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recharge_amount REAL NOT NULL,
    bonus_amount REAL NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1
);

-- 预约表
CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL,
    service_item_id INTEGER NOT NULL,
    appointment_date TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'confirmed',
    remark TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(id),
    FOREIGN KEY (service_item_id) REFERENCES service_items(id)
);

-- 充值记录表
CREATE TABLE IF NOT EXISTS recharge_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL,
    rule_id INTEGER,
    recharge_amount REAL NOT NULL,
    bonus_amount REAL NOT NULL DEFAULT 0,
    balance_after REAL NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(id),
    FOREIGN KEY (rule_id) REFERENCES recharge_rules(id)
);

-- 服务记录表
CREATE TABLE IF NOT EXISTS service_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    appointment_id INTEGER,
    member_id INTEGER NOT NULL,
    service_item_id INTEGER NOT NULL,
    shampoo_used TEXT,
    pet_behavior TEXT,
    amount_charged REAL NOT NULL,
    balance_after REAL NOT NULL,
    service_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    remark TEXT,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id),
    FOREIGN KEY (member_id) REFERENCES members(id),
    FOREIGN KEY (service_item_id) REFERENCES service_items(id)
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_member ON appointments(member_id);
CREATE INDEX IF NOT EXISTS idx_service_records_member ON service_records(member_id);
CREATE INDEX IF NOT EXISTS idx_service_records_date ON service_records(service_date);

-- 初始服务项目
INSERT OR IGNORE INTO service_items (id, name, price, duration, description) VALUES
(1, '基础洗澡', 80, 60, '包含洗澡、吹干、梳毛'),
(2, '精剪造型', 180, 120, '洗澡+精剪造型'),
(3, 'SPA护理', 280, 90, '深层护理、精油按摩'),
(4, '简单修剪', 120, 90, '洗澡+局部修剪');

-- 初始充值规则
INSERT OR IGNORE INTO recharge_rules (id, recharge_amount, bonus_amount, is_active) VALUES
(1, 300, 20, 1),
(2, 500, 50, 1),
(3, 1000, 120, 1),
(4, 2000, 300, 1);

-- 示例会员
INSERT OR IGNORE INTO members (id, name, phone, pet_name, pet_breed, pet_gender, balance, remark) VALUES
(1, '张先生', '13800138001', '豆豆', '金毛', '公', 550, '充500送50'),
(2, '李女士', '13800138002', '咪咪', '比熊', '母', 320, '敏感皮肤，用低敏沐浴露'),
(3, '王大哥', '13800138003', '旺财', '柯基', '公', 0, '第一次来');

-- 示例预约
INSERT OR IGNORE INTO appointments (id, member_id, service_item_id, appointment_date, start_time, end_time, status, remark) VALUES
(1, 1, 1, DATE('now'), '10:00', '11:00', 'confirmed', '豆豆最近有点掉毛'),
(2, 2, 2, DATE('now'), '14:00', '16:00', 'confirmed', '用低敏沐浴露');
