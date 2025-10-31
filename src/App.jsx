import { useState, useEffect } from 'react'
import './App.css'

const API_URL = 'http://localhost:8000'

function App() {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [files, setFiles] = useState({ audio_files: [], lyrics_files: [] })

  // 유튜브 영상 다운로드 및 가사 추출
  const handleDownload = async () => {
    console.log('handleDownload 시작, URL:', url)

    if (!url.trim()) {
      setError('유튜브 URL을 입력해주세요')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      console.log('API 요청 시작:', `${API_URL}/download`)
      const response = await fetch(`${API_URL}/download`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: url.trim() }),
      })

      console.log('응답 받음, status:', response.status)
      const data = await response.json()
      console.log('응답 데이터:', data)

      if (!response.ok) {
        throw new Error(data.detail || '다운로드 실패')
      }

      setResult(data)
      // 파일 목록 새로고침
      fetchFiles()
    } catch (err) {
      console.error('에러 발생:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // 파일 목록 가져오기
  const fetchFiles = async () => {
    try {
      const response = await fetch(`${API_URL}/files`)
      const data = await response.json()
      setFiles(data)
    } catch (err) {
      console.error('파일 목록 가져오기 실패:', err)
    }
  }

  // 컴포넌트 마운트 시 파일 목록 가져오기
  useEffect(() => {
    fetchFiles()
  }, [])

  return (
    <div className="container">
      <header>
        <h1>🎵 YouTube Lyrics Downloader</h1>
        <p>유튜브 영상의 음악과 가사를 다운로드하세요</p>
      </header>

      <main>
        {/* 입력 폼 */}
        <div className="input-section">
          <input
            type="text"
            placeholder="유튜브 URL을 입력하세요 (예: https://www.youtube.com/watch?v=...)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={loading}
            onKeyPress={(e) => e.key === 'Enter' && handleDownload()}
          />
          <button onClick={handleDownload} disabled={loading}>
            {loading ? '처리 중...' : '다운로드'}
          </button>
        </div>

        {/* 로딩 상태 */}
        {loading && (
          <div className="status loading">
            <div className="spinner"></div>
            <p>영상을 다운로드하고 가사를 추출하는 중입니다...</p>
            <small>시간이 걸릴 수 있습니다 (영상 길이에 따라 다름)</small>
          </div>
        )}

        {/* 에러 메시지 */}
        {error && (
          <div className="status error">
            <p>❌ {error}</p>
          </div>
        )}

        {/* 성공 결과 */}
        {result && (
          <div className="status success">
            <h3>✅ 다운로드 완료!</h3>
            <div className="result-info">
              <p><strong>제목:</strong> {result.video_title}</p>
              <div className="download-links">
                <a
                  href={`${API_URL}${result.download_links.audio}`}
                  download
                  className="download-btn audio"
                >
                  🎵 음악 파일 다운로드
                </a>
                <a
                  href={`${API_URL}${result.download_links.lyrics}`}
                  download
                  className="download-btn lyrics"
                >
                  📄 가사 파일 다운로드
                </a>
              </div>
            </div>
          </div>
        )}

        {/* 파일 목록 */}
        {(files.audio_files.length > 0 || files.lyrics_files.length > 0) && (
          <div className="files-section">
            <h3>📂 다운로드된 파일</h3>

            {files.audio_files.length > 0 && (
              <div className="file-list">
                <h4>🎵 음악 파일</h4>
                <ul>
                  {files.audio_files.map((file, index) => (
                    <li key={index}>
                      <span>{file}</span>
                      <a href={`${API_URL}/download/${file}`} download>
                        다운로드
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {files.lyrics_files.length > 0 && (
              <div className="file-list">
                <h4>📄 가사 파일</h4>
                <ul>
                  {files.lyrics_files.map((file, index) => (
                    <li key={index}>
                      <span>{file}</span>
                      <a href={`${API_URL}/lyrics/${file}`} download>
                        다운로드
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </main>

      <footer>
        <p>Powered by FastAPI + React + faster-whisper AI</p>
      </footer>
    </div>
  )
}

export default App
