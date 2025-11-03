import {
  SubscribeMessage,
  WebSocketGateway,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketServer,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { CreateMessageDto } from '../dto/create-message.dto';
import { UsePipes, ValidationPipe } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Chat')
@WebSocketGateway({
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
})
export class ChatGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;

  constructor(private readonly chatService: ChatService) {}

  afterInit(server: Server) {
    console.log('WebSocket Gateway initialized');
  }

  async handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
    // Update online users list
    await this.updateOnlineUsers();
  }

  async handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    // Update online users list
    await this.updateOnlineUsers();
  }

  @SubscribeMessage('message')
  async handleEvent(
    @MessageBody() data: { event: string; data: any },
    @ConnectedSocket() client: Socket,
  ) {
    const { event, data: payload } = data;

    switch (event) {
      case 'joinRoom':
        await this.handleJoinRoom(payload, client);
        break;
      case 'message':
        await this.handleMessage(payload, client);
        break;
      case 'typing':
        await this.handleTyping(payload, client);
        break;
    }
  }

  async handleJoinRoom(room: string, client: Socket) {
    if (room) {
      client.join(room);
      client.emit('joinedRoom', room);
      const roomMessages = await this.chatService.findByRoom(room);
      client.emit('roomHistory', roomMessages);
    }
  }

  @UsePipes(new ValidationPipe())
  async handleMessage(createMessageDto: CreateMessageDto, client: Socket) {
    if (!createMessageDto.roomId) {
      createMessageDto.roomId = 'default';
    }

    const message = await this.chatService.createMessage(createMessageDto);

    this.server.to(createMessageDto.roomId).emit('message', message);

    return message;
  }

  async handleTyping(data: { room: string; username: string; isTyping: boolean }, client: Socket) {
    if (data.room) {
      client.to(data.room).emit('userTyping', {
        username: data.username,
        isTyping: data.isTyping,
      });
    }
  }

  private async updateOnlineUsers() {
    const onlineUsers = await this.chatService.getOnlineUsers();
    this.server.emit('onlineUsers', onlineUsers);
  }
}