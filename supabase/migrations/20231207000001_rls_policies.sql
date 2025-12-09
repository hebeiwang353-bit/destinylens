-- 行级安全策略和权限配置

-- 启用行级安全
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE mingpans ENABLE ROW LEVEL SECURITY;
ALTER TABLE analysis_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE vip_orders ENABLE ROW LEVEL SECURITY;

-- 用户表权限策略
CREATE POLICY users_select_policy ON users FOR SELECT USING (true);
CREATE POLICY users_insert_policy ON users FOR INSERT WITH CHECK (true);
CREATE POLICY users_update_policy ON users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY users_delete_policy ON users FOR DELETE USING (auth.uid() = id);

-- 命盘表权限策略
CREATE POLICY mingpans_select_policy ON mingpans FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY mingpans_insert_policy ON mingpans FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY mingpans_update_policy ON mingpans FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY mingpans_delete_policy ON mingpans FOR DELETE USING (auth.uid() = user_id);

-- 分析报告表权限策略
CREATE POLICY analysis_select_policy ON analysis_reports FOR SELECT USING (
  auth.uid() IN (SELECT user_id FROM mingpans WHERE id = mingpan_id)
);
CREATE POLICY analysis_insert_policy ON analysis_reports FOR INSERT WITH CHECK (
  auth.uid() IN (SELECT user_id FROM mingpans WHERE id = mingpan_id)
);

-- 提问历史表权限策略
CREATE POLICY question_select_policy ON question_history FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY question_insert_policy ON question_history FOR INSERT WITH CHECK (auth.uid() = user_id);

-- VIP订单表权限策略
CREATE POLICY vip_orders_select_policy ON vip_orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY vip_orders_insert_policy ON vip_orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY vip_orders_update_policy ON vip_orders FOR UPDATE USING (auth.uid() = user_id);

-- 角色权限配置
-- 匿名用户权限（基础读取）
GRANT SELECT ON users TO anon;
GRANT SELECT ON mingpans TO anon;
GRANT SELECT ON analysis_reports TO anon;

-- 认证用户权限（完全访问）
GRANT ALL PRIVILEGES ON users TO authenticated;
GRANT ALL PRIVILEGES ON mingpans TO authenticated;
GRANT ALL PRIVILEGES ON analysis_reports TO authenticated;
GRANT ALL PRIVILEGES ON question_history TO authenticated;
GRANT ALL PRIVILEGES ON vip_orders TO authenticated;

-- 创建存储过程：处理VIP购买
CREATE OR REPLACE FUNCTION process_vip_purchase(
  user_id UUID,
  order_id UUID,
  product_name TEXT,
  duration_days INTEGER
) RETURNS BOOLEAN AS $$
DECLARE
  new_expire_date DATE;
  current_expire_date DATE;
  is_vip BOOLEAN;
BEGIN
  -- 获取用户当前VIP状态
  SELECT vip_expire_date, is_vip INTO current_expire_date, is_vip
  FROM users 
  WHERE id = user_id;

  -- 计算新的过期日期
  IF current_expire_date IS NULL OR current_expire_date < CURRENT_DATE THEN
    -- 如果当前没有VIP或已过期，从当前日期开始计算
    new_expire_date := CURRENT_DATE + duration_days;
  ELSE
    -- 如果当前VIP有效，在当前过期日期基础上延长
    new_expire_date := current_expire_date + duration_days;
  END IF;

  -- 更新用户VIP状态
  UPDATE users 
  SET 
    is_vip = true,
    vip_expire_date = new_expire_date
  WHERE id = user_id;

  -- 更新订单状态
  UPDATE vip_orders 
  SET 
    status = 'paid',
    paid_at = NOW()
  WHERE id = order_id;

  RETURN TRUE;
EXCEPTION
  WHEN OTHERS THEN
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql;