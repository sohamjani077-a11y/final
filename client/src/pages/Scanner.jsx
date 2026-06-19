import { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import api from '../api';

export default function Scanner() {
  const scannerRef = useRef(null);
  const [manualPayload, setManualPayload] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const scanner = new Html5QrcodeScanner('qr-reader', { fps: 8, qrbox: 240 });
    scanner.render(
      async (decodedText) => {
        setManualPayload(decodedText);
        setMessage('QR detected.');
      },
      () => {}
    );
    scannerRef.current = scanner;
    return () => {
      scanner.clear().catch(() => {});
    };
  }, []);

  async function submitScan(action) {
    const { data } = await api.post('/passes/scan', {
      qrPayload: manualPayload,
      action,
      location: 'Main Gate'
    });
    setMessage(`${action} recorded for ${data.pass.visitor?.fullName || 'visitor'}.`);
  }

  return (
    <section className="page-stack">
      <div className="page-header">
        <div>
          <span className="eyebrow">Verification</span>
          <h2>QR Scanner</h2>
          <p>Scan visitor passes or paste the QR payload to register entry or exit.</p>
        </div>
      </div>

      <div className="two-column">
        <div className="panel glass">
          <div id="qr-reader" className="scanner-box" />
        </div>
        <div className="panel glass form-grid">
          <label>
            QR payload
            <textarea value={manualPayload} onChange={(e) => setManualPayload(e.target.value)} placeholder="Paste the scanned QR JSON here" />
          </label>
          {message ? <div className="success-banner">{message}</div> : null}
          <div className="button-row">
            <button className="primary-button" type="button" onClick={() => submitScan('checkin')}>Check in</button>
            <button className="secondary-button" type="button" onClick={() => submitScan('checkout')}>Check out</button>
          </div>
        </div>
      </div>
    </section>
  );
}
