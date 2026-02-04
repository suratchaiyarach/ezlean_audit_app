-- Production Line Audit System - Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table 1: Factories
CREATE TABLE factories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    factory_code TEXT NOT NULL UNIQUE CHECK (factory_code IN ('G1', 'G2', 'G3', 'G4', 'TRM', 'EA')),
    factory_name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table 2: Production Lines
CREATE TABLE production_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    factory_id UUID NOT NULL REFERENCES factories(id) ON DELETE CASCADE,
    line_name TEXT NOT NULL,
    line_type TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table 3: Audit Sessions
CREATE TABLE audit_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    line_id UUID NOT NULL REFERENCES production_lines(id) ON DELETE CASCADE,
    auditor_name TEXT NOT NULL,
    audit_date DATE NOT NULL,
    shift TEXT NOT NULL CHECK (shift IN ('morning', 'afternoon', 'night')),
    status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed')),
    total_score NUMERIC DEFAULT 0,
    percentage NUMERIC DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table 4: Audit Categories
CREATE TABLE audit_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code TEXT NOT NULL UNIQUE CHECK (code IN ('A', 'B', 'C', 'D')),
    name_th TEXT NOT NULL,
    name_en TEXT NOT NULL,
    description TEXT,
    "order" INTEGER NOT NULL
);

-- Table 5: Audit Items
CREATE TABLE audit_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID NOT NULL REFERENCES audit_categories(id) ON DELETE CASCADE,
    item_number INTEGER NOT NULL,
    description TEXT NOT NULL,
    criteria TEXT NOT NULL,
    method TEXT NOT NULL,
    "order" INTEGER NOT NULL
);

-- Table 6: Audit Responses
CREATE TABLE audit_responses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES audit_sessions(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES audit_items(id) ON DELETE CASCADE,
    score INTEGER NOT NULL CHECK (score IN (0, 1, 2)),
    note TEXT,
    photo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(session_id, item_id)
);

-- Create indexes for better query performance
CREATE INDEX idx_production_lines_factory_id ON production_lines(factory_id);
CREATE INDEX idx_audit_sessions_line_id ON audit_sessions(line_id);
CREATE INDEX idx_audit_sessions_audit_date ON audit_sessions(audit_date);
CREATE INDEX idx_audit_sessions_status ON audit_sessions(status);
CREATE INDEX idx_audit_items_category_id ON audit_items(category_id);
CREATE INDEX idx_audit_responses_session_id ON audit_responses(session_id);
CREATE INDEX idx_audit_responses_item_id ON audit_responses(item_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add trigger to audit_sessions
CREATE TRIGGER update_audit_sessions_updated_at
    BEFORE UPDATE ON audit_sessions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Insert Audit Categories
INSERT INTO audit_categories (code, name_th, name_en, description, "order") VALUES
('A', 'Input (การเตรียมความพร้อม)', 'Input (Preparation & Setup)', 'การเตรียมความพร้อมก่อนการผลิต', 1),
('B', 'Process (การดำเนินการ)', 'Process (Process Standardization)', 'การปฏิบัติตามมาตรฐานกระบวนการ', 2),
('C', 'Output (ผลลัพธ์)', 'Output (Performance)', 'ผลการดำเนินงานและประสิทธิภาพ', 3),
('D', 'Action (การวิเคราะห์และปรับปรุง)', 'Action (Analysis & Improvement)', 'การวิเคราะห์และแผนการปรับปรุง', 4);

-- Insert Audit Items for Category A (Input)
INSERT INTO audit_items (category_id, item_number, description, criteria, method, "order")
SELECT id, 1, 'แผนผลิตสอดคล้องกับSkill line', 'ตรง/ไม่ตรง', 'ตรวจจากVisual', 1
FROM audit_categories WHERE code = 'A'
UNION ALL
SELECT id, 2, 'เตรียมBullet2&3', 'LBR≥ 90%', 'ระบบNiSE', 2
FROM audit_categories WHERE code = 'A'
UNION ALL
SELECT id, 3, 'set up machine 100%', 'ทำ/ไม่ทำ', 'Checklist QCO', 3
FROM audit_categories WHERE code = 'A'
UNION ALL
SELECT id, 4, 'สอนงาน100% ในขั้นตอนCTQ', 'ทำ/ไม่ทำ', 'Checklist QCO', 4
FROM audit_categories WHERE code = 'A'
UNION ALL
SELECT id, 5, 'มี Jumper inline 5%, center 2.5%', 'มี/ไม่มี', 'มีพนักงานทดแทน', 5
FROM audit_categories WHERE code = 'A'
UNION ALL
SELECT id, 6, 'จักรสำรองพร้อมใช้งาน', 'มี/ไม่มี', 'มีCheck list และเครื่องจักร', 6
FROM audit_categories WHERE code = 'A'
UNION ALL
SELECT id, 7, 'Visual Control ครบถ้วน', 'มี/ไม่มี', 'ต้องมีครบ', 7
FROM audit_categories WHERE code = 'A'
UNION ALL
SELECT id, 8, 'มีwip sm3 สำหรับso 1 วัน', 'มี/ไม่มี', 'dashboard', 8
FROM audit_categories WHERE code = 'A';

-- Insert Audit Items for Category B (Process)
INSERT INTO audit_items (category_id, item_number, description, criteria, method, "order")
SELECT id, 1, 'สื่อสารเป้าหมายประจำวัน', 'Morning meeting', 'สอบถามพนักงาน', 1
FROM audit_categories WHERE code = 'B'
UNION ALL
SELECT id, 2, 'กำหนดTarget สอดคล้อง Line balance', 'ทำ/ไม่ทำ', 'วัดจาก Output', 2
FROM audit_categories WHERE code = 'B'
UNION ALL
SELECT id, 3, 'กำหนด Alarm ถูกต้อง', 'ทำ/ไม่ทำ', 'Alarm ≥ -3% Takt time', 3
FROM audit_categories WHERE code = 'B'
UNION ALL
SELECT id, 4, 'ไม่มีตะกร้าว่างในกระบวนการ', 'มี/ไม่มี', 'Main process ไม่มีตะกร้าว่าง', 4
FROM audit_categories WHERE code = 'B'
UNION ALL
SELECT id, 5, 'จำนวนชิ้นงานในตะกร้าเหมาะสม', 'ทำ/ไม่ทำ', '1-5ตัว ตรงกับระบบ', 5
FROM audit_categories WHERE code = 'B'
UNION ALL
SELECT id, 6, 'พนักงานเย็บงานถูกต้อง CTQ', 'ถูกต้อง/ไม่ถูกต้อง', 'QA inline >95%', 6
FROM audit_categories WHERE code = 'B'
UNION ALL
SELECT id, 7, 'แก้ไขปัญหารวดเร็ว', 'Down time ≤5นาที', 'Andon/พื้นที่จริง', 7
FROM audit_categories WHERE code = 'B'
UNION ALL
SELECT id, 8, 'ใช้ 5 Step ปรับปรุง balance line', 'ใช้/ไม่ใช้ และ LBR≥90%', 'easy lean, NiSE', 8
FROM audit_categories WHERE code = 'B'
UNION ALL
SELECT id, 9, 'มีแผนปรับปรุง Alarm time', 'มี/ไม่มี', 'data', 9
FROM audit_categories WHERE code = 'B';

-- Insert Audit Items for Category C (Output)
INSERT INTO audit_items (category_id, item_number, description, criteria, method, "order")
SELECT id, 1, '%Efficiency ตามเป้าหมาย', 'Achieve/Not Achieve', 'Efficiency ≥80%', 1
FROM audit_categories WHERE code = 'C'
UNION ALL
SELECT id, 2, 'GAP QCO', 'Achieve/Not Achieve', 'GAP ≤40 นาที', 2
FROM audit_categories WHERE code = 'C'
UNION ALL
SELECT id, 3, 'Efficiency 3 Day(QCO)', 'Achieve/Not Achieve', 'New 55%, Repeat 65%', 3
FROM audit_categories WHERE code = 'C'
UNION ALL
SELECT id, 4, 'Quality rate', 'Achieve/Not Achieve', 'end line >95%', 4
FROM audit_categories WHERE code = 'C';

-- Insert Audit Items for Category D (Action)
INSERT INTO audit_items (category_id, item_number, description, criteria, method, "order")
SELECT id, 1, 'บันทึกวิเคราะห์ปัญหารายวัน', 'มี/ไม่มี', 'report', 1
FROM audit_categories WHERE code = 'D'
UNION ALL
SELECT id, 2, 'แก้ไขปัญหา Root Cause', 'ใช้/ไม่ใช้', 'Why Why/Fishbone', 2
FROM audit_categories WHERE code = 'D'
UNION ALL
SELECT id, 3, 'แผนปรับปรุงระยะสั้น-ยาว', 'มี/ไม่มี', 'report Gamba', 3
FROM audit_categories WHERE code = 'D'
UNION ALL
SELECT id, 4, 'มีKaizen', 'มี/ไม่มี', 'report', 4
FROM audit_categories WHERE code = 'D';

-- Insert Factories
INSERT INTO factories (factory_code, factory_name) VALUES
('G1', 'โรงงาน G1'),
('G2', 'โรงงาน G2'),
('G3', 'โรงงาน G3'),
('G4', 'โรงงาน G4'),
('TRM', 'โรงงาน TRM'),
('EA', 'โรงงาน EA');

-- Insert sample production lines (optional - for testing)
-- You can add your actual production lines here
INSERT INTO production_lines (factory_id, line_name, line_type)
SELECT id, 'Line 01', 'Sewing' FROM factories WHERE factory_code = 'G1'
UNION ALL
SELECT id, 'Line 02', 'Sewing' FROM factories WHERE factory_code = 'G1'
UNION ALL
SELECT id, 'Line 03', 'Assembly' FROM factories WHERE factory_code = 'G1'
UNION ALL
SELECT id, 'Line 01', 'Sewing' FROM factories WHERE factory_code = 'G2'
UNION ALL
SELECT id, 'Line 02', 'Finishing' FROM factories WHERE factory_code = 'G2'
UNION ALL
SELECT id, 'Line 01', 'Sewing' FROM factories WHERE factory_code = 'G3'
UNION ALL
SELECT id, 'Line 01', 'Assembly' FROM factories WHERE factory_code = 'G4'
UNION ALL
SELECT id, 'Line 01', 'Sewing' FROM factories WHERE factory_code = 'TRM'
UNION ALL
SELECT id, 'Line 01', 'Finishing' FROM factories WHERE factory_code = 'EA';

-- Enable Row Level Security (optional - for production)
ALTER TABLE factories ENABLE ROW LEVEL SECURITY;
ALTER TABLE production_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_responses ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (adjust based on your security needs)
CREATE POLICY "Enable read access for all users" ON factories FOR SELECT USING (true);
CREATE POLICY "Enable insert access for all users" ON factories FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update access for all users" ON factories FOR UPDATE USING (true);

CREATE POLICY "Enable read access for all users" ON production_lines FOR SELECT USING (true);
CREATE POLICY "Enable insert access for all users" ON production_lines FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update access for all users" ON production_lines FOR UPDATE USING (true);

CREATE POLICY "Enable read access for all users" ON audit_sessions FOR SELECT USING (true);
CREATE POLICY "Enable insert access for all users" ON audit_sessions FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update access for all users" ON audit_sessions FOR UPDATE USING (true);
CREATE POLICY "Enable delete access for all users" ON audit_sessions FOR DELETE USING (true);

CREATE POLICY "Enable read access for all users" ON audit_categories FOR SELECT USING (true);

CREATE POLICY "Enable read access for all users" ON audit_items FOR SELECT USING (true);

CREATE POLICY "Enable read access for all users" ON audit_responses FOR SELECT USING (true);
CREATE POLICY "Enable insert access for all users" ON audit_responses FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update access for all users" ON audit_responses FOR UPDATE USING (true);
CREATE POLICY "Enable delete access for all users" ON audit_responses FOR DELETE USING (true);
