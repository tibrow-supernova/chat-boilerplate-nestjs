# NestJS WebSocket Chatbot Boilerplate

This project is a real-time chatbot application built with NestJS, WebSockets, and Mongoose. It serves as a robust boilerplate for creating your own chat applications with features like rooms, typing indicators, and online user lists.

## Features

*   **Real-time Chat:** Instantaneous messaging between clients using WebSockets (Socket.IO).
*   **Rooms:** Clients can join and leave rooms to have conversations with specific groups of users.
*   **Typing Indicators:** See when other users are typing a message.
*   **Online User List:** View a list of all online users.
*   **Message History:** New users who join a room will receive the message history for that room.
*   **Scalable Architecture:** Built with NestJS, a progressive Node.js framework for building efficient, reliable, and scalable server-side applications.
*   **Database Integration:** Uses Mongoose to interact with a MongoDB database for message and user persistence.
*   **Validation:** Uses `class-validator` and `class-transformer` to validate incoming data.
*   **API Documentation:** Includes Swagger for API documentation and testing.

## Getting Started

These instructions will get you a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

*   Node.js (v14 or later)
*   npm (v6 or later)
*   MongoDB (running on localhost or a cloud service)

### Installation

1.  Clone the repository:

    ```bash
    git clone https://github.com/your-username/nestjs-websocket-chatbot.git
    cd nestjs-websocket-chatbot
    ```

2.  Install the dependencies:

    ```bash
    npm install
    ```

### Configuration

1.  Create a `.env` file in the root of the project.
2.  Add the following environment variables to the `.env` file:

    ```
    PORT=3000
    MONGODB_URI=mongodb://localhost:27017/chatbot
    ```

    *   `PORT`: The port the application will run on.
    *   `MONGODB_URI`: The connection string for your MongoDB database.

### Running the Application

1.  Start the application in development mode:

    ```bash
    npm run start:dev
    ```

2.  The application will be running on `http://localhost:3000`.
3.  Open the client application in your browser by navigating to `http://localhost:3000/public/index.html`.

## How it Works

### Project Structure

```
/home/tibrow/NESTJS/chatbot/
├───.env
├───.gitignore
├───nest-cli.json
├───package-lock.json
├───package.json
├───README.md
├───test-websocket.js
├───tsconfig.json
├───.idea/
├───dist/...
├───node_modules/...
├───public/
│   └───index.html
└───src/
    ├───app.controller.ts
    ├───app.module.ts
    ├───main.ts
    ├───chat/
    │   ├───chat.controller.ts
    │   ├───chat.gateway.ts
    │   └───chat.service.ts
    ├───client/
    │   └───index.html
    ├───config/
    │   ├───custom-socket-adapter.ts
    │   └───database.config.ts
    ├───dto/
    │   └───create-message.dto.ts
    ├───interfaces/
    │   └───message.interface.ts
    └───schemas/
        ├───message.schema.ts
        └───user.schema.ts
```

### Core Components

*   **`main.ts`**: The entry point of the application. It creates the NestJS application instance, configures the WebSocket adapter, and starts the server.
*   **`app.module.ts`**: The root module of the application. It imports all the other modules.
*   **`chat/`**: This directory contains the core chat functionality.
    *   **`chat.gateway.ts`**: The WebSocket gateway. It handles all the real-time communication between the client and the server.
    *   **`chat.service.ts`**: The chat service. It contains the business logic for the chat application, such as creating messages, finding messages, and managing users.
    *   **`chat.controller.ts`**: The chat controller. It handles any HTTP requests related to the chat application.
*   **`config/`**: This directory contains the configuration files.
    *   **`custom-socket-adapter.ts`**: A custom WebSocket adapter that configures Socket.IO with CORS and transport options.
    *   **`database.config.ts`**: The database configuration.
*   **`dto/`**: This directory contains the data transfer objects (DTOs). DTOs are used to define the shape of the data that is sent over the network.
*   **`schemas/`**: This directory contains the Mongoose schemas. Schemas define the structure of the documents in the MongoDB database.
*   **`public/`**: This directory contains the client-side application.

## Workflows

### Client-Server Communication

The client and server communicate with each other using WebSockets. The client initiates a connection to the server, and the server then listens for events from the client.

### Joining a Room

To join a room, the client must emit a `joinRoom` event to the server with the `roomId` as the payload.

**Client-side example:**

```javascript
const socket = io('http://localhost:3000');
socket.emit('joinRoom', 'general');
```

**Server-side example:**

```typescript
@SubscribeMessage('joinRoom')
handleJoinRoom(@MessageBody() room: string, @ConnectedSocket() client: Socket) {
  client.join(room);
  client.emit('joinedRoom', room);
}
```

**Example JSON payload for testing:**

```json
{
  "event": "joinRoom",
  "data": "general"
}
```

### Sending Messages

To send a message from the client to the server, use the `socket.emit()` method. The first argument is the name of the event, and the second argument is the data you want to send.

**Client-side example:**

```javascript
const socket = io('http://localhost:3000');

socket.emit('message', {
  userId: 'user123',
  username: 'John Doe',
  text: 'Hello, world!',
  roomId: 'general'
});
```

**Server-side example:**

```typescript
@SubscribeMessage('message')
handleMessage(@MessageBody() data: CreateMessageDto) {
  // Handle the message
}
```

#### Testing with a JSON Payload

You can use a tool like `wscat` or a simple Node.js script to send a JSON payload to the WebSocket server to test the `message` event.

**Example JSON payload:**

```json
{
  "event": "message",
  "data": {
    "userId": "user123",
    "username": "John Doe",
    "text": "This is a test message.",
    "roomId": "general"
  }
}
```

### Message Handling

1.  The client sends a `message` event to the server with a `CreateMessageDto` payload.
2.  The `chat.gateway.ts` receives the `message` event and calls the `handleMessage` method.
3.  The `handleMessage` method validates the `CreateMessageDto` and then calls the `createMessage` method in the `chat.service.ts`.
4.  The `createMessage` method creates a new message and saves it to the database.
5.  The `handleMessage` method then broadcasts the new message to all the clients in the room.

### User Management

1.  When a client connects, the `handleConnection` method in the `chat.gateway.ts` is called.
2.  The `handleConnection` method calls the `updateOnlineUsers` method, which gets a list of all the online users from the database and broadcasts it to all the clients.
3.  When a client disconnects, the `handleDisconnect` method is called, which updates the user's status to offline.

## Using as a Boilerplate

This project can be used as a boilerplate for creating your own chat application.

### Customizing the Chat Logic

The core chat logic is located in the `src/chat/` directory. You can modify the files in this directory to customize the chat logic to your needs.

### Extending the Models

The Mongoose schemas are located in the `src/schemas/` directory. You can extend these schemas to add new fields to the message and user models.

### Replacing the Frontend

The client-side application is located in the `public/` directory. You can replace the `index.html` file with your own client-side application. The client-side application should use the Socket.IO client library to connect to the server.

## API Documentation

The API documentation is generated using Swagger. You can view the API documentation by navigating to `http://localhost:3000/api` in your browser.

## Testing

To run the tests, use the following command:

```bash
npm test
```

## License

This project is licensed under the MIT License.