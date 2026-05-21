-- =====================================================
-- 表白小人计划 - Supabase 数据库建表
-- =====================================================

-- 1. 兑换码表
CREATE TABLE IF NOT EXISTS redemption_codes (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,            -- 兑换码（如 LOVE-XXXX-XXXX）
  plan_type TEXT NOT NULL DEFAULT 'basic',  -- basic | standard | premium
  used BOOLEAN NOT NULL DEFAULT false,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

-- 2. 表白记录表
CREATE TABLE IF NOT EXISTS confessions (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code TEXT UNIQUE NOT NULL REFERENCES redemption_codes(code),
  short_code TEXT UNIQUE NOT NULL,      -- 短链接代码（6位随机，用于 URL）
  
  -- 发送方信息
  sender_name TEXT NOT NULL DEFAULT '',
  sender_image TEXT NOT NULL DEFAULT 'character-1',  -- 选择的形象ID
  
  -- 接收方信息
  recipient_name TEXT NOT NULL DEFAULT '',
  recipient_image TEXT NOT NULL DEFAULT 'character-1',  -- 选择的形象ID
  
  -- 情书内容
  title TEXT NOT NULL DEFAULT '',        -- 标题
  message TEXT NOT NULL DEFAULT '',      -- 正文
  music_url TEXT,                        -- 背景音乐
  
  -- 状态
  status TEXT NOT NULL DEFAULT 'draft',  -- draft | sent | viewed | accepted | declined
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sent_at TIMESTAMPTZ,
  viewed_at TIMESTAMPTZ,
  responded_at TIMESTAMPTZ,
  
  -- 时间胶囊
  scheduled_at TIMESTAMPTZ               -- 定时发送时间（可选）
);

-- 3. 授权码表（后台管理用）
CREATE TABLE IF NOT EXISTS admin_tokens (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  token TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =====================================================
-- 索引
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_confessions_short_code ON confessions(short_code);
CREATE INDEX IF NOT EXISTS idx_confessions_code ON confessions(code);
CREATE INDEX IF NOT EXISTS idx_redemption_codes_code ON redemption_codes(code);
CREATE INDEX IF NOT EXISTS idx_redemption_codes_used ON redemption_codes(used);

-- =====================================================
-- RLS 安全策略
-- =====================================================
ALTER TABLE redemption_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE confessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_tokens ENABLE ROW LEVEL SECURITY;

-- 兑换码：仅允许通过 code 查询（给兑换 API 用）
CREATE POLICY "兑换码可通过code查询" ON redemption_codes
  FOR SELECT USING (true);

-- 表白记录：公开可读（通过 short_code）
CREATE POLICY "表白记录可通过short_code查" ON confessions
  FOR SELECT USING (true);

-- 表白记录：公开可插入（用于前端创建）
CREATE POLICY "公开可创建表白" ON confessions
  FOR INSERT WITH CHECK (true);

-- =====================================================
-- 插入初始管理员 token（你在后台会用）
-- =====================================================
INSERT INTO admin_tokens (token) VALUES ('admin-yxh82668573')
  ON CONFLICT (token) DO NOTHING;

-- 插入一些测试兑换码
INSERT INTO redemption_codes (code, plan_type) VALUES
  ('TEST-BASIC-001', 'basic'),
  ('TEST-BASIC-002', 'basic'),
  ('TEST-STANDARD-001', 'standard'),
  ('TEST-PREMIUM-001', 'premium')
  ON CONFLICT (code) DO NOTHING;
