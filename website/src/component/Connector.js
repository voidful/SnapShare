import React, { useMemo } from 'react';
import QRCode from 'qrcode.react';
import { buildConnectionUrl } from '../utils/utils';
import LiquidLoader from './LiquidLoader';
import './liquid.css';

/**
 * Connector component - displays QR code for phone to scan
 * Shows connection status with Liquid Glass design
 */
function Connector({ peerId, demo, error }) {
    const connectionUrl = useMemo(() => {
        return peerId ? buildConnectionUrl(peerId, demo) : '';
    }, [peerId, demo]);
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
    const tryDemo = <a className="demo-link" href="?demo">用兩個分頁試傳文字</a>;

    // Error State
    if (error) {
        return (
            <LiquidLoader
                title="連線錯誤"
                subtitle="請確認網路狀態，或稍後再試"
                error={true}
            >
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>
                    {error}
                    <p><button className="pair-action" onClick={() => window.location.reload()}>重新連線</button></p>
                    {!demo && tryDemo}
                </div>
            </LiquidLoader>
        );
    }

    // Initial Loading State (Generating Peer ID)
    if (!peerId) {
        return (
            <LiquidLoader
                title="SnapShare"
                subtitle={demo ? '正在準備接收分頁…' : '正在取得配對代碼…'}
            >
                {!demo && tryDemo}
            </LiquidLoader>
        );
    }

    // Main QR Code State
    return (
        <div className="liquid-container">
            {/* Background Blobs */}
            <div className="liquid-blob"></div>
            <div className="liquid-blob"></div>
            <div className="liquid-blob"></div>

            {/* Main Content Glass Panel */}
            <div className="glass-panel demo-panel">
                <div className="controller-header" style={{ marginBottom: '1.5rem' }}>
                    <img
                        alt="SnapShare Logo"
                        src={process.env.PUBLIC_URL + '/logo512.png'}
                    />
                    <h2>SnapShare</h2>
                </div>

                {demo ? (
                    <>
                        <h3>本機試用 · 接收分頁</h3>
                        <p>保持本頁開啟。在新分頁輸入一段文字，再回來複製。</p>
                        <a className="pair-action" href={connectionUrl} target="_blank" rel="noopener noreferrer">
                            開啟傳送分頁
                        </a>
                        <p>只在同一瀏覽器內試用，沒有連接手機。</p>
                        <a className="demo-link" href={window.location.pathname}>切換到手機配對</a>
                    </>
                ) : (
                    <>
                        {local ? (
                            <p>手機無法連到電腦的 localhost。請在電腦用同一網路可達的網址開啟本頁，或先在此瀏覽器試傳。</p>
                        ) : (
                            <>
                                <div className="qr-container" style={{ margin: '0 auto' }}>
                                    <QRCode value={connectionUrl} size={180} renderAs="svg" />
                                </div>
                                <p>手機掃碼，選「文字」再按「傳送文字」。</p>
                            </>
                        )}
                        <label htmlFor="pair-link">配對連結 · 僅分享給自己的裝置</label>
                        <input id="pair-link" className="pair-link" readOnly value={connectionUrl}
                            onFocus={event => event.target.select()} />
                        <a className="pair-action" href={connectionUrl} target="_blank" rel="noopener noreferrer">
                            在新分頁配對
                        </a>
                        <p>{tryDemo}</p>
                    </>
                )}
            </div>

            <footer style={{ marginTop: '2rem', zIndex: 1 }}>
                <a
                    href="https://github.com/voidful/SnapShare"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="GitHub"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        background: 'rgba(255, 255, 255, 0.1)',
                        color: 'white',
                        backdropFilter: 'blur(5px)',
                        transition: 'transform 0.2s'
                    }}
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                    </svg>
                </a>
            </footer>
        </div>
    );
}

export default Connector;
