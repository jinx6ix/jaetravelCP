-- Create trips table for storing trip plan data
CREATE TABLE IF NOT EXISTS trips (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  car VARCHAR(255) NOT NULL,
  date DATE NOT NULL,
  place VARCHAR(255) NOT NULL,
  tour_type VARCHAR(100) NOT NULL,
  cost DECIMAL(10, 2),
  duration VARCHAR(100),
  passengers INTEGER,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on date for faster queries
CREATE INDEX IF NOT EXISTS idx_trips_date ON trips(date);

-- Enable RLS (Row Level Security) if needed for future multi-user support
ALTER TABLE trips ENABLE ROW LEVEL SECURITY;
