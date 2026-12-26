import React, { useState, useCallback, useRef } from 'react';
import './controller.css';
import { useNoteDelivery } from './Notes';
import LiquidLoader from './LiquidLoader';

/**
 * Controller component - shown on the phone side
 * Modes:
 * - link: Send links to open on computer
 * - presentation: Control slides (prev/next, fullscreen)
 * - draw: Draw annotations on computer screen (with Screen Mirroring)
 * - notes: Display notes overlay on computer
 */
function Controller({ connected, error, sendData, onData, demo }) {
    const [mode, setMode] = useState(demo ? 'notes' : 'presentation');
    const [linkValue, setLinkValue] = useState('');
    const notes = useNoteDelivery({ connected, onData, sendData });
    const [sent, setSent] = useState(false);

    // Draw Mode State
    const [drawColor, setDrawColor] = useState('#ff4757'); // Default Red
    const [drawWidth, setDrawWidth] = useState(4);
    const touchAreaRef = useRef(null);

    // Link mode handlers
    const handleLinkChange = useCallback((event) => {
        setLinkValue(event.target.value);
        setSent(false);
    }, []);

    const handleLinkSubmit = useCallback((event) => {
        event.preventDefault();
        if (sendData({ type: 'link', url: linkValue })) {
            setSent(true);
            setLinkValue('');
        }
    }, [sendData, linkValue]);

    // Presentation mode handlers
    const sendKeyPress = useCallback((key) => {
        sendData({ type: 'keyboard', key });
    }, [sendData]);

    const toggleFullscreen = useCallback(() => {
        sendData({ type: 'fullscreen', action: 'toggle' });
    }, [sendData]);

    // Draw Mode Handlers
    const handleTouchStart = useCallback((e) => {
        // e.preventDefault(); // Prevent scrolling - handled in CSS with touch-action: none
        if (!touchAreaRef.current) return;

        const touch = e.touches[0];
        const rect = touchAreaRef.current.getBoundingClientRect();
        const x = (touch.clientX - rect.left) / rect.width;
        const y = (touch.clientY - rect.top) / rect.height;

        sendData({
            type: 'draw',
            action: 'start',
            x,
            y,
            color: drawColor,
            width: drawWidth
        });
    }, [sendData, drawColor, drawWidth]);

    const handleTouchMove = useCallback((e) => {
        // e.preventDefault(); 
        if (!touchAreaRef.current) return;

        const touch = e.touches[0];
        const rect = touchAreaRef.current.getBoundingClientRect();
        const x = (touch.clientX - rect.left) / rect.width;
        const y = (touch.clientY - rect.top) / rect.height;

        // Clamp values 0-1
        // const clampedX = Math.max(0, Math.min(1, x));
        // const clampedY = Math.max(0, Math.min(1, y));

        sendData({
            type: 'draw',
            action: 'move',
            x,
            y
        });
    }, [sendData]);

    const handleClearDraw = useCallback(() => {
        sendData({ type: 'draw', action: 'clear' });
    }, [sendData]);

    // Error State
    if (error) {
        return (
            <LiquidLoader
                title="連線失敗"
                subtitle={demo ? '回到接收分頁，重新開啟傳送分頁。' : '請重新掃描 QR Code'}
                error={true}
            >
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>
                    {error}
                    <p><button className="pair-action" onClick={() => window.location.reload()}>重新連線</button></p>
                </div>
            </LiquidLoader>
        );
    }

    // Connecting State
    if (!connected) {
        return (
            <LiquidLoader
                title="正在連線..."
                subtitle={demo ? '請保持原本的接收分頁開啟，一次只能連一個傳送分頁。' : '請確認電腦的配對畫面仍在。'}
            >
                <button className="pair-action" onClick={() => window.location.reload()}>重新連線</button>
            </LiquidLoader>
        );
    }

    // Connected State - Main Controller UI
    return (
        <div className="liquid-container">
            {/* Background Blobs */}
            <div className="liquid-blob"></div>
            <div className="liquid-blob"></div>
            <div className="liquid-blob"></div>

            <div className="controller-container" style={{ position: 'relative', zIndex: 1, width: '100%' }}>
                <div className="controller-header">
                    <img
                        alt="SnapShare Logo"
                        src={import.meta.env.BASE_URL + 'logo512.png'}
                    />
                    <h2>SnapShare</h2>
                </div>

                <div className="controller-status connected">
                    <span>✓</span>
                    <span>{demo ? '本機試用 · 已連線到接收分頁' : '已連線到電腦'}</span>
                </div>

                {/* Mode Tabs */}
                <div className="mode-tabs">
                    {[
                        ['presentation', '簡報控制', '🎮', '簡報'],
                        ['mouse', '滑鼠觸控板', '🖱️', '滑鼠'],
                        ['draw', '螢幕畫筆', '✏️', '畫筆'],
                        ['link', '開啟連結', '🔗', '連結'],
                        ['notes', '簡報筆記', '📝', '文字']
                    ].filter(([id]) => !demo || id === 'notes').map(([id, title, icon, label]) => (
                        <button
                            key={id}
                            className={mode === id ? 'mode-tab active' : 'mode-tab'}
                            aria-pressed={mode === id}
                            onClick={() => setMode(id)}
                            title={title}
                        >
                            <span aria-hidden="true">{icon}</span>
                            {label}
                        </button>
                    ))}
                </div>

                {/* Presentation Mode */}
                {mode === 'presentation' && (
                    <div className="presentation-mode">
                        <div className="presentation-label">簡報控制</div>

                        <div className="nav-buttons">
                            <button
                                className="nav-btn prev"
                                onClick={() => sendKeyPress('ArrowUp')}
                            >
                                <span className="nav-icon">◀</span>
                                <span className="nav-text">上一頁</span>
                            </button>
                            <button
                                className="nav-btn next"
                                onClick={() => sendKeyPress('ArrowDown')}
                            >
                                <span className="nav-icon">▶</span>
                                <span className="nav-text">下一頁</span>
                            </button>
                        </div>

                        <div className="presentation-actions">
                            <button
                                className="action-btn fullscreen"
                                onClick={toggleFullscreen}
                            >
                                ⛶ 全螢幕切換
                            </button>
                            <button
                                className="action-btn escape"
                                onClick={() => sendKeyPress('Escape')}
                            >
                                ⏹ 結束簡報
                            </button>
                        </div>

                        <div className="quick-keys">
                            <span className="quick-label">快捷鍵</span>
                            <div className="quick-btns">
                                <button
                                    className="quick-btn"
                                    onClick={() => sendKeyPress('Home')}
                                    title="第一頁"
                                >
                                    ⏮
                                </button>
                                <button
                                    className="quick-btn"
                                    onClick={() => sendKeyPress('End')}
                                    title="最後一頁"
                                >
                                    ⏭
                                </button>
                                <button
                                    className="quick-btn"
                                    onClick={() => sendKeyPress('b')}
                                    title="黑屏 (PowerPoint)"
                                >
                                    🌑
                                </button>
                                <button
                                    className="quick-btn"
                                    onClick={() => sendKeyPress('w')}
                                    title="白屏 (PowerPoint)"
                                >
                                    ⬜
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Mouse Mode */}
                {mode === 'mouse' && (
                    <div className="mouse-mode">
                        <div className="mouse-hint">在下方區域滑動以控制滑鼠</div>
                        <div
                            className="trackpad"
                            onTouchStart={(e) => {
                                // e.preventDefault();
                                const touch = e.touches[0];
                                touchAreaRef.current = { x: touch.clientX, y: touch.clientY };
                            }}
                            onTouchMove={(e) => {
                                // e.preventDefault();
                                if (!touchAreaRef.current) return;
                                const touch = e.touches[0];
                                const dx = touch.clientX - touchAreaRef.current.x;
                                const dy = touch.clientY - touchAreaRef.current.y;

                                // Update reference for next move
                                touchAreaRef.current = { x: touch.clientX, y: touch.clientY };

                                sendData({
                                    type: 'mouse',
                                    dx,
                                    dy
                                });
                            }}
                            onTouchEnd={() => {
                                touchAreaRef.current = null;
                            }}
                        >
                            <div className="trackpad-icon">🖱️</div>
                        </div>
                        <div className="mouse-actions">
                            <button
                                className="btn secondary"
                                onClick={() => sendData({ type: 'mouse', isClick: true })}
                            >
                                左鍵點擊
                            </button>
                        </div>
                    </div>
                )}

                {/* Draw Mode */}
                {mode === 'draw' && (
                    <div className="draw-mode">
                        <div className="tool-palette" style={{ zIndex: 1 }}>
                            {/* Colors */}
                            <div className="color-picker">
                                {['#ff4757', '#2ed573', '#1e90ff', '#ffa502', '#ffffff'].map(color => (
                                    <button
                                        key={color}
                                        className={`color-btn ${drawColor === color ? 'active' : ''}`}
                                        style={{ backgroundColor: color }}
                                        onClick={() => setDrawColor(color)}
                                    />
                                ))}
                            </div>

                            {/* Widths */}
                            <div className="width-picker">
                                {[2, 4, 8, 12].map(width => (
                                    <button
                                        key={width}
                                        className={`width-btn ${drawWidth === width ? 'active' : ''}`}
                                        onClick={() => setDrawWidth(width)}
                                    >
                                        <div style={{
                                            width: width * 2,
                                            height: width * 2,
                                            borderRadius: '50%',
                                            backgroundColor: 'white'
                                        }} />
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div
                            className="touch-pad"
                            ref={touchAreaRef}
                            onTouchStart={handleTouchStart}
                            onTouchMove={handleTouchMove}
                            style={{ background: 'transparent', zIndex: 1 }}
                        >
                            {/* Removed hint to not obstruct video */}
                        </div>

                        <div className="draw-actions" style={{ zIndex: 1 }}>
                            <button className="btn secondary" onClick={handleClearDraw}>
                                🗑️ 清除畫布
                            </button>
                        </div>
                    </div>
                )}

                {/* Link Mode */}
                {mode === 'link' && (
                    <form onSubmit={handleLinkSubmit} className="form-container">
                        <div className="form__group">
                            <label className="form__label">輸入網址</label>
                            <input
                                type="url"
                                className="form__field"
                                placeholder="https://example.com"
                                name="Link"
                                id="link-input"
                                value={linkValue}
                                onChange={handleLinkChange}
                                required
                            />
                        </div>

                        {sent && (
                            <div className="sent-message">✓ 已發送！電腦將開啟連結</div>
                        )}

                        <button className="btn" type="submit" disabled={!linkValue}>
                            📤 發送到電腦
                        </button>
                    </form>
                )}

                {mode === 'notes' && notes}
            </div>
        </div>
    );
}

export default Controller;
