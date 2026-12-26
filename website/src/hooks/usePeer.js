import { useEffect, useRef, useState, useCallback } from 'react';
import Peer from 'peerjs';
import { generateToken } from '../utils/utils';
import { startDemo } from './localDemo';

/** Normal pairing uses PeerJS. A demo URL only talks to another tab. */
export function usePeer(isHost, hostPeerId = null, demo = false) {
    const peerRef = useRef(null);
    const sender = useRef(null);
    const [peerId, setPeerId] = useState(null);
    const [connected, setConnected] = useState(false);
    const [error, setError] = useState(null);
    const listener = useRef(null);

    useEffect(() => {
        let active = true;
        let connection = null;
        const id = 'snap-' + generateToken();
        const onOpen = send => {
            if (!active) return;
            sender.current = send;
            setConnected(true);
            setError(null);
        };
        const onClose = () => {
            if (!active) return;
            connection = null;
            sender.current = null;
            setConnected(false);
            if (!isHost) setError('連線已中斷，請從電腦端重新配對。');
        };
        const onError = message => {
            if (active && !sender.current) setError(message);
        };
        const onData = data => {
            if (active) listener.current?.(data);
        };
        if (demo) {
            setPeerId(id);
            const stop = startDemo({
                host: isHost, id, channelId: hostPeerId || id, onOpen, onClose, onData, onError
            });
            return () => {
                active = false;
                sender.current = null;
                stop();
            };
        }

        const peer = new Peer(isHost ? id : undefined, {
            debug: 0,
            secure: true,
            config: {
                iceServers: [
                    { urls: 'stun:stun.l.google.com:19302' },
                    { urls: 'stun:global.stun.twilio.com:3478' }
                ]
            }
        });
        peerRef.current = peer;
        const attach = conn => {
            if (!conn) return onError('無法建立連線，請重新配對。');
            if (!active || connection) {
                conn.close();
                return;
            }
            connection = conn;
            conn.on('open', () => {
                if (connection !== conn) return;
                onOpen(data => {
                    if (!conn.open) return false;
                    conn.send(data);
                    return true;
                });
            });
            conn.on('data', data => {
                if (connection === conn) onData(data);
            });
            const disconnect = () => {
                if (connection === conn) onClose();
            };
            conn.on('close', disconnect);
            conn.on('error', disconnect);
        };
        peer.on('open', assignedId => {
            if (!active) return;
            setPeerId(assignedId);
            if (!isHost && hostPeerId && !connection) {
                attach(peer.connect(hostPeerId, { reliable: true }));
            }
        });
        if (isHost) peer.on('connection', attach);
        peer.on('error', () => onError('無法配對，請確認網路與連線頁面。'));
        return () => {
            active = false;
            sender.current = null;
            peerRef.current = null;
            peer.destroy();
        };
    }, [isHost, hostPeerId, demo]);

    const sendData = useCallback(data => {
        try {
            return sender.current?.(data) || false;
        } catch {
            return false;
        }
    }, []);
    const onData = useCallback(callback => {
        listener.current = callback;
        return () => {
            if (listener.current === callback) listener.current = null;
        };
    }, []);
    const callPeer = useCallback((remoteId, stream) => peerRef.current?.call(remoteId, stream), []);
    const onIncomingCall = useCallback(callback => peerRef.current?.on('call', callback), []);

    return { peerId, connected, error, sendData, onData, callPeer, onIncomingCall, peer: peerRef.current };
}

export default usePeer;
