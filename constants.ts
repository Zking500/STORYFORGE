
export const PLAYER_COLORS = [
  '#f43f5e', // rose
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#10b981', // emerald
  '#f59e0b', // amber
  '#ec4899', // pink
  '#3b82f6', // blue
  '#f97316', // orange
];

export const generateRoomCode = () => {
  return Math.random().toString(36).substring(2, 6).toUpperCase();
};

export const getRandomColor = () => {
  return PLAYER_COLORS[Math.floor(Math.random() * PLAYER_COLORS.length)];
};
