-- Enable realtime for case_listings and case_applications
ALTER PUBLICATION supabase_realtime ADD TABLE case_listings;
ALTER PUBLICATION supabase_realtime ADD TABLE case_applications;