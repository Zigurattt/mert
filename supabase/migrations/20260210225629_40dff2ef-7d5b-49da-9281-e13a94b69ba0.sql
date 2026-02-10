-- Insert test meetings for Mustafa Güzel lawyer with various clients
-- Future meeting - tomorrow
INSERT INTO meetings (appointment_id, lawyer_id, client_id, meeting_type, room_id, join_url, start_at, open_at, status)
VALUES 
  ('f6666666-6666-6666-6666-666666666666', '677b6c79-5902-4b77-be75-c8a634dab23e', 'e5333bcc-0a3c-4b11-a046-d9258b88f8e7', 'danismanlik', 'Avukatimdan-MustafaGuzel-112233', 'https://meet.jit.si/Avukatimdan-MustafaGuzel-112233#config.startWithAudioMuted=true&config.startWithVideoMuted=true', '2026-02-12T10:00:00+03:00', '2026-02-12T09:57:00+03:00', 'scheduled'),
  -- Future meeting with Ahmet Yılmaz
  ('f5555555-5555-5555-5555-555555555555', '677b6c79-5902-4b77-be75-c8a634dab23e', 'e5333bcc-0a3c-4b11-a046-d9258b88f8e7', 'dava', 'Avukatimdan-MustafaGuzel-445566', 'https://meet.jit.si/Avukatimdan-MustafaGuzel-445566#config.startWithAudioMuted=true&config.startWithVideoMuted=true', '2026-02-15T14:00:00+03:00', '2026-02-15T13:57:00+03:00', 'scheduled'),
  -- Past completed meeting
  ('f8888888-8888-8888-8888-888888888888', '677b6c79-5902-4b77-be75-c8a634dab23e', 'e5333bcc-0a3c-4b11-a046-d9258b88f8e7', 'danismanlik', 'Avukatimdan-MustafaGuzel-778899', 'https://meet.jit.si/Avukatimdan-MustafaGuzel-778899', '2026-01-18T10:00:00+03:00', '2026-01-18T09:57:00+03:00', 'ended')
ON CONFLICT DO NOTHING;