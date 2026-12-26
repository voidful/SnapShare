import { vi } from 'vitest';
import { startDemo } from './localDemo';

const original = global.BroadcastChannel;

beforeEach(() => {
    vi.useFakeTimers();
    const channels = new Set();
    global.BroadcastChannel = class {
        constructor(name) {
            this.name = name;
            channels.add(this);
        }
        postMessage(data) {
            for (const channel of channels) {
                if (channel !== this && channel.name === this.name) channel.onmessage({ data });
            }
        }
        close() { channels.delete(this); }
    };
});

afterEach(() => {
    global.BroadcastChannel = original;
    vi.useRealTimers();
});

function participant(id, host = false) {
    const hooks = {
        host, id, channelId: 'receiver',
        onOpen: vi.fn(), onClose: vi.fn(), onError: vi.fn(), onData: vi.fn()
    };
    const close = startDemo(hooks);
    return { ...hooks, close };
}

test('a discarded mount cannot reserve a demo session and the active sender can reconnect', () => {
    const host = participant('receiver', true);
    const discarded = participant('discarded');
    discarded.close();
    const sender = participant('sender');
    vi.advanceTimersByTime(5);
    expect(discarded.onOpen).not.toHaveBeenCalled();
    expect(host.onOpen).toHaveBeenCalledTimes(1);
    const send = sender.onOpen.mock.calls[0][0];
    send({ type: 'link', url: 'https://example.org' });
    expect(host.onData).not.toHaveBeenCalled();
    send({ type: 'notes', text: 'local only' });
    expect(host.onData).toHaveBeenCalledWith({ type: 'notes', text: 'local only' });
    sender.close();
    expect(host.onClose).toHaveBeenCalledTimes(1);
    const next = participant('next');
    vi.advanceTimersByTime(5);
    expect(next.onOpen).toHaveBeenCalledTimes(1);
    host.close();
    expect(next.onClose).toHaveBeenCalledTimes(1);
    next.close();
});

test('a stale demo link gets an error, not a successful connection', () => {
    const sender = participant('orphan');
    vi.advanceTimersByTime(10001);
    expect(sender.onError).toHaveBeenCalledTimes(1);
    expect(sender.onOpen).not.toHaveBeenCalled();
    sender.close();
});
