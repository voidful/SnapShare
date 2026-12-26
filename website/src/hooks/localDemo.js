/** A single receiver and one sender in the same browser. No PeerJS or WebRTC. */
export function startDemo({ host, id, channelId, onOpen, onClose, onData, onError }) {
    if (typeof BroadcastChannel !== 'function') {
        onError('瀏覽器不支援分頁試用，請改用新版瀏覽器。');
        return () => {};
    }
    const channel = new BroadcastChannel('snapshare-demo-' + channelId);
    let other = null;
    let closed = false;
    const post = (type, data) => channel.postMessage({ type, from: id, to: other, data });
    const send = data => {
        if (closed || !other) return false;
        post('message', data);
        return true;
    };
    channel.onmessage = ({ data: event }) => {
        if (!event || (event.to && event.to !== id)) return;
        if (host && event.type === 'join' && !other) {
            other = event.from;
            onOpen(send);
            post('ready');
        } else if (!host && event.type === 'ready' && event.from === channelId) {
            other = event.from;
            clearTimeout(deadline);
            onOpen(send);
        } else if (other && event.from === other) {
            if (event.type === 'leave') {
                other = null;
                onClose();
            } else if (event.type === 'message' &&
                event.data?.type === (host ? 'notes' : 'notes-received')) {
                onData(event.data);
            }
        }
    };
    // Strict Mode immediately disposes the first mount. A discarded sender
    // must never reserve the receiver's one connection.
    const join = !host ? setTimeout(() => post('join'), 0) : null;
    const deadline = !host ? setTimeout(() => {
        if (!other) onError('找不到接收分頁。請回到原頁重新試用。');
    }, 10000) : null;
    const stop = () => {
        if (closed) return;
        clearTimeout(join);
        clearTimeout(deadline);
        if (other) post('leave');
        closed = true;
        channel.close();
        window.removeEventListener('pagehide', stop);
    };
    window.addEventListener('pagehide', stop);
    return stop;
}
