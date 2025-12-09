-- 初始数据库结构
-- 创建扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 用户表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone VARCHAR(11) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    nickname VARCHAR(50) DEFAULT '用户' || substr(gen_random_uuid()::text, 1, 8),
    avatar_url TEXT,
    is_vip BOOLEAN DEFAULT FALSE,
    vip_expire_date DATE,
    free_questions INTEGER DEFAULT 3,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 命盘表
CREATE TABLE mingpans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    birth_date DATE NOT NULL,
    birth_time TIME NOT NULL,
    birth_province VARCHAR(50) NOT NULL,
    birth_city VARCHAR(50) NOT NULL,
    birth_county VARCHAR(50) NOT NULL,
    gender VARCHAR(10) CHECK (gender IN ('male', 'female')),
    bazi_data JSONB NOT NULL,
    wuxing_data JSONB NOT NULL,
    shishen_data JSONB NOT NULL,
    yong_shen VARCHAR(10),
    xi_shen VARCHAR(10),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 分析报告表
CREATE TABLE analysis_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mingpan_id UUID REFERENCES mingpans(id) ON DELETE CASCADE,
    analysis_type VARCHAR(20) NOT NULL,
    content TEXT NOT NULL,
    gemini_response JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 提问历史表
CREATE TABLE question_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    gemini_response JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- VIP订单表
CREATE TABLE vip_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    order_no VARCHAR(32) UNIQUE NOT NULL,
    product_name VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
    paid_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_vip ON users(is_vip);
CREATE INDEX idx_mingpans_user_id ON mingpans(user_id);
CREATE INDEX idx_mingpans_created_at ON mingpans(created_at DESC);
CREATE INDEX idx_analysis_mingpan_id ON analysis_reports(mingpan_id);
CREATE INDEX idx_analysis_type ON analysis_reports(analysis_type);
CREATE INDEX idx_question_user_id ON question_history(user_id);
CREATE INDEX idx_question_created_at ON question_history(created_at DESC);
CREATE INDEX idx_orders_user_id ON vip_orders(user_id);
CREATE INDEX idx_orders_status ON vip_orders(status);

-- 创建函数：使用提问次数
CREATE OR REPLACE FUNCTION use_question(user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    current_questions INTEGER;
    is_vip_user BOOLEAN;
BEGIN
    -- 获取用户当前提问次数和VIP状态
    SELECT free_questions, is_vip INTO current_questions, is_vip_user
    FROM users 
    WHERE id = user_id;

    -- 如果是VIP用户，直接返回true
    IF is_vip_user THEN
        RETURN TRUE;
    END IF;

    -- 如果还有免费提问次数，减少次数并返回true
    IF current_questions > 0 THEN
        UPDATE users 
        SET free_questions = free_questions - 1 
        WHERE id = user_id;
        RETURN TRUE;
    END IF;

    -- 没有提问次数了
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql;