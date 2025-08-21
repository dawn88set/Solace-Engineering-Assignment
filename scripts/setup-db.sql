-- Create the advocates table
CREATE TABLE IF NOT EXISTS advocates (
  id SERIAL PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  city TEXT NOT NULL,
  degree TEXT NOT NULL,
  payload JSONB DEFAULT '[]'::jsonb NOT NULL,
  years_of_experience INTEGER NOT NULL,
  phone_number BIGINT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Clear existing data
DELETE FROM advocates;

-- Insert 20 advocate records
INSERT INTO advocates (first_name, last_name, city, degree, payload, years_of_experience, phone_number) VALUES
('John', 'Doe', 'New York', 'MD', '["General Mental Health", "Anxiety", "Depression"]', 10, 5551234567),
('Jane', 'Smith', 'Los Angeles', 'PhD', '["Trauma & PTSD", "Relationship Issues"]', 8, 5559876543),
('Alice', 'Johnson', 'Chicago', 'MSW', '["Substance use/abuse", "Life coaching"]', 5, 5554567890),
('Michael', 'Brown', 'Houston', 'MD', '["Bipolar", "Medication/Prescribing"]', 12, 5556543210),
('Emily', 'Davis', 'Phoenix', 'PhD', '["Women''s issues", "Post-partum"]', 7, 5553210987),
('Chris', 'Martinez', 'Philadelphia', 'MSW', '["LGBTQ", "Men''s issues"]', 9, 5557890123),
('Jessica', 'Taylor', 'San Antonio', 'MD', '["Pediatrics", "ADHD"]', 6, 5556789012),
('David', 'Anderson', 'San Diego', 'PsyD', '["Personality disorders", "Personal growth"]', 11, 5558901234),
('Sarah', 'Thomas', 'Dallas', 'LCSW', '["Domestic abuse", "Trauma & PTSD"]', 4, 5552345678),
('Robert', 'Jackson', 'San Jose', 'PhD', '["Sleep issues", "Chronic pain"]', 13, 5553456789),
('Lisa', 'White', 'Austin', 'MD', '["Eating disorders", "Weight loss & nutrition"]', 8, 5554567812),
('Kevin', 'Harris', 'Jacksonville', 'MSW', '["Suicide History/Attempts", "Crisis counseling"]', 7, 5555678901),
('Maria', 'Clark', 'Fort Worth', 'PsyD', '["Obsessive-compulsive disorders", "Anxiety"]', 9, 5556781234),
('James', 'Rodriguez', 'Columbus', 'MD', '["Schizophrenia", "Psychotic disorders"]', 15, 5557812345),
('Amanda', 'Lewis', 'Charlotte', 'LMFT', '["Relationship Issues", "Couples therapy"]', 6, 5558123456),
('Daniel', 'Lee', 'San Francisco', 'PhD', '["Learning disorders", "Neuropsychological testing"]', 10, 5559234567),
('Michelle', 'Walker', 'Indianapolis', 'MSW', '["Diabetic Diet", "Nutrition coaching"]', 5, 5551345678),
('Brian', 'Hall', 'Seattle', 'MD', '["General Mental Health", "Stress management"]', 11, 5552456789),
('Karen', 'Allen', 'Denver', 'LPC', '["Career coaching", "Leadership coaching"]', 8, 5553567890),
('Steven', 'Young', 'Washington', 'PhD', '["Grief counseling", "Life transitions"]', 12, 5554678901);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_advocates_first_name ON advocates USING btree (first_name);
CREATE INDEX IF NOT EXISTS idx_advocates_last_name ON advocates USING btree (last_name);  
CREATE INDEX IF NOT EXISTS idx_advocates_city ON advocates USING btree (city);
CREATE INDEX IF NOT EXISTS idx_advocates_degree ON advocates USING btree (degree);
CREATE INDEX IF NOT EXISTS idx_advocates_specialties ON advocates USING gin (payload);

-- Show final count
SELECT 'Migration completed! Total advocates:' as status, COUNT(*) as count FROM advocates;