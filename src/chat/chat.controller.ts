import { Controller, Get, Post, Body, Param, Delete, Query, UsePipes, ValidationPipe } from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateMessageDto } from '../dto/create-message.dto';
import { Message } from '../schemas/message.schema';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';

@ApiTags('Chat')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('messages')
  @ApiOperation({ summary: 'Create a new message' })
  @ApiResponse({ status: 201, description: 'Message created successfully.', type: Message })
  @ApiResponse({ status: 400, description: 'Invalid input data.' })
  @UsePipes(new ValidationPipe())
  async createMessage(@Body() createMessageDto: CreateMessageDto): Promise<Message> {
    return await this.chatService.createMessage(createMessageDto);
  }

  @Get('messages')
  @ApiOperation({ summary: 'Get all messages (last 100)' })
  @ApiResponse({ status: 200, description: 'Return all messages.', type: [Message] })
  async getAllMessages(): Promise<Message[]> {
    return await this.chatService.findAll();
  }

  @Get('rooms/:roomId/messages')
  @ApiOperation({ summary: 'Get messages for a specific room' })
  @ApiParam({ name: 'roomId', description: 'Room identifier' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Limit per page (default: 20)' })
  @ApiResponse({ status: 200, description: 'Return messages for the specified room.', type: [Message] })
  async getMessagesByRoom(
    @Param('roomId') roomId: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
  ): Promise<Message[]> {
    if (page < 1) page = 1;
    if (limit < 1 || limit > 100) limit = 20;
    
    return await this.chatService.getMessagesByRoomPaginated(roomId, page, limit);
  }

  @Get('users/:userId/messages')
  @ApiOperation({ summary: 'Get messages for a specific user' })
  @ApiParam({ name: 'userId', description: 'User identifier' })
  @ApiResponse({ status: 200, description: 'Return messages for the specified user.', type: [Message] })
  async getMessagesByUser(@Param('userId') userId: string): Promise<Message[]> {
    return await this.chatService.findByUser(userId);
  }

  @Get('online-users')
  @ApiOperation({ summary: 'Get all online users' })
  @ApiResponse({ 
    status: 200, 
    description: 'Return list of online users.',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'User ID' },
          username: { type: 'string', description: 'Username' },
        },
      },
    },
  })
  async getOnlineUsers() {
    return await this.chatService.getOnlineUsers();
  }

  @Delete('messages/:id')
  @ApiOperation({ summary: 'Delete a specific message' })
  @ApiParam({ name: 'id', description: 'Message ID' })
  @ApiResponse({ status: 200, description: 'Message deleted successfully.' })
  @ApiResponse({ status: 404, description: 'Message not found.' })
  async deleteMessage(@Param('id') id: string): Promise<{ success: boolean }> {
    const success = await this.chatService.deleteMessage(id);
    return { success };
  }

  @Delete('rooms/:roomId/messages')
  @ApiOperation({ summary: 'Delete all messages in a specific room' })
  @ApiParam({ name: 'roomId', description: 'Room identifier' })
  @ApiResponse({ status: 200, description: 'Messages in room deleted successfully.' })
  @ApiResponse({ status: 404, description: 'Room not found or no messages deleted.' })
  async deleteMessagesByRoom(@Param('roomId') roomId: string): Promise<{ success: boolean }> {
    const success = await this.chatService.deleteMessagesByRoom(roomId);
    return { success };
  }
}