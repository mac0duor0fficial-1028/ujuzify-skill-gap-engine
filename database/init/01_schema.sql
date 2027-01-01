CREATE EXTENSION IF NOT EXISTS "pgcrypto";


DROP TABLE IF EXISTS job_postings;

CREATE TABLE IF NOT EXISTS job_postings (
    job_id SERIAL PRIMARY KEY,
    source_name VARCHAR(50) NOT NULL DEFAULT 'BrighterMonday Kenya',
    source_url TEXT UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    company_name VARCHAR(150),
    career_track VARCHAR(100) NOT NULL,
    experience_level VARCHAR(80),
    work_type VARCHAR(80),
    responsibilities TEXT,
    qualifications TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_job_postings_track ON job_postings(career_track);


DROP TABLE IF EXISTS skills_taxonomy;

CREATE TABLE IF NOT EXISTS skills_taxonomy (
    skill_id SERIAL PRIMARY KEY,
    canonical_name VARCHAR(100) UNIQUE NOT NULL,
    category VARCHAR(50) NOT NULL,
    aliases JSONB NOT NULL DEFAULT '[]'::jsonb
);


DROP TABLE IF EXISTS job_skills;

CREATE TABLE IF NOT EXISTS job_skills (
    job_id INT REFERENCES job_postings(job_id) ON DELETE CASCADE,
    skill_id INT REFERENCES skills_taxonomy(skill_id) ON DELETE CASCADE,
    PRIMARY KEY (job_id, skill_id)
);


DROP TABLE IF EXISTS job_embeddings;

CREATE TABLE IF NOT EXISTS job_embeddings (
    job_id INT PRIMARY KEY REFERENCES job_postings(job_id) ON DELETE CASCADE,
    embedding FLOAT8[] NOT NULL
);


DROP TABLE IF EXISTS candidate_profiles;

CREATE TABLE IF NOT EXISTS candidate_profiles (
    candidate_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    top_track VARCHAR(100) NOT NULL,
    top_score NUMERIC(5,2) NOT NULL,
    fit_category VARCHAR(30) NOT NULL,
    extracted_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

