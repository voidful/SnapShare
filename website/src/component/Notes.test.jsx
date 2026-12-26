import { webcrypto } from 'node:crypto';
import { vi } from 'vitest';
import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ReceivedNote, useNoteDelivery } from './Notes';
import { buildConnectionUrl } from '../utils/utils';

function Composer(props) {
    return useNoteDelivery(props);
}

function compose() {
    const sendData = vi.fn(() => true);
    let receive;
    const onData = callback => {
        receive = callback;
        return () => { receive = null; };
    };
    const ui = render(<Composer connected sendData={sendData} onData={onData} />);
    const field = screen.getByLabelText('傳到電腦的文字');
    const send = screen.getByRole('button', { name: '傳送文字' });
    const change = value => fireEvent.change(field, { target: { value } });
    const ack = id => act(() => receive({ type: 'notes-received', id }));
    return { ui, field, send, change, ack, sendData };
}

beforeAll(() => {
    if (!window.crypto?.getRandomValues) {
        Object.defineProperty(window, 'crypto', { value: webcrypto });
    }
});

afterEach(() => vi.useRealTimers());

test('the connection URL keeps the deployment path and drops unrelated fragments', () => {
    window.history.replaceState(null, '', '/SnapShare/?old=1#details');
    const link = new URL(buildConnectionUrl('A+B&C'));
    expect(link.pathname).toEqual('/SnapShare/');
    expect([...link.searchParams]).toEqual([['token', 'A+B&C']]);
    expect(link.hash).toEqual('');
    expect(new URL(buildConnectionUrl('id', true)).searchParams.has('demo')).toBe(true);
});

test('only a matching receipt acknowledges text or clears the draft', () => {
    const { field, send, sendData, change, ack } = compose();
    change('   ');
    expect(send).toBeDisabled();
    change('台灣\n<ok>');
    fireEvent.click(send);
    expect(send).toBeDisabled();
    expect(sendData.mock.calls[0][0]).toMatchObject({ type: 'notes', text: '台灣\n<ok>' });
    ack('unrelated');
    expect(screen.getByRole('status')).toHaveTextContent('等待');
    const first = sendData.mock.calls[0][0].id;
    ack(first);
    expect(screen.getByRole('status')).toHaveTextContent('電腦已收到文字');
    fireEvent.click(screen.getByRole('button', { name: '兩端清除' }));
    ack(first);
    expect(field.value).toBe('台灣\n<ok>');
    const last = sendData.mock.calls[1][0];
    expect(last.text).toBe('');
    ack(last.id);
    expect(field.value).toBe('');
    expect(screen.getByRole('status')).toHaveTextContent('電腦已清除文字');
});

test('a failed send, missing confirmation or late reply keeps the draft for retry', () => {
    vi.useFakeTimers();
    const { field, send, sendData, change, ack } = compose();
    change('draft');
    sendData.mockReturnValueOnce(false);
    fireEvent.click(send);
    expect(screen.getByRole('status')).toHaveTextContent('傳送失敗');
    fireEvent.click(send);
    act(() => { vi.advanceTimersByTime(6100); });
    expect(screen.getByRole('status')).toHaveTextContent('未收到確認');
    fireEvent.click(send);
    ack(sendData.mock.calls[1][0].id);
    expect(screen.getByRole('status')).toHaveTextContent('等待');
    expect(field.value).toBe('draft');
    ack(sendData.mock.calls[2][0].id);
    expect(send).toBeEnabled();
});

test('the receiver renders literal text, acknowledges clear, and accepts legacy messages', () => {
    const sendData = vi.fn();
    const { rerender } = render(<ReceivedNote note={{ text: '<b>plain</b>' }} sendData={sendData} />);
    expect(screen.getByText('<b>plain</b>')).toBeVisible();
    expect(sendData).not.toHaveBeenCalled();
    rerender(<ReceivedNote note={{ text: 'hi', id: 't1' }} sendData={sendData} />);
    expect(screen.getByText('hi')).toBeVisible();
    expect(sendData).toHaveBeenLastCalledWith({ type: 'notes-received', id: 't1' });
    rerender(<ReceivedNote note={{ text: '', id: 't2' }} sendData={sendData} />);
    expect(screen.queryByText('hi')).not.toBeInTheDocument();
    expect(sendData).toHaveBeenLastCalledWith({ type: 'notes-received', id: 't2' });
});
