-- Seed Demo Data for AgriCare Cloud
-- Default demonstration region: Coimbatore, Tamil Nadu
-- Password for all seed users is: Password@123
-- SHA-256 Hash of "Password@123": ff7bd97b1a7789ddd2775122fd6817f3173672da9f802ceec57f284325bf589f

-- 1. Insert Seed Users
INSERT OR IGNORE INTO users (id, name, email, password_hash, role, phone, is_active) VALUES
('usr_admin_1', 'Dr. Sundaram Admin', 'admin@agricare.gov.in', 'ff7bd97b1a7789ddd2775122fd6817f3173672da9f802ceec57f284325bf589f', 'admin', '+91 94431 00001', 1),
('usr_expert_1', 'Dr. K. Radhakrishnan', 'expert1@tnau.ac.in', 'ff7bd97b1a7789ddd2775122fd6817f3173672da9f802ceec57f284325bf589f', 'expert', '+91 98422 11223', 1),
('usr_expert_2', 'Dr. Meenakshi S.', 'expert2@tnau.ac.in', 'ff7bd97b1a7789ddd2775122fd6817f3173672da9f802ceec57f284325bf589f', 'expert', '+91 97890 33445', 1),
('usr_farmer_1', 'M. Velusamy', 'farmer1@agricare.org', 'ff7bd97b1a7789ddd2775122fd6817f3173672da9f802ceec57f284325bf589f', 'farmer', '+91 94860 55667', 1),
('usr_farmer_2', 'S. Kavitha', 'farmer2@agricare.org', 'ff7bd97b1a7789ddd2775122fd6817f3173672da9f802ceec57f284325bf589f', 'farmer', '+91 94420 77889', 1);

-- 2. Insert Profiles
INSERT OR IGNORE INTO farmer_profiles (user_id, village, taluk, district, state, farm_size_acres, primary_crop) VALUES
('usr_farmer_1', 'Thondamuthur', 'Perur', 'Coimbatore', 'Tamil Nadu', 4.5, 'Banana (Grand Naine)'),
('usr_farmer_2', 'Pollachi South', 'Pollachi', 'Coimbatore', 'Tamil Nadu', 6.0, 'Coconut (Tall x Dwarf)');

INSERT OR IGNORE INTO expert_profiles (user_id, specialization, institution, qualification, years_experience) VALUES
('usr_expert_1', 'Plant Pathology & Mycology', 'Tamil Nadu Agricultural University (TNAU)', 'Ph.D. in Plant Pathology', 16),
('usr_expert_2', 'Agricultural Entomology & Integrated Pest Mgmt', 'TNAU Coimbatore', 'Ph.D. in Agricultural Entomology', 12);

-- 3. Crop Categories
INSERT OR IGNORE INTO crop_categories (id, name, description, icon) VALUES
('crop_cat_paddy', 'Paddy / Rice', 'Oryza sativa - Major cereal crop of Tamil Nadu', 'Sprout'),
('crop_cat_coconut', 'Coconut', 'Cocos nucifera - Vital plantation crop in Pollachi / Coimbatore', 'Palmtree'),
('crop_cat_banana', 'Banana', 'Musa acuminata - Prominent horticulture crop in Thondamuthur belt', 'Wheat'),
('crop_cat_tomato', 'Tomato', 'Solanum lycopersicum - Key vegetable crop across Kinathukadavu', 'Apple'),
('crop_cat_maize', 'Maize / Corn', 'Zea mays - Fodder and grain crop across Sulur block', 'Layers');

-- 4. Disease Reference Catalogue
INSERT OR IGNORE INTO disease_reference (id, crop_category_id, common_name, scientific_name, symptoms, organic_treatment, chemical_treatment, preventive_measures, severity_level) VALUES
('dis_1', 'crop_cat_banana', 'Sigatoka Leaf Spot', 'Pseudocercospora fijiensis', 'Spindle-shaped yellow-brown spots with grey centers and dark margins on mature leaves leading to premature leaf drying.', 'Spray 1% Bordeaux mixture or Pseudomonas fluorescens @ 10g/L', 'Propiconazole 25% EC @ 1ml/L or Carbendazim 50% WP @ 1g/L alternating with mineral oil', 'Ensure proper field drainage, maintain spacing, remove affected lower leaves and burn them.', 'High'),
('dis_2', 'crop_cat_banana', 'Panama Wilt (Fusarium Wilt)', 'Fusarium oxysporum f. sp. cubense', 'Yellowing of lower leaf margins progressing inward, splitting of pseudostem base, vascular discoloration inside stem.', 'Soil application of Trichoderma viride enriched in Farm Yard Manure @ 2.5 kg/acre', 'Drenching with Carbendazim 2g/L or bio-agent bio-fumigation (strictly avoid spread via tools)', 'Use tissue-cultured disease-free suckers, crop rotation with paddy, clean farm equipment.', 'Critical'),
('dis_3', 'crop_cat_coconut', 'Root (Wilt) Disease / Basal Stem Rot (Thanjavur Wilt)', 'Ganoderma lucidum', 'Bleeding patches of reddish brown exudate on stem base up to 1-2 meters, inner trunk decay, yellowing and wilting of crown.', 'Apply Neem cake @ 5kg/tree and Trichoderma harzianum @ 100g/tree along with organic manure', 'Root feeding with Hexaconazole @ 2ml in 100ml water at 3-month intervals, trunk injection', 'Dig isolation trenches around infected palms (1m deep, 30cm wide), avoid flood irrigation.', 'Critical'),
('dis_4', 'crop_cat_coconut', 'Rhinoceros Beetle Infestation', 'Oryctes rhinoceros', 'V-shaped cuts on fronds, geometric clipping of young opened leaves, holes with chewed fibers at petiole base.', 'Set up Rhinolure pheromone traps @ 2/acre, Metarhizium anisopliae @ 5x10^11 spores/m3 in manure pits', 'Apply 1:1 mixture of sand and Naphthalene balls (10.5g) or Chlorantraniliprole 0.4% GR in top leaf axils', 'Clean decaying coconut stumps, treat FYM compost pits with bio-control fungus.', 'Medium'),
('dis_5', 'crop_cat_paddy', 'Bacterial Leaf Blight (BLB)', 'Xanthomonas oryzae pv. oryzae', 'Water-soaked wavy lesions starting at leaf margins, turning yellow to straw-colored with bacterial ooze beads in morning.', 'Spray fresh cow dung slurry supernatant (20%) or Pseudomonas fluorescens @ 2g/L', 'Streptocycline @ 100mg + Copper oxychloride @ 1.25g per litre of water', 'Avoid excess nitrogenous fertilizers, balance with Potash, drain fields temporarily during outbreak.', 'High'),
('dis_6', 'crop_cat_tomato', 'Tomato Early Blight', 'Alternaria solani', 'Concentric dark target-board rings on older foliage, stem lesions, sunken dry rot at fruit calyx end.', 'Spray Panchagavya 3% or Neem oil 3% at 10-day intervals', 'Chlorothalonil 75% WP @ 2g/L or Mancozeb 75% WP @ 2.5g/L', 'Stake plants off soil, mulching, avoid overhead sprinkler irrigation, crop rotation.', 'Medium');

-- 5. Sample Disease Reports in Coimbatore
INSERT OR IGNORE INTO disease_reports (
    id, reference_no, farmer_id, assigned_expert_id, crop_name, crop_variety,
    village, district, state, gps_coordinates, symptoms_observed, affected_area_acres,
    severity, date_first_observed, weather_conditions, irrigation_type, fertilizer_used,
    additional_comments, status
) VALUES
(
    'rep_cbtr_001', 'REP-CBE-2026-001', 'usr_farmer_1', 'usr_expert_1', 'Banana', 'Grand Naine',
    'Thondamuthur', 'Coimbatore', 'Tamil Nadu', '10.9982, 76.8284',
    'Distinct brown spots with yellow halos spreading on middle whorl leaves. 30% leaf surface dry.', 1.5,
    'High', '2026-10-02', 'High humidity, intermittent monsoon showers', 'Drip Irrigation', 'Urea and Potash applied 10 days ago',
    'Observed rapid spread after recent rainfall. Need prompt advisory before harvest stage.', 'Advisory Provided'
),
(
    'rep_cbtr_002', 'REP-CBE-2026-002', 'usr_farmer_2', 'usr_expert_1', 'Coconut', 'Pollachi Tall',
    'Pollachi South', 'Coimbatore', 'Tamil Nadu', '10.6609, 77.0089',
    'Dark brown viscous fluid oozing from trunk base at 3 feet height. Lower fronds drooping and yellowing.', 2.0,
    'Critical', '2026-10-08', 'Warm and humid, cloudy', 'Basin / Canal', 'Coir pith compost and DAP',
    'Five surrounding trees show similar bleeding symptoms. Severe concern.', 'Under Review'
),
(
    'rep_cbtr_003', 'REP-CBE-2026-003', 'usr_farmer_1', NULL, 'Paddy', 'CO 51',
    'Alandurai', 'Coimbatore', 'Tamil Nadu', '10.9547, 76.7912',
    'Yellowish wavy margins on upper leaves with slight curling. Morning dew shows tiny amber droplets.', 0.8,
    'Medium', '2026-10-12', 'Misty mornings, warm afternoons', 'Flood Irrigation', 'Complex 17:17:17',
    'Just identified 2 days ago. Seeking preliminary assessment.', 'Submitted'
);

-- 6. Sample Attachments (demonstrating R2 metadata and SHA-256 verification)
INSERT OR IGNORE INTO report_attachments (
    id, report_id, uploader_id, file_name, file_size_bytes, mime_type,
    r2_object_key, sha256_checksum, integrity_verified
) VALUES
(
    'att_001', 'rep_cbtr_001', 'usr_farmer_1', 'banana_sigatoka_leaf_close.jpg', 245890, 'image/jpeg',
    'reports/rep_cbtr_001/banana_sigatoka_leaf_close.jpg',
    '6a2b8e390c37f198d022b7245b733b8a1c3f25e89a42d076d338f29ea156e99c', 1
),
(
    'att_002', 'rep_cbtr_002', 'usr_farmer_2', 'coconut_stem_bleeding_base.jpg', 389120, 'image/jpeg',
    'reports/rep_cbtr_002/coconut_stem_bleeding_base.jpg',
    '4c82b09a7d3f11e99214ab3e89bc556209a88e7f123498acbde12876fe4a9190', 1
);

-- 7. Sample Advisory Record by Expert
INSERT OR IGNORE INTO advisory_records (
    id, report_id, expert_id, probable_disease_pest, observed_symptoms, assessment_notes,
    recommended_practices, preventive_measures, safety_precautions, follow_up_date
) VALUES
(
    'adv_001', 'rep_cbtr_001', 'usr_expert_1',
    'Sigatoka Leaf Spot (Mycosphaerella musicola / Pseudocercospora fijiensis)',
    'Verified necrotic leaf lesions with distinct yellow halos characteristic of early Stage 4 Sigatoka.',
    'The disease has reached 30% foliar area. Timely intervention will prevent fruit bunch size reduction. Humidity from Thondamuthur hills accelerates spore germination.',
    '1. Spray Propiconazole 25% EC (Tilt) @ 1 ml/litre of water mixed with mineral oil (10ml/L).\n2. Alternatively apply Pseudomonas fluorescens liquid formulation @ 5ml/L as bio-fungicide.\n3. Ensure pruning of heavily spotted leaves and destroy them outside the grove.',
    'Maintain proper plantation aeration. Avoid excessive overhead wetting during evening hours. Ensure potassium balance in fertilizer schedule.',
    'Wear protective mask and gloves while spraying. Do not harvest bunches within 14 days of fungicide application.',
    '2026-10-25'
);

-- 8. Status History for the reports
INSERT OR IGNORE INTO report_status_history (id, report_id, changed_by_user_id, previous_status, new_status, remarks) VALUES
('hist_001', 'rep_cbtr_001', 'usr_farmer_1', NULL, 'Submitted', 'Report submitted by farmer.'),
('hist_002', 'rep_cbtr_001', 'usr_expert_1', 'Submitted', 'Under Review', 'Expert Dr. K. Radhakrishnan accepted review.'),
('hist_003', 'rep_cbtr_001', 'usr_expert_1', 'Under Review', 'Advisory Provided', 'Comprehensive management prescription issued.'),
('hist_004', 'rep_cbtr_002', 'usr_farmer_2', NULL, 'Submitted', 'Initial problem logged.'),
('hist_005', 'rep_cbtr_002', 'usr_expert_1', 'Submitted', 'Under Review', 'Assigned for pathological assessment.');

-- 9. In-app notifications
INSERT OR IGNORE INTO notifications (id, user_id, title, message, link_url, is_read) VALUES
('notif_001', 'usr_farmer_1', 'Advisory Issued for REP-CBE-2026-001', 'Dr. K. Radhakrishnan has provided a management advisory for your Banana crop.', '/reports/rep_cbtr_001', 0),
('notif_002', 'usr_farmer_2', 'Report Under Review', 'Your report REP-CBE-2026-002 for Coconut has been picked up by TNAU Expert.', '/reports/rep_cbtr_002', 1),
('notif_003', 'usr_expert_1', 'New Critical Report Assigned', 'Coconut wilt case REP-CBE-2026-002 from Pollachi requires urgent review.', '/expert/review/rep_cbtr_002', 0);

-- 10. Audit Log Sample Entries
INSERT OR IGNORE INTO audit_logs (id, actor_id, actor_email, actor_role, action, entity_type, entity_id, details) VALUES
('aud_001', 'usr_farmer_1', 'farmer1@agricare.org', 'farmer', 'CREATE_REPORT', 'disease_reports', 'rep_cbtr_001', 'Created report for Banana in Thondamuthur'),
('aud_002', 'usr_farmer_1', 'farmer1@agricare.org', 'farmer', 'UPLOAD_ATTACHMENT', 'report_attachments', 'att_001', 'Uploaded banana_sigatoka_leaf_close.jpg with SHA-256 integrity verification'),
('aud_003', 'usr_expert_1', 'expert1@tnau.ac.in', 'expert', 'ISSUE_ADVISORY', 'advisory_records', 'adv_001', 'Issued prescription for Sigatoka Leaf Spot on rep_cbtr_001');
