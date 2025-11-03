export interface Message {
  _id?: string;
  userId: string;
  username: string;
  text: string;
  timestamp: Date;
  roomId?: string;
}