-- Update test appointments with various workflow statuses
UPDATE appointments SET 
  workflow_status = 'awaiting_lawyer_response',
  deposit_paid_at = NOW() - INTERVAL '1 day',
  lawyer_response_deadline = NOW() + INTERVAL '1 day'
WHERE id = '81c30752-d58d-46d5-a9eb-eb40932a00f2';

UPDATE appointments SET 
  workflow_status = 'awaiting_remaining_payment',
  deposit_paid_at = NOW() - INTERVAL '3 days',
  remaining_payment_deadline = NOW() + INTERVAL '2 days'
WHERE id = 'f15c5ee0-8ab5-43b3-81ac-d79735aa886f';

UPDATE appointments SET 
  workflow_status = 'awaiting_documents',
  deposit_paid_at = NOW() - INTERVAL '5 days',
  document_upload_deadline = NOW() + INTERVAL '3 days'
WHERE id = '5bf07947-6cde-4ea1-9b03-3d2c2e56b4a4';

UPDATE appointments SET 
  workflow_status = 'awaiting_admin_approval',
  deposit_paid_at = NOW() - INTERVAL '7 days',
  admin_approval_deadline = NOW() + INTERVAL '2 days'
WHERE id = 'a8fec484-f171-4b9e-9eda-b30d7b97cd47';

UPDATE appointments SET 
  workflow_status = 'completed'
WHERE id = 'ba4addd0-ecb3-4eb3-8051-5e04d6a8c6de';

-- Insert workflow history for test data
INSERT INTO appointment_workflow_history (appointment_id, from_status, to_status, action, action_by)
VALUES 
  ('81c30752-d58d-46d5-a9eb-eb40932a00f2', 'deposit_pending', 'awaiting_lawyer_response', 'deposit_paid', 'client'),
  ('f15c5ee0-8ab5-43b3-81ac-d79735aa886f', 'deposit_pending', 'awaiting_lawyer_response', 'deposit_paid', 'client'),
  ('f15c5ee0-8ab5-43b3-81ac-d79735aa886f', 'awaiting_lawyer_response', 'awaiting_remaining_payment', 'lawyer_accepted', 'lawyer'),
  ('5bf07947-6cde-4ea1-9b03-3d2c2e56b4a4', 'deposit_pending', 'awaiting_lawyer_response', 'deposit_paid', 'client'),
  ('5bf07947-6cde-4ea1-9b03-3d2c2e56b4a4', 'awaiting_lawyer_response', 'awaiting_remaining_payment', 'lawyer_accepted', 'lawyer'),
  ('5bf07947-6cde-4ea1-9b03-3d2c2e56b4a4', 'awaiting_remaining_payment', 'awaiting_documents', 'remaining_paid', 'client'),
  ('a8fec484-f171-4b9e-9eda-b30d7b97cd47', 'deposit_pending', 'awaiting_lawyer_response', 'deposit_paid', 'client'),
  ('a8fec484-f171-4b9e-9eda-b30d7b97cd47', 'awaiting_lawyer_response', 'awaiting_remaining_payment', 'lawyer_accepted', 'lawyer'),
  ('a8fec484-f171-4b9e-9eda-b30d7b97cd47', 'awaiting_remaining_payment', 'awaiting_documents', 'remaining_paid', 'client'),
  ('a8fec484-f171-4b9e-9eda-b30d7b97cd47', 'awaiting_documents', 'awaiting_admin_approval', 'documents_uploaded', 'lawyer'),
  ('ba4addd0-ecb3-4eb3-8051-5e04d6a8c6de', 'deposit_pending', 'awaiting_lawyer_response', 'deposit_paid', 'client'),
  ('ba4addd0-ecb3-4eb3-8051-5e04d6a8c6de', 'awaiting_lawyer_response', 'awaiting_remaining_payment', 'lawyer_accepted', 'lawyer'),
  ('ba4addd0-ecb3-4eb3-8051-5e04d6a8c6de', 'awaiting_remaining_payment', 'awaiting_documents', 'remaining_paid', 'client'),
  ('ba4addd0-ecb3-4eb3-8051-5e04d6a8c6de', 'awaiting_documents', 'awaiting_admin_approval', 'documents_uploaded', 'lawyer'),
  ('ba4addd0-ecb3-4eb3-8051-5e04d6a8c6de', 'awaiting_admin_approval', 'completed', 'admin_approved', 'admin')
ON CONFLICT DO NOTHING;