import React, {useRef, useState, useEffect} from 'react'

export default function VideoRecorder({onRecorded, maxSeconds = 60}){
  const videoRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const [stream, setStream] = useState(null)
  const [recording, setRecording] = useState(false)
  const [chunks, setChunks] = useState([])
  const [time, setTime] = useState(0)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const timerRef = useRef(null)

  useEffect(()=>{ return () => { if(stream) { stream.getTracks().forEach(t=>t.stop()) } } }, [stream])

  const startCamera = async ()=>{
    if(stream) return
    try{
      const s = await navigator.mediaDevices.getUserMedia({video:true,audio:true})
      setStream(s)
      if(videoRef.current) videoRef.current.srcObject = s
      setIsPlaying(false)
    }catch(e){
      alert('Camera access denied or not available.')
    }
  }

  const startRecording = async ()=>{
    await startCamera()
    setChunks([])
    const options = {mimeType: 'video/webm;codecs=vp8,opus'}
    const mr = new MediaRecorder(stream || videoRef.current.srcObject, options)
    mediaRecorderRef.current = mr
    mr.ondataavailable = e => { if(e.data && e.data.size>0) setChunks(prev => [...prev, e.data]) }
    mr.start(100)
    setRecording(true)
    setTime(0)
    timerRef.current = setInterval(()=>{
      setTime(t=>{
        if(t+1 >= maxSeconds){ 
          setTimeout(stopRecording, 100)
          return t+1 
        }
        return t+1
      })
    },1000)
  }

  const stopRecording = ()=>{
    if(!mediaRecorderRef.current) return
    mediaRecorderRef.current.stop()
    clearInterval(timerRef.current)
    setRecording(false)
    
    // Stop all media tracks (camera and mic)
    if(stream){
      stream.getTracks().forEach(track => track.stop())
      setStream(null)
    }
    
    const blob = new Blob(chunks, {type: 'video/webm'})
    const url = URL.createObjectURL(blob)
    setPreviewUrl(url)
    onRecorded && onRecorded(blob)
  }

  const togglePlayback = ()=>{
    if(videoRef.current){
      if(isPlaying){
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const reset = ()=>{
    setChunks([])
    setPreviewUrl(null)
    setTime(0)
    setIsPlaying(false)
  }

  return (
    <div className="recorder">
      <div className="recorder-video">
        <video ref={videoRef} autoPlay playsInline muted={!previewUrl} src={previewUrl||undefined}></video>
      </div>

      <div className="recorder-controls">
        {!recording && !previewUrl && (
          <>
            <div style={{background: 'linear-gradient(135deg, #ffe5e5 0%, #fff5e5 100%)', padding: '14px', borderRadius: '12px', marginBottom: '14px', border: '2px solid #ffcccc'}}>
              <div style={{fontSize: '12px', fontWeight: '700', color: '#ff6b6b', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px'}}>✨ Make It Count!</div>
              <ul style={{fontSize: '13px', color: '#c92a2a', lineHeight: '1.7', marginLeft: '18px', margin: '0'}}>
                <li>👋 Say hi! Introduce yourself with personality</li>
                <li>💪 Show off! Talk about your awesome projects</li>
                <li>🚀 Inspire! Share your skills & experience</li>
              </ul>
            </div>
            <button type="button" className="btn primary" onClick={startRecording} style={{width: '100%', animation: 'fadeInUp 0.5s ease-out 0.75s both'}}>🎬 Let's Roll!</button>
            <div style={{fontSize: '12px', color: 'var(--text-tertiary)', textAlign: 'center', marginTop: '10px', animation: 'fadeInUp 0.5s ease-out 0.8s both', fontWeight: '500'}}>30–60 seconds of pure magic ✨</div>
          </>
        )}

        {recording && (
          <>
            <div className="timer" style={{animation: 'pulse 1s infinite'}}>{time}s / {maxSeconds}s</div>
            <button type="button" className="btn danger" onClick={stopRecording} style={{width: '100%'}}>⏹ Stop & Review</button>
            <div style={{fontSize: '12px', color: '#ef4444', textAlign: 'center', fontWeight: '700', marginTop: '6px', animation: 'softBounce 2s infinite'}}>🔴 Keep rolling...</div>
          </>
        )}

        {previewUrl && (
          <>
            <div style={{background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)', padding: '12px', borderRadius: '12px', marginBottom: '12px', border: '2px solid #6bcf7f', fontSize: '13px', color: '#065f46', fontWeight: '700', textAlign: 'center', animation: 'slideInLeft 0.4s ease-out'}}>🎉 You Nailed It!</div>
            <button type="button" className="btn primary" onClick={togglePlayback} style={{width: '100%', animation: 'fadeInUp 0.5s ease-out 0.1s both'}}>
              {isPlaying ? '⏸ Pause' : '▶ Watch & Review'}
            </button>
            <button type="button" className="btn secondary" onClick={()=>{const a = document.createElement('a'); a.href=previewUrl; a.download='intro.webm'; a.click()}} style={{width: '100%', animation: 'fadeInUp 0.5s ease-out 0.15s both'}}>📥 Save Video</button>
            <button type="button" className="btn danger" onClick={reset} style={{width: '100%', animation: 'fadeInUp 0.5s ease-out 0.2s both'}}>🔄 Try Again</button>
            <div style={{fontSize: '12px', color: '#6bcf7f', textAlign: 'center', fontWeight: '600', marginTop: '10px', animation: 'fadeInUp 0.5s ease-out 0.25s both'}}>✨ Ready to submit your magic!</div>
          </>
        )}
      </div>
    </div>
  )
}
