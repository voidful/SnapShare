import React, { useEffect, useRef, useState } from 'react';
import { generateToken } from '../utils/utils';

/** A transport write can succeed even if the receiver never processes it. */
export function useNoteDelivery({ connected, onData, sendData }) {
    const [text, setText] = useState('');
    const [status, setStatus] = useState('');
    const [waiting, setWaiting] = useState(false);
    const pending = useRef(null);

    useEffect(() => {
        if (!connected) {
            setWaiting(false);
            setStatus('');
            return;
        }
        const unsubscribe = onData(data => {
            const current = pending.current;
            if (!current || data?.type !== 'notes-received' || data.id !== current.id) return;
            clearTimeout(current.timer);
            pending.current = null;
            setWaiting(false);
            if (current.clear) setText('');
            setStatus(current.clear ? '電腦已清除文字' : '電腦已收到文字');
        });
        return () => {
            unsubscribe?.();
            clearTimeout(pending.current?.timer);
            pending.current = null;
        };
    }, [connected, onData]);

    const send = clear => {
        if (pending.current || (!clear && !text.trim())) return;
        const id = generateToken();
        setWaiting(true);
        setStatus('等待電腦確認…');
        const timer = setTimeout(() => {
            pending.current = null;
            setWaiting(false);
            setStatus('未收到確認。請查看電腦畫面，必要時再傳一次。');
        }, 6000);
        pending.current = { id, clear, timer };
        if (!sendData({ type: 'notes', text: clear ? '' : text, id })) {
            clearTimeout(timer);
            pending.current = null;
            setWaiting(false);
            setStatus('傳送失敗，文字已保留。請確認連線後重試。');
        }
    };

    return (
        <div className="notes-mode">
            <label htmlFor="note-input">傳到電腦的文字</label>
            <textarea
                id="note-input"
                className="notes-input"
                placeholder="貼上短文或筆記，可保留換行"
                value={text}
                readOnly={waiting}
                onChange={event => { setText(event.target.value); setStatus(''); }}
            />
            <div className="note-status" role="status">{status}</div>
            <div className="notes-buttons">
                <button className="btn" type="button" disabled={waiting || !text.trim()} onClick={() => send(false)}>
                    傳送文字
                </button>
                <button className="btn secondary" type="button" disabled={waiting} onClick={() => send(true)}>
                    兩端清除
                </button>
            </div>
        </div>
    );
}

export function ReceivedNote({ note, sendData }) {
    const body = useRef(null);
    const [status, setStatus] = useState('');
    useEffect(() => {
        setStatus('');
        if (note?.id) sendData({ type: 'notes-received', id: note.id });
    }, [note, sendData]);

    if (!note?.text) return null;
    const copy = async () => {
        const target = body.current;
        try {
            await navigator.clipboard.writeText(note.text);
            if (target === body.current) setStatus('已複製');
        } catch {
            if (!target || target !== body.current) return;
            const selection = window.getSelection();
            selection.selectAllChildren(target);
            setStatus('已選取，請按 Ctrl+C 或 ⌘C 複製');
        }
    };
    return (
        <section className="notes-overlay" aria-label="收到的文字">
            <div className="note-body" dir="auto" key={note.id} ref={body} tabIndex="0">{note.text}</div>
            <button type="button" onClick={copy}>複製文字</button>
            <div role="status">{status}</div>
        </section>
    );
}
