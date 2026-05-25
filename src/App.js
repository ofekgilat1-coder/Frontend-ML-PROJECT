import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [file, setFile] = useState(null);
  const [results, setResults] = useState([]);
  const [translatedFile, setTranslatedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [vibrant, setVibrant] = useState(false);

  useEffect(() => {
    document.body.className = vibrant ? 'vibrant' : 'professional';
  }, [vibrant]);

  const handleTranslate = async () => {
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);
    const response = await fetch("http://localhost:5000/translate", {
      method: "POST",
      body: formData,
    });
    const data = await response.json();
    setResults(data.results);
    setTranslatedFile(data.translated_file ?? null);
    setLoading(false);
  };

  const handleDownload = () => {
    const { filename, content } = translatedFile;
    const binary = atob(content);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container">

      <div className="theme-toggle">
        <span className={`toggle-label ${!vibrant ? 'active' : ''}`}>Professional</span>
        <label className={`toggle-switch ${vibrant ? 'on' : ''}`}>
          <input type="checkbox" checked={vibrant} onChange={() => setVibrant(!vibrant)} />
          <div className="toggle-track" />
          <div className="toggle-thumb" />
        </label>
        <span className={`toggle-label ${vibrant ? 'active' : ''}`}>Vibrant</span>
      </div>

      <div className="header">
        {vibrant ? (
          <h1>✨Spanishlator - The English Spanish Translator</h1>
        ) : (
          <h1>Spanishlator <span>→</span> The English Spanish Translator</h1>
        )}
        <br></br>
        <h4>Upload a .docx/.txt file to translate English text into Spanish</h4>
      </div>

      <div className={`card ${!vibrant ? 'card-accent' : ''}`}>
        <div className="upload-area">
          <label className="file-label">
            ↑ Choose file
            <input
              type="file"
              accept=".txt,.docx"
              onChange={(e) => setFile(e.target.files[0])}
            />
          </label>

          <span className={`file-name ${file ? 'selected' : ''}`}>
            {file ? file.name : 'No file selected'}
          </span>

          <button
            className={`translate-btn ${loading ? 'loading' : ''}`}
            onClick={handleTranslate}
            disabled={!file || loading}
          >
            {loading && <span className="spinner" />}
            {loading ? 'Translating...' : 'Translate'}
          </button>
        </div>
      </div>

      {results.length > 0 && (
        <div className={`card ${!vibrant ? 'card-accent' : ''}`}>
          <div className="results-header">
            <h2>Results</h2>
            <div className="results-header-right">
              <span className="badge">{results.length} sentences</span>
              {translatedFile && (
                <button className="download-btn" onClick={handleDownload}>
                  ⬇ Download {translatedFile.filename}
                </button>
              )}
            </div>
          </div>

          <table className="results-table">
            <thead>
              <tr>
                <th>English</th>
                <th>Spanish</th>
              </tr>
            </thead>
            <tbody>
              {results.map((row, index) => (
                <tr key={index}>
                  <td>{row.original}</td>
                  <td className="spanish">{row.translation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default App;