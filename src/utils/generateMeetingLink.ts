/**
 * Generate a unique room name for Jitsi Meet
 * Format: avukat_{lawyerId}_muvekkil_{clientId}_{timestamp}
 */
export const generateRoomName = (lawyerId: string, clientId: string): string => {
  const timestamp = Date.now();
  const shortLawyerId = lawyerId.substring(0, 8);
  const shortClientId = clientId.substring(0, 8);
  return `avukat_${shortLawyerId}_muvekkil_${shortClientId}_${timestamp}`;
};

/**
 * Generate the full Jitsi Meet URL
 */
export const generateMeetingUrl = (roomName: string): string => {
  return `https://meet.jit.si/${roomName}`;
};