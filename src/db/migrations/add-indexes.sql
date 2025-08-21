-- Create indexes for better search performance on large datasets
CREATE INDEX IF NOT EXISTS idx_advocates_first_name ON advocates USING btree (first_name);
CREATE INDEX IF NOT EXISTS idx_advocates_last_name ON advocates USING btree (last_name);
CREATE INDEX IF NOT EXISTS idx_advocates_city ON advocates USING btree (city);
CREATE INDEX IF NOT EXISTS idx_advocates_degree ON advocates USING btree (degree);
CREATE INDEX IF NOT EXISTS idx_advocates_specialties ON advocates USING gin (payload);

-- Create composite index for common search patterns
CREATE INDEX IF NOT EXISTS idx_advocates_search ON advocates USING btree (first_name, last_name, city);

-- Create text search index for full-text search capabilities
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX IF NOT EXISTS idx_advocates_first_name_trgm ON advocates USING gin (first_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_advocates_last_name_trgm ON advocates USING gin (last_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_advocates_city_trgm ON advocates USING gin (city gin_trgm_ops);