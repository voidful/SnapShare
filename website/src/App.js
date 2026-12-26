import React, { useMemo } from 'react';
import './App.css';
import Connector from './component/Connector';
import Panel from './component/panel';
import Controller from './component/controller';
import { usePeer } from './hooks/usePeer';
import { getTokenFromUrl } from './utils/utils';

function App() {
    // Get peer ID from URL (for controller/phone)
    const hostPeerId = useMemo(() => getTokenFromUrl(), []);

    // Determine if this is the host (computer) or controller (phone)
    const isHost = !hostPeerId;
    const demo = new URLSearchParams(window.location.search).has('demo');

    // Initialize peer connection
    const { peerId, connected, error, sendData, onData } = usePeer(isHost, hostPeerId, demo);

    return (
        <div className="App">
            <header className="App-header">
                {isHost ? (
                    <div>
                        {connected ? (
                            <Panel onData={onData} sendData={sendData} demo={demo} />
                        ) : (
                            <Connector demo={demo} peerId={peerId} connected={connected} error={error} />
                        )}
                    </div>
                ) : (
                    <Controller
                        demo={demo}
                        connected={connected}
                        error={error}
                        sendData={sendData}
                        onData={onData}
                    />
                )}
            </header>
        </div>
    );
}

export default App;
