-- Seed sample data for case management system

-- Insert sample cases
INSERT INTO cases (case_id, title, description, status, priority, officer_assigned, case_type) VALUES
('CASE-001', 'Robbery at Downtown Bank', 'Armed robbery reported at First National Bank downtown. Suspects fled scene heading north.', 'under_investigation', 'critical', 'Officer John Smith', 'robbery'),
('CASE-002', 'Missing Person Report - Jane Doe', 'Female, age 34, last seen at Central Park on March 15th. Family very concerned.', 'open', 'high', 'Officer Sarah Johnson', 'missing_person'),
('CASE-003', 'Vehicle Theft Ring Investigation', 'Pattern of luxury car thefts in north district. 5 vehicles stolen in past month.', 'under_investigation', 'high', 'Detective Mike Chen', 'theft'),
('CASE-004', 'Counterfeit Document Network', 'Investigation into fake ID and document production ring.', 'open', 'medium', 'Officer Emma Wilson', 'fraud'),
('CASE-005', 'Traffic Violation - Hit and Run', 'Hit and run incident at 5th and Main. Vehicle fled scene.', 'closed', 'medium', 'Officer David Brown', 'traffic');

-- Get case IDs for reference
DO $$
DECLARE
  case1_id UUID;
  case2_id UUID;
  case3_id UUID;
  case4_id UUID;
  case5_id UUID;
BEGIN
  SELECT id INTO case1_id FROM cases WHERE case_id = 'CASE-001';
  SELECT id INTO case2_id FROM cases WHERE case_id = 'CASE-002';
  SELECT id INTO case3_id FROM cases WHERE case_id = 'CASE-003';
  SELECT id INTO case4_id FROM cases WHERE case_id = 'CASE-004';
  SELECT id INTO case5_id FROM cases WHERE case_id = 'CASE-005';

  -- Insert evidence for cases
  INSERT INTO evidence (case_id, evidence_type, description, location, chain_of_custody, processed_status) VALUES
  (case1_id, 'video', 'Security camera footage from bank exterior', 'Evidence Room 301', 'Collected 3/18/2026 by Officer Smith', 'completed'),
  (case1_id, 'forensic', 'Fingerprints from getaway vehicle', 'Lab Analysis', 'Collected 3/18/2026, Analyzed 3/19/2026', 'completed'),
  (case2_id, 'document', 'Missing persons poster and last known location details', 'Case File', 'Created 3/15/2026', 'completed'),
  (case3_id, 'gps_data', 'Satellite tracking data from suspect vehicles', 'Digital Archive', 'Collected continuously', 'processing'),
  (case4_id, 'physical', 'Seized counterfeit documents', 'Evidence Vault', 'Collected 3/12/2026', 'pending'),
  (case5_id, 'photo', 'Scene photographs and vehicle damage assessment', 'Evidence Room 201', 'Collected 3/10/2026', 'completed');

  -- Insert alerts
  INSERT INTO alerts (case_id, alert_type, severity, message, action_recommended) VALUES
  (case1_id, 'pattern_match', 'critical', 'Suspect vehicle matches 3 other robberies in the region', 'Cross-reference with vehicle theft database and expand search radius'),
  (case1_id, 'unusual_activity', 'high', 'Unusual financial transactions detected at suspect locations', 'Monitor bank accounts and flag suspicious transfers'),
  (case2_id, 'lead_generated', 'high', 'Recent sighting reported 2 miles from last known location', 'Dispatch patrol units to grid search area'),
  (case3_id, 'pattern_match', 'critical', 'Vehicle theft pattern matches MO from 2-year-old cold case', 'Review cold case files and interview previous suspects'),
  (case4_id, 'critical_evidence', 'high', 'Documents match specifications from organized crime network', 'Escalate to federal authorities and organized crime task force'),
  (case5_id, 'resolved', 'medium', 'Suspect vehicle identified and located at repair shop', 'No further action required');

  -- Insert case patterns
  INSERT INTO case_patterns (pattern_type, case_ids, confidence_score, description) VALUES
  ('organized_crime_link', ('[' || to_json(case3_id::text) || ',' || to_json(case4_id::text) || ']')::jsonb, 0.82, 'Potential organized crime network involvement in both cases'),
  ('geographic_cluster', ('[' || to_json(case1_id::text) || ',' || to_json(case3_id::text) || ']')::jsonb, 0.76, 'High crime activity cluster in north district');
END $$;
