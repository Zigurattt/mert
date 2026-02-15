-- Add remaining tables to realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE appointments;
ALTER PUBLICATION supabase_realtime ADD TABLE lawyer_availability;
ALTER PUBLICATION supabase_realtime ADD TABLE lawyer_case_files;
ALTER PUBLICATION supabase_realtime ADD TABLE case_file_steps;
ALTER PUBLICATION supabase_realtime ADD TABLE client_balances;
ALTER PUBLICATION supabase_realtime ADD TABLE bank_transfer_receipts;
ALTER PUBLICATION supabase_realtime ADD TABLE installment_payments;
ALTER PUBLICATION supabase_realtime ADD TABLE lawyer_payment_plans;