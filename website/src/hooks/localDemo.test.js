import { startDemo } from './localDemo';

const original = global.BroadcastChannel;

beforeEach(() => {
    jest.useFakeTimers();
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
    jest.useRealTimers();
});

function participant(id, host = false) {
    const hooks = {
        host, id, channelId: 'receiver',
        onOpen: jest.fn(), onClose: jest.fn(), onError: jest.fn(), onData: jest.fn()
    };
    const close = startDemo(hooks);
    return { ...hooks, close };
}

test('a discarded mount cannot reserve a demo session and the active sender can reconnect', () => {
    const host = participant('receiver', true);
    const discarded = participant('discarded');
    discarded.close();
    const sender = participant('sender');
    jest.advanceTimersByTime(5);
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
    jest.advanceTimersByTime(5);
    expect(next.onOpen).toHaveBeenCalledTimes(1);
    host.close();
    expect(next.onClose).toHaveBeenCalledTimes(1);
    next.close();
});

test('a stale demo link gets an error, not a successful connection', () => {
    const sender = participant('orphan');
    jest.advanceTimersByTime(10001);
    expect(sender.onError).toHaveBeenCalledTimes(1);
    expect(sender.onOpen).not.toHaveBeenCalled();
    sender.close();
});
