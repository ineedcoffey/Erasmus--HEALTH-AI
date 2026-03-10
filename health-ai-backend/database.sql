-- UUID oluşturabilmek için gerekli eklenti
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS Table
CREATE TABLE users (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL, -- 'engineer', 'healthcare', 'admin'
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. POSTS Table
CREATE TABLE posts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    domain VARCHAR(100) NOT NULL,
    expertise VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    stage VARCHAR(100) NOT NULL,
    status VARCHAR(50) DEFAULT 'draft', -- 'draft', 'active', 'meeting_scheduled', 'closed', 'expired'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. MEETING_REQUESTS Table
CREATE TABLE meeting_requests (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    requester_id UUID REFERENCES users(id) ON DELETE CASCADE,
    nda_accepted BOOLEAN NOT NULL DEFAULT FALSE,
    proposed_times TEXT NOT NULL, -- JSON veya Text olarak tutulabilir
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'accepted', 'declined'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. ACTIVITY_LOGS Table (Audit Trail için)
CREATE TABLE activity_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    action_type VARCHAR(100) NOT NULL, -- 'login', 'post_create', 'meeting_request' vs.
    target_entity VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);