import { createEmitter, type Unsubscribe } from '@/lib/emitter';

import { LinkError, type LinkClient, type LinkEvent, type LinkFailure } from './link-client';
import { parseServerMessage, type ClientMessage, type ServerMessage } from './protocol';

const CONNECT_TIMEOUT_MS = 8000;
const REPLY_TIMEOUT_MS = 8000;

type ReplyPicker<T> = (reply: ServerMessage) => T | undefined;

export function createSocketLink(url: string): LinkClient {
  const events = createEmitter<LinkEvent>();
  const replies = createEmitter<ServerMessage>();
  let socket: WebSocket | null = null;
  let generation = 0;

  const dispatch = (message: ServerMessage) => {
    replies.emit(message);
    switch (message.type) {
      case 'partner-joined':
        events.emit({ type: 'partner-joined', partner: message.partner });
        return;
      case 'partner-left':
        events.emit({ type: 'partner-left' });
        return;
      case 'relay':
        events.emit({ type: 'message', message: message.message });
        return;
      default:
        return;
    }
  };

  const write = (message: ClientMessage) => {
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
  };

  const close = () => {
    const current = socket;
    socket = null;
    current?.close();
  };

  const open = () =>
    new Promise<WebSocket>((resolve, reject) => {
      const candidate = new WebSocket(url);
      const timeout = setTimeout(() => {
        candidate.close();
        reject(new LinkError('unreachable'));
      }, CONNECT_TIMEOUT_MS);

      candidate.onopen = () => {
        clearTimeout(timeout);
        resolve(candidate);
      };
      candidate.onerror = () => {
        clearTimeout(timeout);
        reject(new LinkError('unreachable'));
      };
      candidate.onmessage = (event) => {
        if (socket !== candidate) return;
        const message = parseServerMessage(event.data);
        if (message) dispatch(message);
      };
      candidate.onclose = () => {
        if (socket !== candidate) return;
        socket = null;
        events.emit({ type: 'closed' });
      };
    });

  const awaitReply = <T>(pick: ReplyPicker<T>) =>
    new Promise<T>((resolve, reject) => {
      const unsubscribers: Unsubscribe[] = [];
      const timeout = setTimeout(() => fail('unreachable'), REPLY_TIMEOUT_MS);

      function cleanup() {
        clearTimeout(timeout);
        unsubscribers.forEach((unsubscribe) => unsubscribe());
      }

      function fail(failure: LinkFailure) {
        cleanup();
        reject(new LinkError(failure));
      }

      unsubscribers.push(
        replies.subscribe((reply) => {
          if (reply.type === 'error') {
            fail(reply.reason);
            return;
          }
          const value = pick(reply);
          if (value === undefined) return;
          cleanup();
          resolve(value);
        }),
        events.subscribe((event) => {
          if (event.type === 'closed') fail('connection-lost');
        }),
      );
    });

  const request = async <T>(message: ClientMessage, pick: ReplyPicker<T>): Promise<T> => {
    close();
    const ticket = ++generation;
    const connection = await open();
    if (ticket !== generation) {
      connection.close();
      throw new LinkError('connection-lost');
    }
    socket = connection;
    const reply = awaitReply(pick);
    write(message);
    try {
      return await reply;
    } catch (error) {
      if (socket === connection) close();
      throw error;
    }
  };

  return {
    mode: 'live',
    host: (profile) =>
      request({ type: 'host', profile }, (reply) =>
        reply.type === 'hosted' ? reply.code : undefined,
      ),
    join: (code, profile) =>
      request({ type: 'join', code, profile }, (reply) =>
        reply.type === 'joined' ? reply.partner : undefined,
      ),
    send: (message) => write({ type: 'relay', message }),
    leave: () => {
      generation += 1;
      write({ type: 'leave' });
      close();
    },
    subscribe: events.subscribe,
  };
}
