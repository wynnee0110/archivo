export type Reaction = {
  users: string[];
  count: number;
};

export type Message = {
  id?: string;
  text: string;
  senderId?: string;
  username?: string;
  timestamp?: number;
  photoURL?: string;
  reactions?: Record<string, Reaction>;
};
